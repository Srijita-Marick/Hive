"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Copy, Check, UserMinus, LogOut, Users, Link,
  Pencil, ShieldCheck, Trash2, X,
} from "lucide-react";
import { leaveGroup, removeMember, renameGroup, transferAdmin, deleteGroup } from "./actions";
import { InviteForm } from "@/components/group/invite-form";

export function GroupDetails({
  group,
  members,
  currentUserId,
  isAdmin,
  youOwe = 0,
  youAreOwed = 0,
}) {
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(group.name);
  const [renameError, setRenameError] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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

  async function handleRename(e) {
    e.preventDefault();
    setRenameError("");
    setIsRenaming(true);
    const formData = new FormData();
    formData.set("name", editName);
    const result = await renameGroup(formData);
    setIsRenaming(false);
    if (result.error) {
      setRenameError(result.error);
      return;
    }
    setIsEditing(false);
  }

  async function handleTransferAdmin(memberId, memberName) {
    if (!confirm(`Transfer admin role to ${memberName}? You will become a regular member.`)) return;
    const result = await transferAdmin(memberId);
    if (result.error) alert(result.error);
  }

  async function handleDelete() {
    if (!confirm("Delete this group? All members will be removed. This cannot be undone.")) return;
    setIsDeleting(true);
    const result = await deleteGroup();
    setIsDeleting(false);
    if (result.error) alert(result.error);
  }

async function handleLeave() {
  if (youOwe > 0 || youAreOwed > 0) {
    const message =
      `You still have unsettled balances in this group.\n\n` +
      `You owe: $${Number(youOwe).toFixed(2)}\n` +
      `You are owed: $${Number(youAreOwed).toFixed(2)}\n\n` +
      `Please settle balances before leaving, or confirm if you still want to leave.`;

    if (!confirm(message)) return;
  } else {
    if (!confirm("Are you sure you want to leave this group?")) return;
  }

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
        {isEditing ? (
          <form onSubmit={handleRename} className="flex-1 flex items-center gap-2">
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="h-10 text-lg font-serif font-bold"
              autoFocus
            />
            <Button type="submit" disabled={isRenaming} size="sm" className="h-10 bg-hive-honey text-white hover:bg-hive-amber">
              {isRenaming ? "..." : "Save"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-10 w-10"
              onClick={() => { setIsEditing(false); setEditName(group.name); setRenameError(""); }}
            >
              <X className="h-4 w-4" />
            </Button>
          </form>
        ) : (
          <>
            <h2 className="text-2xl font-serif font-bold text-hive-navy">{group.name}</h2>
            <Badge variant="secondary" className="text-xs">
              <Users className="mr-1 h-3 w-3" />
              {members.length}
            </Badge>
            {isAdmin && (
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 text-hive-slate hover:text-hive-navy"
                onClick={() => setIsEditing(true)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
          </>
        )}
      </div>
      {renameError && (
        <p className="text-sm text-hive-danger px-1">{renameError}</p>
      )}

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
            const memberName = m.profiles?.full_name || m.profiles?.email;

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
                        {memberName}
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
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleTransferAdmin(m.user_id, memberName)}
                      className="h-11 w-11 text-hive-slate hover:text-hive-navy"
                      title="Make admin"
                    >
                      <ShieldCheck className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemove(m.user_id)}
                      className="h-11 w-11 text-hive-slate hover:text-hive-danger"
                      title="Remove member"
                    >
                      <UserMinus className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Danger zone */}
      {(youOwe > 0 || youAreOwed > 0) && (
  <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
    <p className="text-sm font-semibold text-amber-800">
      Unsettled balances
    </p>
    <div className="mt-2 space-y-1 text-sm text-amber-900">
      <p>You owe: ${Number(youOwe).toFixed(2)}</p>
      <p>You are owed: ${Number(youAreOwed).toFixed(2)}</p>
    </div>
    <p className="mt-2 text-xs text-amber-700">
      It is recommended to clear all dues before leaving the group.
    </p>
  </div>
)}
      <section className="pt-2 space-y-3">
        <Button
          variant="outline"
          onClick={handleLeave}
          className="w-full h-12 border-hive-danger text-hive-danger hover:bg-hive-danger hover:text-white"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Leave group
        </Button>
        {isAdmin && (
          <Button
            variant="outline"
            onClick={handleDelete}
            disabled={isDeleting}
            className="w-full h-12 border-hive-danger text-hive-danger hover:bg-hive-danger hover:text-white"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {isDeleting ? "Deleting..." : "Delete group"}
          </Button>
        )}
      </section>
    </div>
  );
}
