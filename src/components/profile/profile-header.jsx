"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Pencil } from "lucide-react";

export default function ProfileHeader({ profile, onEdit }) {
  const initials =
    profile?.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <Card>
      <CardContent className="flex items-center justify-between p-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-lg">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div>
            <h2 className="text-xl font-semibold text-hive-navy">
              {profile.full_name}
            </h2>
            <p className="text-sm text-hive-slate">
              {profile.email}
            </p>
            <p className="text-xs text-hive-slate">
              Member since {new Date(profile.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={onEdit}
          className="flex items-center gap-2"
        >
          <Pencil size={16} />
          Edit
        </Button>
      </CardContent>
    </Card>
  );
}