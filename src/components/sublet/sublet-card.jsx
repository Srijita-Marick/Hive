import Link from "next/link";

export default function SubletCard({ sublet }) {
  const imageUrl =
    sublet.image_urls && sublet.image_urls.length > 0
      ? sublet.image_urls[0]
      : null;

  return (
    <Link href={`/sublet/${sublet.id}`} className="group block">
      <div className="overflow-hidden rounded-3xl bg-white shadow-md transition duration-200 hover:-translate-y-1 hover:shadow-xl">
        <div className="relative">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={sublet.title}
              className="h-72 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-72 w-full items-center justify-center bg-slate-100 text-sm text-slate-500">
              No image available
            </div>
          )}
        </div>

        <div className="space-y-1 p-5">
          <h3 className="line-clamp-1 text-2xl font-semibold text-hive-navy">
            {sublet.title}
          </h3>

          {sublet.city && (
            <p className="text-base text-slate-500">{sublet.city}</p>
          )}

          {sublet.posted_by_name && (
            <p className="text-sm text-slate-500">
                  Posted by {sublet.posted_by_name}
            </p>
          )}

          <p className="text-3xl font-bold text-hive-navy">${sublet.price}</p>

          <p className="text-sm text-slate-400">
            {sublet.available_from || "N/A"} to {sublet.available_to || "N/A"}
          </p>
        </div>
      </div>
    </Link>
  );
}