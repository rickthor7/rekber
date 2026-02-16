import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Search, MessageCircle } from "lucide-react";
import { useSearchUsers } from "@/hooks/useChat";

interface NewChatDialogProps {
  onSelectUser: (userId: string) => void;
}

export const NewChatDialog = ({ onSelectUser }: NewChatDialogProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { results, searching, searchUsers } = useSearchUsers();

  const handleSearch = (val: string) => {
    setQuery(val);
    searchUsers(val);
  };

  const handleSelect = (userId: string) => {
    onSelectUser(userId);
    setOpen(false);
    setQuery("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Plus className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Chat Baru</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari username..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="max-h-64 overflow-y-auto space-y-1">
          {searching && <p className="text-sm text-muted-foreground text-center py-2">Mencari...</p>}
          {!searching && query && results.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-2">User tidak ditemukan</p>
          )}
          {results.map((u) => {
            const name = u.display_name || u.username || "User";
            return (
              <button
                key={u.user_id}
                onClick={() => handleSelect(u.user_id)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors text-left"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-primary-foreground text-sm">
                  {name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-sm">{name}</p>
                  {u.username && <p className="text-xs text-muted-foreground">@{u.username}</p>}
                </div>
                <MessageCircle className="ml-auto h-4 w-4 text-muted-foreground" />
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};
