import { revalidatePath } from "next/cache";
import { createCalendarEventSchema} from "@/lib/validators";
import { getAuthenticatedUser, requireGroupMember } from "@/lib/auth";

export async function createEvent(formData) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const result = createCalendarEventSchema.safeParse({
    name:formData.get("name"),
    description: formData.get("description"),
    
  });

}