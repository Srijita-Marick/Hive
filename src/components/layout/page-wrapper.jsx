export function PageWrapper({ title, children }) {
  return (
    <div className="mx-auto max-w-4xl p-4 pb-24 md:pb-4">
      {title && (
        <h1 className="mb-6 text-2xl font-serif font-bold tracking-tight text-hive-navy">
          {title}
        </h1>
      )}
      {children}
    </div>
  );
}
