import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, Image, ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChatMessages } from "@/hooks/useChat";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

interface ChatWindowProps {
  chatId: string;
  isGroup?: boolean;
  chatName?: string;
  otherUser: {
    username: string | null;
    display_name: string | null;
    avatar_url: string | null;
    is_online: boolean;
  } | null;
  onBack: () => void;
}

export const ChatWindow = ({ chatId, isGroup, chatName, otherUser, onBack }: ChatWindowProps) => {
  const { user } = useAuth();
  const { messages, loading, sendMessage } = useChatMessages(chatId);
  const [newMessage, setNewMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSend = async () => {
    if ((!newMessage.trim() && !selectedImage) || sending) return;
    setSending(true);
    let imageUrl: string | undefined;

    try {
      if (selectedImage && user) {
        const fileExt = selectedImage.name.split(".").pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from("chat-images").upload(fileName, selectedImage);
        if (!uploadError) {
          const { data: urlData } = supabase.storage.from("chat-images").getPublicUrl(fileName);
          imageUrl = urlData.publicUrl;
        }
      }
      await sendMessage(newMessage.trim() || "📷 Foto", imageUrl);
      setNewMessage("");
      setSelectedImage(null);
      setImagePreview(null);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const displayName = isGroup ? (chatName || "Grup") : (otherUser?.display_name || otherUser?.username || "User");
  const avatarLetter = displayName.charAt(0).toUpperCase();
  const isOnline = !isGroup && otherUser?.is_online;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border/50 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} className="md:hidden">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-primary-foreground">
            {avatarLetter}
          </div>
          {isOnline && (
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-success border-2 border-card" />
          )}
        </div>
        <div>
          <p className="font-semibold">{displayName}</p>
          <p className="text-xs text-muted-foreground">
            {isGroup ? "Grup Chat" : isOnline ? "Online" : "Offline"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="text-center text-muted-foreground">Loading...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-muted-foreground">Belum ada pesan. Mulai percakapan!</div>
        ) : (
          messages.map((message) => {
            const isOwn = message.sender_id === user?.id;
            const senderName = message.sender?.display_name || message.sender?.username || "User";
            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl p-3 ${
                    isOwn
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-muted rounded-bl-md"
                  }`}
                >
                  {isGroup && !isOwn && (
                    <p className="text-xs font-semibold mb-1 opacity-80">{senderName}</p>
                  )}
                  {message.image_url && (
                    <img src={message.image_url} alt="Chat image" className="rounded-lg mb-2 max-w-full" />
                  )}
                  {message.content !== "📷 Foto" && <p className="text-sm">{message.content}</p>}
                  <p className={`text-[10px] mt-1 ${isOwn ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                    {formatDistanceToNow(new Date(message.created_at), { addSuffix: true, locale: id })}
                  </p>
                </div>
              </motion.div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Image Preview */}
      {imagePreview && (
        <div className="px-4 py-2 border-t border-border/50">
          <div className="relative inline-block">
            <img src={imagePreview} alt="Preview" className="h-20 rounded-lg object-cover" />
            <button
              onClick={() => { setSelectedImage(null); setImagePreview(null); }}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-border/50">
        <div className="flex gap-2">
          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageSelect} className="hidden" />
          <Button variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()}>
            <Image className="h-5 w-5" />
          </Button>
          <Input
            placeholder="Ketik pesan..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            className="flex-1 bg-muted/50"
          />
          <Button
            variant="glow"
            size="icon"
            onClick={handleSend}
            disabled={(!newMessage.trim() && !selectedImage) || sending}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
