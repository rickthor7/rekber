import { MainLayout } from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import { Shield, Clock, CheckCircle2, AlertCircle, ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Transaction {
  id: string;
  item: string;
  price: string;
  buyer: { name: string; avatar: string };
  seller: { name: string; avatar: string };
  status: "pending" | "paid" | "delivered" | "completed";
  createdAt: string;
  fee: string;
}

const mockTransactions: Transaction[] = [
  {
    id: "TRX001",
    item: "Akun eFootball (Legend)",
    price: "Rp 500.000",
    buyer: { name: "GameMaster99", avatar: "G" },
    seller: { name: "ProTrader_ID", avatar: "P" },
    status: "paid",
    createdAt: "2 jam lalu",
    fee: "Rp 5.000",
  },
  {
    id: "TRX002",
    item: "GP 500.000.000",
    price: "Rp 150.000",
    buyer: { name: "User123", avatar: "U" },
    seller: { name: "CoinDealer", avatar: "C" },
    status: "pending",
    createdAt: "5 jam lalu",
    fee: "Rp 3.000",
  },
  {
    id: "TRX003",
    item: "Jasa Joki Master",
    price: "Rp 75.000",
    buyer: { name: "NewPlayer", avatar: "N" },
    seller: { name: "FootballKing", avatar: "F" },
    status: "completed",
    createdAt: "1 hari lalu",
    fee: "Rp 2.000",
  },
];

const statusConfig = {
  pending: { label: "Menunggu Pembayaran", icon: Clock, variant: "pending" as const },
  paid: { label: "Dibayar", icon: CheckCircle2, variant: "paid" as const },
  delivered: { label: "Barang Dikirim", icon: ArrowRight, variant: "delivered" as const },
  completed: { label: "Selesai", icon: CheckCircle2, variant: "completed" as const },
};

const Rekber = () => {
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
            <h1 className="font-display text-2xl font-bold gradient-text flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              Rekber
            </h1>
            <p className="text-muted-foreground text-sm">Transaksi aman dengan sistem escrow</p>
          </div>
          
          <Button variant="glow">
            <Plus className="h-4 w-4 mr-2" />
            Buat Transaksi
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { label: "Total Transaksi", value: "127", icon: Shield },
            { label: "Sedang Proses", value: "3", icon: Clock },
            { label: "Selesai", value: "124", icon: CheckCircle2 },
            { label: "Dispute", value: "0", icon: AlertCircle },
          ].map((stat, index) => (
            <div
              key={stat.label}
              className="glass-card rounded-xl p-4 text-center hover-lift"
            >
              <stat.icon className="h-5 w-5 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <h2 className="font-semibold">Transaksi Aktif</h2>
          
          {mockTransactions.map((tx, index) => {
            const status = statusConfig[tx.status];
            const StatusIcon = status.icon;
            
            return (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-xl p-4 hover-lift cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-muted-foreground">
                        #{tx.id}
                      </span>
                      <Badge variant={status.variant}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {status.label}
                      </Badge>
                    </div>
                    <h3 className="font-semibold">{tx.item}</h3>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-success">{tx.price}</p>
                    <p className="text-xs text-muted-foreground">Fee: {tx.fee}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <div className="flex items-center gap-4">
                    {/* Buyer */}
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-secondary/30 flex items-center justify-center text-secondary text-sm font-bold">
                        {tx.buyer.avatar}
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Buyer</p>
                        <p className="text-sm font-medium">{tx.buyer.name}</p>
                      </div>
                    </div>

                    <ArrowRight className="h-4 w-4 text-muted-foreground" />

                    {/* Seller */}
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-success/30 flex items-center justify-center text-success text-sm font-bold">
                        {tx.seller.avatar}
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Seller</p>
                        <p className="text-sm font-medium">{tx.seller.name}</p>
                      </div>
                    </div>
                  </div>

                  <span className="text-xs text-muted-foreground">{tx.createdAt}</span>
                </div>

                {/* Action Buttons based on status */}
                {tx.status === "pending" && (
                  <div className="mt-4 pt-3 border-t border-border/50">
                    <Button variant="glow" size="sm" className="w-full">
                      Bayar Sekarang
                    </Button>
                  </div>
                )}
                
                {tx.status === "paid" && (
                  <div className="mt-4 pt-3 border-t border-border/50 flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Chat Seller
                    </Button>
                    <Button variant="success" size="sm" className="flex-1">
                      Konfirmasi Terima
                    </Button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {/* How it Works */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-xl p-6"
        >
          <h2 className="font-display font-semibold mb-4 text-center">Cara Kerja Rekber</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { step: "1", title: "Buat Transaksi", desc: "Buyer & Seller setuju deal" },
              { step: "2", title: "Buyer Bayar", desc: "Dana ditahan sistem" },
              { step: "3", title: "Seller Kirim", desc: "Item dikirim ke buyer" },
              { step: "4", title: "Konfirmasi", desc: "Ketik 'done' → dana release" },
            ].map((step) => (
              <div key={step.step} className="text-center">
                <div className="w-10 h-10 rounded-full bg-gradient-primary mx-auto mb-2 flex items-center justify-center font-display font-bold text-primary-foreground">
                  {step.step}
                </div>
                <h3 className="font-semibold text-sm">{step.title}</h3>
                <p className="text-xs text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default Rekber;
