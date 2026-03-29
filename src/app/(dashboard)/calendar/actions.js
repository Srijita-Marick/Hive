import { revalidatePath } from "next/cache";
import { createCalendarEventSchema} from "@/lib/validators";
import { getAuthenticatedUser, requireGroupMember } from "@/lib/auth";

export async function createEvent(formData) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const result = createCalendarEventSchema.safeParse({
    name:formData.get("name"),
    description: formData.get("description"),
    start_date: Date(formData.get("start_date")),
    end_date: Date(formData.get("end_date")),
    start_time: formData.get("start_time") || undefined,
    end_time: formData.get("end_time") || undefined,
    recurrence: formData.get("recurrence") || undefined,
    tag_id: formData.get("tag_id"),
    sharedWith: formData.getAll("sharedWith") || "all"
  });
  if (!result.success) return { error: result.error.issues[0].message };

  // Insert the new event
const { data: event, error: eventError } = await auth.supabase
  .from("calendar_events")
  .insert({
    group_id: auth.profile.group_id,          // the group the event belongs to
    created_by: auth.user.id,                // who created it
    name: result.data.name,
    description: result.data.description,
    start_date: result.data.start_date,
    end_date: result.data.end_date,
    start_time: result.data.start_time || null,
    end_time: result.data.end_time || null,
    recurrence: result.data.recurrence || null,
    tag_id: result.data.tag_id,
  })
  .select()
  .single();
    if (eventError) return { error: eventError.message }
}