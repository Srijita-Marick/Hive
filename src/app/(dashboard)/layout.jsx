import { Navbar } from "@/components/layout/navbar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileHeader } from "@/components/layout/mobile-header";

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-hive-cream">
      <Navbar />
      <MobileHeader />
      <main>{children}</main>
      <BottomNav />
    </div>
  );
}
