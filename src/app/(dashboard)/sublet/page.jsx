import Link from "next/link";

export default function SubletPage() {
  return (
    <div>
      <h1>Sublet Listings</h1>
      <p>View all available sublets here.</p>

      <Link href="/sublet/create">
        <button>Create New Sublet</button>
      </Link>
    </div>
  );
}