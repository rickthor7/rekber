import { Home, Store, MessageCircle, Shield, User, Settings, LogOut, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "react-router-dom";

interface SidebarItem {
  icon: React.ElementType;
  label: string;
  href: string;
  badge?: number;
}

const menuItems: SidebarItem[] = [
  { icon: Home, label: "Beranda", href: "/" },
  { icon: Store, label: "Marketplace", href: "/marketplace" },
  { icon: MessageCircle, label: "Chat", href: "/chat", badge: 3 },
  { icon: Shield, label: "Rekber", href: "/rekber", badge: 1 },
  { icon: TrendingUp, label: "Trending", href: "/trending" },
  { icon: User, label: "Profil", href: "/profile" },
];

const bottomItems: SidebarItem[] = [
  { icon: Settings, label: "Pengaturan", href: "/settings" },
  { icon: LogOut, label: "Keluar", href: "/auth" },
];

interface LeftSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LeftSidebar = ({ isOpen, onClose }: LeftSidebarProps) => {
  const location = useLocation();

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-16 bottom-0 w-[280px] z-50 lg:z-30",
          "glass-card border-r border-border/50 p-4",
          "flex flex-col transition-transform duration-300",
          "lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Main Menu */}
        <nav className="flex-1 space-y-1">
          {menuItems.map((item, index) => {
            const isActive = location.pathname === item.href;
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  to={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                    "hover:bg-muted group cursor-pointer",
                    isActive && "bg-primary/10 text-primary neon-border"
                  )}
                >
                  <item.icon
                    className={cn(
                      "h-5 w-5 transition-colors",
                      isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                    )}
                  />
                  <span
                    className={cn(
                      "font-medium flex-1",
                      isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </span>
                  {item.badge && (
                    <span className="px-2 py-0.5 text-xs font-bold bg-primary text-primary-foreground rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Rekber Stats Card */}
        <div className="my-4 p-4 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="font-display text-sm text-primary">REKBER STATS</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div>
              <p className="text-lg font-bold text-foreground">127</p>
              <p className="text-xs text-muted-foreground">Transaksi</p>
            </div>
            <div>
              <p className="text-lg font-bold text-success">98%</p>
              <p className="text-xs text-muted-foreground">Sukses</p>
            </div>
          </div>
        </div>

        {/* Bottom Menu */}
        <nav className="space-y-1 pt-4 border-t border-border/50">
          {bottomItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
            >
              <item.icon className="h-5 w-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
};
