import { MainLayout } from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import { Shield, Star, Settings, Edit, Share2, Verified, MessageCircle, Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PostCard, PostData } from "@/components/post/PostCard";
import { EditProfileModal } from "@/components/profile/EditProfileModal";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const Profile = () => {
  const { user, profile, loading } = useAuth();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [userPosts, setUserPosts] = useState<PostData[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);

  useEffect(() => {
    const fetchUserPosts = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching posts:", error);
        return;
      }

      const formattedPosts: PostData[] = (data || []).map((post) => ({
        id: post.id,
        type: post.type as "WTS" | "WTB",
        author: {
          name: profile?.display_name || profile?.username || "User",
          avatar: (profile?.display_name || profile?.username || "U").charAt(0).toUpperCase(),
          rating: profile?.rating || 5.0,
          isVerified: profile?.is_verified || false,
        },
        content: post.content,
        image: post.image_url || undefined,
        price: post.price,
        item: post.item,
        likes: post.likes_count,
        comments: post.comments_count,
        shares: post.shares_count,
        createdAt: new Date(post.created_at).toLocaleDateString("id-ID"),
        isLiked: false,
      }));

      setUserPosts(formattedPosts);
      setPostsLoading(false);
    };

    fetchUserPosts();
  }, [user, profile]);

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </MainLayout>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const displayName = profile?.display_name || profile?.username || "User";
  const avatarLetter = displayName.charAt(0).toUpperCase();
  const avatarUrl = profile?.avatar_url;

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl overflow-hidden"
        >
          {/* Cover */}
          <div className="h-32 bg-gradient-to-r from-primary/30 to-secondary/30 relative">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml,...')] opacity-10" />
          </div>

          {/* Profile Info */}
          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-24 rounded-2xl bg-gradient-primary flex items-center justify-center font-display font-bold text-primary-foreground text-3xl border-4 border-card shadow-glow overflow-hidden">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    avatarLetter
                  )}
                </div>
                {profile?.is_verified && (
                  <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary rounded-full flex items-center justify-center border-2 border-card">
                    <Verified className="h-4 w-4 text-primary-foreground" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="font-display text-xl font-bold">{displayName}</h1>
                  {profile?.is_verified && (
                    <Badge variant="completed">Pro Seller</Badge>
                  )}
                </div>
                <p className="text-muted-foreground text-sm">
                  {profile?.bio || "Belum ada bio"}
                </p>
                {profile?.username && (
                  <p className="text-primary text-sm">@{profile.username}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-1" />
                  Share
                </Button>
                <Button variant="outline" size="sm" onClick={() => setIsEditOpen(true)}>
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button variant="ghost" size="icon">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 mt-6 pt-6 border-t border-border/50">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Star className="h-4 w-4 text-warning fill-warning" />
                  <span className="font-bold text-lg">{profile?.rating?.toFixed(1) || "5.0"}</span>
                </div>
                <p className="text-xs text-muted-foreground">Rating</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg">{profile?.total_transactions || 0}</p>
                <p className="text-xs text-muted-foreground">Transaksi</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg text-success">98%</p>
                <p className="text-xs text-muted-foreground">Success</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg">{userPosts.length}</p>
                <p className="text-xs text-muted-foreground">Posts</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <div className="glass-card rounded-xl p-4 hover-lift">
            <Shield className="h-5 w-5 text-primary mb-2" />
            <p className="font-bold">0</p>
            <p className="text-xs text-muted-foreground">Rekber Aktif</p>
          </div>
          <div className="glass-card rounded-xl p-4 hover-lift">
            <MessageCircle className="h-5 w-5 text-secondary mb-2" />
            <p className="font-bold">0</p>
            <p className="text-xs text-muted-foreground">Chat Unread</p>
          </div>
          <div className="glass-card rounded-xl p-4 hover-lift">
            <Clock className="h-5 w-5 text-warning mb-2" />
            <p className="font-bold">~5 min</p>
            <p className="text-xs text-muted-foreground">Response Time</p>
          </div>
          <div className="glass-card rounded-xl p-4 hover-lift">
            <CheckCircle2 className="h-5 w-5 text-success mb-2" />
            <p className="font-bold">0</p>
            <p className="text-xs text-muted-foreground">Reviews</p>
          </div>
        </motion.div>

        {/* My Posts */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="font-semibold mb-4">Postingan Saya</h2>
          {postsLoading ? (
            <div className="text-center text-muted-foreground py-8">Loading...</div>
          ) : userPosts.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              Belum ada postingan
            </div>
          ) : (
            <div className="space-y-4">
              {userPosts.map((post, index) => (
                <PostCard key={post.id} post={post} index={index} />
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <EditProfileModal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} />
    </MainLayout>
  );
};

export default Profile;
