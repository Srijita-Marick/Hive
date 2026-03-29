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

}