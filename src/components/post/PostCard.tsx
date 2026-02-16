import { Heart, MessageCircle, Share2, Shield, MoreHorizontal, Verified, Star } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { CommentSection } from "@/components/comment/CommentSection";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface PostData {
  id: string;
  type: "WTS" | "WTB";
  author: {
    name: string;
    avatar: string;
    rating: number;
    isVerified: boolean;
  };
  content: string;
  image?: string;
  price: string;
  item: string;
  likes: number;
  comments: number;
  shares: number;
  createdAt: string;
  isLiked?: boolean;
}

interface PostCardProps {
  post: PostData;
  index?: number;
}

export const PostCard = ({ post, index = 0 }: PostCardProps) => {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likes, setLikes] = useState(post.likes);
  const [commentsCount, setCommentsCount] = useState(post.comments);
  const [showComments, setShowComments] = useState(false);

  const handleLike = async () => {
    if (!user) {
      toast.error("Login untuk menyukai post");
      return;
    }

    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikes(newIsLiked ? likes + 1 : likes - 1);

    try {
      if (newIsLiked) {
        await supabase.from("post_likes").insert({
          post_id: post.id,
          user_id: user.id,
        });
      } else {
        await supabase
          .from("post_likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", user.id);
      }
    } catch (error) {
      // Revert on error
      setIsLiked(!newIsLiked);
      setLikes(newIsLiked ? likes - 1 : likes + 1);
    }
  };

  const handleCommentClick = () => {
    setShowComments(!showComments);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="glass-card rounded-2xl overflow-hidden hover-lift"
    >
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-primary-foreground text-lg">
              {post.author.avatar}
            </div>
            {post.author.isVerified && (
              <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-card rounded-full flex items-center justify-center">
                <Verified className="h-4 w-4 text-primary" />
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{post.author.name}</span>
              <div className="flex items-center gap-0.5 text-warning text-sm">
                <Star className="h-3.5 w-3.5 fill-warning" />
                <span>{post.author.rating}</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{post.createdAt}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant={post.type === "WTS" ? "wts" : "wtb"}>
            {post.type}
          </Badge>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <p className="text-foreground mb-2">{post.content}</p>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-muted-foreground">Item:</span>
          <span className="font-medium text-primary">{post.item}</span>
        </div>
        <div className="flex items-center gap-4 text-sm mt-1">
          <span className="text-muted-foreground">Harga:</span>
          <span className="font-bold text-success">{post.price}</span>
        </div>
      </div>

      {/* Image */}
      {post.image && (
        <div className="relative aspect-video bg-muted overflow-hidden">
          <img
            src={post.image}
            alt={post.item}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card/60 to-transparent" />
        </div>
      )}

      {/* Actions */}
      <div className="p-4 flex items-center justify-between border-t border-border/50">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className={`gap-1.5 ${isLiked ? "text-destructive" : ""}`}
            onClick={handleLike}
          >
            <Heart className={`h-4 w-4 ${isLiked ? "fill-destructive" : ""}`} />
            <span>{likes}</span>
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className={`gap-1.5 ${showComments ? "text-primary" : ""}`}
            onClick={handleCommentClick}
          >
            <MessageCircle className={`h-4 w-4 ${showComments ? "fill-primary/20" : ""}`} />
            <span>{commentsCount}</span>
          </Button>
          <Button variant="ghost" size="sm" className="gap-1.5">
            <Share2 className="h-4 w-4" />
            <span>{post.shares}</span>
          </Button>
        </div>
        
        <Button variant="glow" size="sm" className="gap-1.5">
          <Shield className="h-4 w-4" />
          <span>Gunakan Rekber</span>
        </Button>
      </div>

      {/* Comments Section */}
      <CommentSection 
        postId={post.id} 
        isOpen={showComments} 
        onClose={() => setShowComments(false)} 
      />
    </motion.article>
  );
};
