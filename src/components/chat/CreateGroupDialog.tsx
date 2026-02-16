import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Users, Search, X } from "lucide-react";
import { useSearchUsers } from "@/hooks/useChat";

interface CreateGroupDialogProps {
  onCreateGroup: (name: string, memberIds: string[]) => void;
}

export const CreateGroupDialog = ({ onCreateGroup }: CreateGroupDialogProps) => {
  const [open, setOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<{ user_id: string; name: string }[]>([]);
  const { results, searching, searchUsers } = useSearchUsers();

  const handleSearch = (val: string) => {
    setQuery(val);
    searchUsers(val);
  };

  const toggleMember = (userId: string, name: string) => {
    setSelected((prev) =>
      prev.find((s) => s.user_id === userId)
        ? prev.filter((s) => s.user_id !== userId)
        : [...prev, { user_id: userId, name }]
    );
  };

  const handleCreate = () => {
    if (!groupName.trim() || selected.length === 0) return;
    onCreateGroup(groupName, selected.map((s) => s.user_id));
    setOpen(false);
    setGroupName("");
    setSelected([]);
    setQuery("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Users className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Buat Grup Chat</DialogTitle>
        </DialogHeader>
        <Input
          placeholder="Nama grup..."
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
        />

        {/* Selected members */}
        {selected.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selected.map((s) => (
              <span
                key={s.user_id}
                className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium"
              >
                {s.name}
                <button onClick={() => toggleMember(s.user_id, s.name)}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari anggota..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="max-h-48 overflow-y-auto space-y-1">
          {searching && <p className="text-sm text-muted-foreground text-center py-2">Mencari...</p>}
          {results.map((u) => {
            const name = u.display_name || u.username || "User";
            const isSelected = selected.some((s) => s.user_id === u.user_id);
            return (
              <button
                key={u.user_id}
                onClick={() => toggleMember(u.user_id, name)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left ${
                  isSelected ? "bg-primary/10" : "hover:bg-muted"
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-primary-foreground text-xs">
                  {name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium">{name}</span>
                {isSelected && <span className="ml-auto text-primary text-xs">✓</span>}
              </button>
            );
          })}
        </div>

        <Button onClick={handleCreate} disabled={!groupName.trim() || selected.length === 0} className="w-full">
          Buat Grup ({selected.length} anggota)
        </Button>
      </DialogContent>
    </Dialog>
  );
};
