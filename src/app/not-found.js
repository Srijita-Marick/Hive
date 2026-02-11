import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-hive-cream">
      <h1 className="text-6xl font-serif font-bold text-hive-navy">404</h1>
      <p className="mt-2 text-lg text-hive-slate">Page not found</p>
      <Link href="/" className="mt-6">
        <Button className="bg-hive-honey text-white hover:bg-hive-amber">
          Go home
        </Button>
      </Link>
    </div>
  );
}
