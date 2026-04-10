import SubletterCard from "./subletter-card";
import EmptyState from "./empty-state";

export default function SubletterList({ subletters }) {
  if (!subletters.length) {
    return <EmptyState message="No subletters added yet." />;
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-bold tracking-tight text-hive-navy">
          Subletters
        </h2>
        <p className="text-sm text-hive-slate">
          Manage the people currently connected to your space.
        </p>
      </div>

      <div className="space-y-4">
        {subletters.map((subletter) => (
          <div key={subletter.id}>
            <SubletterCard subletter={subletter} />
          </div>
        ))}
      </div>
    </div>
  );
}