export type TimePreference = 'Morning' | 'Night';
export type EnvironmentPreference = 'Quiet' | 'Collaborative';
export type SessionLength = 'Short (1-2h)' | 'Deep Dive (3-4h+)';
export type StudyLocation = 'Library' | 'Cafe' | 'Virtual / Discord' | 'Lounge';

export interface StudyHabits {
  timePreference: TimePreference;
  environmentPreference: EnvironmentPreference;
  sessionLength?: SessionLength;
  studyLocation?: StudyLocation;
}

// Map of `Day-Hour` -> boolean, e.g. "Mon-09": true, "Thu-15": true
export type AvailabilityGrid = Record<string, boolean>;

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  university: string;
  major: string;
  courses: string[];
  habits: StudyHabits;
  availability: AvailabilityGrid;
  isOnboarded: boolean;
  createdAt: string;
}

export interface PodMember {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  email?: string;
  major: string;
  university?: string;
  sharedCourses: string[];
  compatibilityScore: number; // e.g. 95
  matchBreakdown: {
    scheduleOverlap: number; // e.g. 96
    habitSynergy: number;    // e.g. 92
    courseMatch: number;     // e.g. 98
  };
  habits: StudyHabits;
  availability: AvailabilityGrid;
  status: 'online' | 'studying' | 'offline';
  bio?: string;
}

export interface BestMeetingTime {
  day: string;          // e.g. "Thursday"
  hour: number;         // 24h format e.g. 15
  formatted: string;    // e.g. "Thursday 3:00 PM"
  timeRange: string;    // e.g. "3:00 PM - 5:00 PM"
  attendeeCount: number;// e.g. 4
  slotKey: string;      // e.g. "Thu-15"
}

export interface StudyPod {
  id: string;
  name: string;
  primaryCourse: string;
  members: PodMember[];
  bestMeetingTime: BestMeetingTime;
  secondaryMeetingTimes: BestMeetingTime[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  podId: string;
  senderId: string;
  senderName: string;
  senderInitials: string;
  senderAvatar?: string;
  text: string;
  timestamp: number;
  isCurrentUser: boolean;
  systemNotification?: boolean;
}

export type DeadlineType = 'Exam' | 'Project' | 'Homework' | 'Quiz' | 'Reading';

export interface SyllabusDeadline {
  id: string;
  podId: string;
  title: string;
  course: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // e.g. "11:59 PM"
  type: DeadlineType;
  completed: boolean;
  weight?: string; // e.g. "20% of Grade"
  notes?: string;
  completedBy?: string[]; // user initials / names
}

export interface SyllabusUploadResult {
  fileName: string;
  courseName: string;
  deadlines: SyllabusDeadline[];
}
