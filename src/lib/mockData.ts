import { StudyHabits, AvailabilityGrid } from "@/types/studybuddy";

export const UNIVERSITIES = [
  "Georgia State University",
  "Georgia Institute of Technology",
  "University of Georgia",
  "Emory University",
  "Kennesaw State University",
  "UC Berkeley",
  "Stanford University",
  "MIT",
  "Harvard University",
  "University of Washington",
  "UT Austin",
  "Columbia University",
  "Carnegie Mellon University",
  "UCLA",
  "University of Michigan",
  "University of Florida",
  "Florida State University",
  "New York University",
  "University of Illinois Urbana-Champaign",
  "Texas A&M University",
  "University of North Carolina at Chapel Hill",
  "University of Southern California",
];

export const MAJORS = [
  "Computer Science",
  "Data Science",
  "Computer Information Systems",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Applied Mathematics",
  "Economics",
  "Bioengineering",
  "Physics",
  "Cognitive Science",
  "Business Administration & Finance",
  "Cybersecurity",
];

export const COMMON_COURSES = [
  // Georgia State University & Standard CS
  { code: "CSC 1301", name: "Principles of Computer Science I" },
  { code: "CSC 1302", name: "Principles of Computer Science II" },
  { code: "CSC 2720", name: "Data Structures" },
  { code: "CSC 2510", name: "Theoretical Foundations of Computer Science" },
  { code: "CSC 4350", name: "Software Engineering" },
  { code: "MATH 2211", name: "Calculus of One Variable I" },
  { code: "MATH 2420", name: "Discrete Mathematics" },
  // National Standard STEM
  { code: "CS 61B", name: "Data Structures & Algorithms" },
  { code: "CS 170", name: "Efficient Algorithms and Intractable Problems" },
  { code: "CS 189", name: "Introduction to Machine Learning" },
  { code: "MATH 54", name: "Linear Algebra & Differential Equations" },
  { code: "DATA 100", name: "Principles & Techniques of Data Science" },
  { code: "STAT 140", name: "Probability & Statistics for Science" },
  { code: "ECON 100A", name: "Microeconomic Theory" },
];

export const DAYS = [
  { short: "Mon", full: "Monday" },
  { short: "Tue", full: "Tuesday" },
  { short: "Wed", full: "Wednesday" },
  { short: "Thu", full: "Thursday" },
  { short: "Fri", full: "Friday" },
] as const;

export const HOURS = [
  { hour: 8, label: "8 AM" },
  { hour: 9, label: "9 AM" },
  { hour: 10, label: "10 AM" },
  { hour: 11, label: "11 AM" },
  { hour: 12, label: "12 PM" },
  { hour: 13, label: "1 PM" },
  { hour: 14, label: "2 PM" },
  { hour: 15, label: "3 PM" },
  { hour: 16, label: "4 PM" },
  { hour: 17, label: "5 PM" },
  { hour: 18, label: "6 PM" },
  { hour: 19, label: "7 PM" },
];

export function getSlotKey(day: string, hour: number): string {
  return `${day}-${hour.toString().padStart(2, "0")}`;
}

export function formatSlotLabel(slotKey: string): string {
  const [dayShort, hourStr] = slotKey.split("-");
  const hour = parseInt(hourStr, 10);
  const dayObj = DAYS.find((d) => d.short === dayShort);
  const dayName = dayObj ? dayObj.full : dayShort;
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${dayName} ${displayHour}:00 ${period}`;
}

// Generate realistic candidate availability
function generateCandidateAvailability(pattern: "afternoons" | "mornings" | "flexible"): AvailabilityGrid {
  const grid: AvailabilityGrid = {};
  for (const day of ["Mon", "Tue", "Wed", "Thu", "Fri"]) {
    for (let h = 8; h <= 19; h++) {
      const key = getSlotKey(day, h);
      if (pattern === "afternoons") {
        grid[key] = (h >= 13 && h <= 17) || (day === "Thu" && (h === 14 || h === 15 || h === 16));
      } else if (pattern === "mornings") {
        grid[key] = (h >= 9 && h <= 13) || (day === "Thu" && h === 15);
      } else {
        grid[key] = h >= 11 && h <= 17 && Math.random() > 0.25;
        if (day === "Thu" && h === 15) grid[key] = true;
      }
    }
  }
  return grid;
}

export const CANDIDATE_STUDENTS: Array<{
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  major: string;
  university: string;
  courses: string[];
  habits: StudyHabits;
  availability: AvailabilityGrid;
  bio: string;
  status: 'online' | 'studying' | 'offline';
}> = [
  {
    id: "student-1",
    name: "Sophia Chen",
    initials: "SC",
    major: "Computer Science",
    university: "Georgia State University",
    courses: ["CSC 2720", "CS 61B", "CSC 1302", "MATH 2211", "MATH 54"],
    habits: {
      timePreference: "Night",
      environmentPreference: "Collaborative",
      sessionLength: "Deep Dive (3-4h+)",
      studyLocation: "Library",
    },
    availability: generateCandidateAvailability("afternoons"),
    bio: "Focusing on algorithmic problem sets, loves whiteboard pseudocode sessions and peer debugging.",
    status: "online",
  },
  {
    id: "student-2",
    name: "Marcus Vance",
    initials: "MV",
    major: "Computer Information Systems",
    university: "Georgia State University",
    courses: ["CSC 2720", "CS 61B", "MATH 2420", "CSC 1301", "EECS 16A"],
    habits: {
      timePreference: "Morning",
      environmentPreference: "Collaborative",
      sessionLength: "Short (1-2h)",
      studyLocation: "Lounge",
    },
    availability: generateCandidateAvailability("afternoons"),
    bio: "Software engineering & systems double-threat. Great with exam reviews and flashcards.",
    status: "online",
  },
  {
    id: "student-3",
    name: "Elena Rostova",
    initials: "ER",
    major: "Data Science & Applied Math",
    university: "Georgia State University",
    courses: ["DATA 100", "CSC 2720", "CS 61B", "MATH 2211", "STAT 140"],
    habits: {
      timePreference: "Night",
      environmentPreference: "Quiet",
      sessionLength: "Deep Dive (3-4h+)",
      studyLocation: "Library",
    },
    availability: generateCandidateAvailability("flexible"),
    bio: "Passionate about math proofs, data visualization pipelines, and shared study accountability.",
    status: "studying",
  },
  {
    id: "student-4",
    name: "David Kim",
    initials: "DK",
    major: "Computer Science",
    university: "Georgia Institute of Technology",
    courses: ["CSC 1302", "CS 61A", "CS 61B", "CS 189"],
    habits: {
      timePreference: "Morning",
      environmentPreference: "Quiet",
      sessionLength: "Short (1-2h)",
      studyLocation: "Cafe",
    },
    availability: generateCandidateAvailability("mornings"),
    bio: "Systems and ML enthusiast looking for consistent weekly study check-ins.",
    status: "offline",
  },
  {
    id: "student-5",
    name: "Ananya Patel",
    initials: "AP",
    major: "Cognitive Science & CS",
    university: "Georgia State University",
    courses: ["CSC 1301", "DATA 100", "STAT 140", "MATH 2420"],
    habits: {
      timePreference: "Night",
      environmentPreference: "Collaborative",
      sessionLength: "Short (1-2h)",
      studyLocation: "Virtual / Discord",
    },
    availability: generateCandidateAvailability("afternoons"),
    bio: "Human-computer interaction and web apps. Loves group study sessions before midterms.",
    status: "online",
  },
];
