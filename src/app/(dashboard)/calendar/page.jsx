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
  const allDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  let currentDate = new Date();
    const [popupDay, setPopupDay] = useState(null); // null = no popup

  const handleClick = (day) => {
    setPopupDay(day); // open popup for this day
  };

  const closePopup = () => {
    setPopupDay(null); // close popup
  };
  return (
    <PageWrapper className="text-purple-400" title="Calendar">
     
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <Calendar className="h-12 w-12 text-red-400" />
        <p className="text text-blue-500">Shared calendar coming soon.</p>
        
        <p>Below is a calendar for you to update and fill out, today is {currentDate.toDateString()}</p>
        <div className="text-4xl text-amber-800 ">
        {month.toString()}
        </div>

        <div className="grid grid-cols-7 border-2 border-hive-honey border-collapse w-full max-w-4xl mx-auto">
          {allDays.map((day) => (
            <button
              key={day}
              className="w-full h-full border-2 border-hive-honey aspect-square flex justify-start items-start p-1 bg-transparent, cursor-pointer"
              onClick={() => handleClick(day)}
            >
              {day}
            </button>
          ))}
        </div>
      </div>
      {popupDay && (
        <div className="fixed inset-0 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow-lg w-64 text-center border-2 border-amber-600">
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
