import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Image, X, Verified, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useComments } from "@/hooks/useComments";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

interface CommentSectionProps {
  postId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const CommentSection = ({ postId, isOpen, onClose }: CommentSectionProps) => {
  const { user, profile } = useAuth();
  const { comments, loading, addComment, deleteComment } = useComments(postId);
  const [newComment, setNewComment] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    if ((!newComment.trim() && !selectedImage) || sending || !user) return;

    setSending(true);
    let imageUrl: string | undefined;

    try {
      if (selectedImage) {
        const fileExt = selectedImage.name.split(".").pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("comments")
          .upload(fileName, selectedImage);

        if (!uploadError) {
          const { data: urlData } = supabase.storage
            .from("comments")
            .getPublicUrl(fileName);
          imageUrl = urlData.publicUrl;
        }
      }

      await addComment(newComment.trim() || "📷", imageUrl);
      setNewComment("");
      setSelectedImage(null);
      setImagePreview(null);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleDelete = async (commentId: string) => {
    await deleteComment(commentId);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        className="border-t border-border/50"
      >
        {/* Comments List */}
        <div className="max-h-64 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="text-center text-muted-foreground text-sm">Loading...</div>
          ) : comments.length === 0 ? (
            <div className="text-center text-muted-foreground text-sm">
              Belum ada komentar
            </div>
          ) : (
            comments.map((comment) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-primary-foreground text-xs flex-shrink-0">
                  {(comment.author?.display_name || comment.author?.username || "U")
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">
                      {comment.author?.display_name || comment.author?.username || "User"}
                    </span>
                    {comment.author?.is_verified && (
                      <Verified className="h-3 w-3 text-primary" />
                    )}
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(comment.created_at), {
                        addSuffix: true,
                        locale: id,
                      })}
                    </span>
                    {comment.user_id === user?.id && (
                      <button
                        onClick={() => handleDelete(comment.id)}
                        className="ml-auto text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-foreground">{comment.content}</p>
                  {comment.image_url && (
                    <img
                      src={comment.image_url}
                      alt="Comment image"
                      className="mt-2 rounded-lg max-w-xs max-h-40 object-cover"
                    />
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Input Section */}
        {user ? (
          <div className="p-4 border-t border-border/30">
            {imagePreview && (
              <div className="mb-2">
                <div className="relative inline-block">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-16 rounded-lg object-cover"
                  />
                  <button
                    onClick={() => {
                      setSelectedImage(null);
                      setImagePreview(null);
                    }}
                    className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}
            <div className="flex gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-primary-foreground text-xs flex-shrink-0">
                {(profile?.display_name || profile?.username || "U")
                  .charAt(0)
                  .toUpperCase()}
              </div>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageSelect}
                className="hidden"
              />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 flex-shrink-0"
                onClick={() => fileInputRef.current?.click()}
              >
                <Image className="h-4 w-4" />
              </Button>
              <Input
                placeholder="Tulis komentar..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 h-8 text-sm bg-muted/50"
              />
              <Button
                variant="glow"
                size="icon"
                className="h-8 w-8"
                onClick={handleSubmit}
                disabled={(!newComment.trim() && !selectedImage) || sending}
              >
                <Send className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-4 text-center text-sm text-muted-foreground border-t border-border/30">
            <a href="/auth" className="text-primary hover:underline">
              Login
            </a>{" "}
            untuk berkomentar
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
