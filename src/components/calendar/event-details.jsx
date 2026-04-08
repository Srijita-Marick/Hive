import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { createEvent} from "@/app/(dashboard)/calendar/actions";
import { CALENDAR_RECURRENCES } from "@/lib/constants";
import { TagForm } from "@/components/calendar/tag-form";
import { fetchVisibleTo} from "@/app/(dashboard)/calendar/actions";

export function EventDetails({ tags = [], event, onClose }) {
  const [error, setError] = useState("");
  const [shareOption, setShareOption] = useState("all"); //Can be "all" or "specific"
  const [selectedUsers, setSelectedUsers] = useState([]);
  const eventTag = tags.find(tag => tag.id === event.tag_id);
  useEffect(() => {
  async function loadVisibleUsers() {
    const usersResult = await fetchVisibleTo(event.id);

    if (usersResult.error) {
      console.error(usersResult.error);
      return; // exit only on error
    }

    if (usersResult === "all") {
      setShareOption("all");
      setSelectedUsers([]); // clear any old users
    } else {
      setShareOption("specific");
      setSelectedUsers(usersResult); // array of users
    }
  }

  loadVisibleUsers();
}, [event.id]);
    return (
    <Dialog open={!!event} onOpenChange={onClose}>
      <DialogContent  className="w-full max-w-md sm:max-w-lg lg:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-hive-navy ">Event Details</DialogTitle>
        </DialogHeader>
          {error && (
            <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={event.name} readOnly />
          </div>
          <div className="space-y-2 ">
            <Label htmlFor="start_date">Start Date</Label>
            <Input
              id="start_date" name="start_date" defaultValue={event.start_date} readOnly className=" text-black w-full"/>
          </div>
          <div className="space-y-2">
            <Label htmlFor="end_date">End Date</Label>
            <Input id="end_date" name="end_date" type="date" defaultValue={event.end_date} readOnly />
          </div>
          <div className="flex flex-wrap gap-6 mt-4 w-full">
            <div className="flex-1 space-y-2">
              <Label htmlFor="tag_id">Tag</Label>
              <Select name="tag_id" required className="w-full" disabled>
                <SelectTrigger>
                  <SelectValue placeholder={eventTag.name}/>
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
            <div className="flex-0.5 space-y-2">
              <Label htmlFor="recurrence">Recurrence</Label>
              <Select name="recurrence" optional className="w-full" disabled>
                <SelectTrigger>
                  <SelectValue placeholder={event?.recurrence || "One time event"} />
                </SelectTrigger>
                <SelectContent>
                  {CALENDAR_RECURRENCES.map((rec) => (
                    <SelectItem key={rec} value={rec}>
                      {rec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
             <Label htmlFor="start_time">Start Time</Label>
             <Input id="start_time" name="start_time" type="time" defaultValue={event?.start_time || ""} readOnly />
          </div>
          <div className="space-y-2">
              <Label htmlFor="end_time">End Time</Label>
              <Input id="end_time" name="end_time" type="time" defaultValue={event?.end_time || ""} readOnly/>
           </div>
           <div className="space-y-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea id="description" name="description" defaultValue={event?.description || ""} readOnly rows={2} />
            </div>
          <div className="space-y-2">
  <Label>Visible to</Label>

  {shareOption === "all" ? (
    <button
      type="button"
      className="px-3 py-1 rounded-full bg-hive-honey text-white inline-block"
    >
      All Users
    </button>
  ) : (
    <div className="mt-2 flex flex-wrap gap-2">
      {selectedUsers.map((user) => (
        <button
          key={user.user_id}
          type="button"
          className="px-3 py-1 rounded-full bg-hive-success text-white border border-hive-success"
        >
          {user.full_name}
        </button>
      ))}
    </div>
  )}
  </div>
      </DialogContent>
    </Dialog>
    );
}