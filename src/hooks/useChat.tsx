import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

interface Profile {
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  is_online: boolean;
}

interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  content: string;
  image_url: string | null;
  is_read: boolean;
  created_at: string;
  sender?: Profile | null;
}

interface Chat {
  id: string;
  participant_1: string | null;
  participant_2: string | null;
  is_group: boolean;
  group_name: string | null;
  group_avatar_url: string | null;
  last_message: string | null;
  last_message_at: string | null;
  created_at: string;
  other_user?: Profile | null;
  members?: { user_id: string; profile: Profile | null }[];
  unread_count?: number;
}

export const useChat = () => {
  const { user } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchChats = useCallback(async () => {
    if (!user) return;

    // Fetch 1-on-1 chats
    const { data: directChats, error: directError } = await supabase
      .from("chats")
      .select("*")
      .eq("is_group", false)
      .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
      .order("last_message_at", { ascending: false, nullsFirst: false });

    // Fetch group chats via chat_members
    const { data: memberRows } = await supabase
      .from("chat_members")
      .select("chat_id")
      .eq("user_id", user.id);

    const groupChatIds = (memberRows || []).map((m) => m.chat_id);

    let groupChats: any[] = [];
    if (groupChatIds.length > 0) {
      const { data } = await supabase
        .from("chats")
        .select("*")
        .eq("is_group", true)
        .in("id", groupChatIds)
        .order("last_message_at", { ascending: false, nullsFirst: false });
      groupChats = data || [];
    }

    const allChats = [...(directChats || []), ...groupChats].sort((a, b) => {
      const aTime = a.last_message_at ? new Date(a.last_message_at).getTime() : 0;
      const bTime = b.last_message_at ? new Date(b.last_message_at).getTime() : 0;
      return bTime - aTime;
    });

    // Enrich chats with profiles and unread counts
    const enriched = await Promise.all(
      allChats.map(async (chat) => {
        const { count } = await supabase
          .from("messages")
          .select("*", { count: "exact", head: true })
          .eq("chat_id", chat.id)
          .eq("is_read", false)
          .neq("sender_id", user.id);

        if (chat.is_group) {
          // Fetch group members
          const { data: members } = await supabase
            .from("chat_members")
            .select("user_id")
            .eq("chat_id", chat.id);

          const membersWithProfiles = await Promise.all(
            (members || []).map(async (m: any) => {
              const { data: profile } = await supabase
                .from("profiles")
                .select("username, display_name, avatar_url, is_online")
                .eq("user_id", m.user_id)
                .single();
              return { user_id: m.user_id, profile };
            })
          );

          return { ...chat, members: membersWithProfiles, unread_count: count || 0 };
        } else {
          const otherUserId = chat.participant_1 === user.id ? chat.participant_2 : chat.participant_1;
          const { data: profile } = await supabase
            .from("profiles")
            .select("username, display_name, avatar_url, is_online")
            .eq("user_id", otherUserId)
            .single();

          return { ...chat, other_user: profile, unread_count: count || 0 };
        }
      })
    );

    setChats(enriched);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchChats();

    const channel = supabase
      .channel("chats-updates")
      .on("postgres_changes", { event: "*", schema: "public", table: "chats" }, () => fetchChats())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, () => fetchChats())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchChats]);

  const createOrGetChat = async (otherUserId: string): Promise<string | null> => {
    if (!user) return null;

    const { data: existingChat } = await supabase
      .from("chats")
      .select("id")
      .eq("is_group", false)
      .or(
        `and(participant_1.eq.${user.id},participant_2.eq.${otherUserId}),and(participant_1.eq.${otherUserId},participant_2.eq.${user.id})`
      )
      .single();

    if (existingChat) return existingChat.id;

    const { data, error } = await supabase
      .from("chats")
      .insert({ participant_1: user.id, participant_2: otherUserId, is_group: false })
      .select("id")
      .single();

    if (error) {
      console.error("Error creating chat:", error);
      return null;
    }
    return data.id;
  };

  const createGroupChat = async (name: string, memberIds: string[]): Promise<string | null> => {
    if (!user) return null;

    const { data, error } = await supabase
      .from("chats")
      .insert({ is_group: true, group_name: name })
      .select("id")
      .single();

    if (error) {
      console.error("Error creating group:", error);
      return null;
    }

    // Add all members including creator
    const allMembers = [user.id, ...memberIds];
    const { error: membersError } = await supabase
      .from("chat_members")
      .insert(allMembers.map((uid) => ({ chat_id: data.id, user_id: uid })));

    if (membersError) {
      console.error("Error adding group members:", membersError);
    }

    await fetchChats();
    return data.id;
  };

  return { chats, loading, fetchChats, createOrGetChat, createGroupChat };
};

export const useChatMessages = (chatId: string | null) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = useCallback(async () => {
    if (!chatId) return;

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("chat_id", chatId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching messages:", error);
      return;
    }

    const messagesWithProfiles = await Promise.all(
      (data || []).map(async (message) => {
        const { data: profile } = await supabase
          .from("profiles")
          .select("username, display_name, avatar_url, is_online")
          .eq("user_id", message.sender_id)
          .single();
        return { ...message, sender: profile };
      })
    );

    setMessages(messagesWithProfiles);
    setLoading(false);

    if (user) {
      await supabase
        .from("messages")
        .update({ is_read: true })
        .eq("chat_id", chatId)
        .neq("sender_id", user.id)
        .eq("is_read", false);
    }
  }, [chatId, user]);

  useEffect(() => {
    fetchMessages();
    if (!chatId) return;

    const channel = supabase
      .channel(`messages-${chatId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `chat_id=eq.${chatId}` },
        async (payload) => {
          const newMsg = payload.new as Message;
          const { data: profile } = await supabase
            .from("profiles")
            .select("username, display_name, avatar_url, is_online")
            .eq("user_id", newMsg.sender_id)
            .single();

          setMessages((prev) => [...prev, { ...newMsg, sender: profile }]);

          if (user && newMsg.sender_id !== user.id) {
            await supabase.from("messages").update({ is_read: true }).eq("id", newMsg.id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatId, fetchMessages, user]);

  const sendMessage = async (content: string, imageUrl?: string) => {
    if (!chatId || !user) return;

    const { error } = await supabase.from("messages").insert({
      chat_id: chatId,
      sender_id: user.id,
      content,
      image_url: imageUrl || null,
    });

    if (error) {
      console.error("Error sending message:", error);
      return;
    }

    await supabase
      .from("chats")
      .update({ last_message: content, last_message_at: new Date().toISOString() })
      .eq("id", chatId);
  };

  return { messages, loading, sendMessage, fetchMessages };
};

export const useSearchUsers = () => {
  const { user } = useAuth();
  const [results, setResults] = useState<(Profile & { user_id: string })[]>([]);
  const [searching, setSearching] = useState(false);

  const searchUsers = async (query: string) => {
    if (!query.trim() || !user) {
      setResults([]);
      return;
    }
    setSearching(true);
    const { data } = await supabase
      .from("profiles")
      .select("user_id, username, display_name, avatar_url, is_online")
      .neq("user_id", user.id)
      .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
      .limit(10);

    setResults((data as any[]) || []);
    setSearching(false);
  };

  return { results, searching, searchUsers, setResults };
};
