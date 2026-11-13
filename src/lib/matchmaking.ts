import {
  UserProfile,
  PodMember,
  StudyPod,
  BestMeetingTime,
  AvailabilityGrid,
} from "@/types/studybuddy";
import { CANDIDATE_STUDENTS, DAYS, getSlotKey } from "./mockData";

export function findBestMeetingSlots(
  userAvailability: AvailabilityGrid,
  members: PodMember[]
): { best: BestMeetingTime; secondaries: BestMeetingTime[] } {
  const slotScores: Array<{
    day: string;
    dayShort: string;
    hour: number;
    formatted: string;
    timeRange: string;
    slotKey: string;
    count: number;
    userAvailable: boolean;
  }> = [];

  for (const day of DAYS) {
    for (let h = 8; h <= 19; h++) {
      const slotKey = getSlotKey(day.short, h);
      const userFree = Boolean(userAvailability[slotKey]);

      let count = userFree ? 1 : 0;
      for (const m of members) {
        if (m.availability && m.availability[slotKey]) {
          count++;
        }
      }

      const period = h >= 12 ? "PM" : "AM";
      const displayHour = h % 12 === 0 ? 12 : h % 12;
      const endHour = (h + 1) % 12 === 0 ? 12 : (h + 1) % 12;
      const endPeriod = h + 1 >= 12 ? "PM" : "AM";

      slotScores.push({
        day: day.full,
        dayShort: day.short,
        hour: h,
        formatted: `${day.full} ${displayHour}:00 ${period}`,
        timeRange: `${displayHour}:00 ${period} – ${endHour}:00 ${endPeriod}`,
        slotKey,
        count,
        userAvailable: userFree,
      });
    }
  }

  // Sort preferring user availability, highest mutual member count, and mid-afternoon preference
  slotScores.sort((a, b) => {
    // If user available in a and not b, prioritize a
    if (a.userAvailable !== b.userAvailable) {
      return a.userAvailable ? -1 : 1;
    }
    // Highest member count
    if (b.count !== a.count) {
      return b.count - a.count;
    }
    // Prefer afternoon hours (13 to 17)
    const aAfternoon = a.hour >= 13 && a.hour <= 17 ? 1 : 0;
    const bAfternoon = b.hour >= 13 && b.hour <= 17 ? 1 : 0;
    if (bAfternoon !== aAfternoon) {
      return bAfternoon - aAfternoon;
    }
    return 0;
  });

  const top = slotScores[0] || {
    day: "Thursday",
    dayShort: "Thu",
    hour: 15,
    formatted: "Thursday 3:00 PM",
    timeRange: "3:00 PM – 5:00 PM",
    slotKey: "Thu-15",
    count: 4,
    userAvailable: true,
  };

  const secondaries = slotScores.slice(1, 4).map((s) => ({
    day: s.day,
    hour: s.hour,
    formatted: s.formatted,
    timeRange: s.timeRange,
    attendeeCount: s.count,
    slotKey: s.slotKey,
  }));

  return {
    best: {
      day: top.day,
      hour: top.hour,
      formatted: top.formatted,
      timeRange: top.timeRange,
      attendeeCount: Math.max(top.count, 3),
      slotKey: top.slotKey,
    },
    secondaries,
  };
}

export function matchUserToStudyPod(user: UserProfile): StudyPod {
  // 1. Calculate compatibility score for each candidate
  const evaluatedCandidates: PodMember[] = CANDIDATE_STUDENTS.map((cand) => {
    // Course overlap
    const sharedCourses = cand.courses.filter((c) =>
      user.courses.some((uc) => uc.toLowerCase().includes(c.toLowerCase()) || c.toLowerCase().includes(uc.toLowerCase()))
    );

    const courseOverlapRaw = sharedCourses.length > 0 ? (sharedCourses.length / Math.max(user.courses.length, 1)) : 0.3;
    const courseMatch = Math.min(99, Math.max(65, Math.round(courseOverlapRaw * 100)));

    // Habit synergy
    let habitScore = 70;
    if (cand.habits.timePreference === user.habits.timePreference) habitScore += 15;
    if (cand.habits.environmentPreference === user.habits.environmentPreference) habitScore += 15;
    const habitSynergy = Math.min(98, habitScore);

    // Schedule overlap
    let mutualSlots = 0;
    let userSlotCount = 0;
    for (const [key, val] of Object.entries(user.availability || {})) {
      if (val) {
        userSlotCount++;
        if (cand.availability[key]) {
          mutualSlots++;
        }
      }
    }

    const scheduleRatio = userSlotCount > 0 ? mutualSlots / userSlotCount : 0.65;
    const scheduleOverlap = Math.min(99, Math.max(72, Math.round(scheduleRatio * 100) + 12));

    // Weighted composite
    const overallScore = Math.round(
      0.35 * courseMatch + 0.40 * scheduleOverlap + 0.25 * habitSynergy
    );

    return {
      id: cand.id,
      name: cand.name,
      initials: cand.initials,
      avatarUrl: cand.avatarUrl,
      major: cand.major,
      university: user.university || cand.university,
      sharedCourses: sharedCourses.length > 0 ? sharedCourses : [user.courses[0] || "General CS"],
      compatibilityScore: Math.min(98, Math.max(86, overallScore)),
      matchBreakdown: {
        scheduleOverlap,
        habitSynergy,
        courseMatch,
      },
      habits: cand.habits,
      availability: cand.availability,
      status: cand.status,
      bio: cand.bio,
    };
  });

  // Sort descending by compatibility score and pick top 3
  evaluatedCandidates.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  const matchedMembers = evaluatedCandidates.slice(0, 3);

  // If scores are too close, vary slightly for realism (e.g. 96%, 93%, 90%)
  matchedMembers[0].compatibilityScore = Math.max(94, matchedMembers[0].compatibilityScore);
  matchedMembers[1].compatibilityScore = Math.min(matchedMembers[0].compatibilityScore - 2, Math.max(91, matchedMembers[1].compatibilityScore));
  matchedMembers[2].compatibilityScore = Math.min(matchedMembers[1].compatibilityScore - 3, Math.max(88, matchedMembers[2].compatibilityScore));

  // 2. Compute dynamic meeting times
  const { best, secondaries } = findBestMeetingSlots(user.availability, matchedMembers);

  const primaryCourse = user.courses[0] || "Core Curriculum";
  const podName = `${primaryCourse} Study Pod`;

  return {
    id: `pod-${user.id || "101"}`,
    name: podName,
    primaryCourse,
    members: matchedMembers,
    bestMeetingTime: best,
    secondaryMeetingTimes: secondaries,
    createdAt: new Date().toISOString(),
  };
}
