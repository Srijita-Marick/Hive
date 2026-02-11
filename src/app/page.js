import Link from "next/link";
import { DollarSign, CheckSquare, Calendar, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: DollarSign,
    title: "Split Expenses",
    description: "Track shared costs and settle up easily",
  },
  {
    icon: CheckSquare,
    title: "Manage Chores",
    description: "Assign and track household tasks",
  },
  {
    icon: Calendar,
    title: "Shared Calendar",
    description: "Coordinate schedules and events",
  },
  {
    icon: Users,
    title: "Group Living",
    description: "Invite roommates and manage your home",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-hive-cream">
      <header className="flex items-center justify-between px-6 py-4">
        <span className="text-2xl font-serif font-bold text-hive-navy">Hive</span>
        <Link href="/login">
          <Button variant="outline" className="border-hive-navy text-hive-navy hover:bg-hive-navy hover:text-white">
            Sign in
          </Button>
        </Link>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="text-5xl font-serif font-bold tracking-tight text-hive-navy">
          Roommate life,<br />made simple
        </h1>
        <p className="mx-auto mt-6 max-w-lg text-lg text-hive-slate">
          Hive helps you split expenses, manage chores, and coordinate with your roommates — all in one place.
        </p>
        <Link href="/login" className="mt-8 inline-block">
          <Button size="lg" className="bg-hive-honey text-white hover:bg-hive-amber">
            Get started
          </Button>
        </Link>

        <div className="mt-20 grid gap-8 sm:grid-cols-2">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-lg border bg-white p-6 text-left shadow-sm"
            >
              <div className="mb-3 inline-flex rounded-md bg-hive-wax p-2">
                <Icon className="h-5 w-5 text-hive-amber" />
              </div>
              <h3 className="font-semibold text-hive-navy">{title}</h3>
              <p className="mt-1 text-sm text-hive-slate">{description}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
