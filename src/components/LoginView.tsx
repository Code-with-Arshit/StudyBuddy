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
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  GraduationCap,
  CheckCircle2,
} from "lucide-react";

interface Props {
  onSignIn: () => Promise<void>;
  onDemoSignIn: () => void;
  onCustomAuth: (name: string, email: string, university?: string) => void;
  isLoading: boolean;
}

export const LoginView: React.FC<Props> = ({
  onSignIn,
  onDemoSignIn,
  onCustomAuth,
  isLoading,
}) => {
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [authError, setAuthError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [resetSentNotice, setResetSentNotice] = useState(false);

  // Form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleGoogleClick = async () => {
    try {
      setAuthError(null);
      await onSignIn();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Google sign-in failed. Please try again.";
      setAuthError(msg);
    }
  };

  const handleAppleClick = () => {
    // Simulated Apple OAuth
    onCustomAuth("Taylor Swift", "t.swift@student.gsu.edu", "Georgia State University");
  };

  const handleSsoClick = () => {
    // Simulated University SSO
    onCustomAuth("Student Panther", "panther@student.gsu.edu", "Georgia State University");
  };

  const handleEmailFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setAuthError("Please enter a valid student or university email address.");
      return;
    }

    if (!password || password.length < 4) {
      setAuthError("Password must be at least 4 characters long.");
      return;
    }

    if (authMode === "signup") {
      const cleanName = fullName.trim();
      if (!cleanName) {
        setAuthError("Please provide your full name for your study pod.");
        return;
      }
      if (password !== confirmPassword) {
        setAuthError("Passwords do not match. Please verify and try again.");
        return;
      }

      onCustomAuth(cleanName, cleanEmail, "Georgia State University");
    } else {
      // Sign In mode
      const derivedName = cleanEmail.split("@")[0].replace(/[._-]/g, " ");
      const formattedName = derivedName
        ? derivedName.charAt(0).toUpperCase() + derivedName.slice(1)
        : "Student User";
      onCustomAuth(formattedName, cleanEmail, "Georgia State University");
    }
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    setResetSentNotice(true);
    setTimeout(() => setResetSentNotice(false), 4000);
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 sm:px-6 lg:px-8 bg-zinc-50 overflow-hidden">
      {/* Background decorations */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-40">
        <div className="h-[520px] w-[520px] rounded-full bg-gradient-to-tr from-indigo-200/50 to-violet-200/40 blur-3xl" />
        <div className="h-[360px] w-[360px] -translate-x-44 translate-y-32 rounded-full bg-gradient-to-br from-blue-200/40 to-emerald-200/30 blur-3xl" />
      </div>

      <div className="relative w-full max-w-xl">
        {/* Main Card */}
        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white p-7 sm:p-10 shadow-xl shadow-zinc-200/60 transition">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
              <Users className="h-7 w-7" />
            </div>

            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Smart Student Matchmaking</span>
            </div>

            <h1 className="mt-2 text-2xl font-black tracking-tight text-zinc-950 sm:text-3xl">
              Study<span className="text-indigo-600">Buddy</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-zinc-500 max-w-md mx-auto">
              Match with peers at Georgia State University &amp; partner colleges based on schedule overlap, habits, and shared course syllabi.
            </p>
          </div>

          {/* Mode Tabs: Sign In vs Sign Up */}
          <div className="mt-6 flex rounded-2xl border border-zinc-200 bg-zinc-100/70 p-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode("signin");
                setAuthError(null);
              }}
              className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
                authMode === "signin"
                  ? "bg-white text-zinc-950 shadow-xs"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("signup");
                setAuthError(null);
              }}
              className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
                authMode === "signup"
                  ? "bg-white text-zinc-950 shadow-xs"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Social OAuth Providers */}
          <div className="mt-6 space-y-2.5">
            {/* Google */}
            <button
              type="button"
              onClick={handleGoogleClick}
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-3 rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-xs sm:text-sm font-semibold text-zinc-800 shadow-2xs hover:bg-zinc-50 hover:border-zinc-400 active:scale-[0.99] transition cursor-pointer disabled:opacity-60"
            >
              <svg className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" viewBox="0 0 24 24">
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
              <span>{authMode === "signup" ? "Sign up with Google" : "Continue with Google"}</span>
            </button>

            {/* Apple & University SSO Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Apple */}
              <button
                type="button"
                onClick={handleAppleClick}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 rounded-2xl bg-zinc-950 px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-2xs hover:bg-zinc-800 active:scale-[0.99] transition cursor-pointer"
              >
                <svg className="h-4 w-4 fill-current shrink-0" viewBox="0 0 170 170">
                  <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.67-7.81-11.96-14.34-6.3-9.59-11.21-20.2-14.74-31.84-3.53-11.64-5.29-22.75-5.29-33.32 0-14.15 3.53-25.96 10.59-35.43 7.06-9.47 16.03-14.28 26.9-14.43 4.8 0 10.4 1.34 16.8 4.02 6.4 2.68 10.42 4.07 12.06 4.17 1.94-.1 6.13-1.57 12.57-4.4 6.44-2.83 11.83-4.14 16.16-3.93 11.87.61 21.36 4.79 28.46 12.56-10.48 6.35-15.61 15.14-15.39 26.37.22 8.78 3.59 16.27 10.12 22.47 6.53 6.2 14.37 9.87 23.52 11.01-2.45 7.6-5.46 15.17-9.05 22.71zm-28.79-111.45c0 6.64-2.46 12.87-7.39 18.7-4.93 5.82-10.97 9.38-18.12 10.67-.32-1.3-.49-2.5-.49-3.6 0-6.64 2.64-13.06 7.91-19.26 5.27-6.2 11.51-9.76 18.71-10.68.22 1.39.38 2.78.38 4.17z" />
                </svg>
                <span>Apple</span>
              </button>

              {/* Student SSO */}
              <button
                type="button"
                onClick={handleSsoClick}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-xs sm:text-sm font-semibold text-zinc-800 shadow-2xs hover:bg-zinc-100 hover:border-zinc-400 active:scale-[0.99] transition cursor-pointer"
              >
                <GraduationCap className="h-4 w-4 text-indigo-600 shrink-0" />
                <span>Student SSO</span>
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-zinc-400 font-semibold tracking-wider">
                Or with student email
              </span>
            </div>
          </div>

          {/* Error Message */}
          {authError && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {authError}
            </div>
          )}

          {/* Reset link confirmation */}
          {resetSentNotice && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Password reset link sent to your student email (Demo Mode).</span>
            </div>
          )}

          {/* Email / Password Form */}
          <form onSubmit={handleEmailFormSubmit} className="space-y-3.5">
            {/* Full Name (Sign Up only) */}
            {authMode === "signup" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Arshit Bharara"
                    className="w-full rounded-2xl border border-zinc-300 bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm text-zinc-900 shadow-2xs placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>
              </div>
            )}

            {/* Student Email */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                Student Email (.edu or campus)
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. jrivera@student.gsu.edu"
                  className="w-full rounded-2xl border border-zinc-300 bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm text-zinc-900 shadow-2xs placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700">
                  Password
                </label>
                {authMode === "signin" && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-zinc-300 bg-white pl-10 pr-10 py-2.5 text-xs sm:text-sm text-zinc-900 shadow-2xs placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 p-0.5"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password (Sign Up only) */}
            {authMode === "signup" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl border border-zinc-300 bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm text-zinc-900 shadow-2xs placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.99] transition cursor-pointer"
            >
              <span>{authMode === "signup" ? "Create Account & Setup Pod" : "Sign In with Email"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Access (1-Click) */}
          <div className="mt-5 pt-4 border-t border-zinc-100 text-center">
            <button
              type="button"
              onClick={onDemoSignIn}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 px-3.5 py-1.5 text-xs font-semibold text-zinc-700 transition cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              <span>Or try 1-Click Demo Student (Arshit Bharara • GSU CS)</span>
            </button>
          </div>

          {/* Value Props Row */}
          <div className="mt-6 grid grid-cols-3 gap-2 border-t border-zinc-100 pt-4 text-center">
            <div className="p-1">
              <CalendarCheck2 className="mx-auto h-4 w-4 text-indigo-600" />
              <p className="mt-1 text-[11px] font-semibold text-zinc-800">Schedule Overlap</p>
            </div>
            <div className="p-1">
              <MessageSquareText className="mx-auto h-4 w-4 text-indigo-600" />
              <p className="mt-1 text-[11px] font-semibold text-zinc-800">1-on-1 Peer Chat</p>
            </div>
            <div className="p-1">
              <FileSpreadsheet className="mx-auto h-4 w-4 text-indigo-600" />
              <p className="mt-1 text-[11px] font-semibold text-zinc-800">Syllabus .ics Sync</p>
            </div>
          </div>

          {/* Footer note */}
          <div className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Demo Mode — Zero database required to test full flow</span>
          </div>
        </div>
      </div>
    </div>
  );
};
