"use server";

import { revalidatePath } from "next/cache";
import { createChoreSchema } from "@/lib/validators";
import { getAuthenticatedUser, requireGroupMember } from "@/lib/auth";
import { sendChoreAssignedEmail } from "@/lib/emails/chore-assigned";

async function postGroupChoreMessage(supabase, groupId, senderId, content) {
  const { data: groupChat } = await supabase
    .from("conversations")
    .select("id")
    .eq("group_id", groupId)
    .eq("type", "group")
    .order("id", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!groupChat?.id) return;

  await supabase.from("messages").insert({
    conversation_id: groupChat.id,
    sender_id: senderId,
    content,
  });
}

async function getOrCreateChoreTag(supabase, auth) {
  const { data: existingTag } = await supabase
    .from("calendar_tags")
    .select("id")
    .eq("group_id", auth.profile.group_id)
    .eq("name", "Chore")
    .maybeSingle();

  if (existingTag?.id) return existingTag.id;

  const { data: newTag, error: tagError } = await supabase
    .from("calendar_tags")
    .insert({
      group_id: auth.profile.group_id,
      created_by: auth.user.id,
      name: "Chore",
      colour: "#F59E0B",
    })
    .select("id")
    .single();

  if (tagError || !newTag) {
    console.error("[chore tag create error]", tagError);
    return null;
  }

  return newTag.id;
}

async function createCalendarEventForChore(supabase, auth, chore) {
  if (!chore.due_date) return;

  const { data: existing, error: existingError } = await supabase
    .from("calendar_events")
    .select("id")
    .eq("chore_id", chore.id)
    .maybeSingle();

  if (existingError) {
    console.error("[calendar existing lookup error]", existingError);
    return;
  }

  if (existing?.id) return;

  const tagId = await getOrCreateChoreTag(supabase, auth);
  if (!tagId) return;

  const { data: event, error: eventError } = await supabase
    .from("calendar_events")
    .insert({
      group_id: auth.profile.group_id,
      created_by: auth.user.id,
      name: `Chore: ${chore.title}`,
      description: chore.description || null,
      start_date: chore.due_date,
      end_date: chore.due_date,
      start_time: null,
      end_time: null,
      recurrence: null,
      tag_id: tagId,
      chore_id: chore.id,
    })
    .select()
    .single();

  if (eventError || !event) {
    console.error("[calendar event insert error]", eventError);
    return;
  }

  const { data: members, error: membersError } = await supabase
    .from("group_members")
    .select("user_id")
    .eq("group_id", auth.profile.group_id);

  if (membersError) {
    console.error("[calendar visibility members error]", membersError);
    return;
  }

  if (!members?.length) return;

  const { error: visibilityError } = await supabase
    .from("calendar_event_visibility")
    .insert(
      members.map((m) => ({
        event_id: event.id,
        user_id: m.user_id,
      }))
    );

  if (visibilityError) {
    console.error("[calendar visibility insert error]", visibilityError);
  }
}

async function syncCalendarEventForChore(supabase, auth, chore) {
  const { data: existing } = await supabase
    .from("calendar_events")
    .select("id")
    .eq("chore_id", chore.id)
    .maybeSingle();

  if (!chore.due_date) {
    if (existing?.id) {
      await supabase.from("calendar_events").delete().eq("id", existing.id);
    }
    return;
  }

  const tagId = await getOrCreateChoreTag(supabase, auth);
  if (!tagId) return;

  if (existing?.id) {
    await supabase
      .from("calendar_events")
      .update({
        name: `Chore: ${chore.title}`,
        description: chore.description || null,
        start_date: chore.due_date,
        end_date: chore.due_date,
        tag_id: tagId,
      })
      .eq("id", existing.id);
    return;
  }
  await createCalendarEventForChore(supabase, auth, chore);
}

export async function createChore(formData) {
  const auth = await requireGroupMember("group_id, full_name, email");
  if (auth.error) return auth;

  const result = createChoreSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    assignedTo: formData.get("assignedTo") || undefined,
    dueDate: formData.get("dueDate") || undefined,
  });

  if (!result.success) return { error: result.error.issues[0].message };

  const { data: chore, error } = await auth.supabase
    .from("chores")
    .insert({
      group_id: auth.profile.group_id,
      title: result.data.title,
      description: result.data.description || null,
      assigned_to: result.data.assignedTo || null,
      created_by: auth.user.id,
      due_date: result.data.dueDate || null,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  await createCalendarEventForChore(auth.supabase, auth, chore);

  const creatorName =
    auth.profile.full_name || auth.profile.email || "Someone";

  let assignmentText = "unassigned";
  if (result.data.assignedTo) {
    const { data: assignee } = await auth.supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", result.data.assignedTo)
      .single();

    if (assignee) {
      assignmentText = assignee.full_name || assignee.email || "someone";

      await sendChoreAssignedEmail({
        assigneeName: assignee.full_name,
        assigneeEmail: assignee.email,
        choreTitle: result.data.title,
        choreDescription: result.data.description || null,
        dueDate: result.data.dueDate || null,
      });
    }
  }

  await postGroupChoreMessage(
    auth.supabase,
    auth.profile.group_id,
    auth.user.id,
    `${creatorName} created chore "${chore.title}" and assigned it to ${assignmentText}${chore.due_date ? `, due ${chore.due_date}` : ""}.`
  );

  revalidatePath("/chores");
  revalidatePath("/home");
  revalidatePath("/calendar");
  revalidatePath("/chat");
  return { success: true };
}

export async function updateChore(choreId, updates) {
  const auth = await getAuthenticatedUser("group_id, full_name, email");
  if (auth.error) return auth;

  const { data: beforeChore } = await auth.supabase
    .from("chores")
    .select("*")
    .eq("id", choreId)
    .single();

  const { error } = await auth.supabase
    .from("chores")
    .update(updates)
    .eq("id", choreId);

  if (error) return { error: error.message };

  const { data: chore } = await auth.supabase
    .from("chores")
    .select("*")
    .eq("id", choreId)
    .single();

  if (!chore) return { error: "Chore not found after update" };

  await syncCalendarEventForChore(auth.supabase, auth, chore);

  if (updates.assigned_to) {
    const { data: assignee } = await auth.supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", updates.assigned_to)
      .single();

    if (assignee) {
      await sendChoreAssignedEmail({
        assigneeName: assignee.full_name,
        assigneeEmail: assignee.email,
        choreTitle: chore.title,
        choreDescription: chore.description,
        dueDate: chore.due_date,
      });

      const actorName =
        auth.profile.full_name || auth.profile.email || "Someone";

      await postGroupChoreMessage(
        auth.supabase,
        auth.profile.group_id,
        auth.user.id,
        `${actorName} assigned chore "${chore.title}" to ${assignee.full_name || assignee.email}.`
      );
    }
  }

  if (
    beforeChore?.status !== chore.status &&
    chore.status === "completed"
  ) {
    const actorName =
      auth.profile.full_name || auth.profile.email || "Someone";

    await postGroupChoreMessage(
      auth.supabase,
      auth.profile.group_id,
      auth.user.id,
      `${actorName} completed chore "${chore.title}".`
    );
  }

  revalidatePath("/chores");
  revalidatePath("/home");
  revalidatePath("/calendar");
  revalidatePath("/chat");
  return { success: true };
}

export async function deleteChore(choreId) {
  const auth = await getAuthenticatedUser("group_id, full_name, email");
  if (auth.error) return auth;

  const { data: chore } = await auth.supabase
    .from("chores")
    .select("title")
    .eq("id", choreId)
    .single();

  const { error } = await auth.supabase
    .from("chores")
    .delete()
    .eq("id", choreId)
    .eq("created_by", auth.user.id);

  if (error) return { error: error.message };

  const actorName =
    auth.profile.full_name || auth.profile.email || "Someone";

  if (chore?.title) {
    await postGroupChoreMessage(
      auth.supabase,
      auth.profile.group_id,
      auth.user.id,
      `${actorName} deleted chore "${chore.title}".`
    );
  }

  revalidatePath("/chores");
  revalidatePath("/home");
  revalidatePath("/calendar");
  revalidatePath("/chat");
  return { success: true };
}