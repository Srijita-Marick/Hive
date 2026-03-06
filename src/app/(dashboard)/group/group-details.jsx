"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Copy, Check, UserMinus, LogOut, Users, Link } from "lucide-react";
import { leaveGroup, removeMember } from "./actions";
import { InviteForm } from "@/components/group/invite-form";

export function GroupDetails({ group, members, currentUserId, isAdmin }) {
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(group.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleCopyLink() {
    const url = `${window.location.origin}/join/${group.invite_code}`;
    navigator.clipboard.writeText(url);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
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
    <div className="rounded-xl bg-card p-5 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <h2 className="text-2xl font-serif font-bold text-hive-navy">{group.name}</h2>
        <Badge variant="secondary" className="text-xs">
          <Users className="mr-1 h-3 w-3" />
          {members.length}
        </Badge>
      </div>

      {/* Invite section */}
      <section className="rounded-xl bg-hive-comb/60 p-4 space-y-4">
        <h3 className="text-sm font-semibold text-hive-navy">Invite people</h3>

        {/* Invite code row */}
        <button
          onClick={handleCopy}
          className="flex w-full items-center justify-between rounded-lg bg-white px-4 h-12 border border-border transition-colors active:bg-gray-50"
        >
          <span className="text-sm text-hive-slate">Invite code</span>
          <div className="flex items-center gap-2">
            <code className="font-mono text-sm font-medium text-hive-navy">{group.invite_code}</code>
            {copied ? (
              <Check className="h-4 w-4 text-hive-success" />
            ) : (
              <Copy className="h-4 w-4 text-hive-slate" />
            )}
          </div>
        </button>

        {/* Share link row */}
        <button
          onClick={handleCopyLink}
          className="flex w-full items-center justify-between rounded-lg bg-white px-4 h-12 border border-border transition-colors active:bg-gray-50"
        >
          <span className="text-sm text-hive-slate">Share link</span>
          <div className="flex items-center gap-2">
            {linkCopied ? (
              <>
                <span className="text-sm text-hive-success">Copied!</span>
                <Check className="h-4 w-4 text-hive-success" />
              </>
            ) : (
              <Link className="h-4 w-4 text-hive-slate" />
            )}
          </div>
        </button>

        {/* Email invite */}
        <div>
          <p className="text-sm text-hive-slate mb-2">Or invite via email</p>
          <InviteForm />
        </div>
      </section>

      {/* Members section */}
      <section>
        <h3 className="text-sm font-semibold text-hive-navy mb-3">
          Members
        </h3>
        <ul className="space-y-1">
          {members.map((m) => {
            const initials = (m.profiles?.full_name || m.profiles?.email || "?")
              .slice(0, 2)
              .toUpperCase();
            const isCurrentUser = m.user_id === currentUserId;

            return (
              <li
                key={m.id}
                className={`flex items-center justify-between rounded-lg px-3 py-3 ${isCurrentUser ? "bg-hive-wax/40" : ""}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar className="h-10 w-10 shrink-0">
                    <AvatarFallback className="bg-hive-wax text-hive-navy text-sm font-medium">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-hive-navy truncate">
                        {m.profiles?.full_name || m.profiles?.email}
                        {isCurrentUser && " (you)"}
                      </span>
                      <Badge variant="secondary" className="text-xs shrink-0">
                        {m.role}
                      </Badge>
                    </div>
                    {m.profiles?.full_name && m.profiles?.email && (
                      <p className="text-xs text-hive-slate truncate">{m.profiles.email}</p>
                    )}
                  </div>
                </div>
                {isAdmin && !isCurrentUser && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemove(m.user_id)}
                    className="h-11 w-11 shrink-0 text-hive-slate hover:text-hive-danger"
                  >
                    <UserMinus className="h-4 w-4" />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Danger zone */}
      <section className="pt-2">
        <Button
          variant="outline"
          onClick={handleLeave}
          className="w-full h-12 border-hive-danger text-hive-danger hover:bg-hive-danger hover:text-white"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Leave group
        </Button>
      </section>
    </div>
  );
}
