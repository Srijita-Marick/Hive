import { PageWrapper } from "@/components/layout/page-wrapper";
import Link from "next/link";
import { DollarSign, CheckSquare, Calendar, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseServer } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/constants";
import { ChatForm } from "@/components/chat/chat-form";


export default function ChatPage() {
  return (
    <PageWrapper title="Chat">
      
      <div className="space-y-6">

         <div className="flex justify-end">
            <ChatForm />
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            
            <Card>
              <CardContent className="flex-1 overflow-y-auto p-4">
                <span className="text-lg text-hive-slate">Your Contacts</span>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="flex-1 overflow-y-auto p-4">
                <span className="text-lg text-hive-slate">Message Display</span>
              </CardContent>
            </Card>
          </div>

        </div>
    </PageWrapper>
  );
}

