"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Copy, Check, UserMinus, LogOut, Link,
  Pencil, ShieldCheck, Trash2, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { leaveGroup, removeMember, renameGroup, transferAdmin, deleteGroup, updateNickname } from "./actions";
import { InviteForm } from "@/components/group/invite-form";
import { usePresence } from "@/hooks/use-presence";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog, useConfirmDialog } from "@/components/ui/confirm-dialog";

const TABS = [
  { id: "members", label: "Members" },
  { id: "invite", label: "Invite" },
  { id: "settings", label: "Settings" },
];

export function GroupDetails({
  group,
  members,
  currentUserId,
  isAdmin,
  youOwe = 0,
  youAreOwed = 0,
}) {
  const [activeTab, setActiveTab] = useState("members");
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(group.name);
  const [renameError, setRenameError] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const onlineUsers = usePresence(`group:${group.id}`, currentUserId);
  const toast = useToast();
  const { confirm: showConfirm, dialogProps } = useConfirmDialog();

  const onlineCount = members.filter((m) => onlineUsers.has(m.user_id)).length;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(group.invite_code);
      setCopied(true);
      toast.success("Copied", "Invite code copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard not available */ }
  }

  async function handleCopyLink() {
    try {
      const url = `${window.location.origin}/join/${group.invite_code}`;
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      toast.success("Copied", "Invite link copied to clipboard");
      setTimeout(() => setLinkCopied(false), 2000);
    } catch { /* clipboard not available */ }
  }

  async function handleRename(e) {
    e.preventDefault();
    setRenameError("");
    setIsRenaming(true);
    const formData = new FormData();
    formData.set("name", editName);
    const result = await renameGroup(formData);
    setIsRenaming(false);
    if (result.error) { setRenameError(result.error); return; }
    toast.success("Renamed", "Group name updated");
    setIsEditing(false);
  }

  async function handleTransferAdmin(memberId, memberName) {
    await showConfirm({
      title: "Transfer admin role?",
      message: `${memberName} will become admin. You will become a regular member.`,
      confirmLabel: "Transfer",
      variant: "warning",
    });
    const result = await transferAdmin(memberId);
    if (result.error) return toast.error("Failed", result.error);
    toast.success("Transferred", `${memberName} is now admin`);
  }

  async function handleDelete() {
    await showConfirm({
      title: "Delete group?",
      message: "All members will be removed. This cannot be undone.",
      confirmLabel: "Delete group",
      variant: "danger",
    });
    setIsDeleting(true);
    const result = await deleteGroup();
    setIsDeleting(false);
    if (result.error) return toast.error("Failed", result.error);
    toast.success("Deleted", "Group has been deleted");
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
    await showConfirm({
      title: "Remove member?",
      message: "This person will be removed from the group.",
      confirmLabel: "Remove",
      variant: "danger",
    });
    const result = await removeMember(memberId);
    if (result.error) return toast.error("Failed", result.error);
    toast.success("Removed", "Member has been removed");
  }

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <ConfirmDialog {...dialogProps} />
      {/* Header */}
      <div className="text-center space-y-1 pt-2">
        <h2 className="text-2xl font-serif font-bold text-hive-navy">{group.name}</h2>
        <p className="text-sm text-hive-slate">
          {members.length} members
          <span className="mx-2">&middot;</span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 inline-block" />
            {onlineCount} online
          </span>
        </p>
      </div>

      {/* Tabs */}
      <div className="rounded-xl bg-white border border-border overflow-hidden">
        <div className="flex" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex-1 py-3 text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "text-hive-honey bg-hive-wax/40 border-b-2 border-hive-honey"
                  : "text-hive-slate hover:text-hive-navy border-b-2 border-transparent"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content inside the card */}
        <div className="p-4 max-h-[400px] overflow-y-auto" role="tabpanel">
          {activeTab === "members" && (
            <MembersTab
              members={members}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
              onlineUsers={onlineUsers}
              onRemove={handleRemove}
              onTransfer={handleTransferAdmin}
              toast={toast}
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
      </div>
    </div>
  );
}

function SettingsTab({
  isAdmin,
  isEditing,
  editName,
  renameError,
  isRenaming,
  isDeleting,
  youOwe,
  youAreOwed,
  onStartEdit,
  onCancelEdit,
  onEditNameChange,
  onRename,
  onLeave,
  onDelete,
}) {
  return (
    <div className="space-y-4">
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-hive-navy">Group settings</h3>

        {isAdmin ? (
          isEditing ? (
            <form onSubmit={onRename} className="flex items-center gap-2">
              <Input
                value={editName}
                onChange={(e) => onEditNameChange(e.target.value)}
                className="h-10"
                autoFocus
              />
              <Button
                type="submit"
                disabled={isRenaming}
                size="sm"
                className="bg-hive-honey text-white hover:bg-hive-amber"
              >
                {isRenaming ? "Saving..." : "Save"}
              </Button>
              <Button type="button" variant="ghost" size="icon" onClick={onCancelEdit}>
                <X className="h-4 w-4" />
              </Button>
            </form>
          ) : (
            <Button variant="outline" onClick={onStartEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              Rename group
            </Button>
          )
        ) : (
          <p className="text-sm text-hive-slate">
            Only admins can rename the group.
          </p>
        )}

        {renameError && (
          <p className="text-sm text-hive-danger">{renameError}</p>
        )}
      </section>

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
          onClick={onLeave}
          className="w-full h-12 border-hive-danger text-hive-danger hover:bg-hive-danger hover:text-white"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Leave group
        </Button>

        {isAdmin && (
          <Button
            variant="outline"
            onClick={onDelete}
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

function MembersTab({ members, currentUserId, isAdmin, onlineUsers, onRemove, onTransfer, toast }) {
  const [editingNickname, setEditingNickname] = useState(null);
  const [nicknameValue, setNicknameValue] = useState("");
  const [localNicknames, setLocalNicknames] = useState({});

  async function handleSaveNickname() {
    const result = await updateNickname(nicknameValue);
    if (result.error) { toast.error("Failed", result.error); return; }
    setLocalNicknames((prev) => ({ ...prev, [currentUserId]: nicknameValue.trim() || null }));
    toast.success("Saved", nicknameValue ? `Nickname set to "${nicknameValue}"` : "Nickname removed");
    setEditingNickname(null);
  }

  return (
    <div className="divide-y divide-gray-100">
      {members.map((m) => {
        const nickname = m.user_id in localNicknames ? localNicknames[m.user_id] : m.nickname;
        const initials = (nickname || m.profiles?.full_name || m.profiles?.email || "?")
          .slice(0, 2)
          .toUpperCase();
        const isCurrentUser = m.user_id === currentUserId;
        const memberName = m.profiles?.full_name || m.profiles?.email;
        const displayName = nickname || memberName;
        const isOnline = onlineUsers.has(m.user_id);
        const isEditingThis = editingNickname === m.user_id;

        return (
          <div
            key={m.id}
            className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-hive-wax text-hive-navy text-xs font-medium">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span
                  className={cn(
                    "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white",
                    isOnline ? "bg-green-500" : "bg-gray-300"
                  )}
                />
              </div>
              <div className="min-w-0">
                {isEditingThis ? (
                  <div className="flex items-center gap-1.5">
                    <Input
                      value={nicknameValue}
                      onChange={(e) => setNicknameValue(e.target.value)}
                      placeholder="Nickname"
                      className="h-7 text-sm w-28"
                      autoFocus
                      onKeyDown={(e) => { if (e.key === "Enter") handleSaveNickname(); if (e.key === "Escape") setEditingNickname(null); }}
                    />
                    <button onClick={handleSaveNickname} className="p-1 text-green-500 hover:text-green-600"><Check className="h-3.5 w-3.5" /></button>
                    <button onClick={() => setEditingNickname(null)} className="p-1 text-hive-slate hover:text-hive-navy"><X className="h-3.5 w-3.5" /></button>
                  </div>
                ) : (
                  <span className="text-sm font-medium text-hive-navy truncate block">
                    {displayName}
                    {nickname && <span className="text-hive-slate font-normal text-xs"> ({memberName})</span>}
                    {isCurrentUser && !nickname && <span className="text-hive-slate font-normal"> (you)</span>}
                    {isCurrentUser && (
                      <button
                        onClick={() => { setEditingNickname(m.user_id); setNicknameValue(nickname || ""); }}
                        className="ml-1.5 inline-flex text-hive-slate hover:text-hive-honey transition-colors"
                        title="Edit nickname"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                    )}
                  </span>
                )}
                <span className={cn("text-xs", m.role === "admin" ? "text-hive-honey font-medium" : "text-hive-slate")}>
                  {m.role === "admin" ? "Admin" : "Member"}
                </span>
              </div>
            </div>
            {isAdmin && !isCurrentUser && (
              <div className="flex items-center shrink-0">
                <button
                  onClick={() => onTransfer(m.user_id, memberName)}
                  className="p-2 text-hive-slate hover:text-hive-honey transition-colors"
                  aria-label={`Make ${memberName} admin`}
                  title="Make admin"
                >
                  <ShieldCheck className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onRemove(m.user_id)}
                  className="p-2 text-hive-slate hover:text-red-500 transition-colors"
                  aria-label={`Remove ${memberName}`}
                  title="Remove"
                >
                  <UserMinus className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function InviteTab({ inviteCode, copied, linkCopied, onCopyCode, onCopyLink }) {
  return (
    <div className="space-y-3">
      <button
        onClick={onCopyCode}
        className="flex w-full items-center justify-between rounded-lg bg-gray-50 px-4 py-3 transition-colors active:bg-gray-100"
        aria-label="Copy invite code"
      >
        <span className="text-sm text-hive-slate">Code</span>
        <div className="flex items-center gap-2">
          <code className="font-mono text-sm font-semibold text-hive-navy">{inviteCode}</code>
          {copied
            ? <Check className="h-4 w-4 text-green-500" />
            : <Copy className="h-4 w-4 text-hive-slate" />
          }
        </div>
      </button>

      <button
        onClick={onCopyLink}
        className="flex w-full items-center justify-between rounded-lg bg-gray-50 px-4 py-3 transition-colors active:bg-gray-100"
        aria-label="Copy share link"
      >
        <span className="text-sm text-hive-slate">Link</span>
        <div className="flex items-center gap-2">
          {linkCopied ? (
            <>
              <span className="text-sm text-green-500">Copied!</span>
              <Check className="h-4 w-4 text-green-500" />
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
