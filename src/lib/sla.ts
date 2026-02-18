 export type SlaType = "PADRAO" | "EXPRESSA" | "NEXT_DAY" | "SAME_DAY";
 
 export function addBusinessDays(date: Date, days: number) {
  const d = new Date(date);
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    if (!isWeekend) added++;
  }
  return d;
 }
 
 export function dueDate(emission: Date, sla: SlaType) {
  if (sla === "PADRAO") return addBusinessDays(emission, 5);
  if (sla === "EXPRESSA") return addBusinessDays(emission, 2);
  if (sla === "NEXT_DAY") return new Date(emission.getTime() + 24 * 60 * 60 * 1000);
  if (sla === "SAME_DAY") return new Date(emission.getTime() + 12 * 60 * 60 * 1000);
  return addBusinessDays(emission, 5);
 }
 
 export function isLate(now: Date, emission: Date, sla: SlaType) {
  return now > dueDate(emission, sla);
 }
