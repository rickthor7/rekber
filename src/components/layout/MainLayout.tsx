import { useState } from "react";
import { Navbar } from "./Navbar";
import { LeftSidebar } from "./LeftSidebar";
import { RightSidebar } from "./RightSidebar";

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <LeftSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <RightSidebar />
      
      {/* Main Content */}
      <main className="pt-16 lg:pl-[280px] xl:pr-[300px]">
        <div className="max-w-3xl mx-auto p-4 lg:p-6">
          {children}
        </div>
      </main>
    </div>
  );
};
