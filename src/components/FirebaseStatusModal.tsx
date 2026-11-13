"use client";

import React from "react";
import { isFirebaseConfigured } from "@/lib/firebase";
import { X, CheckCircle2, Database, ShieldCheck, Zap } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const FirebaseStatusModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-zinc-900/10">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${isFirebaseConfigured ? "bg-emerald-100 text-emerald-600" : "bg-indigo-100 text-indigo-600"}`}>
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-zinc-900">BaaS & Backend Integration</h3>
              <p className="text-xs text-zinc-500">Firebase Auth & Cloud Firestore status</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className={`flex items-start gap-3 rounded-xl p-4 ${isFirebaseConfigured ? "bg-emerald-50/80 border border-emerald-200" : "bg-amber-50/80 border border-amber-200"}`}>
            {isFirebaseConfigured ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" />
            ) : (
              <Zap className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
            )}
            <div className="text-sm">
              <p className="font-semibold text-zinc-900">
                {isFirebaseConfigured
                  ? "Connected to Live Firebase"
                  : "Interactive Prototype Mode Active"}
              </p>
              <p className="mt-1 text-zinc-600 text-xs leading-relaxed">
                {isFirebaseConfigured
                  ? "All user profiles, study pods, chat messages, and syllabus deadlines are actively synced with Google Cloud Firestore and Firebase Auth."
                  : "StudyBuddy is fully interactive out of the box using built-in prototype services, local persistence, and simulated real-time onSnapshot listeners. No credentials are required to test or demonstrate every feature."}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Environment Variables for Live Firebase (.env.local)
            </h4>
            <div className="rounded-xl bg-zinc-900 p-3.5 text-xs font-mono text-zinc-200 overflow-x-auto">
              <div>NEXT_PUBLIC_FIREBASE_API_KEY=&quot;AIzaSy...&quot;</div>
              <div>NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=&quot;studybuddy.firebaseapp.com&quot;</div>
              <div>NEXT_PUBLIC_FIREBASE_PROJECT_ID=&quot;studybuddy-prod&quot;</div>
              <div>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=&quot;studybuddy.appspot.com&quot;</div>
              <div>NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=&quot;123456789&quot;</div>
              <div>NEXT_PUBLIC_FIREBASE_APP_ID=&quot;1:123456:web:...&quot;</div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 p-3.5 text-xs text-zinc-600 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0" />
            <span>Modular adapters in <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-zinc-800">src/lib/firebase.ts</code> and <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-zinc-800">src/lib/services.ts</code> ensure automatic hot-plugging.</span>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 transition"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
