import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { createEvent } from "@/app/(dashboard)/calendar/actions";

export function EventForm({ onEventAdded }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        const formData = new FormData(e.target);
        const result = await createEvent(formData);

        setIsLoading(false);

        if (result.error) {
        setError(result.error);
        return;
        }
        setOpen(false);

        if (onEventAdded) onEventAdded();
    }
}