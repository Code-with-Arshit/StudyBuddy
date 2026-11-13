"use client";

import React, { useState } from "react";
import {
  Users,
  CalendarCheck2,
  MessageSquareText,
  FileSpreadsheet,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

interface Props {
  onSignIn: () => Promise<void>;
  onDemoSignIn: () => void;
  isLoading: boolean;
}

export const LoginView: React.FC<Props> = ({
  onSignIn,
  onDemoSignIn,
  isLoading,
}) => {
  const [authError, setAuthError] = useState<string | null>(null);

  const handleGoogleClick = async () => {
    try {
      setAuthError(null);
      await onSignIn();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sign-in failed. Please try again.";
      setAuthError(msg);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8 bg-zinc-50 overflow-hidden">
      {/* Subtle background decoration */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-40">
        <div className="h-[500px] w-[500px] rounded-full bg-gradient-to-tr from-indigo-200/50 to-violet-200/40 blur-3xl" />
        <div className="h-[350px] w-[350px] -translate-x-40 translate-y-30 rounded-full bg-gradient-to-br from-blue-200/40 to-emerald-200/30 blur-3xl" />
      </div>

      <div className="relative w-full max-w-xl">
        {/* Main Login Card */}
        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white p-8 sm:p-10 shadow-xl shadow-zinc-200/60 transition">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
              <Users className="h-7 w-7" />
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Smart Student Matchmaking</span>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
              Study<span className="text-indigo-600">Buddy</span>
            </h1>
            <p className="mt-3 text-sm text-zinc-600 sm:text-base leading-relaxed">
              Find your ideal 4-person Study Pod based on real schedule overlap, study habits, and shared course syllabi.
            </p>
          </div>

          {/* Value Props Grid */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-100 bg-zinc-50/60 p-3.5 text-center">
              <CalendarCheck2 className="mx-auto h-5 w-5 text-indigo-600" />
              <p className="mt-2 text-xs font-semibold text-zinc-900">Schedule Overlap</p>
              <p className="mt-1 text-[11px] text-zinc-500">Finds consensus weekly meeting slots</p>
            </div>

            <div className="rounded-2xl border border-zinc-100 bg-zinc-50/60 p-3.5 text-center">
              <MessageSquareText className="mx-auto h-5 w-5 text-indigo-600" />
              <p className="mt-2 text-xs font-semibold text-zinc-900">Live Group Chat</p>
              <p className="mt-1 text-[11px] text-zinc-500">Real-time messaging with your pod</p>
            </div>

            <div className="rounded-2xl border border-zinc-100 bg-zinc-50/60 p-3.5 text-center">
              <FileSpreadsheet className="mx-auto h-5 w-5 text-indigo-600" />
              <p className="mt-2 text-xs font-semibold text-zinc-900">Syllabus Deadlines</p>
              <p className="mt-1 text-[11px] text-zinc-500">Shared milestone tracking &amp; exams</p>
            </div>
          </div>

          {authError && (
            <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {authError}
            </div>
          )}

          {/* Action CTAs */}
          <div className="mt-8 space-y-3">
            {/* Google Sign In Button */}
            <button
              onClick={handleGoogleClick}
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-3 rounded-2xl border border-zinc-300 bg-white px-5 py-3.5 text-sm font-semibold text-zinc-800 shadow-xs hover:bg-zinc-50 hover:border-zinc-400 active:scale-[0.99] transition disabled:opacity-60 cursor-pointer"
            >
              {/* Google G SVG */}
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  fill="#EA4335"
                />
              </svg>
              <span>{isLoading ? "Signing in..." : "Sign in with Google"}</span>
            </button>

            {/* Instant Demo Access Button */}
            <button
              onClick={onDemoSignIn}
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.99] transition cursor-pointer"
            >
              <span>Explore Demo Student Flow (Instant)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Footer note */}
          <div className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-zinc-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Works immediately out of the box with zero setup required</span>
          </div>
        </div>

        {/* Bottom helper card */}
        <div className="mt-4 rounded-2xl border border-zinc-200 bg-white/80 p-4 text-center text-xs text-zinc-500 backdrop-blur-xs">
          💡 <span className="font-semibold text-zinc-700">Prototype Mode:</span> Google sign-in works seamlessly with realistic student profiles or connects directly to Firebase Auth when env vars are present.
        </div>
      </div>
    </div>
  );
};
