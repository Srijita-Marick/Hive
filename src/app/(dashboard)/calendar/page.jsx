"use client"
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import { useState } from "react";

export default function CalendarPage() {
  const now = new Date();
  const year = now.getFullYear()
  const monthNumber = now.getMonth()
  const month = now.toLocaleDateString("en-CA", { month: "long" });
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
  const [popupDay, setPopupDay] = useState(null); // null = no popup
  const [showCalendar, setShowCalendar] = useState(true)
  const handleClick = (day) => {
    setPopupDay(day); // open popup for this day
  };

  const closePopup = () => {
    setPopupDay(null); // close popup
  };
  return (
    <PageWrapper className="text-purple-400" title="Calendar">
     
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        {showCalendar &&( 
          <>
            <div className="text-4xl text-amber-800 ">
              {month.toString()}
            </div>
            <div className="grid grid-cols-7 border-2 border-hive-honey  w-full max-w-5xl mx-auto overflow-x-auto">
            <div className="w-full h-full border-2 border-hive-honey flex justify-center items-center p-1 bg-yellow-300">
                    Sunday
            </div>
            <div className="w-full h-full border-2 border-hive-honey  flex justify-center items-center p-1 bg-yellow-300">
                    Monday
            </div>
            <div className="w-full h-full border-2 border-hive-honey flex justify-center items-center p-1 bg-yellow-300">
                    Tuesday
            </div>
            <div className="w-full h-full border-2 border-hive-honey  flex justify-center items-center p-1 bg-yellow-300">
                    Wednesday
            </div>
            <div className="w-full h-full border-2 border-hive-honey  flex justify-center items-center p-1 bg-yellow-300">
                    Thursday
            </div>
            <div className="w-full h-full border-2 border-hive-honey flex justify-center items-center p-1 bg-yellow-300">
                    Friday
            </div>
            <div className="w-full h-full border-2 border-hive-honey flex justify-center items-center p-1 bg-yellow-300">
                    Saturday
            </div>
            {allDays.map(({ day, isEmpty }, index) =>
                isEmpty ? (
                  <div
                    key={index}
                    className="w-full h-full border-2 border-hive-honey  bg-transparent"
                  />
                ) : (
                  <button
                    key={index}
                    className="w-full h-full border-2 border-hive-honey aspect-square flex justify-left items-left p-1 bg-transparent cursor-pointer"
                    onClick={() => handleClick(day)}
                  >
                    <div
                      className={`w-6 h-6  justify-left flex items-left 
                        ${day === currentDay ? "bg-yellow-300 text-amber-800 font-bold" : "bg-transparent"} 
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
          <div className="bg-white p-6 rounded shadow-lg w-full h-full text-center border-2 border-amber-600">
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
