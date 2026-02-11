import { Navbar } from "@/components/layout/navbar";
import { MobileHeader } from "@/components/layout/mobile-header";

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-honeycomb">
      <Navbar />
      <MobileHeader />
      <main>{children}</main>
    </div>
  );
}
