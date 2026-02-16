import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

interface Profile {
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  is_verified: boolean;
}

interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  image_url: string | null;
  created_at: string;
  author?: Profile;
}

export const useComments = (postId: string) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchComments = useCallback(async () => {
    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching comments:", error);
      return;
    }

    // Fetch author profiles
    const commentsWithProfiles = await Promise.all(
      (data || []).map(async (comment) => {
        const { data: profile } = await supabase
          .from("profiles")
          .select("username, display_name, avatar_url, is_verified")
          .eq("user_id", comment.user_id)
          .single();

        return {
          ...comment,
          author: profile,
        };
      })
    );

    setComments(commentsWithProfiles);
    setLoading(false);
  }, [postId]);

  useEffect(() => {
    fetchComments();

    // Subscribe to new comments
    const channel = supabase
      .channel(`comments-${postId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "comments",
          filter: `post_id=eq.${postId}`,
        },
        () => {
          fetchComments();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [postId, fetchComments]);

  const addComment = async (content: string, imageUrl?: string) => {
    if (!user) return { error: new Error("Must be logged in") };

    const { error } = await supabase.from("comments").insert({
      post_id: postId,
      user_id: user.id,
      content,
      image_url: imageUrl || null,
    });

    if (error) {
      console.error("Error adding comment:", error);
      return { error };
    }

    return { error: null };
  };

  const deleteComment = async (commentId: string) => {
    const { error } = await supabase
      .from("comments")
      .delete()
      .eq("id", commentId);

    if (error) {
      console.error("Error deleting comment:", error);
      return { error };
    }

    return { error: null };
  };

  return {
    comments,
    loading,
    addComment,
    deleteComment,
    fetchComments,
  };
};
