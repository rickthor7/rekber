import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

interface Profile {
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  is_verified: boolean | null;
  rating: number | null;
}

export interface Post {
  id: string;
  type: "WTS" | "WTB";
  content: string;
  item: string;
  price: string;
  image_url: string | null;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  created_at: string;
  user_id: string;
  author?: Profile;
  isLiked?: boolean;
}

export const usePosts = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching posts:", error);
      setLoading(false);
      return;
    }

    // Fetch author profiles and like status
    const postsWithProfiles = await Promise.all(
      (data || []).map(async (post) => {
        const { data: profile } = await supabase
          .from("profiles")
          .select("username, display_name, avatar_url, is_verified, rating")
          .eq("user_id", post.user_id)
          .single();

        let isLiked = false;
        if (user) {
          const { data: like } = await supabase
            .from("post_likes")
            .select("id")
            .eq("post_id", post.id)
            .eq("user_id", user.id)
            .single();
          isLiked = !!like;
        }

        return {
          ...post,
          type: post.type as "WTS" | "WTB",
          likes_count: post.likes_count || 0,
          comments_count: post.comments_count || 0,
          shares_count: post.shares_count || 0,
          author: profile,
          isLiked,
        };
      })
    );

    setPosts(postsWithProfiles);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchPosts();

    // Subscribe to post changes
    const channel = supabase
      .channel("posts-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "posts",
        },
        () => {
          fetchPosts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchPosts]);

  const createPost = async (postData: {
    type: "WTS" | "WTB";
    content: string;
    item: string;
    price: string;
    imageFile?: File;
  }) => {
    if (!user) return { error: new Error("Must be logged in") };

    let imageUrl: string | null = null;

    if (postData.imageFile) {
      const fileExt = postData.imageFile.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("posts")
        .upload(fileName, postData.imageFile);

      if (!uploadError) {
        const { data: urlData } = supabase.storage
          .from("posts")
          .getPublicUrl(fileName);
        imageUrl = urlData.publicUrl;
      }
    }

    const { error } = await supabase.from("posts").insert({
      user_id: user.id,
      type: postData.type,
      content: postData.content,
      item: postData.item,
      price: postData.price,
      image_url: imageUrl,
    });

    if (error) {
      console.error("Error creating post:", error);
      return { error };
    }

    return { error: null };
  };

  return {
    posts,
    loading,
    createPost,
    refetch: fetchPosts,
  };
};
