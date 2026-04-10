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

      <DialogContent className="max-w-2xl h-[90vh] overflow-y-auto">

        {/* HEADER */}
        <div className="w-[83%] mx-auto">
            <h2 className="text-2xl font-serif font-bold mb-4">
                {monthLabel} {day}, {year}
            </h2>
        </div>
        {/* EVENT FORM */}
        <div className="flex justify-end mb-4 w-[83%] mx-auto">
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
        <div className="w-[83%] mx-auto">
            
        </div>
        <Card className=" mx-auto w-[83%]  flex items-center ">
          <CardContent className="flex flex-col gap-3 ">
            <div className="text-hive-amber text-2xl font-semibold text-center font-serif">
                Events
            </div>
            <div className="max-h-[240px] overflow-y-auto px-3">
                {popupEvents.length > 0 ? (
                    popupEvents.map((e) => {
                        const tag = tags.find((t) => t.id === e.tag_id);

                        return (
                        <Card
                            key={e.id}
                            className="mb-4 px-4 py-1 rounded-2xl text-white truncate text-center relative cursor-pointer"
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

        {/* TAGS */}
        <div className="flex justify-center mt-4">
          <Card className="w-[83%]  ">
            <CardContent>

              <div className="p-0 text-hive-amber text-2xl font-semibold text-center font-serif">
                Tags
              </div>

              <div className="flex flex-col items-center w-full max-h-[60] md:max-h-[95px] overflow-y-auto">
                {tags.length === 0 ? (
                  <div className="w-full text-center text-xs mt-2 px-6 py-0.5 bg-hive-danger text-white rounded-4xl">
                    No tags yet
                  </div>
                ) : (
                  tags.map((tag) => (
                    <Badge
                      key={tag.id}
                      className=" text-sm md:text-md mt-3 md:mt-4 px-6 py-0.2 md:px-6 md:py-0.5 text-white rounded-4xl w-[95%] flex justify-between items-center"
                      style={{ backgroundColor: tag.colour }}
                    >
                      {tag.name}

                      {userId === tag.created_by && (
                        <Button
                          className="ml-4 bg-transparent hover:text-hive-danger hover:bg-hive-wax"
                          onClick={async (e) => {
                            e.stopPropagation();
                            await onDeleteTag(tag);
                            }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </Badge>
                  ))
                )}
              </div>
                <div className="mt-4 w-full flex justify-center">
                    <TagForm onTagAdded={onTagAdded} />
                </div>
                                
            </CardContent>
          </Card>
        </div>

      </DialogContent>
    </Dialog>
  );
}