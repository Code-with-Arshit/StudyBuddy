"use client";

import React, { useEffect, useState } from "react";
import { UserProfile, StudyPod, PodMember } from "@/types/studybuddy";
import { PodInfoPanel } from "./PodInfoPanel";
import { SyllabusDeadlinesPanel } from "./SyllabusDeadlinesPanel";
import { DirectChatDrawer } from "./DirectChatDrawer";
import {
  Users,
  MessageCircle,
  FileSpreadsheet,
  Calendar,
  RotateCcw,
} from "lucide-react";
import confetti from "canvas-confetti";

interface Props {
  user: UserProfile;
  pod: StudyPod;
  onEditPreferences: () => void;
  onRegeneratePod: () => void;
}

export const DashboardView: React.FC<Props> = ({
  user,
  pod,
  onEditPreferences,
  onRegeneratePod,
}) => {
  // Mobile / tablet panel switcher
  const [activeMobileTab, setActiveMobileTab] = useState<"pod" | "deadlines">("pod");

  // Direct 1-on-1 Chat Drawer state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeChatPeer, setActiveChatPeer] = useState<PodMember>(pod.members[0]);

  useEffect(() => {
    // Fire celebratory confetti on initial pod match
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#4f46e5", "#7c3aed", "#10b981", "#3b82f6"],
      });
    } catch {
      // Ignore if canvas is not ready
    }
  }, []);

  const handleOpenDirectChat = (peer: PodMember) => {
    setActiveChatPeer(peer);
    setIsChatOpen(true);
  };

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 relative">
      {/* Top Banner: Pod Overview */}
      <div className="mb-6 rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200">
              <Users className="h-7 w-7" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950">
                  {pod.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Pod Active</span>
                </span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 border border-indigo-100">
                  {user.university || "University"}
                </span>
              </div>

              <p className="mt-1 text-xs text-zinc-500 flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-zinc-700">Course Focus:</span>
                <span>{pod.primaryCourse}</span>
                <span>•</span>
                <span className="font-semibold text-zinc-700">Matched Overlap:</span>
                <span className="text-indigo-600 font-bold">{pod.bestMeetingTime.formatted}</span>
                <span>•</span>
                <span>4 Members (You + 3 peers)</span>
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
            <button
              onClick={() => handleOpenDirectChat(pod.members[0])}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Direct Chat with Peers</span>
            </button>

            <button
              onClick={onEditPreferences}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 transition cursor-pointer"
            >
              <Calendar className="h-3.5 w-3.5 text-zinc-400" />
              <span>Edit Availability &amp; Habits</span>
            </button>

            <button
              onClick={onRegeneratePod}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-zinc-800 active:scale-95 transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Re-run Matchmaker</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Tab Switcher (Visible only below lg) */}
      <div className="mb-4 flex rounded-2xl border border-zinc-200 bg-white p-1.5 lg:hidden shadow-xs">
        <button
          onClick={() => setActiveMobileTab("pod")}
          className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition ${
            activeMobileTab === "pod"
              ? "bg-indigo-600 text-white shadow-xs"
              : "text-zinc-600 hover:text-zinc-950"
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Pod Info &amp; Members</span>
        </button>

        <button
          onClick={() => setActiveMobileTab("deadlines")}
          className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition ${
            activeMobileTab === "deadlines"
              ? "bg-indigo-600 text-white shadow-xs"
              : "text-zinc-600 hover:text-zinc-950"
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span>Syllabus Deadlines &amp; .ics</span>
        </button>
      </div>

      {/* Desktop-Optimized 2-Column Multi-Panel Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:h-[calc(100vh-16rem)] min-h-[720px]">
        {/* Panel A — Pod Info & Overlap Consensus Time (Desktop: 6 cols) */}
        <section
          className={`lg:col-span-6 h-full ${
            activeMobileTab === "pod" ? "block" : "hidden lg:block"
          }`}
        >
          <PodInfoPanel
            pod={pod}
            user={user}
            onOpenDirectChat={handleOpenDirectChat}
          />
        </section>

        {/* Panel B — Shared Syllabus Deadlines & Calendar Export (Desktop: 6 cols) */}
        <section
          className={`lg:col-span-6 h-full ${
            activeMobileTab === "deadlines" ? "block" : "hidden lg:block"
          }`}
        >
          <SyllabusDeadlinesPanel pod={pod} user={user} />
        </section>
      </div>

      {/* Floating Action Trigger on Bottom-Right for Direct Peer Messages */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => handleOpenDirectChat(activeChatPeer || pod.members[0])}
          className="flex items-center gap-3 rounded-full bg-indigo-600 px-5 py-3 text-white shadow-xl shadow-indigo-600/30 hover:bg-indigo-700 active:scale-95 transition cursor-pointer border border-indigo-500"
        >
          <div className="flex -space-x-1.5 overflow-hidden">
            {pod.members.map((m) => (
              <div
                key={m.id}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-900 text-[9px] font-bold text-white ring-2 ring-indigo-600"
              >
                {m.initials}
              </div>
            ))}
          </div>

          <div className="text-left">
            <p className="text-xs font-bold leading-tight">Peer Direct Chat</p>
            <p className="text-[10px] text-indigo-200 leading-tight">
              {activeChatPeer ? `Chat with ${activeChatPeer.name.split(" ")[0]}` : "1-on-1 Messages"}
            </p>
          </div>

          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        </button>
      </div>

      {/* Right-Side Direct Chat Drawer (1-on-1 with selected peer) */}
      <DirectChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        activePeer={activeChatPeer}
        allPeers={pod.members}
        onSelectPeer={(peer) => setActiveChatPeer(peer)}
        user={user}
      />
    </div>
  );
};
