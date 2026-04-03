"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sendInviteEmail } from "@/app/(dashboard)/group/actions";
import { useToast } from "@/hooks/use-toast";

export function InviteForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    setIsLoading(true);

    const formData = new FormData();
    formData.set("email", email);

    const result = await sendInviteEmail(formData);
    setIsLoading(false);

    if (result.error) {
      setStatus({ type: "error", message: result.error });
      toast.error("Invite failed", result.error);
      return;
    }

    toast.success("Invite sent", `Email sent to ${email}`);
    setStatus({ type: "success", message: `Invite sent to ${email}` });
    setEmail("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="email"
          placeholder="roommate@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="h-12 sm:flex-1"
        />
        <Button
          type="submit"
          disabled={isLoading}
          className="h-12 w-full sm:w-auto bg-hive-honey text-white hover:bg-hive-amber"
        >
          <Send className="mr-2 h-4 w-4" />
          {isLoading ? "Sending..." : "Send invite"}
        </Button>
      </div>
      {status && (
        <p className={`text-sm px-1 ${status.type === "error" ? "text-hive-danger" : "text-hive-success"}`}>
          {status.message}
        </p>
      )}
    </form>
  );
}
