import { PageWrapper } from "@/components/layout/page-wrapper";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseServer } from "@/lib/supabase/server";
import { ChatForm } from "@/components/chat/chat-form";
import Link from "next/link";

export default async function ChatPage({ searchParams }) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  const { data: members } = await supabase
    .from("group_members")
    .select("user_id, profiles(full_name, email)")
    .eq("group_id", profile.group_id);

  const params = await searchParams;
  const selectedId = params?.member ?? members?.[0]?.user_id;
  const selectedMember = members?.find((m) => m.user_id === selectedId);

  return (
    <PageWrapper title="Chat">
      <div className="space-y-6">

        <div className="flex justify-end">
          <ChatForm members={members || []} currentUserId={user.id} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <Card>
            <CardContent className="p-4 space-y-1">
              {members?.map((m) => {
                const name = m.profiles?.full_name || m.profiles?.email || "Unknown";
                const isSelected = m.user_id === selectedId;
                return (
                  <Link
                    key={m.user_id}
                    href={`/chat?member=${m.user_id}`}
                    className={`block w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isSelected
                        ? "bg-hive-honey text-white"
                        : "text-hive-navy hover:bg-hive-honey/20"
                    }`}
                  >
                    {name}
                  </Link>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              {selectedMember ? (
                <>
                  <p className="text-sm font-medium text-hive-navy">
                    {selectedMember.profiles?.full_name || selectedMember.profiles?.email || "Unknown"}
                  </p>
                  <p className="text-sm text-hive-slate mt-2">Messages will appear here.</p>
                </>
              ) : (
                <p className="text-sm text-hive-slate">Select a contact to view messages</p>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </PageWrapper>
  );
}