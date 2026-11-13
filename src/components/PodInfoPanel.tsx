"use client";

import React, { useState } from "react";
import { StudyPod, PodMember, UserProfile } from "@/types/studybuddy";
import {
  Users,
  Calendar,
  Sparkles,
  Clock,
  BookOpen,
  CheckCircle,
  Flame,
  Sun,
  Moon,
  Volume2,
  Users2,
  Check,
  MessageCircle,
} from "lucide-react";

interface Props {
  pod: StudyPod;
  user: UserProfile;
  onOpenDirectChat?: (member: PodMember) => void;
}

export const PodInfoPanel: React.FC<Props> = ({
  pod,
  user,
  onOpenDirectChat,
}) => {
  const [selectedMember, setSelectedMember] = useState<PodMember | null>(null);
  const [calendarSaved, setCalendarSaved] = useState(false);

  const handleSaveCalendar = () => {
    setCalendarSaved(true);
    setTimeout(() => setCalendarSaved(false), 3000);
  };

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto pr-1">
      {/* Dynamic Overlap Highlight Card */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 p-6 text-white shadow-xl shadow-indigo-950/10">
        <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-indigo-500/20 blur-2xl" />

        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 text-xs font-semibold text-indigo-200">
            <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
            <span>Optimal Schedule Overlap</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
            <CheckCircle className="h-3.5 w-3.5" />
            <span>{pod.bestMeetingTime.attendeeCount}/4 Members Free</span>
          </span>
        </div>

        <div className="mt-4">
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-300">
            Best Weekly Meeting Time
          </p>
          <h3 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">
            {pod.bestMeetingTime.formatted}
          </h3>
          <p className="mt-1 text-xs text-indigo-200/90 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            <span>Consensus window: {pod.bestMeetingTime.timeRange}</span>
          </p>
        </div>

        {/* Secondary options */}
        {pod.secondaryMeetingTimes && pod.secondaryMeetingTimes.length > 0 && (
          <div className="mt-4 border-t border-indigo-800/60 pt-3">
            <p className="text-[11px] font-semibold text-indigo-300 uppercase tracking-wider">
              Backup Consensus Slots:
            </p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {pod.secondaryMeetingTimes.slice(0, 2).map((sec, idx) => (
                <span
                  key={idx}
                  className="rounded-lg bg-white/10 px-2 py-1 text-[11px] font-medium text-indigo-100 border border-white/5"
                >
                  {sec.formatted} ({sec.attendeeCount} free)
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="mt-5">
          <button
            onClick={handleSaveCalendar}
            className={`w-full flex items-center justify-center gap-2 rounded-2xl py-2.5 px-4 text-xs font-semibold shadow-md transition cursor-pointer ${
              calendarSaved
                ? "bg-emerald-600 text-white"
                : "bg-white text-indigo-950 hover:bg-indigo-50 active:scale-[0.99]"
            }`}
          >
            {calendarSaved ? (
              <>
                <Check className="h-4 w-4 stroke-[3]" />
                <span>Confirmed for Study Pod!</span>
              </>
            ) : (
              <>
                <Calendar className="h-4 w-4 text-indigo-600" />
                <span>Confirm Pod Meeting Block</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Matched Pod Members List */}
      <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-2">
              <Users className="h-4 w-4 text-indigo-600" />
              <span>Matched Pod Members (3)</span>
            </h4>
            <p className="text-xs text-zinc-500">
              Matched with you ({user.name}) based on schedule &amp; habits
            </p>
          </div>
          <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
            4-Student Pod
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {pod.members.map((member) => (
            <div
              key={member.id}
              onClick={() => setSelectedMember(member)}
              className="group relative rounded-2xl border border-zinc-200 bg-zinc-50/50 p-4 hover:border-indigo-300 hover:bg-indigo-50/30 transition cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                {/* Avatar & Info */}
                <div className="flex items-start gap-3">
                  <div className="relative shrink-0">
                    {member.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.avatarUrl}
                        alt={member.name}
                        className="h-11 w-11 rounded-2xl object-cover ring-2 ring-zinc-200"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-sm font-bold text-white shadow-xs">
                        {member.initials}
                      </div>
                    )}
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full ring-2 ring-white ${
                        member.status === "online"
                          ? "bg-emerald-500"
                          : member.status === "studying"
                          ? "bg-amber-500"
                          : "bg-zinc-400"
                      }`}
                      title={`Status: ${member.status}`}
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h5 className="text-sm font-bold text-zinc-950 group-hover:text-indigo-600 transition">
                        {member.name}
                      </h5>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">
                        • {member.status}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-500 mt-0.5">
                      {member.major} • {member.university || user.university || "University"}
                    </p>

                    {/* Shared Courses Badges */}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {member.sharedCourses.map((c, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 rounded-md bg-white border border-zinc-200 px-2 py-0.5 text-[11px] font-medium text-zinc-700"
                        >
                          <BookOpen className="h-3 w-3 text-indigo-500" />
                          <span>{c}</span>
                        </span>
                      ))}
                    </div>

                    {/* Habits Pills */}
                    <div className="mt-2 flex items-center gap-2 text-[11px] text-zinc-500">
                      <span className="inline-flex items-center gap-1">
                        {member.habits.timePreference === "Morning" ? (
                          <Sun className="h-3 w-3 text-amber-500" />
                        ) : (
                          <Moon className="h-3 w-3 text-indigo-500" />
                        )}
                        <span>{member.habits.timePreference}</span>
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        {member.habits.environmentPreference === "Quiet" ? (
                          <Volume2 className="h-3 w-3 text-teal-600" />
                        ) : (
                          <Users2 className="h-3 w-3 text-violet-600" />
                        )}
                        <span>{member.habits.environmentPreference}</span>
                      </span>
                    </div>

                    {/* Direct 1-on-1 Message Button */}
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDirectChat?.(member);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 active:scale-95 transition cursor-pointer"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Message {member.name.split(" ")[0]}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Compatibility Score Badge */}
                <div className="shrink-0 text-right">
                  <div className="inline-flex flex-col items-end">
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-extrabold text-emerald-700 shadow-2xs">
                      <Flame className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{member.compatibilityScore}%</span>
                    </span>
                    <span className="text-[10px] text-zinc-400 mt-1">Match Score</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Member Details Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-zinc-900/10">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-base font-bold text-white">
                  {selectedMember.initials}
                </div>
                <div>
                  <h4 className="text-base font-bold text-zinc-950">
                    {selectedMember.name}
                  </h4>
                  <p className="text-xs text-zinc-500">
                    {selectedMember.major} • {selectedMember.university || user.university}
                  </p>
                </div>
              </div>
              <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                {selectedMember.compatibilityScore}% Match
              </span>
            </div>

            <p className="mt-4 text-xs text-zinc-600 leading-relaxed bg-zinc-50 p-3 rounded-xl border border-zinc-100">
              &quot;{selectedMember.bio}&quot;
            </p>

            <div className="mt-4 space-y-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Compatibility Breakdown
              </h5>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-600">Schedule Overlap</span>
                  <span className="font-semibold text-zinc-900">
                    {selectedMember.matchBreakdown.scheduleOverlap}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-600">Habit Synergy</span>
                  <span className="font-semibold text-zinc-900">
                    {selectedMember.matchBreakdown.habitSynergy}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-600">Course Overlap</span>
                  <span className="font-semibold text-zinc-900">
                    {selectedMember.matchBreakdown.courseMatch}%
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setSelectedMember(null)}
                className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const target = selectedMember;
                  setSelectedMember(null);
                  onOpenDirectChat?.(target);
                }}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition flex items-center gap-1.5 shadow-xs"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Message {selectedMember.name.split(" ")[0]}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
