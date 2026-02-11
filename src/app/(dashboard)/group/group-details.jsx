"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Copy, Check, UserMinus, LogOut } from "lucide-react";
import { leaveGroup, removeMember } from "./actions";
import { InviteForm } from "@/components/group/invite-form";

export function GroupDetails({ group, members, currentUserId, isAdmin }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(group.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleLeave() {
    if (!confirm("Are you sure you want to leave this group?")) return;
    await leaveGroup();
  }

  async function handleRemove(memberId) {
    if (!confirm("Remove this member from the group?")) return;
    await removeMember(memberId);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-serif text-hive-navy">{group.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Invite code */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-hive-slate">Invite code:</span>
          <code className="rounded bg-hive-comb px-2 py-1 text-sm font-mono text-hive-navy">
            {group.invite_code}
          </code>
          <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8">
            {copied ? (
              <Check className="h-4 w-4 text-hive-success" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Invite via email */}
        <div>
          <h3 className="text-sm font-medium text-hive-slate mb-2">Invite via email</h3>
          <InviteForm />
        </div>

        <Separator />

        {/* Members */}
        <div>
          <h3 className="text-sm font-medium text-hive-slate mb-3">
            Members ({members.length})
          </h3>
          <ul className="space-y-3">
            {members.map((m) => {
              const initials = (m.profiles?.full_name || m.profiles?.email || "?")
                .slice(0, 2)
                .toUpperCase();
              const isCurrentUser = m.user_id === currentUserId;

              return (
                <li key={m.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-hive-wax text-hive-navy text-xs">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <span className="text-sm font-medium text-hive-navy">
                        {m.profiles?.full_name || m.profiles?.email}
                        {isCurrentUser && " (you)"}
                      </span>
                      <Badge variant="secondary" className="ml-2 text-xs">
                        {m.role}
                      </Badge>
                    </div>
                  </div>
                  {isAdmin && !isCurrentUser && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemove(m.user_id)}
                      className="h-8 w-8 text-hive-slate hover:text-hive-danger"
                    >
                      <UserMinus className="h-4 w-4" />
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <Separator />

        {/* Leave group */}
        <Button
          variant="outline"
          onClick={handleLeave}
          className="border-hive-danger text-hive-danger hover:bg-hive-danger hover:text-white"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Leave group
        </Button>
      </CardContent>
    </Card>
  );
}
