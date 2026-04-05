import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { createEvent } from "@/app/(dashboard)/calendar/actions";
import { CALENDAR_RECURRENCES } from "@/lib/constants";
import { TagForm } from "@/components/calendar/tag-form";
import { fetchTags} from "@/app/(dashboard)/calendar/actions";

export function EventForm({ tags = [], onEventAdded, startDate }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showTagForm, setShowTagForm] = useState(false);
    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        const formData = new FormData(e.target);
        for (let [key, value] of formData.entries()) {
  console.log(key, value);
}
        const result = await createEvent(formData);

        setIsLoading(false);

        if (result.error) {
        setError(result.error);
        return;
        }
        setOpen(false);

        if (onEventAdded) onEventAdded();
    }
    return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-hive-honey text-white hover:bg-hive-amber mt-4">
          <Plus className="mr-2 h-4 w-4" />
          New Event
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-hive-navy">Create New Event</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="Work, Birthday, Dentist Appointment, etc." required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="start_date">Start Date</Label>
            <Input
              id="start_date" name="start_date" defaultValue={startDate} readOnly className="bg-gray-100 cursor-not-allowed text-black"/>
          </div>
          <div className="space-y-2">
            <Label htmlFor="end_date">End Date</Label>
            <Input id="end_date" name="end_date" type="date" defaultValue={startDate} required />
          </div>
          <div className="flex flex-row gap-4">
            <div className="space-y-2">
              <Label htmlFor="tag_id">Tag</Label>
              <div className="flex gap-5 items-center">
                  <Select name="tag_id" required>
                  <SelectTrigger>
                      <SelectValue placeholder="Select a tag" />
                  </SelectTrigger>
                  <SelectContent>
                      {tags.map((tag) => (
                      <SelectItem key={tag.id} value={tag.id}>
                          {tag.name}
                      </SelectItem>
                      ))}
                  </SelectContent>
                  </Select>
              </div>
            </div>

        <div className="space-y-2">
            <Label htmlFor="recurrence">Recurrence</Label>
            <Select name="recurrence" optional>
              <SelectTrigger>
                <SelectValue placeholder="Select recurrence rule" />
              </SelectTrigger>
              <SelectContent>
                {CALENDAR_RECURRENCES.map((rec) => (
                  <SelectItem key={rec} value={rec}>{rec}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="start_time">Start Time</Label>
            <Input id="start_time" name="start_time" type="time" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="end_time">End Time</Label>
            <Input id="end_time" name="end_time" type="time"/>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea id="description" name="description" placeholder="Any details..." rows={2} />
          </div>
          <div className="space-y-2">
              <Label htmlFor="sharedWith">Visible to</Label>
              <div className="flex gap-5 items-center">
                  <select name="sharedWith" multiple>
                    <option value="user-uuid-1">Alice</option>
                    <option value="user-uuid-2">Bob</option>
                    <option value="user-uuid-3">Charlie</option>
                  </select>
              </div>
            </div>
          <Button type="submit" disabled={isLoading} className="w-full bg-hive-honey text-white hover:bg-hive-amber">
            {isLoading ? "Adding..." : "Add Event"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
    );
}