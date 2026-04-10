"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TagForm } from "./tag-form";
import { EventForm } from "@/components/calendar/event-form";
import { EventDetails } from "@/components/calendar/event-details";
import { format, isSameDay } from "date-fns";
export function DayPopup({
  open,
  onClose,
  day,
  monthLabel,
  year,

  popupEvents = [],

  tags,
  userId,
  users,
  newEvent,
  startDate,

  selectedEvent,
  setSelectedEvent,
  onEventAdded,
  onDeleteEvent,
  onTagAdded,
  onDeleteTag, 
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogHeader>
        <DialogTitle className="sr-only">Day Events</DialogTitle>
      </DialogHeader>

      <DialogContent className="max-w-2xl h-[80vh] overflow-y-auto flex flex-col">

        {/* HEADER */}
        <div className="w-[83%] mx-auto">
            <h2 className="text-2xl font-serif font-bold m-0">
                {monthLabel} {day}, {year}
            </h2>
        </div>
        {/* EVENT FORM */}
        <div className="flex justify-end m w-[83%] mx-auto mb-[8%]">
          {!newEvent && (
            <EventForm
              tags={tags}
              users={users}
              userId={userId}
              startDate={startDate}
              onEventAdded={onEventAdded}
            />
          )}
        </div>

        {/* EVENTS */}
        <Card className=" mx-auto w-[83%]">
          <CardContent className="flex flex-col gap-3 ">
            <div className="text-hive-amber text-2xl font-semibold text-center font-serif">
                Events
            </div>
            <div className=" px-3">
                {popupEvents.length > 0 ? (
                    popupEvents.map((e) => {
                        const tag = tags.find((t) => t.id === e.tag_id);

                        return (
                        <Card
                            key={e.id}
                            className="mb-4 px-4 py-1 rounded-2xl text-white truncate text-center relative cursor-pointer mt-1"
                            style={{ backgroundColor: tag?.colour || "gray" }}
                            onClick={() => setSelectedEvent(e)}
                        >
                            <CardContent>
                            <div className="text-center font-semibold text-base">
                                {e.name}
                            </div>

                            {userId === e.created_by && (
                                <Button
                                className="absolute right-2 top-1/2 -translate-y-1/2 hover:text-hive-danger bg-transparent hover:bg-hive-wax"
                                onClick={async (ev) => {
                                    ev.stopPropagation();
                                    await onDeleteEvent(e);
                                }}
                                >
                                <Trash2 className="h-4 w-4" />
                                </Button>
                            )}
                            <div className="flex flex-col  justify-center gap-0 mt-1 mr-4 mb-1  text-sm text-center">
                                    <div  className="gap-0 m-0">Date: {
                                        new Date(e.start_date).toDateString() === new Date(e.end_date).toDateString()
                                          ? format(new Date(e.start_date), "dd/MM/yy")
                                          : `${format(new Date(e.start_date), "dd/MM/yy")} - ${format(new Date(e.end_date), "dd/MM/yy")}`
                                      }</div>
                                      <div className="gap-0 m-0 ">
                                         Time:{" "}
                                            {e.start_time && e.end_time
                                              ? `${new Date(`1970-01-01T${e.start_time}`).toLocaleTimeString([], {
                                                  hour: "numeric",
                                                  minute: "2-digit",
                                                })} - ${new Date(`1970-01-01T${e.end_time}`).toLocaleTimeString([], {
                                                  hour: "numeric",
                                                  minute: "2-digit",
                                                })}`
                                              : e.start_time
                                              ? `Start Time: ${new Date(`1970-01-01T${e.start_time}`).toLocaleTimeString([], {
                                                  hour: "numeric",
                                                  minute: "2-digit",
                                                })}`
                                              : e.end_time
                                              ? `Finish Time: ${new Date(`1970-01-01T${e.end_time}`).toLocaleTimeString([], {
                                                  hour: "numeric",
                                                  minute: "2-digit",
                                                })}`
                                              : "All-day"}
                                      </div>
                            </div>
                            </CardContent>
                        </Card>
                        );
                    })
                    ) : (
                    <div className="w-[83%] text-black flex text-center justify-center">
                        No events scheduled for this day.
                    </div>
                    )}
            </div>
            

            {selectedEvent && (
              <EventDetails
                tags={tags}
                currentUserId={userId}
                event={selectedEvent}
                onDelete={onDeleteEvent}
                onClose={() => setSelectedEvent(null)}
              />
            )}
            
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}