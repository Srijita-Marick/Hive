"use server"
import { revalidatePath } from "next/cache";
import { createCalendarEventSchema, createTagSchema} from "@/lib/validators";
import { getAuthenticatedUser, requireGroupMember } from "@/lib/auth";
import { eventOccurrences,} from "./util_functions";

function getDisplayName(profile) {
  return (
    profile?.full_name?.trim() ||
    profile?.email?.split("@")[0] ||
    "Unnamed user"
  );
}

export async function getUser(){
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;
  return auth.user.id;
}
export async function haveGroup(){
       const auth = await requireGroupMember(); // calls the existing function

   if (auth.error) return false; 
  return !!auth; 
}

export async function fetchUsers(){
    const auth = await getAuthenticatedUser();
  
    const { data: profile, error: profileError } = await auth.supabase
      .from("profiles")
      .select("group_id")
      .eq("id", auth.user.id)
      .single();
    if (profileError) throw profileError;
  // get members of the group
  const { data: members, error: membersError } = await auth.supabase
    .from("group_members")
    .select("user_id, profiles(full_name, email)") // assumes FK called 'profiles'
    .eq("group_id", profile.group_id);
  if (membersError) throw membersError;
  return {data: members};
}

export async function createEvent(formData) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;
  const recurrenceValue = formData.get("recurrence");
  const recurrence = recurrenceValue === "" ? null : recurrenceValue;
  const start_timeValue = formData.get("start_time");
  const start_time = start_timeValue === "" ? null : start_timeValue;
  const end_timeValue = formData.get("end_time");
  const end_time = end_timeValue === "" ? null : end_timeValue;
  const result = createCalendarEventSchema.safeParse({
    name:formData.get("name"),
    description: formData.get("description") ?? null,
    start_date: new Date(formData.get("start_date")),
    end_date: new Date(formData.get("end_date")),
    start_time: start_time,
    end_time: end_time,
    recurrence: recurrence,
    tag_id: formData.get("tag_id"),
    sharedWith: formData.getAll("sharedWith"),
  });
  if (!result.success) return { error: result.error.issues[0].message };

const { data: event, error: eventError } = await auth.supabase
  .from("calendar_events")
  .insert({
    group_id: auth.profile.group_id,
    created_by: auth.user.id,
    name: result.data.name,
    description: result.data.description ?? null,
    start_date: result.data.start_date,
    end_date: result.data.end_date,
    start_time: result.data.start_time ?? null,
    end_time: result.data.end_time ?? null,
    recurrence: result.data.recurrence ?? null,
    tag_id: result.data.tag_id,
  })
  .select()
  .single();
if (eventError) return { error: eventError.message };
let userIds = [];
const sharedWith = result.data.sharedWith;
// Look for "all" anywhere in the array
if (sharedWith.includes("all")) {
    const { data: members, error: membersError } = await auth.supabase
      .from("group_members")
      .select("user_id")
      .eq("group_id", auth.profile.group_id);

    if (membersError) return { error: membersError.message };
    userIds = members.map(m => m.user_id);
    
} else {
    userIds = sharedWith;
}

  if (userIds.length > 0) {
    const { error: visibilityError } = await auth.supabase
      .from("calendar_event_visibility")
      .insert(userIds.map((user_id) => ({ event_id: event.id, user_id })));

    if (visibilityError) return { error: visibilityError.message };
  }

  revalidatePath("/calendar");
  revalidatePath("/home");
  return { success: true, event };
}

export async function fetchVisibleTo(event_id){
  const auth = await getAuthenticatedUser();
  const { data: visibilityData = [], error: visibilityError } = await auth.supabase
    .from("calendar_event_visibility")
    .select("event_id, user_id")
    .eq("event_id", event_id);
  if (visibilityError) return { error: visibilityError.message };
  let all_members = (await fetchUsers()).data;
  if(all_members.length === visibilityData.length) return "all"
   const visibleUsers = all_members
      .filter((member) => visibilityData.some(v => v.user_id === member.user_id))
      .map((member) => ({
        user_id: member.user_id,
        full_name: getDisplayName(member.profiles),
  }));
    return visibleUsers;
}

export async function fetchMonthlyEvents(year, month) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return { error: auth.error.message };

const { data: visibilityData = [], error: visibilityError } = await auth.supabase
    .from("calendar_event_visibility")
    .select("event_id, user_id")
    .eq("user_id", auth.user.id);
 if (visibilityError) return { error: visibilityError.message };
  const eventIds = visibilityData.map(v => v.event_id);
  const { data: events, error: eventError } = await auth.supabase
    .from("calendar_events")
    .select("*")
    .in("id", eventIds);
 
  if (eventError) return { error: eventError.message };
  const eventsInMonth = events.filter(event => {
    const occurrences = eventOccurrences(event, month, year); // returns array of Dates
    return occurrences.some(date => date.getMonth() === month && date.getFullYear() === year);
  });
  return { data: eventsInMonth };
}
export async function deleteEvent(eventId) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const { error } = await auth.supabase
    .from("calendar_events")
    .delete()
    .eq("id", eventId)
    .eq("created_by", auth.user.id);

  if (error) return { error: error.message };

  revalidatePath("/calendar");
  revalidatePath("/home");
  return { success: true };
}

export async function createTag(formData) {
    const auth = await requireGroupMember();
    if (auth.error) return auth;
    const result = createTagSchema.safeParse({
        name:formData.get("name"),
        colour:formData.get("colour"),
    });
    if (!result.success) return { error: result.error.issues[0].message };
    const { data: tag, error: tagError } = await auth.supabase
    .from("calendar_tags")
    .insert({
        group_id: auth.profile.group_id,
        created_by: auth.user.id,
        name: result.data.name,
        colour: result.data.colour,
    })
    .select()
    .single();

    if (tagError) return { error: tagError.message };
    revalidatePath("/calendar");
    revalidatePath("/home");
    return { success: true };
}

export async function fetchTags() {
  const auth = await getAuthenticatedUser();
  if (auth.error) return { error: auth.error.message };

  const { data, error } = await auth.supabase
    .from("calendar_tags")
    .select(`id, name, colour, created_by`)
    .eq("group_id", auth.profile.group_id);

  if (error) return { error: error.message };
  return { data};
}
export async function deleteTag(tagId) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const { error } = await auth.supabase
    .from("calendar_tags")
    .delete()
    .eq("id", tagId)
    .eq("created_by", auth.user.id);

  if (error) return { error: error.message };

  revalidatePath("/calendar");
  revalidatePath("/home");
  return { success: true };
}

