import { motion } from "framer-motion";
import { Star, Shield, Verified } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Seller {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  transactions: number;
  isOnline: boolean;
  isVerified: boolean;
}

const onlineSellers: Seller[] = [
  {
    id: "1",
    name: "ProTrader_ID",
    avatar: "P",
    rating: 4.9,
    transactions: 234,
    isOnline: true,
    isVerified: true,
  },
  {
    id: "2",
    name: "GameMaster99",
    avatar: "G",
    rating: 4.8,
    transactions: 189,
    isOnline: true,
    isVerified: true,
  },
  {
    id: "3",
    name: "FootballKing",
    avatar: "F",
    rating: 4.7,
    transactions: 156,
    isOnline: true,
    isVerified: false,
  },
  {
    id: "4",
    name: "CoinDealer",
    avatar: "C",
    rating: 4.6,
    transactions: 98,
    isOnline: false,
    isVerified: true,
  },
];

export const RightSidebar = () => {
  return (
    <motion.aside
      initial={{ x: 50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="hidden xl:block fixed right-0 top-16 bottom-0 w-[300px] p-4 overflow-y-auto"
    >
      {/* Online Sellers */}
      <div className="glass-card rounded-2xl p-4 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-sm">Seller Online</h3>
          <span className="text-xs text-muted-foreground">
            {onlineSellers.filter(s => s.isOnline).length} online
          </span>
        </div>

        <div className="space-y-3">
          {onlineSellers.map((seller, index) => (
            <motion.div
              key={seller.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer group"
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-primary-foreground">
                  {seller.avatar}
                </div>
                <div
                  className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-card ${
                    seller.isOnline ? "status-online" : "status-offline"
                  }`}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-medium text-sm truncate">{seller.name}</span>
                  {seller.isVerified && (
                    <Verified className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-0.5">
                    <Star className="h-3 w-3 text-warning fill-warning" />
                    <span>{seller.rating}</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-0.5">
                    <Shield className="h-3 w-3" />
                    <span>{seller.transactions}</span>
                  </div>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="opacity-0 group-hover:opacity-100 transition-opacity text-xs h-7"
              >
                Chat
              </Button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-card rounded-2xl p-4">
        <h3 className="font-display font-semibold text-sm mb-4">Aksi Cepat</h3>
        <div className="space-y-2">
          <Button variant="glow" className="w-full justify-start">
            <Shield className="h-4 w-4 mr-2" />
            Buat Rekber Baru
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <Star className="h-4 w-4 mr-2" />
            Jadi Seller Verified
          </Button>
        </div>
      </div>

      {/* Promo Banner */}
      <div className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/30 border border-primary/20">
        <p className="font-display text-xs text-primary mb-1">PROMO KHUSUS</p>
        <p className="text-sm font-medium mb-2">Gratis biaya admin untuk 5 transaksi pertama!</p>
        <Button size="sm" variant="glow" className="w-full">
          Klaim Sekarang
        </Button>
      </div>
    </motion.aside>
  );
};
