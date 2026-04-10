"use client"
import Link from "next/link";
import { Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Circle } from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Button } from "@/components/ui/button";
import { ArrowBigRight, ArrowBigLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { fetchTags, getUser, haveGroup, fetchUsers, deleteTag, fetchMonthlyEvents, deleteEvent} from "@/app/(dashboard)/calendar/actions";
import {groupEventsByDay} from "@/app/(dashboard)/calendar/util_functions";
import { TagForm } from "@/components/calendar/tag-form";
import { EventForm } from "@/components/calendar/event-form";
import { EventDetails } from "@/components/calendar/event-details";
import { DayPopup } from "@/components/calendar/pop-up-day";
import { ROUTES } from "@/lib/constants";
import { Trash2 } from "lucide-react";
export default function CalendarPage() {
  const [tags, setTags] = useState([]);
  const [events, setEvents] = useState([])
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const today = new Date();
  const[currentDate, setCurrentDate] = useState(new Date());
  const [hasGroup, setHasGroup] = useState(null);
  let findFirst =  new Date();
  useEffect(() => {
  async function newUser() {
    const group = await haveGroup();
    setHasGroup(group);
  }
  newUser();
}, []); 
  async function loadTags() {
    const tagsResult = await fetchTags();
    if (!tagsResult.error) setTags(tagsResult.data);
  }
  useEffect(() => {
    async function getData() {
      await loadTags();
      const id = await getUser();   // fetch user ID from server function
      setUserId(id);
      const usersResult = await fetchUsers();
      if (!usersResult.error) setUsers(usersResult.data);
      const eventResult = await fetchMonthlyEvents(currentDate.getFullYear(), currentDate.getMonth());
      if (!eventResult.error) setEvents(eventResult.data);
      }
  getData();
}, [hasGroup, currentDate]);
  const eventDictionary = groupEventsByDay(events, currentDate.getMonth(), currentDate.getFullYear());
  const allDays = (() => {
    const newDays = []
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    findFirst.setDate(1);
    findFirst.setMonth(currentDate.getMonth());
    findFirst.setFullYear(currentDate.getFullYear());
    let firstDay = findFirst.getDay();
    if (firstDay != 0){
      for (let i = 0; i < firstDay; i++) {
          newDays.push({ day: null, isEmpty: true }); // add empty placeholders at the start
      }
    }
    for (let i = 1; i <= daysInMonth; i++) {
      const dayKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
      newDays.push({ day: i, isEmpty: false,  dayEvents: eventDictionary[dayKey] || [] });
    }
    if (newDays.length % 7 !== 0) {
      const remainder = 7 - (newDays.length % 7); // how many cells we need to fill
      for (let i = 0; i < remainder; i++) {
        newDays.push({ day: null, isEmpty: true }); // fill last week
      }
    }
    return newDays;
  })();
 
  const [popupDay, setPopupDay] = useState(null); // null = no popup
  const [popupEvents, setPopupEvents] = useState([]); 
  const handleClick = (day, dayEvents) => {
    setPopupDay(day); // open popup for this day
    setPopupEvents(dayEvents); // set the day events
  };
  const closePopup = () => {
    setNewEvent(false);
    setPopupDay(null); // close popup
  };
  const [newEvent, setNewEvent] = useState(false);
  useEffect(() => {
    if (popupDay) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
}, [popupDay]);
  if (hasGroup === null) {
    return(
      < >
    </>
    );
 
}
  if(!hasGroup){
     return (
      <PageWrapper title="Calendar">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <Calendar className="h-12 w-12 text-hive-slate" />
            <h2 className="text-lg font-semibold text-hive-navy">No group yet</h2>
            <p className="text-sm text-hive-slate">
              Join a group to start adding events and view calendar
            </p>
            <Link href={ROUTES.GROUP}>
              <Button className="bg-hive-honey text-white hover:bg-hive-amber">
                Set up your group
              </Button>
            </Link>
          </CardContent>
        </Card>
      </PageWrapper>
    );
  }
  return (
    <PageWrapper title="Calendar">
       <div className="mb-4 flex flex-col items-center text-center ">
        {( 
          <>
           <div className="w-full max-w-5xl mx-auto font-serif text-white text-2xl md:text-4xl bg-hive-navy border-2 border-hive-navy  rounded flex items-center justify-between px-4 py-2">
              <button
                className="p-2 rounded hover:bg-hive-honey"
                onClick={() =>
                  setCurrentDate(prev =>
                    new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                  )
                }
              >
                <ArrowBigLeft className="w-5 h-5 md:w-[25px] md:h-[25px]" />
              </button>

              <div className="flex-1 text-center flex items-baseline justify-center gap-3">
              <span>
                {currentDate.toLocaleDateString("en-CA", { month: "long" })}
              </span>

              <span className="text-[42px]">
                {currentDate.toLocaleDateString("en-CA", { year: "numeric" })}
              </span>
            </div>
              <button
                className="p-2 rounded hover:bg-hive-honey"
                onClick={() =>
                  setCurrentDate(prev =>
                    new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                  )
                }
              >
                <ArrowBigRight className="w-5 h-5 md:w-[25px] md:h-[25px]" />
              </button>
            </div>
            <div className="grid grid-cols-7 border border-hive-navy rounded w-full max-w-5xl mx-auto  overflow-x-auto">
            <div className="w-full h-full border border-t-0 border-hive-navy flex justify-center items-center p-1 bg-hive-amber text-white text-center text-[12px] font-['Times_New_Roman'] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Sun</span>
                <span className="hidden sm:inline">Sunday</span>
            </div>
            <div className="w-full h-full border border-t-0 border-hive-navy flex justify-center items-center p-1 bg-hive-amber text-white text-center text-[12px] font-['Times_New_Roman'] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Mon</span>
                <span className="hidden sm:inline">Monday</span>  
            </div>
            <div className="w-full h-full border border-t-0 border-hive-navy flex justify-center items-center p-1 bg-hive-amber text-white text-center text-[12px] font-['Times_New_Roman'] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Tues</span>
                <span className="hidden sm:inline">Tuesday</span> 
            </div>
            <div className="w-full h-full border border-t-0 border-hive-navy flex justify-center items-center p-1 bg-hive-amber text-white text-center text-[12px] font-['Times_New_Roman'] sm:text-xs md:text-xl lg:text-xl min-w-0">
                <span className="sm:hidden">Wed</span>
                <span className="hidden sm:inline">Wednesday</span>
            </div>
            <div className="w-full h-full border border-t-0 border-hive-navy flex justify-center items-center p-1 bg-hive-amber text-white text-center text-[12px] font-['Times_New_Roman'] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Thurs</span>
                <span className="hidden sm:inline">Thursday</span>
            </div>
            <div className="w-full h-full border border-t-0 border-hive-navy flex justify-center items-center p-1 bg-hive-amber text-white text-center text-[12px] font-['Times_New_Roman'] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Fri</span>
                <span className="hidden sm:inline">Friday</span>
            </div>
            <div className="w-full h-full border border-t-0 border-hive-navy flex justify-center items-center p-1 bg-hive-amber text-white text-center text-[12px] font-['Times_New_Roman'] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Sat</span>
                <span className="hidden sm:inline">Saturday</span>
            </div>
            {allDays.map(({ day, isEmpty,  dayEvents = [] }, index) =>
                isEmpty ? (
                  <div
                    key={index}
                     className="w-full h-full border border-hive-navy bg-white aspect-square flex justify-center items-center"
                  />
                ) : (
                  <button
                    key={index}
                    className="w-full h-full border hover:bg-hive-wax border-hive-navy aspect-square flex flex-col items-left p-1 bg-white cursor-pointer overflow-hidden text-xs md:text-[16px]"
                    onClick={() => handleClick(day, dayEvents)}
                  >
                    <div className="flex justify-start items-start">
                        {currentDate.getFullYear() === today.getFullYear() &&
                        currentDate.getMonth() === today.getMonth() &&
                        day === today.getDate() ? (
                          <div className="w-5 h-5 md:w-6 md:h-6 relative flex items-center justify-center">
                          <Circle className="w-5 h-5 md:w-6 md:h-6 fill-hive-sunflower stroke-hive-sunflower" />
                          <span className="pt-0.5 absolute inset-0 flex items-center justify-center text-amber-800 font-bold ">
                            {day}
                          </span>
                        </div>
                        ) : (
                          <span className="text-black">{day}</span>
                        )}
                    </div>
                    <div className="mt-1 flex flex-col justify-center items-center w-full">
                      {dayEvents.length > 0 && (
                        <div className="flex flex-col gap-1 w-full text-[8px]">
                          {dayEvents.map((e, index) => {
                            const tag = tags.find(t => t.id === e.tag_id);
                            const hiddenClass =
                              index === 0 ? "" : 
                              index === 1 ? "hidden sm:flex" : "hidden";
                            return (
                              <div
                                key={e.id}
                                className={`px-1 py-0.5 rounded text-white truncate justify-center items-center ${hiddenClass} sm:text-[7px] md:text-[14px]`}
                                style={{ backgroundColor: tag ? tag.colour : "hive-honey" }}
                              >
                                {e.name}
                              </div>
                            );
                          })}
                          {dayEvents.length > 2 && (
                            <div className="text-black text-[7px] sm:text-[8px] md:text-[14px]">
                              ...
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
            </div>
        </>)
      }
      </div>
      <DayPopup
        open={!!popupDay}
        onClose={closePopup}
        day={popupDay}
        monthLabel={currentDate.toLocaleDateString("en-CA", { month: "long" })}
        year={currentDate.getFullYear()}
        popupEvents={popupEvents}
        tags={tags}
        userId={userId}
        users={users}
        newEvent={newEvent}

        startDate={`${currentDate.getFullYear()}-${String(
          currentDate.getMonth() + 1
        ).padStart(2, "0")}-${String(popupDay).padStart(2, "0")}`}

        onEventAdded={(event) => {
          if (!event) return;
          setPopupEvents((prev) => [...prev, event]);
          setEvents((prev) => [...prev, event]);
        }}

        onDeleteEvent={async (e) => {
          await deleteEvent(e.id);

          const result = await fetchMonthlyEvents(
            currentDate.getFullYear(),
            currentDate.getMonth()
          );

          if (!result.error) setEvents(result.data);

          setPopupEvents((prev) => prev.filter((ev) => ev.id !== e.id));

          if (selectedEvent?.id === e.id) {
            setSelectedEvent(null);
          }
        }}

        onSelectEvent={setSelectedEvent}
        selectedEvent={selectedEvent}
        setSelectedEvent={setSelectedEvent}
        onTagAdded={async () => {
          const result = await fetchTags();
          if (!result.error) setTags(result.data);
        }}
        onDeleteTag={async (tag) => {
          await deleteTag(tag.id);
          const tagResult = await fetchTags();
          if (!tagResult.error) setTags(tagResult.data);
          const eventResult = await fetchMonthlyEvents(
            currentDate.getFullYear(),
            currentDate.getMonth()
          );
          if (!eventResult.error) setEvents(eventResult.data);
          setPopupEvents(prev => prev.filter(e => e.tag_id !== tag.id));
          if (selectedEvent?.tag_id === tag.id) {
            setSelectedEvent(null);
          }
        }}
      />
    </PageWrapper>
  );
}
