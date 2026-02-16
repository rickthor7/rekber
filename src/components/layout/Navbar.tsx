import { Search, MessageCircle, User, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown";

interface NavbarProps {
  onMenuClick: () => void;
}

export const Navbar = ({ onMenuClick }: NavbarProps) => {
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 h-16 glass-card border-b border-border/50"
    >
      <div className="flex items-center justify-between h-full px-4 max-w-[1920px] mx-auto">
        {/* Left: Logo & Menu */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow" style={{ clipPath: 'polygon(15% 0%, 100% 0%, 85% 100%, 0% 100%)' }}>
              <span className="font-display text-primary-foreground text-lg">R</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="font-display text-lg gradient-text tracking-wider">REKBER</h1>
              <p className="text-[10px] text-secondary font-semibold -mt-1 tracking-widest">eFOOTBALL</p>
            </div>
          </Link>
        </div>

        {/* Center: Search */}
        <div className="flex-1 max-w-xl mx-4 hidden md:block">
          <div className={`relative transition-all duration-300 ${searchFocused ? 'scale-[1.02]' : ''}`}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari player, item, atau seller..."
              className="pl-10 bg-muted/50 border-border/50 focus:border-primary/50 focus:shadow-glow transition-all"
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          
          <Link to="/chat">
            <Button variant="ghost" size="icon" className="relative">
              <MessageCircle className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-[10px] font-bold rounded-full flex items-center justify-center">
                3
              </span>
            </Button>
          </Link>
          
          <NotificationDropdown />

          <Link to="/profile" className="ml-2 flex items-center gap-3 pl-4 border-l border-border/50">
            <div className="w-9 h-9 rounded-full bg-gradient-primary flex items-center justify-center cursor-pointer hover:shadow-glow transition-shadow">
              <User className="h-5 w-5 text-primary-foreground" />
            </div>
          </Link>
        </div>
      </div>
    </motion.nav>
  );
};
