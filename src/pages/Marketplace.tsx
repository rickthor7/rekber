import { MainLayout } from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import { Filter, Search, Grid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PostCard, PostData } from "@/components/post/PostCard";
import postImage1 from "@/assets/post-image-1.jpg";
import postImage2 from "@/assets/post-image-2.jpg";
import { useState } from "react";

const categories = [
  { id: "all", label: "Semua" },
  { id: "accounts", label: "Akun" },
  { id: "coins", label: "Coins/GP" },
  { id: "players", label: "Player" },
  { id: "services", label: "Jasa" },
];

const mockPosts: PostData[] = [
  {
    id: "1",
    type: "WTS",
    author: {
      name: "ProTrader_ID",
      avatar: "P",
      rating: 4.9,
      isVerified: true,
    },
    content: "Jual akun eFootball dengan koleksi lengkap! Banyak player legend.",
    image: postImage1,
    price: "Rp 500.000",
    item: "Akun eFootball (Legend)",
    likes: 24,
    comments: 8,
    shares: 3,
    createdAt: "2 jam lalu",
  },
  {
    id: "2",
    type: "WTB",
    author: {
      name: "GameMaster99",
      avatar: "G",
      rating: 4.8,
      isVerified: true,
    },
    content: "Butuh GP 500jt untuk build team.",
    image: postImage2,
    price: "Rp 150.000",
    item: "GP 500.000.000",
    likes: 12,
    comments: 5,
    shares: 1,
    createdAt: "4 jam lalu",
  },
];

const Marketplace = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
        >
          <div>
            <h1 className="font-display text-2xl font-bold gradient-text">Marketplace</h1>
            <p className="text-muted-foreground text-sm">Temukan item eFootball terbaik</p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="icon"
              onClick={() => setViewMode("grid")}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="icon"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>

        {/* Search & Filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl p-4"
        >
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari item, akun, atau jasa..."
                className="pl-10 bg-muted/50"
              />
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>

          {/* Categories */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <Button
                key={cat.id}
                variant={activeCategory === cat.id ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveCategory(cat.id)}
                className="flex-shrink-0"
              >
                {cat.label}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Results */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Menampilkan <span className="text-foreground font-medium">24</span> hasil
            </p>
            <div className="flex items-center gap-2">
              <Badge variant="wts">WTS: 18</Badge>
              <Badge variant="wtb">WTB: 6</Badge>
            </div>
          </div>

          {mockPosts.map((post, index) => (
            <PostCard key={post.id} post={post} index={index} />
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default Marketplace;
