export function eventOccurrences(event, month, year) {
  const occurrences = [];
  const start = new Date(event.start_date);
  const end = new Date(event.end_date);
  for (let d = start.getTime(); d <= end.getTime(); d += 24 * 60 * 60 * 1000) {
      occurrences.push(new Date(d));
  }
  if (event.recurrence) {
      if (start.getTime() === end.getTime()){
        let current = new Date(start);
        const maxDate = new Date(year, month+1, 0);
      while (current <= maxDate) {
        if (event.recurrence === "Daily") {
          current.setDate(current.getDate() + 1);
        } else if (event.recurrence === "Weekly") {
          current.setDate(current.getDate() + 7);
        } else if (event.recurrence === "Biweekly") {
          current.setDate(current.getDate() + 14);
        } else if (event.recurrence === "Monthly") {
          current.setMonth(current.getMonth() + 1);
        } else if (event.recurrence === "Yearly") {
          current.setFullYear(current.getFullYear() + 1);
        }else{
          break
        }
        for (let d = 0; d <= (end.getTime() - start.getTime()); d += 24 * 60 * 60 * 1000) {
          const occurrenceDay = new Date(current.getTime() + d);
          if (occurrenceDay <= maxDate) {
              occurrences.push(occurrenceDay);
            }
        }
      }
    }
  }
  return occurrences;
}
export function groupEventsByDay(events, month, year) {
  const eventsByDay = {};
  events.forEach(event => {
    const days = eventOccurrences(event, month, year);
    days.forEach(day => {
      const dayKey = day.toISOString().split("T")[0];
      if (!eventsByDay[dayKey]) eventsByDay[dayKey] = [];
      eventsByDay[dayKey].push(event);
    });
  });

  return eventsByDay;
}