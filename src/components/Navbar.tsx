"use client";

import React, { useState } from "react";
import { UserProfile } from "@/types/studybuddy";
import { isFirebaseConfigured } from "@/lib/firebase";
import { FirebaseStatusModal } from "./FirebaseStatusModal";
import {
  Users,
  LogOut,
  RotateCcw,
  Database,
} from "lucide-react";

interface Props {
  user: UserProfile | null;
  currentStep?: "login" | "onboarding" | "dashboard";
  onSignOut: () => void;
  onResetDemo: () => void;
}

export const Navbar: React.FC<Props> = ({
  user,
  onSignOut,
  onResetDemo,
}) => {
  const [showStatusModal, setShowStatusModal] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-zinc-950">
                  Study<span className="text-indigo-600">Buddy</span>
                </span>
                <span className="hidden sm:inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200/50">
                  Student Matchmaker
                </span>
              </div>
              <p className="hidden text-xs text-zinc-500 sm:block">
                Schedule Overlap &amp; Study Habit Matchmaking
              </p>
            </div>
          </div>

          {/* Right Action Items */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* BaaS Status Pill */}
            <button
              onClick={() => setShowStatusModal(true)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer border ${
                isFirebaseConfigured
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                  : "bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100"
              }`}
              title="Click to view Firebase & BaaS details"
            >
              <Database className="h-3.5 w-3.5 text-indigo-600" />
              <span className="hidden md:inline">Backend:</span>
              <span className="font-semibold">
                {isFirebaseConfigured ? "Firebase Live" : "Interactive Prototype"}
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </button>

            {/* Reset Demo button for quick re-testing */}
            <button
              onClick={onResetDemo}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition"
              title="Reset state and test onboarding again"
            >
              <RotateCcw className="h-3.5 w-3.5 text-zinc-400" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>

            {/* User Profile / Status */}
            {user ? (
              <div className="flex items-center gap-2 border-l border-zinc-200 pl-3">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    {user.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="h-8 w-8 rounded-full object-cover ring-2 ring-indigo-500/20"
                      />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                        {user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()}
                      </div>
                    )}
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                  </div>

                  <div className="hidden text-left lg:block">
                    <p className="text-xs font-semibold text-zinc-900 leading-tight">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-zinc-500 leading-tight truncate max-w-[120px]">
                      {user.university || "UC Berkeley"}
                    </p>
                  </div>
                </div>

                <button
                  onClick={onSignOut}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-rose-600 transition"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <FirebaseStatusModal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
      />
    </>
  );
};
