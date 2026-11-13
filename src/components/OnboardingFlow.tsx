"use client";

import React, { useState } from "react";
import {
  UserProfile,
  StudyHabits,
  AvailabilityGrid,
  SessionLength,
  StudyLocation,
} from "@/types/studybuddy";
import {
  UNIVERSITIES,
  MAJORS,
  COMMON_COURSES,
  DAYS,
  HOURS,
  getSlotKey,
} from "@/lib/mockData";
import {
  GraduationCap,
  BookOpen,
  Clock,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Sun,
  Moon,
  Volume2,
  Users2,
  Check,
  Plus,
  X,
  Calendar,
  MapPin,
  Timer,
  CheckCircle2,
} from "lucide-react";

interface Props {
  initialUser: UserProfile;
  onComplete: (updatedProfile: UserProfile) => void;
}

export const OnboardingFlow: React.FC<Props> = ({
  initialUser,
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Step 1: Courses
  const [university, setUniversity] = useState(initialUser.university || "Georgia State University");
  const [major, setMajor] = useState(initialUser.major || "Computer Science");
  const [courses, setCourses] = useState<string[]>(
    initialUser.courses && initialUser.courses.length > 0
      ? initialUser.courses
      : ["CSC 2720: Data Structures", "MATH 2211: Calculus of One Variable I"]
  );
  const [customCourseInput, setCustomCourseInput] = useState("");

  // Step 2: Habits
  const [habits, setHabits] = useState<StudyHabits>(
    initialUser.habits || {
      timePreference: "Night",
      environmentPreference: "Collaborative",
      sessionLength: "Deep Dive (3-4h+)",
      studyLocation: "Library",
    }
  );

  // Step 3: Availability Grid
  const [availability, setAvailability] = useState<AvailabilityGrid>(() => {
    if (initialUser.availability && Object.keys(initialUser.availability).length > 0) {
      return initialUser.availability;
    }
    // Default smart starter preset: Tuesday 2pm-5pm and Thursday 2pm-5pm (good overlaps)
    const initialGrid: AvailabilityGrid = {};
    for (const d of ["Tue", "Thu"]) {
      for (let h = 13; h <= 17; h++) {
        initialGrid[getSlotKey(d, h)] = true;
      }
    }
    return initialGrid;
  });

  const [isMouseDown, setIsMouseDown] = useState(false);
  const [dragMode, setDragMode] = useState<boolean | null>(null);

  // -----------------------------------------------------------
  // Step 1 Helpers
  // -----------------------------------------------------------
  const toggleCourse = (courseCode: string, courseName: string) => {
    const fullTag = `${courseCode}: ${courseName}`;
    if (courses.some((c) => c.startsWith(courseCode))) {
      setCourses(courses.filter((c) => !c.startsWith(courseCode)));
    } else {
      setCourses([...courses, fullTag]);
    }
  };

  const addCustomCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customCourseInput.trim();
    if (!trimmed) return;
    if (!courses.includes(trimmed)) {
      setCourses([...courses, trimmed]);
    }
    setCustomCourseInput("");
  };

  const removeCourse = (courseToRemove: string) => {
    setCourses(courses.filter((c) => c !== courseToRemove));
  };

  // -----------------------------------------------------------
  // Step 3 Helpers (Availability Grid)
  // -----------------------------------------------------------
  const toggleSlot = (slotKey: string, forceValue?: boolean) => {
    setAvailability((prev) => {
      const nextVal = forceValue !== undefined ? forceValue : !prev[slotKey];
      return {
        ...prev,
        [slotKey]: nextVal,
      };
    });
  };

  const handleCellMouseDown = (slotKey: string) => {
    setIsMouseDown(true);
    const nextVal = !availability[slotKey];
    setDragMode(nextVal);
    toggleSlot(slotKey, nextVal);
  };

  const handleCellMouseEnter = (slotKey: string) => {
    if (isMouseDown && dragMode !== null) {
      toggleSlot(slotKey, dragMode);
    }
  };

  const handleMouseUp = () => {
    setIsMouseDown(false);
    setDragMode(null);
  };

  // Quick Presets
  const applyPreset = (preset: "mornings" | "afternoons" | "evenings" | "all" | "clear") => {
    const next: AvailabilityGrid = {};
    if (preset === "clear") {
      setAvailability(next);
      return;
    }

    for (const d of DAYS) {
      for (const h of HOURS) {
        const key = getSlotKey(d.short, h.hour);
        if (preset === "all") {
          next[key] = true;
        } else if (preset === "mornings" && h.hour >= 8 && h.hour <= 12) {
          next[key] = true;
        } else if (preset === "afternoons" && h.hour >= 13 && h.hour <= 17) {
          next[key] = true;
        } else if (preset === "evenings" && h.hour >= 17 && h.hour <= 19) {
          next[key] = true;
        }
      }
    }
    setAvailability(next);
  };

  const selectedSlotCount = Object.values(availability).filter(Boolean).length;

  // -----------------------------------------------------------
  // Submission
  // -----------------------------------------------------------
  const handleFinish = () => {
    const updated: UserProfile = {
      ...initialUser,
      university,
      major,
      courses: courses.length > 0 ? courses : ["CS 61B: Data Structures & Algorithms"],
      habits,
      availability,
      isOnboarded: true,
    };
    onComplete(updated);
  };

  return (
    <div
      className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 select-none"
      onMouseUp={handleMouseUp}
    >
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Pod Matchmaking Setup</span>
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              Build Your Student Profile
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              We use these exact preferences to calculate your schedule overlap and match you with 3 peers.
            </p>
          </div>

          {/* Stepper Indicator */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            {[1, 2, 3].map((stepNum) => (
              <div key={stepNum} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    // Only allow backward navigation or clicking next if validated
                    if (stepNum < currentStep) setCurrentStep(stepNum as 1 | 2 | 3);
                  }}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold transition ${
                    currentStep === stepNum
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                      : stepNum < currentStep
                      ? "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                      : "bg-zinc-100 text-zinc-400"
                  }`}
                >
                  {stepNum < currentStep ? (
                    <Check className="h-4 w-4 stroke-[3]" />
                  ) : (
                    stepNum
                  )}
                </button>
                {stepNum < 3 && (
                  <div
                    className={`h-0.5 w-6 sm:w-10 rounded-full ${
                      stepNum < currentStep ? "bg-indigo-600" : "bg-zinc-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Form Content Card */}
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10 shadow-lg shadow-zinc-200/50">
        {/* ========================================================= */}
        {/* STEP 1: COURSE SELECTION */}
        {/* ========================================================= */}
        {currentStep === 1 && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div>
              <h3 className="text-xl font-bold text-zinc-950 flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-indigo-600" />
                <span>Step 1 — University &amp; Course Selection</span>
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                Specify your academic institution and the specific classes you are currently enrolled in.
              </p>
            </div>

            {/* University & Major Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2">
                  University / College
                </label>
                <select
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 shadow-xs focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                >
                  {UNIVERSITIES.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2">
                  Primary Major / Field of Study
                </label>
                <select
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 shadow-xs focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                >
                  {MAJORS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Selected Courses Chips */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700">
                  Enrolled Classes ({courses.length})
                </label>
                <span className="text-xs text-zinc-400">Select at least one class to match</span>
              </div>

              <div className="min-h-[56px] rounded-2xl border border-zinc-200 bg-zinc-50/60 p-3 flex flex-wrap gap-2 items-center">
                {courses.length === 0 ? (
                  <span className="text-xs text-zinc-400 italic">No courses selected yet. Choose from below or add a custom course code.</span>
                ) : (
                  courses.map((course) => (
                    <span
                      key={course}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-200/80 px-3 py-1.5 text-xs font-medium text-indigo-900 shadow-xs"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
                      <span>{course}</span>
                      <button
                        type="button"
                        onClick={() => removeCourse(course)}
                        className="rounded-full p-0.5 hover:bg-indigo-200/60 text-indigo-500 hover:text-indigo-800 transition"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Custom Course Input */}
            <form onSubmit={addCustomCourse} className="flex gap-2">
              <input
                type="text"
                value={customCourseInput}
                onChange={(e) => setCustomCourseInput(e.target.value)}
                placeholder="Or type custom class (e.g. EECS 126: Random Processes)"
                className="flex-1 rounded-2xl border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 shadow-xs placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-2xl border border-zinc-200 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Class</span>
              </button>
            </form>

            {/* Quick Pick Course Catalog */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                Suggested High-Enrollment Courses
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {COMMON_COURSES.map((cc) => {
                  const isSelected = courses.some((c) => c.startsWith(cc.code));
                  return (
                    <button
                      key={cc.code}
                      type="button"
                      onClick={() => toggleCourse(cc.code, cc.name)}
                      className={`flex flex-col text-left p-3 rounded-2xl border transition text-xs cursor-pointer ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 text-indigo-950 font-medium"
                          : "border-zinc-200 bg-white hover:border-zinc-300 text-zinc-700 hover:bg-zinc-50"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-bold text-zinc-950">{cc.code}</span>
                        {isSelected && (
                          <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                        )}
                      </div>
                      <span className="text-zinc-500 text-[11px] truncate mt-1">
                        {cc.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 1 Footer */}
            <div className="flex justify-end pt-4 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                disabled={courses.length === 0}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer"
              >
                <span>Continue to Study Habits</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 2: STUDY HABITS */}
        {/* ========================================================= */}
        {currentStep === 2 && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div>
              <h3 className="text-xl font-bold text-zinc-950 flex items-center gap-2">
                <Clock className="h-6 w-6 text-indigo-600" />
                <span>Step 2 — Study Habits &amp; Workflow Synergy</span>
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                Choose your peak productivity hours and working environment style to match complementary pod members.
              </p>
            </div>

            {/* Toggle 1: Morning vs Night */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-3">
                1. Peak Energy Window
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Morning Option */}
                <button
                  type="button"
                  onClick={() =>
                    setHabits({ ...habits, timePreference: "Morning" })
                  }
                  className={`relative flex flex-col p-5 rounded-2xl border text-left transition cursor-pointer ${
                    habits.timePreference === "Morning"
                      ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/30 shadow-xs"
                      : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                      <Sun className="h-6 w-6" />
                    </div>
                    {habits.timePreference === "Morning" && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 text-base font-bold text-zinc-900">
                    Morning Bird (8 AM – 2 PM)
                  </h4>
                  <p className="mt-1 text-xs text-zinc-600 leading-relaxed">
                    Fresh morning coffee, early-day focus, clearing problem sets before noon, disciplined schedule.
                  </p>
                </button>

                {/* Night Option */}
                <button
                  type="button"
                  onClick={() =>
                    setHabits({ ...habits, timePreference: "Night" })
                  }
                  className={`relative flex flex-col p-5 rounded-2xl border text-left transition cursor-pointer ${
                    habits.timePreference === "Night"
                      ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/30 shadow-xs"
                      : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                      <Moon className="h-6 w-6" />
                    </div>
                    {habits.timePreference === "Night" && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 text-base font-bold text-zinc-900">
                    Night Owl (6 PM – Midnight+)
                  </h4>
                  <p className="mt-1 text-xs text-zinc-600 leading-relaxed">
                    Uninterrupted late-night flow, nocturnal problem-solving, quiet campus libraries, midnight coding sprints.
                  </p>
                </button>
              </div>
            </div>

            {/* Toggle 2: Quiet vs Collaborative */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-3">
                2. Pod Dynamic &amp; Study Style
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Quiet Option */}
                <button
                  type="button"
                  onClick={() =>
                    setHabits({ ...habits, environmentPreference: "Quiet" })
                  }
                  className={`relative flex flex-col p-5 rounded-2xl border text-left transition cursor-pointer ${
                    habits.environmentPreference === "Quiet"
                      ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/30 shadow-xs"
                      : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                      <Volume2 className="h-6 w-6" />
                    </div>
                    {habits.environmentPreference === "Quiet" && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 text-base font-bold text-zinc-900">
                    Quiet Focus (Silent Accountability)
                  </h4>
                  <p className="mt-1 text-xs text-zinc-600 leading-relaxed">
                    Headphones on, working in parallel silently with Pomodoro timers, asking quick questions as blockers arise.
                  </p>
                </button>

                {/* Collaborative Option */}
                <button
                  type="button"
                  onClick={() =>
                    setHabits({ ...habits, environmentPreference: "Collaborative" })
                  }
                  className={`relative flex flex-col p-5 rounded-2xl border text-left transition cursor-pointer ${
                    habits.environmentPreference === "Collaborative"
                      ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/30 shadow-xs"
                      : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                      <Users2 className="h-6 w-6" />
                    </div>
                    {habits.environmentPreference === "Collaborative" && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 text-base font-bold text-zinc-900">
                    Collaborative (Active Discussion)
                  </h4>
                  <p className="mt-1 text-xs text-zinc-600 leading-relaxed">
                    Whiteboard problem solving, explaining concepts out loud, peer code reviews, active banter &amp; test prep.
                  </p>
                </button>
              </div>
            </div>

            {/* Optional Additional Traits */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2 flex items-center gap-1.5">
                  <Timer className="h-4 w-4 text-zinc-500" />
                  <span>Preferred Session Length</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["Short (1-2h)", "Deep Dive (3-4h+)"] as SessionLength[]).map((len) => (
                    <button
                      key={len}
                      type="button"
                      onClick={() => setHabits({ ...habits, sessionLength: len })}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition cursor-pointer text-center ${
                        habits.sessionLength === len
                          ? "border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold"
                          : "border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700"
                      }`}
                    >
                      {len}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-zinc-500" />
                  <span>Favorite Study Spot</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["Library", "Cafe", "Virtual / Discord", "Lounge"] as StudyLocation[]).map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setHabits({ ...habits, studyLocation: loc })}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition cursor-pointer text-center truncate ${
                        habits.studyLocation === loc
                          ? "border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold"
                          : "border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700"
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 2 Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-zinc-200 px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 transition cursor-pointer"
              >
                <span>Continue to Availability Grid</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 3: AVAILABILITY GRID */}
        {/* ========================================================= */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h3 className="text-xl font-bold text-zinc-950 flex items-center gap-2">
                  <Calendar className="h-6 w-6 text-indigo-600" />
                  <span>Step 3 — Weekly Availability Grid</span>
                </h3>

                <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
                  <span className="h-2 w-2 rounded-full bg-indigo-600" />
                  <span>{selectedSlotCount} free hours selected</span>
                </div>
              </div>
              <p className="mt-1 text-sm text-zinc-500">
                Click or drag across the calendar grid to mark when you are free. The algorithm overlaps this with candidate schedules to calculate your pod&apos;s best weekly meeting time.
              </p>
            </div>

            {/* Quick Action Presets Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-2.5">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-semibold text-zinc-600 mr-1 pl-1">Presets:</span>
                <button
                  type="button"
                  onClick={() => applyPreset("mornings")}
                  className="rounded-lg bg-white border border-zinc-200 px-2.5 py-1 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 transition"
                >
                  Mornings (8am–12pm)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("afternoons")}
                  className="rounded-lg bg-white border border-zinc-200 px-2.5 py-1 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 transition"
                >
                  Afternoons (1pm–5pm)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("evenings")}
                  className="rounded-lg bg-white border border-zinc-200 px-2.5 py-1 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 transition"
                >
                  Evenings (5pm–8pm)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("all")}
                  className="rounded-lg bg-white border border-zinc-200 px-2.5 py-1 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 transition"
                >
                  Select All
                </button>
              </div>

              <button
                type="button"
                onClick={() => applyPreset("clear")}
                className="rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
              >
                Clear All
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white p-3 shadow-xs">
              <table className="w-full border-collapse text-center">
                <thead>
                  <tr>
                    <th className="w-20 pb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Time
                    </th>
                    {DAYS.map((day) => (
                      <th
                        key={day.short}
                        className="pb-3 text-xs font-bold uppercase tracking-wider text-zinc-800"
                      >
                        <div>{day.short}</div>
                        <span className="text-[10px] font-normal text-zinc-400 hidden sm:inline">
                          {day.full}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {HOURS.map((h) => (
                    <tr key={h.hour} className="group">
                      {/* Time Column */}
                      <td className="py-1.5 pr-2 text-right text-[11px] font-semibold text-zinc-400 whitespace-nowrap">
                        {h.label}
                      </td>

                      {/* Day Columns */}
                      {DAYS.map((day) => {
                        const slotKey = getSlotKey(day.short, h.hour);
                        const isSelected = Boolean(availability[slotKey]);

                        return (
                          <td
                            key={slotKey}
                            className="p-1"
                            onMouseDown={() => handleCellMouseDown(slotKey)}
                            onMouseEnter={() => handleCellMouseEnter(slotKey)}
                          >
                            <div
                              className={`h-7 sm:h-8 w-full rounded-lg border transition-all cursor-pointer flex items-center justify-center text-[10px] font-medium ${
                                isSelected
                                  ? "bg-indigo-600 border-indigo-700 text-white shadow-xs font-bold scale-[0.98]"
                                  : "bg-zinc-50/70 border-zinc-200/80 hover:bg-indigo-50/50 hover:border-indigo-300 text-transparent"
                              }`}
                            >
                              {isSelected ? "Free" : ""}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center gap-2 text-xs text-zinc-500 bg-zinc-50 p-3 rounded-xl border border-zinc-200">
              <div className="flex items-center gap-1.5 font-medium text-zinc-700">
                <span className="h-3 w-3 rounded-sm bg-indigo-600" />
                <span>Selected (Free)</span>
              </div>
              <div className="flex items-center gap-1.5 font-medium text-zinc-700 ml-4">
                <span className="h-3 w-3 rounded-sm bg-zinc-100 border border-zinc-300" />
                <span>Unavailable (Busy / In Class)</span>
              </div>
              <span className="ml-auto text-[11px] text-zinc-400">💡 Click &amp; drag across slots to paint quickly</span>
            </div>

            {/* Step 3 Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-zinc-200 px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.99] transition cursor-pointer"
              >
                <Sparkles className="h-5 w-5" />
                <span>Find My Study Pod</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
