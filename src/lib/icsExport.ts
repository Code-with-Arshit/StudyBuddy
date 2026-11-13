import { SyllabusDeadline } from "@/types/studybuddy";

/**
 * Formats a date string (YYYY-MM-DD) and optional time string (e.g. "11:59 PM" or "2:00 PM")
 * into iCalendar DTSTART / DTEND UTC or local format.
 */
function parseDateTimeToIcs(dateStr: string, timeStr?: string): { dtstart: string; dtend: string; isAllDay: boolean } {
  try {
    const cleanDate = dateStr.replace(/[^0-9-]/g, "");
    const [year, month, day] = cleanDate.split("-").map((s) => parseInt(s, 10));

    if (!year || !month || !day) {
      const now = new Date();
      const pad = (n: number) => n.toString().padStart(2, "0");
      const d = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
      return { dtstart: d, dtend: d, isAllDay: true };
    }

    const pad = (n: number) => n.toString().padStart(2, "0");

    if (!timeStr) {
      // All-day event
      const d = `${year}${pad(month)}${pad(day)}`;
      // Next day for DTEND in all day
      const nextDay = new Date(year, month - 1, day + 1);
      const dend = `${nextDay.getFullYear()}${pad(nextDay.getMonth() + 1)}${pad(nextDay.getDate())}`;
      return { dtstart: d, dtend: dend, isAllDay: true };
    }

    // Parse time like "11:59 PM", "2:00 PM", "7:00 PM"
    let hour = 12;
    let minute = 0;
    const match = timeStr.match(/(\d+):?(\d*)\s*(AM|PM)?/i);
    if (match) {
      let h = parseInt(match[1], 10);
      const m = match[2] ? parseInt(match[2], 10) : 0;
      const period = match[3]?.toUpperCase();

      if (period === "PM" && h < 12) h += 12;
      if (period === "AM" && h === 12) h = 0;
      hour = h;
      minute = m;
    }

    const startFormatted = `${year}${pad(month)}${pad(day)}T${pad(hour)}${pad(minute)}00`;
    // 1-hour duration for the deadline / event window
    const endHour = (hour + 1) % 24;
    const endFormatted = `${year}${pad(month)}${pad(day)}T${pad(endHour)}${pad(minute)}00`;

    return { dtstart: startFormatted, dtend: endFormatted, isAllDay: false };
  } catch {
    const d = "20261120";
    return { dtstart: d, dtend: d, isAllDay: true };
  }
}

/**
 * Generates an RFC 5545 compliant .ics string from an array of syllabus deadlines
 */
export function generateIcsCalendar(
  deadlines: SyllabusDeadline[],
  courseName: string = "Course"
): string {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}T${pad(
    now.getHours()
  )}${pad(now.getMinutes())}${pad(now.getSeconds())}Z`;

  const cleanCourse = courseName.replace(/[:/\\;]/g, " - ");

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//StudyBuddy//Student Study Pod Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${cleanCourse} Deadlines - StudyBuddy`,
    "X-WR-CALDESC:Syllabus exam, project, quiz, and homework deadlines synced from StudyBuddy Pod.",
  ];

  for (const dl of deadlines) {
    const { dtstart, dtend, isAllDay } = parseDateTimeToIcs(dl.dueDate, dl.dueTime);
    const uid = `${dl.id || "dl-" + Math.random().toString(36).substring(2, 8)}@studybuddy.app`;

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${uid}`);
    lines.push(`DTSTAMP:${timestamp}`);

    if (isAllDay) {
      lines.push(`DTSTART;VALUE=DATE:${dtstart}`);
      lines.push(`DTEND;VALUE=DATE:${dtend}`);
    } else {
      lines.push(`DTSTART:${dtstart}`);
      lines.push(`DTEND:${dtend}`);
    }

    // Summary & details
    const summary = `[${dl.type.toUpperCase()}] ${dl.title}`;
    lines.push(`SUMMARY:${summary}`);

    const descParts = [
      `Course: ${dl.course || cleanCourse}`,
      `Category: ${dl.type}`,
      dl.weight ? `Grade Weight: ${dl.weight}` : "",
      dl.notes ? `Notes: ${dl.notes}` : "",
      "Imported automatically from StudyBuddy Student Matchmaker",
    ].filter(Boolean);

    lines.push(`DESCRIPTION:${descParts.join("\\n")}`);
    lines.push(`CATEGORIES:${dl.type},StudyBuddy,Academics`);
    lines.push("STATUS:CONFIRMED");
    lines.push("TRANSP:OPAQUE");
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");

  return lines.join("\r\n");
}

/**
 * Triggers a native browser file download for the .ics calendar file
 */
export function downloadIcsFile(
  deadlines: SyllabusDeadline[],
  courseName: string = "Syllabus"
): string {
  const icsContent = generateIcsCalendar(deadlines, courseName);
  const safeName = courseName.replace(/[^a-zA-Z0-9_-]/g, "_").substring(0, 30);
  const fileName = `${safeName || "Syllabus"}_Deadlines.ics`;

  if (typeof window !== "undefined") {
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return fileName;
}
