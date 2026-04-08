export function eventOccurrences(event, month, year) {
  const occurrences = [];
  const start = new Date(event.start_date);
  const end = new Date(event.end_date);
  const eventDays = Math.round((end - start) / (24 * 60 * 60 * 1000));
  for (let d = 0; d <= eventDays; d++) {
    const day = new Date(start.getTime() + d * 24 * 60 * 60 * 1000);
    if (day.getMonth() === month || day.getFullYear() === year) occurrences.push(day);
  }
  if (event.recurrence) {    
    let current = new Date(start);
    const maxDate = new Date(year, month + 1, 0);
    while (true) {
      if (event.recurrence === "Daily") {
        current.setDate(current.getDate() + 1);
      }else if (event.recurrence === "Weekly"){
         current.setDate(current.getDate() + 7);
      }else if (event.recurrence === "Biweekly"){
        current.setDate(current.getDate() + 14);
      }else if (event.recurrence === "Monthly"){
        current.setMonth(current.getMonth() + 1);
      }else if (event.recurrence === "Yearly"){
        current.setFullYear(current.getFullYear() + 1);
      }else{
        break;
      }
      if (current > maxDate) {
        break;
      }
      for (let d = 0; d <= eventDays; d++) {
        const day = new Date(current.getTime() + d * 24 * 60 * 60 * 1000);
        if (day <= maxDate) {
          occurrences.push(day);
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
    const duration = new Date(event.end_date).getTime() - new Date(event.start_date).getTime();
    console.log("dur", duration);
    days.forEach(day => {
      const dayKey = day.toISOString().split("T")[0];
      const occurrenceEvent = { ...event };
      occurrenceEvent.start_date = dayKey;
      const endDay = new Date(day.getTime() + duration);
      occurrenceEvent.end_date = endDay.toISOString().split("T")[0];

      if (!eventsByDay[dayKey]) eventsByDay[dayKey] = [];
      eventsByDay[dayKey].push(occurrenceEvent);
    });
  });

  return eventsByDay;
}