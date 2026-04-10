import Link from "next/link";
import { CheckSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseServer } from "@/lib/supabase/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { CachedPage } from "@/components/providers/cached-page";
import { ItemCard } from "@/components/shopping/item-card";
import { ShoppingListForm } from "@/components/shopping/shopping-list-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ROUTES } from "@/lib/constants";

export default async function ShoppingPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) {
    return (
      <PageWrapper title="Shopping List">
        <div className="pb-20">
          <Card>
            <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
              <CheckSquare className="h-12 w-12 text-hive-slate" />
              <h2 className="text-lg font-semibold text-hive-navy">No group yet</h2>
              <p className="text-sm text-hive-slate">
                Join a group to start managing shopping lists.
              </p>
              <Link href={ROUTES.GROUP}>
                <Button className="bg-hive-honey text-white hover:bg-hive-amber">
                  Set up your group
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </PageWrapper>
    );
  }
  const {data: sharedwith} = await supabase
  .from("shopping_item_visibility")
    .select("item_id, user_id")
    .eq("user_id", user.id);
  const sharedIds = sharedwith.map(row => row.item_id);
  const { data: shopping_items } = await supabase
  .from("shopping_items")
  .select("*")
  .in("id", sharedIds)
  .order("created_at", { ascending: false });
  const { data: members } = await supabase
    .from("group_members")
    .select("user_id, profiles!group_members_user_id_fkey(full_name, email)")
    .eq("group_id", profile.group_id);
  const users = members.map((m) => ({
    user_id: m.user_id,
    full_name:
      m.profiles?.full_name?.trim() ||
      m.profiles?.email?.split("@")[0] ||
        "Unnamed user",
    email: m.profiles?.email || "",
  }));
  const to_buy = shopping_items?.filter((s) => s.is_bought === false) || [];
  const bought = shopping_items?.filter((s) => s.is_bought === true) || [];
  return (
    <CachedPage cacheKey="shopping" data={{ shopping_items, members }}>
    <PageWrapper title="Shopping List">
      <div className="space-y-6 pb-5">
        <div className="flex justify-end">
          <ShoppingListForm users={users} userId={user.id} />
        </div>
        <Tabs defaultValue="to_buy">
          <TabsList>
            <TabsTrigger value="to_buy">To Buy ({to_buy.length})</TabsTrigger>
            <TabsTrigger value="bought">Bought ({bought.length})</TabsTrigger>
          </TabsList>
          {[
            { value: "to_buy", items: to_buy },
            { value: "bought", items: bought },
          ].map(({ value, items }) => (
            <TabsContent key={value} value={value} className="space-y-3">
              {items.length ? (
                items.map((s) => <ItemCard key={s.id} item={s} currentUserId={user.id} />)
              ) : (
                <p className="text-sm text-hive-slate">Nothing to buy here.</p>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </PageWrapper>
    </CachedPage>
  );
}
