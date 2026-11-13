"use client";

import React, { useState, useEffect } from "react";
import { UserProfile, StudyPod } from "@/types/studybuddy";
import {
  signInWithGoogle,
  signOutUser,
  saveUserProfile,
  getOrCreateStudyPod,
  resetStudyPod,
} from "@/lib/services";
import { matchUserToStudyPod } from "@/lib/matchmaking";
import { Navbar } from "@/components/Navbar";
import { LoginView } from "@/components/LoginView";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { DashboardView } from "@/components/DashboardView";

export default function StudyBuddyApp() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [pod, setPod] = useState<StudyPod | null>(null);
  const [step, setStep] = useState<"login" | "onboarding" | "dashboard">("login");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Restore session synchronously on mount without blocking
  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("studybuddy_user_profile");
      if (rawUser) {
        const parsedUser = JSON.parse(rawUser) as UserProfile;
        if (parsedUser && parsedUser.id) {
          setUser(parsedUser);
          if (parsedUser.isOnboarded) {
            const rawPod = localStorage.getItem("studybuddy_current_pod");
            if (rawPod) {
              setPod(JSON.parse(rawPod));
            } else {
              const freshPod = matchUserToStudyPod(parsedUser);
              setPod(freshPod);
            }
            setStep("dashboard");
          } else {
            setStep("onboarding");
          }
        }
      }
    } catch (err) {
      console.warn("Storage restore error:", err);
    }
  }, []);

  // Google Sign-In
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const authData = await signInWithGoogle();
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
    } catch (err) {
      console.error("Sign-in error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Demo Sign-In (Instant)
  const handleDemoSignIn = async () => {
    setIsLoading(true);
    const demoProfile: UserProfile = {
      id: "demo-arshit-bharara",
      name: "Arshit Bharara",
      email: "arshitbharara@student.gsu.edu",
      avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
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
