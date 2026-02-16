import { useState, useRef } from "react";
import { Image, Tag, Send, X, DollarSign, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface CreatePostBoxProps {
  onPostCreated?: () => void;
}

export const CreatePostBox = ({ onPostCreated }: CreatePostBoxProps) => {
  const { user, profile } = useAuth();
  const [content, setContent] = useState("");
  const [item, setItem] = useState("");
  const [price, setPrice] = useState("");
  const [postType, setPostType] = useState<"WTS" | "WTB">("WTS");
  const [isFocused, setIsFocused] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Login untuk membuat post");
      return;
    }

    if (!content.trim()) {
      toast.error("Tulis deskripsi post");
      return;
    }

    if (!item.trim()) {
      toast.error("Masukkan nama item");
      return;
    }

    if (!price.trim()) {
      toast.error("Masukkan harga");
      return;
    }

    setSubmitting(true);
    let imageUrl: string | null = null;

    try {
      if (selectedImage) {
        const fileExt = selectedImage.name.split(".").pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("posts")
          .upload(fileName, selectedImage);

        if (!uploadError) {
          const { data: urlData } = supabase.storage
            .from("posts")
            .getPublicUrl(fileName);
          imageUrl = urlData.publicUrl;
        }
      }

      const { error } = await supabase.from("posts").insert({
        user_id: user.id,
        type: postType,
        content: content.trim(),
        item: item.trim(),
        price: price.trim(),
        image_url: imageUrl,
      });

      if (error) {
        console.error("Error creating post:", error);
        toast.error("Gagal membuat post");
        return;
      }

      toast.success("Post berhasil dibuat!");
      setContent("");
      setItem("");
      setPrice("");
      setSelectedImage(null);
      setImagePreview(null);
      onPostCreated?.();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card rounded-2xl p-3 sm:p-4 transition-all duration-300 ${
        isFocused ? "neon-border" : ""
      }`}
    >
      <div className="flex gap-2 sm:gap-3">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-primary-foreground flex-shrink-0 text-sm sm:text-base">
          {(profile?.display_name || profile?.username || "U").charAt(0).toUpperCase()}
        </div>
        
        <div className="flex-1 min-w-0">
          <textarea
            placeholder="Mau jual atau beli apa hari ini?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="w-full bg-transparent resize-none outline-none text-foreground placeholder:text-muted-foreground min-h-[50px] sm:min-h-[60px] text-sm sm:text-base"
          />
          
          {/* Item & Price Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
            <div className="relative">
              <Package className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Nama item..."
                value={item}
                onChange={(e) => setItem(e.target.value)}
                className="pl-8 h-9 text-sm bg-muted/50"
              />
            </div>
            <div className="relative">
              <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Harga (contoh: Rp 100.000)"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="pl-8 h-9 text-sm bg-muted/50"
              />
            </div>
          </div>

          {/* Image Preview */}
          {imagePreview && (
            <div className="mt-2">
              <div className="relative inline-block">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-20 rounded-lg object-cover"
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
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 mt-3 pt-3 border-t border-border/50">
            <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
              {/* Post Type Toggle */}
              <div className="flex rounded-lg overflow-hidden border border-border/50">
                <button
                  type="button"
                  onClick={() => setPostType("WTS")}
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-all ${
                    postType === "WTS"
                      ? "bg-success/20 text-success"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  WTS
                </button>
                <button
                  type="button"
                  onClick={() => setPostType("WTB")}
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-all ${
                    postType === "WTB"
                      ? "bg-secondary/20 text-secondary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  WTB
                </button>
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
                size="sm" 
                className="text-muted-foreground h-8 px-2 sm:px-3"
                onClick={() => fileInputRef.current?.click()}
              >
                <Image className="h-4 w-4 sm:mr-1" />
                <span className="hidden sm:inline">Foto</span>
              </Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground h-8 px-2 sm:px-3">
                <Tag className="h-4 w-4 sm:mr-1" />
                <span className="hidden sm:inline">Tag</span>
              </Button>
            </div>

            <Button
              variant="glow"
              size="sm"
              onClick={handleSubmit}
              disabled={!content.trim() || !item.trim() || !price.trim() || submitting}
              className="w-full sm:w-auto"
            >
              <Send className="h-4 w-4 mr-1" />
              {submitting ? "Posting..." : "Post"}
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
