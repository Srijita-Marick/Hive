export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-hive-cream px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-serif font-bold text-hive-navy">Hive</h1>
          <p className="mt-1 text-sm text-hive-slate">Roommate management, simplified</p>
        </div>
        {children}
      </div>
    </div>
  );
}
