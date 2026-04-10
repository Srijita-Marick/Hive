import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { createEvent} from "@/app/(dashboard)/calendar/actions";
import { CALENDAR_RECURRENCES } from "@/lib/constants";
export function EventForm({ tags = [], users = [], userId, onEventAdded, startDate }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shareOption, setShareOption] = useState("all"); //Can be "all" or "specific"
  const [selectedUsers, setSelectedUsers] = useState([]);
  function toggleUser(userId) {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  }
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const formData = new FormData(e.target);

    let sharedWithArray = [];
    if (shareOption === "all") {
      sharedWithArray = ["all"];
    } else {
      sharedWithArray = [...selectedUsers, userId];
    }
    let endDate = e.target.end_date.value;
    let startTime = e.target.start_time.value;
    let endTime = e.target.end_time.value;
    let recurrence = e.target.recurrence.value;

    if (recurrence === "none") {
      recurrence = null;
    }
    formData.delete("recurrence");

  if (recurrence) {
    formData.append("recurrence", recurrence);
  }
    formData.delete("sharedWith");
    sharedWithArray.forEach(id => formData.append("sharedWith", id));
    if (new Date(endDate) < new Date(startDate)) {
      setError("End date cannot be before start date");
      setIsLoading(false);
      return;
    }
    if(new Date(endDate).getTime() !== new Date(startDate).getTime() && recurrence === "Daily") {
      setError("Multi-day events cannot repeat daily");
      setIsLoading(false);
      return;
    }

    if (startTime && endTime && startDate === endDate) {
      const [startHour, startMin] = startTime.split(":").map(Number);
      const [endHour, endMin] = endTime.split(":").map(Number);

      const startTotal = startHour * 60 + startMin;
      const endTotal = endHour * 60 + endMin;

      if (endTotal <= startTotal) {
        setError("End time must be after start time");
        setIsLoading(false);
        return;
      }
    }
    
    const result = await createEvent(formData);
          setIsLoading(false);

          if (result.error) {
          setError(result.error);
          return;
          }
          setOpen(false);

          if (onEventAdded) onEventAdded(result.event);
      }
    return (
    <Dialog open={open} onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (newOpen) {
          // Reset form state when opening
          setSelectedUsers([]);
          setShareOption("all");
          setError("");
        }
      }}>
      <DialogTrigger asChild>
        <Button className="bg-hive-honey text-white hover:bg-hive-amber mt-2">
          <Plus className="mr-2 h-4 w-4" />
          New Event
        </Button>
      </DialogTrigger>
      <DialogContent  className="w-full max-w-md sm:max-w-lg lg:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-hive-navy ">Create New Event</DialogTitle>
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
          <div className="space-y-2 ">
            <Label htmlFor="start_date">Start Date</Label>
            <Input
              id="start_date" name="start_date" defaultValue={startDate} readOnly className="bg-gray-100 cursor-not-allowed text-black w-full"/>
          </div>
          <div className="space-y-2">
            <Label htmlFor="end_date">End Date</Label>
            <Input id="end_date" name="end_date" type="date" defaultValue={startDate} required />
          </div>
          <div className="flex flex-wrap gap-6 mt-4 w-full">
            <div className="flex-1 space-y-2">
              <Label htmlFor="tag_id">Tag</Label>
              <Select name="tag_id" required className="w-full">
                <SelectTrigger>
                  <SelectValue placeholder="Select a tag" />
                </SelectTrigger>
                <SelectContent>
                  {tags.map((tag) => (
                    <SelectItem key={tag.id} value={tag.id}>
                      <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: tag.colour }}
                          />
                          <span>{tag.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-0.5 space-y-2">
              <Label htmlFor="recurrence">Recurrence</Label>
              <Select name="recurrence" optional className="w-full">
                <SelectTrigger>
                  <SelectValue placeholder="Select recurrence rule" />
                </SelectTrigger>
                <SelectContent>
                   <SelectItem value="none">
                     None
                  </SelectItem>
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
            <Label>Visible to</Label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={shareOption === "all"}
                onChange={() =>
                  setShareOption(shareOption === "all" ? "specific" : "all")
                }
                className="form-radio h-4 w-4 text-blue-600 rounded-full"
              />
              Share with All Users
            </label>
            {shareOption === "specific" && (
              <div className="mt-2 flex flex-wrap gap-2">
                {users
                  .filter(user => user.user_id !== userId)
                  .map((user) => (
                  <button
                    type="button"
                    key={user.user_id}
                    onClick={() => toggleUser(user.user_id)}
                    className={`px-3 py-1 hover:bg-hive-amber rounded-full border ${
                      selectedUsers.includes(user.user_id)
                        ? "bg-hive-success text-white hive-success"
                        : "bg-hive-honey text-white border-hive-honey"
                    }`}
                  >
                    {user.profiles?.full_name?.trim() || user.profiles?.email?.split("@")[0] ||"Unnamed user"}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button type="submit" disabled={isLoading} className="w-full bg-hive-honey text-white hover:bg-hive-amber">
            {isLoading ? "Adding..." : "Add Event"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
    );
}