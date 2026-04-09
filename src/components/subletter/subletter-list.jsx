import SubletterCard from "./subletter-card";
import EmptyState from "./empty-state";

export default function SubletterList({ subletters }) {
  if (!subletters.length) {
    return <EmptyState message="No subletters added yet." />;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {subletters.map((subletter) => (
        <SubletterCard key={subletter.id} subletter={subletter} />
      ))}
    </div>
  );
}