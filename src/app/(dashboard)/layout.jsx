import { Navbar } from "@/components/layout/navbar";
import { MobileHeader } from "@/components/layout/mobile-header";
import { OfflineBanner } from "@/components/ui/offline-banner";

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-honeycomb">
      <Navbar />
      <MobileHeader />
      <OfflineBanner />
      <main className="pt-[72px] lg:pt-[64px]">{children}</main>
    </div>
  );
}
