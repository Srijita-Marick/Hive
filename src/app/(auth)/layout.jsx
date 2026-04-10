import Link from "next/link";

export default function AuthLayout({ children }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fbf9f2] px-4">
      {/* Decorative blobs — same style as landing hero */}
      <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#f59e0b]/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-20 h-72 w-72 rounded-full bg-[#8ab0ff]/20 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-serif text-4xl font-bold tracking-tight text-[#1d1c13]"
          >
            Hive
            <span className="h-2 w-2 rounded-full bg-[#3b82f6]" />
          </Link>
          <p className="mt-2 text-sm text-[#534434]">
            Roommate life, made simple.
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
