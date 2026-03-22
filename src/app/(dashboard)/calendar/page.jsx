"use client"
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Button } from "@/components/ui/button";
import { ArrowBigRight, ArrowBigLeft } from "lucide-react";
import { useState } from "react";

export default function CalendarPage() {
  const now = new Date();
  const year = now.getFullYear()
  const monthNumber = now.getMonth()
  let month = now.toLocaleDateString("en-CA", { month: "long" });
  const daysInMonth = new Date(year, monthNumber + 1, 0).getDate();
  const allDays = []
  let currentDate = new Date();
  let currentDay = currentDate.getDate();
  let findFirst =  new Date();
  findFirst.setDate(1);
  findFirst.setMonth(monthNumber);
  findFirst.setFullYear(year);
  let firstDay = findFirst.getDay();
  if (firstDay != 0){
     for (let i = 0; i < firstDay; i++) {
        allDays.push({ day: null, isEmpty: true }); // add empty placeholders at the start
    }
  }
  for (let i = 1; i <= daysInMonth; i++) {
    allDays.push({ day: i, isEmpty: false });
  }
  if(allDays.length % 7 != 0){
    const remainder = allDays.length % 7
    for (let i = 0; i <= remainder; i++) {
        allDays.push({ day: null, isEmpty: true }); // add empty placeholders at the start
    }
  }
  const [popupDay, setPopupDay] = useState(null); // null = no popup
  const handleClick = (day) => {
    setPopupDay(day); // open popup for this day
  };
  const closePopup = () => {
    setPopupDay(null); // close popup
  };
  const [currentMonth, setMonth] = useState(monthNumber);
  return (
    <PageWrapper className="text-purple-400" title="Calendar">
    
 
  
       <div className="flex flex-col items-center py-12 text-center">
        {( 
          <>
            <div className="text-4xl gap-4 text-white w-full max-w-5xl border-5 border-b-2 border-amber-700 flex justify-center items-center p-1 bg-hive-amber">
                  <ArrowBigLeft size={35} className="mr-2" onClick={
                    () => setMonth(prev => (prev - 1) % 12)}
                   />
                  {new Date(year, currentMonth).toLocaleDateString("en-CA", { month: "long" })}
                  <ArrowBigRight size={35} className="ml-2" onClick={
                    () => setMonth(prev => prev + 1)}
                   />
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
            {allDays.map(({ day, isEmpty }, index) =>
                isEmpty ? (
                  <div
                    key={index}
                     className="w-full h-full border-2 border-hive-amber bg-transparent aspect-square flex justify-center items-center"
                  />
                ) : (
                  <button
                    key={index}
                    className="w-full h-full border-2 border-hive-amber aspect-square flex justify-left items-left p-1 bg-transparent cursor-pointer"
                    onClick={() => handleClick(day)}
                  >
                    <div
                      className={`w-6 h-6 justify-left flex items-left 
                        ${day === currentDay ? "bg-yellow-300 p-0.5 text-amber-800 font-bold" : "bg-transparent"} 
                        rounded-full`}
                    >
                      {day}
                    </div>
                  </button>
                ))}
            </div>
        </>)
      }
        
      </div>
      {popupDay && (
        <div className="fixed inset-0 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow-lg w-full h-full text-center border-2 border-amber-700">
            <h2 className="text-lg font-bold mb-2">Day {popupDay}</h2>
            <p>This is your popup content for day {popupDay}!</p>
            <button
              className="mt-4 px-4 py-2 bg-hive-honey text-white rounded hover:bg-hive-honey-dark"
              onClick={closePopup}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
