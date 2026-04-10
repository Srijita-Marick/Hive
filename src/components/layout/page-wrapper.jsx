export function PageWrapper({ title: _title, children }) {
  return (
    <div className="mx-auto max-w-4xl px-5 py-6 pb-28 pb-safe md:pb-8">
      {children}
    </div>
  );
}
