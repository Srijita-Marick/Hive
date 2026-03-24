import { PageWrapper } from "@/components/layout/page-wrapper";
import Link from "next/link";
import { DollarSign, CheckSquare, Calendar, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseServer } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/constants";

export default function ChatPage() {
  return (
    <PageWrapper title="Chat">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <span className="text-sm text-hive-slate">Your Contacts</span>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <span className="text-sm text-hive-slate">Message Display</span>
            </CardContent>
          </Card>
        </div>
        </div>
    </PageWrapper>
  );
}

