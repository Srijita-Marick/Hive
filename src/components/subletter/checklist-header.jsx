import AddTaskForm from "./add-task-form";
import ReleaseDateForm from "./release-date-form";

export default function ChecklistHeader({
  subletterName,
  checklistId,
  releaseDate,
  isPrimaryTenant,
  subletterRecordId,
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="font-serif text-4xl font-bold text-hive-navy">
          Move Out Checklist
        </h1>
        <p className="mt-1 text-sm text-hive-slate">
          {isPrimaryTenant
            ? `Manage move-out tasks for ${subletterName}.`
            : "Complete these tasks before moving out."}
        </p>
        {releaseDate && (
          <p className="mt-2 text-sm font-medium text-hive-navy">
            Release date:{" "}
            {new Date(releaseDate).toLocaleDateString("en-CA", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        )}
      </div>

      {isPrimaryTenant && (
        <div className="flex flex-wrap gap-3">
          <ReleaseDateForm checklistId={checklistId} />
          <AddTaskForm
            checklistId={checklistId}
            subletterRecordId={subletterRecordId}
          />
        </div>
      )}
    </div>
  );
}