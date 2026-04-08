"use client"
import Link from "next/link";
import { Calendar } from "lucide-react";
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
  const [hasGroup, setHasGroup] = useState(false)
  let currentDay = currentDate.getDate();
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
    if (!hasGroup) return;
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
      newDays.push({ day: i, isEmpty: false,  events: eventDictionary[dayKey] || [] });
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
        <div className="text-hive-amber font-bold text-4xl mb-2">
                {currentDate.toLocaleDateString("en-CA", { year: "numeric"})}
        </div>
       <div className="mb-4 flex flex-col items-center text-center">
        {( 
          <>
            <div className="text-4xl gap-4 pb-2 text-white w-full max-w-5xl border-5 border-b-2 border-amber-700 flex justify-between items-center p-1 bg-hive-amber">
              <div className="text-hive-amber font-bold text-3xl ml-1 ">
                {currentDate.toLocaleDateString("en-CA", { year: "numeric"})}
              </div>
              
              <div className="text-4xl gap-4 pb-2 text-white w-full  border-amber-700 flex justify-center items-center p-1 bg-hive-amber">
                  <ArrowBigLeft size={35} className="mr-2" onClick={
                    () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
                   />
                  {currentDate.toLocaleDateString("en-CA", { month: "long"})}
                  <ArrowBigRight size={35} className="ml-2" onClick={
                    () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
                   />
              </div>
              <div className="text-hive-amber font-bold text-3xl mr-1 ">
                {currentDate.toLocaleDateString("en-CA", { year: "numeric"})}
              </div>
            </div>
            <div className="grid grid-cols-7 border-2 border-amber-700  w-full max-w-5xl mx-auto  overflow-x-auto">
            <div className="w-full h-full border-2 border-t-0 border-hive-amber flex justify-center items-center p-1 bg-yellow-300 text-center text-[12px] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Sun</span>
                <span className="hidden sm:inline">Sunday</span>
            </div>
            <div className="w-full h-full border-2 border-t-0 border-hive-amber flex justify-center items-center p-1 bg-yellow-300 text-center text-[12px] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Mon</span>
                <span className="hidden sm:inline">Monday</span>  
            </div>
            <div className="w-full h-full border-2 border-t-0 border-hive-amber flex justify-center items-center p-1 bg-yellow-300 text-center text-[12px] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Tues</span>
                <span className="hidden sm:inline">Tuesday</span> 
            </div>
            <div className="w-full h-full border-2 border-t-0 border-hive-amber flex justify-center items-center p-1 bg-yellow-300 text-center text-[12px] sm:text-xs md:text-xl lg:text-xl min-w-0">
                <span className="sm:hidden">Wed</span>
                <span className="hidden sm:inline">Wednesday</span>
            </div>
            <div className="w-full h-full border-2 border-t-0 border-hive-amber flex justify-center items-center p-1 bg-yellow-300 text-center text-[12px] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Thurs</span>
                <span className="hidden sm:inline">Thursday</span>
            </div>
            <div className="w-full h-full border-2 border-t-0 border-hive-amber flex justify-center items-center p-1 bg-yellow-300 text-center text-[12px] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Fri</span>
                <span className="hidden sm:inline">Friday</span>
            </div>
            <div className="w-full h-full border-2 border-t-0 border-hive-amber flex justify-center items-center p-1 bg-yellow-300 text-center text-[12px] sm:text-xs md:text-xl lg:text-xl truncate min-w-0">
                <span className="sm:hidden">Sat</span>
                <span className="hidden sm:inline">Saturday</span>
            </div>
            {allDays.map(({ day, isEmpty,  events = [] }, index) =>
                isEmpty ? (
                  <div
                    key={index}
                     className="w-full h-full border-2 border-hive-amber bg-white aspect-square flex justify-center items-center"
                  />
                ) : (
                  <button
                    key={index}
                    className="w-full h-full border-2 border-hive-amber aspect-square flex flex-col items-left p-1 bg-white cursor-pointer overflow-hidden"
                    onClick={() => handleClick(day, events)}
                  >
                    <div
                      className={`self-start justify-left flex flex-col items-left gap-[5%] text-[10px] sm:text-[10px] md:text-[16px]
                        ${currentDate.getFullYear() === today.getFullYear() && currentDate.getMonth() === today.getMonth() && day === currentDay ? "w-6 h-6 bg-yellow-300 p-0.5 text-amber-800 font-bold" : "bg-transparent"} 
                        rounded-full`}
                    >
                      {day}
                    </div>
                    <div className="mt-1 flex flex-col justify-center items-center w-full">
                      {events.length > 0 && (
                        <div className="flex flex-col gap-1 w-full text-[8px]">
                          {events.map((e, index) => {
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
                          {events.length > 2 && (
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
      {popupDay && (
        <div className="fixed inset-0 flex items-center justify-center ">
          <div className="bg-white p-6 rounded shadow-lg w-full h-7/8 max-h-[90vh] overflow-auto text-center border-2 border-amber-700">
            <h2 className="text-lg font-bold mb-2">{currentDate.toLocaleDateString("en-CA", { month: "long" })} {popupDay}, {currentDate.toLocaleDateString("en-CA", {year: "numeric" })}</h2>
            <Card className="max-h-96 overflow-y-auto mx-auto w-full md:w-1/2 lg:w-1/3">
              <CardContent className="flex flex-col gap-3">
                {popupEvents.length > 0 ? (
                        <div className=" flex flex-col gap-4 text-lg w-full">
                            {popupEvents.map(e => {
                              const tag = tags.find(t => t.id === e.tag_id); 
                              return (
                               <Card
                                  key={e.id}
                                  className="px-2 py-1 rounded-2xl text-white truncate text-center relative"
                                  style={{ backgroundColor: tag ? tag.colour : "hive-amber" }}
                                  onClick={() => setSelectedEvent(e)}
                                >
                                  <CardContent>
                                    {/* Name centered horizontally */}
                                    <div className="text-center font-semibold text-base">
                                      {e.name}
                                    </div>

                                    {/* Trash button absolutely positioned on the right, vertically centered */}
                                    <button
                                      className="absolute right-2 top-1/2 transform -translate-y-1/2 hover:text-hive-danger font-extrabold"
                                      onClick={async (clickEvent) => {
                                        clickEvent.stopPropagation();
                                        await deleteEvent(e.id);
                                        const result = await fetchMonthlyEvents(currentDate.getFullYear(), currentDate.getMonth());
                                        if (!result.error) setEvents(result.data);
                                        setPopupEvents(prev => prev.filter(event => event.id !== e.id));
                                        if (selectedEvent?.id === e.id) setSelectedEvent(null);
                                      }}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>

                                    {/* Event details */}
                                    <div className="flex flex-wrap justify-center gap-4 mt-1 text-sm text-center">
                                      <div>Start Date: {e.start_date}</div>
                                      <div>End Date: {e.end_date}</div>

                                      {(e.start_time || e.end_time) && (
                                        <>
                                          {e.start_time && 
                                            <div> Start Time:{" "}
                                              {new Date(`1970-01-01T${e.start_time}`).toLocaleTimeString([], {
                                                hour: "numeric",
                                                minute: "2-digit",
                                              })}
                                            </div>}
                                          {e.end_time && 
                                            <div> End Time:{" "}
                                              {new Date(`1970-01-01T${e.end_time}`).toLocaleTimeString([], {
                                                hour: "numeric",
                                                minute: "2-digit",
                                              })}
                                            </div>}
                                        </>
                                      )}
                                      {!e.start_time && !e.end_time && <div>Time: All Day</div>}
                                    </div>
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-black">
                            No events scheduled for today.
                          </div>
                        )}
                        {selectedEvent && (
                          <EventDetails
                            tags={tags}
                            event={selectedEvent}
                            onClose={() => setSelectedEvent(null)}
                            onDelete={(deletedId) => {
                              setEvents(prev => prev.filter(e => e.id !== deletedId));
                              setPopupEvents(prev => prev.filter(e => e.id !== deletedId));
                            }}
                          />
                        )}
              </CardContent>
            </Card>
            
            <div className="flex items-center justify-center w-full max-w-5xl mx-auto">
                <div className="flex mt-4 items-center justify-center w-full" >
                    <Card className="w-full max-w-lg mx-auto">
                      <CardContent>
                        <div className="text-hive-amber text-xl font-serif">Tags</div>
                        {tags.length === 0 ? (
                              <div className="text-xs mt-2 px-6 py-1 bg-hive-danger text-white rounded-4xl">
                                No tags yet
                              </div>
                            ) : (
                              tags.map((tag) => (
                              <div
                                key={tag.id}
                                className="text-lg mt-2 px-6 py-1 text-white rounded-4xl flex justify-between items-center"
                                style={{ backgroundColor: tag.colour }}>
                                {tag.name}
                                {userId === tag.created_by && (
                                  <button
                                    className="ml-4 hover:text-hive-danger font-extrabold "
                                    onClick={async () => {
                                      await deleteTag(tag.id);
                                      const tagResult = await fetchTags();
                                      if (!tagResult.error) setTags(tagResult.data);
                                      const eventResult = await fetchMonthlyEvents(currentDate.getFullYear(), currentDate.getMonth());
                                        if (!eventResult.error) setEvents(eventResult.data);
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4 font-bold" />
                                  </button>)}
                              </div>
                            ))
                          )}
                          <TagForm onTagAdded={async () => {
                                const result = await fetchTags();
                                if (!result.error) setTags(result.data);}}
                          />
                      </CardContent>
                    </Card>
                </div>
              
              </div>
              <div className="flex flex-row gap-7 items-center justify-center">
                <button
                  className="mt-4 px-3 py-1.5 bg-hive-honey text-white rounded hover:bg-hive-amber"
                  onClick={closePopup}
                >
                  Close
                </button>

                {!newEvent && popupDay && (
                      <EventForm
                        tags={tags}
                        users={users}
                        userId={userId}
                        onEventAdded={async (event) => {
                          if (!event) return;
                          setPopupEvents(prev => [...prev, event]);
                          setEvents(prev => [...prev, event]);
                        }}
                        startDate={`${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(popupDay).padStart(2, "0")}`}
                      />
                    )}
              </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
