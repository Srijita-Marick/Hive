import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { deleteEvent, fetchUsers} from "@/app/(dashboard)/calendar/actions";
import { CALENDAR_RECURRENCES } from "@/lib/constants";
import { fetchVisibleTo} from "@/app/(dashboard)/calendar/actions";
import { Trash2 } from "lucide-react";
export function EventDetails({ tags = [], currentUserId, event, onDelete, onClose  }) {
  const [error, setError] = useState("");
  const [shareOption, setShareOption] = useState("all"); //Can be "all" or "specific"
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [creator, setCreator] = useState("");
  const eventTag = tags.find(tag => tag.id === event.tag_id);
  useEffect(() => {
    async function loadVisibleUsers() {
      const usersResult = await fetchVisibleTo(event.id);
      if (usersResult.error) {
        console.error(usersResult.error);
        return;
      }

      let usersArray = [];
      if (usersResult === "all") {
        setShareOption("all");
        const members = await fetchUsers();
        if (members.error) return;
        usersArray = members.data;
      } else {
        setShareOption("specific");
        usersArray = usersResult;
      }

      setSelectedUsers(usersArray);
      const creatorUser = usersArray.find(u => u.user_id === event.created_by);
      const creatorName = creatorUser?.profiles?.full_name ?? creatorUser?.full_name ?? "Unknown";
      setCreator(creatorName);
    }

    loadVisibleUsers();
  }, [event.id, event.created_by]);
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
          <div className="flex flex-col sm:flex-row gap-4 mt-4 w-full">
            <div className="flex-1 space-y-2">
              <Label htmlFor="tag_id">Tag</Label>
              <div className="relative">
                <div
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full"
                  style={{ backgroundColor: eventTag.colour }}
                />
                <Input name="tag_id" required className="pl-8 w-full" readOnly defaultValue={eventTag.name}>
                </Input>
              </div>
            </div>
            <div className="flex-0.5 sm:w-1/3 space-y-2">
              <Label htmlFor="recurrence">Recurrence</Label>
              <Input name="recurrence" className="w-full" readOnly defaultValue={event?.recurrence || "One time event"}>
              </Input>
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
          <div className="space-y-2">
              <Label htmlFor="made_by">Made By</Label>
              <Input id="made_by" name="made_by" value={creator ?? ""} readOnly/>
           </div>
        <div className="flex justify-end">
          {currentUserId === event.created_by && (
            <button
              className="hover:text-hive-danger font-extrabold"
              onClick={async (clickEvent) => {
                clickEvent.stopPropagation();
                await deleteEvent(event.id);
                onDelete(event.id);
                onClose(); 
              }}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
    );
}