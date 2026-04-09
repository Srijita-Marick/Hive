import AddTaskForm from "./add-task-form";
import ReleaseDateForm from "./release-date-form";

export default function ChecklistHeader({ subletterName, checklistId }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="font-serif text-4xl font-bold text-hive-navy">
          Move Out Checklist
        </h1>
        <p className="mt-1 text-sm text-hive-slate">
          Manage tasks for {subletterName}.
        </p>
      </div>

      <div className="flex gap-3">
        <ReleaseDateForm />
        <AddTaskForm checklistId={checklistId} />
      </div>
    </div>
  );
}