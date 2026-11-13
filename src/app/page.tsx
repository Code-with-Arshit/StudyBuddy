"use client";

import React, { useState, useEffect } from "react";
import { UserProfile, StudyPod } from "@/types/studybuddy";
import {
  signInWithGoogle,
  signOutUser,
  getUserProfile,
  saveUserProfile,
  getOrCreateStudyPod,
  resetStudyPod,
} from "@/lib/services";
import { Navbar } from "@/components/Navbar";
import { LoginView } from "@/components/LoginView";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { DashboardView } from "@/components/DashboardView";

export default function StudyBuddyApp() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [pod, setPod] = useState<StudyPod | null>(null);
  const [step, setStep] = useState<"login" | "onboarding" | "dashboard">("login");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load existing profile & pod on initial mount
  useEffect(() => {
    async function loadInitial() {
      try {
        const saved = await getUserProfile("current");
        if (saved) {
          setUser(saved);
          if (saved.isOnboarded) {
            const currentPod = await getOrCreateStudyPod(saved);
            setPod(currentPod);
            setStep("dashboard");
          } else {
            setStep("onboarding");
          }
        } else {
          setStep("login");
        }
      } catch (err) {
        console.warn("Failed to load initial session:", err);
        setStep("login");
      } finally {
        setIsLoading(false);
      }
    }
    loadInitial();
  }, []);

  // Google Sign-In
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const authData = await signInWithGoogle();
      const existing = await getUserProfile(authData.id);

      if (existing && existing.isOnboarded) {
        setUser(existing);
        const userPod = await getOrCreateStudyPod(existing);
        setPod(userPod);
        setStep("dashboard");
      } else {
        const newProfile: UserProfile = {
          id: authData.id,
          name: authData.name,
          email: authData.email,
          avatarUrl: authData.avatarUrl,
          university: "Georgia State University",
          major: "Computer Science",
          courses: ["CSC 2720: Data Structures", "MATH 2211: Calculus of One Variable I"],
          habits: {
            timePreference: "Night",
            environmentPreference: "Collaborative",
            sessionLength: "Deep Dive (3-4h+)",
            studyLocation: "Library",
          },
          availability: {},
          isOnboarded: false,
          createdAt: new Date().toISOString(),
        };
        await saveUserProfile(newProfile);
        setUser(newProfile);
        setStep("onboarding");
      }
    } catch (err) {
      console.error("Sign-in error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Demo Sign-In
  const handleDemoSignIn = async () => {
    setIsLoading(true);
    const demoProfile: UserProfile = {
      id: "demo-alex-rivera",
      name: "Alex Rivera",
      email: "alex.rivera@student.gsu.edu",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      university: "Georgia State University",
      major: "Computer Science",
      courses: ["CSC 2720: Data Structures", "MATH 2211: Calculus of One Variable I"],
      habits: {
        timePreference: "Night",
        environmentPreference: "Collaborative",
        sessionLength: "Deep Dive (3-4h+)",
        studyLocation: "Library",
      },
      availability: {},
      isOnboarded: false,
      createdAt: new Date().toISOString(),
    };
    await saveUserProfile(demoProfile);
    setUser(demoProfile);
    setStep("onboarding");
    setIsLoading(false);
  };

  // Custom Sign-In or Sign-Up (Email, Apple, SSO)
  const handleCustomAuth = async (
    name: string,
    email: string,
    university: string = "Georgia State University"
  ) => {
    setIsLoading(true);
    const cleanName = name.trim() || "Student User";
    const customProfile: UserProfile = {
      id: "usr-" + Math.random().toString(36).substring(2, 9),
      name: cleanName,
      email: email.trim() || "student@gsu.edu",
      avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      university,
      major: "Computer Science",
      courses: ["CSC 2720: Data Structures", "MATH 2211: Calculus of One Variable I"],
      habits: {
        timePreference: "Night",
        environmentPreference: "Collaborative",
        sessionLength: "Deep Dive (3-4h+)",
        studyLocation: "Library",
      },
      availability: {},
      isOnboarded: false,
      createdAt: new Date().toISOString(),
    };
    await saveUserProfile(customProfile);
    setUser(customProfile);
    setStep("onboarding");
    setIsLoading(false);
  };

  // Complete Onboarding Flow
  const handleOnboardingComplete = async (updatedProfile: UserProfile) => {
    setIsLoading(true);
    try {
      await saveUserProfile(updatedProfile);
      setUser(updatedProfile);
      const generatedPod = await getOrCreateStudyPod(updatedProfile);
      setPod(generatedPod);
      setStep("dashboard");
    } catch (err) {
      console.error("Failed to complete onboarding:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Sign Out
  const handleSignOut = async () => {
    await signOutUser();
    setUser(null);
    setPod(null);
    setStep("login");
  };

  // Reset Demo to fresh state
  const handleResetDemo = async () => {
    await signOutUser();
    setUser(null);
    setPod(null);
    setStep("login");
  };

  // Re-run Matchmaker
  const handleRegeneratePod = () => {
    if (user) {
      const refreshedPod = resetStudyPod(user);
      setPod(refreshedPod);
    }
  };

  if (isLoading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="text-sm font-semibold text-zinc-600">Loading StudyBuddy...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      <Navbar
        user={user}
        currentStep={step}
        onSignOut={handleSignOut}
        onResetDemo={handleResetDemo}
      />

      <main className="flex-1">
        {step === "login" && (
          <LoginView
            onSignIn={handleGoogleSignIn}
            onDemoSignIn={handleDemoSignIn}
            onCustomAuth={handleCustomAuth}
            isLoading={isLoading}
          />
        )}

        {step === "onboarding" && user && (
          <OnboardingFlow
            initialUser={user}
            onComplete={handleOnboardingComplete}
          />
        )}

        {step === "dashboard" && user && pod && (
          <DashboardView
            user={user}
            pod={pod}
            onEditPreferences={() => setStep("onboarding")}
            onRegeneratePod={handleRegeneratePod}
          />
        )}
      </main>
    </div>
  );
}
