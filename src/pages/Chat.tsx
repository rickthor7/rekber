import { MainLayout } from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import { Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useChat } from "@/hooks/useChat";
import { useAuth } from "@/hooks/useAuth";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { NewChatDialog } from "@/components/chat/NewChatDialog";
import { CreateGroupDialog } from "@/components/chat/CreateGroupDialog";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";
import { Navigate } from "react-router-dom";

const Chat = () => {
  const { user, loading: authLoading } = useAuth();
  const { chats, loading, createOrGetChat, createGroupChat } = useChat();
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  if (authLoading) {
    return (
      <MainLayout>
        <div className="h-[calc(100vh-7rem)] flex items-center justify-center">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </MainLayout>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const selectedChatData = chats.find((c) => c.id === selectedChat);

  const filteredChats = chats.filter((chat) => {
    if (chat.is_group) {
      return (chat.group_name || "").toLowerCase().includes(searchQuery.toLowerCase());
    }
    const name = chat.other_user?.display_name || chat.other_user?.username || "";
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleNewChat = async (otherUserId: string) => {
    const chatId = await createOrGetChat(otherUserId);
    if (chatId) setSelectedChat(chatId);
  };

  const handleCreateGroup = async (name: string, memberIds: string[]) => {
    const chatId = await createGroupChat(name, memberIds);
    if (chatId) setSelectedChat(chatId);
  };

  return (
    <MainLayout>
      <div className="h-[calc(100vh-7rem)]">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl h-full flex overflow-hidden"
        >
          {/* Chat List */}
          <div
            className={`w-full md:w-80 border-r border-border/50 flex flex-col ${
              selectedChat ? "hidden md:flex" : "flex"
            }`}
          >
            <div className="p-4 border-b border-border/50">
              <div className="flex items-center justify-between mb-4">
                <h1 className="font-display text-xl font-bold gradient-text">Chat</h1>
                <div className="flex gap-1">
                  <NewChatDialog onSelectUser={handleNewChat} />
                  <CreateGroupDialog onCreateGroup={handleCreateGroup} />
                </div>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari chat..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-muted/50"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center text-muted-foreground">Loading...</div>
              ) : filteredChats.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  {searchQuery ? "Tidak ada hasil" : "Belum ada chat. Mulai chat baru!"}
                </div>
              ) : (
                filteredChats.map((chat, index) => {
                  const displayName = chat.is_group
                    ? chat.group_name || "Grup"
                    : chat.other_user?.display_name || chat.other_user?.username || "User";
                  const avatarLetter = displayName.charAt(0).toUpperCase();

                  return (
                    <motion.div
                      key={chat.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => setSelectedChat(chat.id)}
                      className={`p-4 border-b border-border/30 cursor-pointer transition-all hover:bg-muted/50 ${
                        selectedChat === chat.id ? "bg-muted/50" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-primary-foreground">
                            {chat.is_group ? <Users className="h-5 w-5" /> : avatarLetter}
                          </div>
                          {!chat.is_group && chat.other_user?.is_online && (
                            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-success border-2 border-card" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold truncate">{displayName}</span>
                            <span className="text-xs text-muted-foreground flex-shrink-0">
                              {chat.last_message_at
                                ? formatDistanceToNow(new Date(chat.last_message_at), {
                                    addSuffix: false,
                                    locale: id,
                                  })
                                : ""}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground truncate pr-2">
                              {chat.last_message || "Mulai percakapan..."}
                            </p>
                            {(chat.unread_count ?? 0) > 0 && (
                              <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold flex-shrink-0">
                                {chat.unread_count}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className={`flex-1 flex flex-col ${selectedChat ? "flex" : "hidden md:flex"}`}>
            {selectedChat && selectedChatData ? (
              <ChatWindow
                chatId={selectedChat}
                isGroup={selectedChatData.is_group}
                chatName={selectedChatData.group_name || undefined}
                otherUser={selectedChatData.other_user || null}
                onBack={() => setSelectedChat(null)}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <p>Pilih chat atau mulai percakapan baru</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default Chat;
