"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Copy, Check, UserMinus, LogOut, Users, Link,
  Pencil, ShieldCheck, Trash2, X, Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { leaveGroup, removeMember, renameGroup, transferAdmin, deleteGroup } from "./actions";
import { InviteForm } from "@/components/group/invite-form";
import { usePresence } from "@/hooks/use-presence";

const TABS = [
  { id: "members", label: "Members" },
  { id: "invite", label: "Invite" },
  { id: "settings", label: "Settings" },
];

export function GroupDetails({ group, members, currentUserId, isAdmin }) {
  const [activeTab, setActiveTab] = useState("members");
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(group.name);
  const [renameError, setRenameError] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const onlineUsers = usePresence(`group:${group.id}`, currentUserId);

  const onlineCount = members.filter((m) => onlineUsers.has(m.user_id)).length;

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
    if (!confirm("Are you sure you want to leave this group?")) return;
    await leaveGroup();
  }

  async function handleRemove(memberId) {
    if (!confirm("Remove this member from the group?")) return;
    await removeMember(memberId);
  }

  return (
    <div className="space-y-6">
      {/* Centered Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-serif font-bold text-hive-navy">{group.name}</h2>
        <div className="flex items-center justify-center gap-3 text-sm text-hive-slate">
          <span>{members.length} members</span>
          <span className="h-1 w-1 rounded-full bg-hive-slate/40" />
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            {onlineCount} online
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b-2 border-gray-100">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex-1 pb-3 text-sm font-semibold transition-colors",
              activeTab === tab.id
                ? "text-hive-honey border-b-2 border-hive-honey -mb-[2px]"
                : "text-hive-slate hover:text-hive-navy"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "members" && (
        <MembersTab
          members={members}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          onlineUsers={onlineUsers}
          onRemove={handleRemove}
          onTransfer={handleTransferAdmin}
        />
      )}

      {activeTab === "invite" && (
        <InviteTab
          inviteCode={group.invite_code}
          copied={copied}
          linkCopied={linkCopied}
          onCopyCode={handleCopy}
          onCopyLink={handleCopyLink}
        />
      )}

      {activeTab === "settings" && (
        <SettingsTab
          isAdmin={isAdmin}
          isEditing={isEditing}
          editName={editName}
          renameError={renameError}
          isRenaming={isRenaming}
          isDeleting={isDeleting}
          onStartEdit={() => setIsEditing(true)}
          onCancelEdit={() => { setIsEditing(false); setEditName(group.name); setRenameError(""); }}
          onEditNameChange={setEditName}
          onRename={handleRename}
          onLeave={handleLeave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

function MembersTab({ members, currentUserId, isAdmin, onlineUsers, onRemove, onTransfer }) {
  return (
    <ul className="space-y-2">
      {members.map((m) => {
        const initials = (m.profiles?.full_name || m.profiles?.email || "?")
          .slice(0, 2)
          .toUpperCase();
        const isCurrentUser = m.user_id === currentUserId;
        const memberName = m.profiles?.full_name || m.profiles?.email;
        const isOnline = onlineUsers.has(m.user_id);

        return (
          <li
            key={m.id}
            className={cn(
              "flex items-center justify-between rounded-xl px-4 py-3",
              isCurrentUser ? "bg-hive-wax/30" : "bg-white"
            )}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-hive-wax text-hive-navy text-sm font-medium">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span
                  className={cn(
                    "absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white",
                    isOnline ? "bg-green-500" : "bg-gray-300"
                  )}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-hive-navy truncate">
                    {memberName}
                    {isCurrentUser && <span className="text-hive-slate font-normal"> (you)</span>}
                  </span>
                </div>
                <p className="text-xs text-hive-slate">
                  {m.role === "admin" ? (
                    <span className="text-hive-honey font-medium">Admin</span>
                  ) : (
                    "Member"
                  )}
                </p>
              </div>
            </div>
            {isAdmin && !isCurrentUser && (
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onTransfer(m.user_id, memberName)}
                  className="h-9 w-9 text-hive-slate hover:text-hive-navy hover:bg-hive-wax/50"
                  aria-label={`Make ${memberName} admin`}
                >
                  <ShieldCheck className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemove(m.user_id)}
                  className="h-9 w-9 text-hive-slate hover:text-red-500 hover:bg-red-50"
                  aria-label={`Remove ${memberName}`}
                >
                  <UserMinus className="h-4 w-4" />
                </Button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function InviteTab({ inviteCode, copied, linkCopied, onCopyCode, onCopyLink }) {
  return (
    <div className="space-y-4">
      {/* Invite code */}
      <button
        onClick={onCopyCode}
        className="flex w-full items-center justify-between rounded-xl bg-white px-4 h-14 border border-border transition-colors active:bg-gray-50"
        aria-label="Copy invite code"
      >
        <span className="text-sm text-hive-slate">Invite code</span>
        <div className="flex items-center gap-2">
          <code className="font-mono text-sm font-semibold text-hive-navy">{inviteCode}</code>
          {copied ? (
            <Check className="h-4 w-4 text-hive-success" />
          ) : (
            <Copy className="h-4 w-4 text-hive-slate" />
          )}
        </div>
      </button>

      {/* Share link */}
      <button
        onClick={onCopyLink}
        className="flex w-full items-center justify-between rounded-xl bg-white px-4 h-14 border border-border transition-colors active:bg-gray-50"
        aria-label="Copy share link"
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
      <div className="rounded-xl bg-white p-4 border border-border">
        <p className="text-sm font-medium text-hive-navy mb-3">Invite via email</p>
        <InviteForm />
      </div>
    </div>
  );
}

function SettingsTab({
  isAdmin, isEditing, editName, renameError, isRenaming, isDeleting,
  onStartEdit, onCancelEdit, onEditNameChange, onRename, onLeave, onDelete,
}) {
  return (
    <div className="space-y-2">
      {/* Edit group name */}
      {isAdmin && (
        <div className="rounded-xl bg-white border border-border overflow-hidden">
          {isEditing ? (
            <form onSubmit={onRename} className="flex items-center gap-2 p-3">
              <Input
                value={editName}
                onChange={(e) => onEditNameChange(e.target.value)}
                className="h-10 flex-1"
                autoFocus
              />
              <Button type="submit" disabled={isRenaming} size="sm" className="h-10 bg-hive-honey text-white hover:bg-hive-amber">
                {isRenaming ? "..." : "Save"}
              </Button>
              <Button type="button" variant="ghost" size="icon" className="h-10 w-10" onClick={onCancelEdit}>
                <X className="h-4 w-4" />
              </Button>
            </form>
          ) : (
            <button
              onClick={onStartEdit}
              className="flex w-full items-center justify-between px-4 py-4 text-sm text-hive-navy hover:bg-gray-50 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-hive-slate" />
                Edit group name
              </span>
              <span className="text-hive-slate">&rsaquo;</span>
            </button>
          )}
          {renameError && (
            <p className="text-sm text-hive-danger px-4 pb-3" role="alert">{renameError}</p>
          )}
        </div>
      )}

      {/* Leave group */}
      <button
        onClick={onLeave}
        className="flex w-full items-center gap-2 rounded-xl bg-white border border-border px-4 py-4 text-sm text-hive-danger hover:bg-red-50 transition-colors"
      >
        <LogOut className="h-4 w-4" />
        Leave group
      </button>

      {/* Delete group (admin only) */}
      {isAdmin && (
        <button
          onClick={onDelete}
          disabled={isDeleting}
          className="flex w-full items-center gap-2 rounded-xl bg-white border border-red-200 px-4 py-4 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
          {isDeleting ? "Deleting..." : "Delete group"}
        </button>
      )}
    </div>
  );
}
