import {
  UserProfile,
  StudyPod,
  ChatMessage,
  SyllabusDeadline,
  SyllabusUploadResult,
  PodMember,
} from "@/types/studybuddy";
import { auth, db, googleProvider, isFirebaseConfigured } from "./firebase";
import { signInWithPopup, signOut as fbSignOut } from "firebase/auth";
import {
  collection,
  doc,
  setDoc,
  getDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
} from "firebase/firestore";
import { matchUserToStudyPod } from "./matchmaking";

const LOCAL_STORAGE_USER_KEY = "studybuddy_user_profile";
const LOCAL_STORAGE_POD_KEY = "studybuddy_current_pod";
const LOCAL_STORAGE_MESSAGES_KEY = "studybuddy_messages";
const LOCAL_STORAGE_DEADLINES_KEY = "studybuddy_deadlines";

// In-memory message store for prototype listener simulation
type MessageCallback = (messages: ChatMessage[]) => void;
type DeadlineCallback = (deadlines: SyllabusDeadline[]) => void;

const chatSubscribers: Map<string, Set<MessageCallback>> = new Map();
const deadlineSubscribers: Map<string, Set<DeadlineCallback>> = new Map();

// Helper to get local data safely
function getFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : fallback;
  } catch (e) {
    console.warn("Storage read error:", e);
    return fallback;
  }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn("Storage write error:", e);
  }
}

// -------------------------------------------------------------
// Authentication
// -------------------------------------------------------------
export async function signInWithGoogle(): Promise<{
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}> {
  if (isFirebaseConfigured && auth && googleProvider) {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      return {
        id: user.uid,
        name: user.displayName || "Student User",
        email: user.email || "student@university.edu",
        avatarUrl: user.photoURL || undefined,
      };
    } catch (error) {
      console.warn("Firebase Google Auth failed, falling back to simulated auth:", error);
    }
  }

  // Graceful prototype fallback
  await new Promise((resolve) => setTimeout(resolve, 600));
  return {
    id: "usr-" + Math.random().toString(36).substring(2, 9),
    name: "Alex Rivera",
    email: "alex.rivera@berkeley.edu",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  };
}

export async function signOutUser(): Promise<void> {
  if (isFirebaseConfigured && auth) {
    try {
      await fbSignOut(auth);
    } catch (e) {
      console.warn("Firebase sign out warning:", e);
    }
  }
  if (typeof window !== "undefined") {
    localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
    localStorage.removeItem(LOCAL_STORAGE_POD_KEY);
  }
}

// -------------------------------------------------------------
// User Profile Management
// -------------------------------------------------------------
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, "users", userId);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        return snapshot.data() as UserProfile;
      }
    } catch (e) {
      console.warn("Firestore getUserProfile error, checking localStorage fallback:", e);
    }
  }

  const local = getFromStorage<UserProfile | null>(LOCAL_STORAGE_USER_KEY, null);
  if (local && local.id === userId) {
    return local;
  }
  return local;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  setToStorage(LOCAL_STORAGE_USER_KEY, profile);

  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, "users", profile.id);
      await setDoc(docRef, profile, { merge: true });
    } catch (e) {
      console.warn("Firestore saveUserProfile error (stored locally):", e);
    }
  }
}

// -------------------------------------------------------------
// Study Pod & Matchmaking
// -------------------------------------------------------------
export async function getOrCreateStudyPod(user: UserProfile): Promise<StudyPod> {
  const existingPod = getFromStorage<StudyPod | null>(LOCAL_STORAGE_POD_KEY, null);
  if (existingPod) {
    return existingPod;
  }

  const newPod = matchUserToStudyPod(user);
  setToStorage(LOCAL_STORAGE_POD_KEY, newPod);

  if (isFirebaseConfigured && db) {
    try {
      const podRef = doc(db, "pods", newPod.id);
      await setDoc(podRef, newPod, { merge: true });
    } catch (e) {
      console.warn("Firestore pod save error:", e);
    }
  }

  // Initialize initial chat messages and sample deadlines for this pod
  initializePodData(newPod, user);
  return newPod;
}

export function resetStudyPod(user: UserProfile): StudyPod {
  const freshPod = matchUserToStudyPod(user);
  setToStorage(LOCAL_STORAGE_POD_KEY, freshPod);
  initializePodData(freshPod, user);
  return freshPod;
}

// -------------------------------------------------------------
// Real-Time Group Chat Service
// -------------------------------------------------------------
function getInitialMessages(pod: StudyPod, user: UserProfile): ChatMessage[] {
  const m1 = pod.members[0];
  const m2 = pod.members[1];
  const m3 = pod.members[2];

  const now = Date.now();
  return [
    {
      id: "msg-0",
      podId: pod.id,
      senderId: "system",
      senderName: "StudyBuddy Matchmaker",
      senderInitials: "SB",
      text: `🎉 You've been matched into "${pod.name}"! Overlapping consensus block: ${pod.bestMeetingTime.formatted}.`,
      timestamp: now - 3600000 * 2,
      isCurrentUser: false,
      systemNotification: true,
    },
    {
      id: "msg-1",
      podId: pod.id,
      senderId: m1.id,
      senderName: m1.name,
      senderInitials: m1.initials,
      text: `Hey everyone and welcome ${user.name}! Excited to study together for ${pod.primaryCourse}. ${pod.bestMeetingTime.formatted} works perfectly with my schedule!`,
      timestamp: now - 3600000 * 1.5,
      isCurrentUser: false,
    },
    {
      id: "msg-2",
      podId: pod.id,
      senderId: m2.id,
      senderName: m2.name,
      senderInitials: m2.initials,
      text: `Awesome! I was hoping for a collaborative group. I just checked our syllabus—Project 1 is due in 2 weeks. Shall we meet at Moffitt Library room 302?`,
      timestamp: now - 3600000 * 0.8,
      isCurrentUser: false,
    },
    {
      id: "msg-3",
      podId: pod.id,
      senderId: m3.id,
      senderName: m3.name,
      senderInitials: m3.initials,
      text: `Room 302 has huge whiteboards. I'll bring the starter code walkthrough! 🚀`,
      timestamp: now - 3600000 * 0.3,
      isCurrentUser: false,
    },
  ];
}

function initializePodData(pod: StudyPod, user: UserProfile) {
  const existingMsgs = getFromStorage<ChatMessage[]>(LOCAL_STORAGE_MESSAGES_KEY, []);
  if (existingMsgs.length === 0) {
    const initial = getInitialMessages(pod, user);
    setToStorage(LOCAL_STORAGE_MESSAGES_KEY, initial);
  }

  const existingDeadlines = getFromStorage<SyllabusDeadline[]>(LOCAL_STORAGE_DEADLINES_KEY, []);
  if (existingDeadlines.length === 0) {
    const initialDeadlines = generateSampleDeadlines(pod.id, pod.primaryCourse);
    setToStorage(LOCAL_STORAGE_DEADLINES_KEY, initialDeadlines);
  }
}

export function subscribeToPodChat(
  podId: string,
  callback: (messages: ChatMessage[]) => void
): () => void {
  // If Firestore is live and configured:
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, "pods", podId, "messages"),
        orderBy("timestamp", "asc")
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const msgs: ChatMessage[] = [];
        snapshot.forEach((docSnap) => {
          msgs.push({ id: docSnap.id, ...(docSnap.data() as Omit<ChatMessage, "id">) });
        });
        if (msgs.length > 0) {
          callback(msgs);
        }
      });
      return unsubscribe;
    } catch (e) {
      console.warn("Firestore chat listener fallback to local:", e);
    }
  }

  // Prototype fallback with simulated real-time onSnapshot listener
  if (!chatSubscribers.has(podId)) {
    chatSubscribers.set(podId, new Set());
  }
  const subs = chatSubscribers.get(podId)!;
  subs.add(callback);

  // Send current cached state immediately
  const messages = getFromStorage<ChatMessage[]>(LOCAL_STORAGE_MESSAGES_KEY, []);
  callback(messages);

  return () => {
    subs.delete(callback);
  };
}

export async function sendChatMessage(
  podId: string,
  user: UserProfile,
  text: string,
  pod?: StudyPod
): Promise<void> {
  const newMsg: ChatMessage = {
    id: "msg-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
    podId,
    senderId: user.id,
    senderName: user.name,
    senderInitials: user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase(),
    text,
    timestamp: Date.now(),
    isCurrentUser: true,
  };

  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, "pods", podId, "messages"), newMsg);
    } catch (e) {
      console.warn("Firestore message send error:", e);
    }
  }

  // Update local store
  const current = getFromStorage<ChatMessage[]>(LOCAL_STORAGE_MESSAGES_KEY, []);
  const updated = [...current, newMsg];
  setToStorage(LOCAL_STORAGE_MESSAGES_KEY, updated);

  // Notify subscribers
  const subs = chatSubscribers.get(podId);
  if (subs) {
    subs.forEach((cb) => cb(updated));
  }

  // Simulate realistic peer reply after 1.5 seconds if members are available
  if (pod && pod.members && pod.members.length > 0) {
    triggerSimulatedPeerReply(pod, user, text);
  }
}

function triggerSimulatedPeerReply(pod: StudyPod, user: UserProfile, userMessage: string) {
  setTimeout(() => {
    const peers = pod.members;
    const responder = peers[Math.floor(Math.random() * peers.length)];

    const lower = userMessage.toLowerCase();
    let replyText = "";

    if (lower.includes("time") || lower.includes("meet") || lower.includes("when")) {
      replyText = `Sounds great! ${pod.bestMeetingTime.formatted} is locked in my Google Calendar.`;
    } else if (lower.includes("library") || lower.includes("where") || lower.includes("room")) {
      replyText = `I reserved Moffitt Floor 3 room B! It has markers and dual displays.`;
    } else if (lower.includes("problem") || lower.includes("hw") || lower.includes("homework")) {
      replyText = `I was just reviewing problem 3—the recursion tree makes way more sense if we draw it out together.`;
    } else if (lower.includes("exam") || lower.includes("midterm") || lower.includes("quiz")) {
      replyText = `Yes! Let's do a timed practice test during our Thursday session.`;
    } else {
      const canned = [
        `Totally agree! Count me in.`,
        `Got it! I just updated my notes file for our pod.`,
        `Nice! Looking forward to crushing this sprint with everyone.`,
        `Great point! I'll bring some snacks too ☕`,
      ];
      replyText = canned[Math.floor(Math.random() * canned.length)];
    }

    const peerMsg: ChatMessage = {
      id: "msg-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
      podId: pod.id,
      senderId: responder.id,
      senderName: responder.name,
      senderInitials: responder.initials,
      text: replyText,
      timestamp: Date.now(),
      isCurrentUser: false,
    };

    const current = getFromStorage<ChatMessage[]>(LOCAL_STORAGE_MESSAGES_KEY, []);
    const updated = [...current, peerMsg];
    setToStorage(LOCAL_STORAGE_MESSAGES_KEY, updated);

    const subs = chatSubscribers.get(pod.id);
    if (subs) {
      subs.forEach((cb) => cb(updated));
    }
  }, 1600);
}

// -------------------------------------------------------------
// 1-on-1 Direct Peer Messaging Service
// -------------------------------------------------------------
const directChatSubscribers: Map<string, Set<MessageCallback>> = new Map();

function getDirectStorageKey(peerId: string): string {
  return `studybuddy_dm_${peerId}`;
}

function getInitialDirectMessages(peer: PodMember, user: UserProfile): ChatMessage[] {
  const now = Date.now();
  let intro = `Hey ${user.name}! Excited to study together for ${peer.sharedCourses[0] || "class"}. Feel free to ping me whenever you want to work through problem sets or prep for exams!`;
  if (peer.name.includes("Sophia")) {
    intro = `Hey ${user.name}! Glad we matched in our study pod. I saw our schedules align nicely for ${peer.sharedCourses[0] || "our class"}. Do you want to review the algorithmic problem set together before the upcoming deadline?`;
  } else if (peer.name.includes("Marcus")) {
    intro = `Yo ${user.name}! I'm working through the code and test harness for the project. Hit me up if you want to pair-program or review edge cases!`;
  } else if (peer.name.includes("Elena")) {
    intro = `Hi ${user.name}! I usually set up deep focus sessions at the library. Let me know which topics or proof questions you'd like to tackle first.`;
  }

  return [
    {
      id: `dm-${peer.id}-0`,
      podId: `dm-${peer.id}`,
      senderId: peer.id,
      senderName: peer.name,
      senderInitials: peer.initials,
      senderAvatar: peer.avatarUrl,
      text: intro,
      timestamp: now - 3600000 * 2,
      isCurrentUser: false,
    },
  ];
}

export function subscribeToDirectChat(
  peer: PodMember,
  user: UserProfile,
  callback: (messages: ChatMessage[]) => void
): () => void {
  const key = getDirectStorageKey(peer.id);

  if (!directChatSubscribers.has(peer.id)) {
    directChatSubscribers.set(peer.id, new Set());
  }
  const subs = directChatSubscribers.get(peer.id)!;
  subs.add(callback);

  let messages = getFromStorage<ChatMessage[]>(key, []);
  if (messages.length === 0) {
    messages = getInitialDirectMessages(peer, user);
    setToStorage(key, messages);
  }
  callback(messages);

  return () => {
    subs.delete(callback);
  };
}

export async function sendDirectMessage(
  peer: PodMember,
  user: UserProfile,
  text: string
): Promise<void> {
  const key = getDirectStorageKey(peer.id);
  const newMsg: ChatMessage = {
    id: "dm-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
    podId: `dm-${peer.id}`,
    senderId: user.id,
    senderName: user.name,
    senderInitials: user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase(),
    text,
    timestamp: Date.now(),
    isCurrentUser: true,
  };

  const current = getFromStorage<ChatMessage[]>(key, []);
  const updated = [...current, newMsg];
  setToStorage(key, updated);

  const subs = directChatSubscribers.get(peer.id);
  if (subs) {
    subs.forEach((cb) => cb(updated));
  }

  // Trigger realistic reply specifically from this peer
  triggerSimulated1on1Reply(peer, user, text);
}

function triggerSimulated1on1Reply(peer: PodMember, user: UserProfile, userMessage: string) {
  setTimeout(() => {
    const key = getDirectStorageKey(peer.id);
    const lower = userMessage.toLowerCase();
    let reply = "";

    if (lower.includes("meet") || lower.includes("when") || lower.includes("time") || lower.includes("free")) {
      if (peer.habits.timePreference === "Morning") {
        reply = `I'm free mornings and early afternoons! Does 10:30 AM or 1 PM work for you?`;
      } else {
        reply = `I'm super productive in the afternoons and evenings. How about around 3:30 PM or 5 PM?`;
      }
    } else if (lower.includes("where") || lower.includes("place") || lower.includes("library") || lower.includes("room")) {
      reply = `Let's meet at the campus library, floor 3 study rooms! It's quiet with great whiteboard space.`;
    } else if (lower.includes("project") || lower.includes("code") || lower.includes("debug")) {
      reply = `Yes! I pushed my branch with the initial scaffolding. Let's do a screen share or whiteboard the edge cases.`;
    } else if (lower.includes("exam") || lower.includes("midterm") || lower.includes("quiz") || lower.includes("test")) {
      reply = `I made a cheat sheet draft for that! I can share the link with you during our session.`;
    } else {
      const peerCanned = [
        `Sounds like a plan! Looking forward to working together.`,
        `Got it! Let me review my notes and get back to you shortly.`,
        `Definitely, that works great for me!`,
        `Awesome, thanks for reaching out! Let's crush this assignment.`,
      ];
      reply = peerCanned[Math.floor(Math.random() * peerCanned.length)];
    }

    const peerReplyMsg: ChatMessage = {
      id: "dm-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
      podId: `dm-${peer.id}`,
      senderId: peer.id,
      senderName: peer.name,
      senderInitials: peer.initials,
      senderAvatar: peer.avatarUrl,
      text: reply,
      timestamp: Date.now(),
      isCurrentUser: false,
    };

    const current = getFromStorage<ChatMessage[]>(key, []);
    const updated = [...current, peerReplyMsg];
    setToStorage(key, updated);

    const subs = directChatSubscribers.get(peer.id);
    if (subs) {
      subs.forEach((cb) => cb(updated));
    }
  }, 1400);
}

// -------------------------------------------------------------
// Shared Syllabus Deadlines Service
// -------------------------------------------------------------
export function generateSampleDeadlines(podId: string, courseName: string): SyllabusDeadline[] {
  const now = new Date();
  const addDays = (d: number) => {
    const target = new Date(now.getTime() + d * 86400000);
    return target.toISOString().split("T")[0];
  };

  return [
    {
      id: "dl-1",
      podId,
      title: "Homework 2: Graph Traversals & BFS/DFS",
      course: courseName,
      dueDate: addDays(4),
      dueTime: "11:59 PM",
      type: "Homework",
      completed: false,
      weight: "5% of Grade",
      notes: "Requires implementing Dijkstra's algorithm and shortest paths.",
      completedBy: ["SC"],
    },
    {
      id: "dl-2",
      podId,
      title: "Quiz 3: Asymptotic Runtime Complexity",
      course: courseName,
      dueDate: addDays(7),
      dueTime: "2:00 PM",
      type: "Quiz",
      completed: false,
      weight: "3% of Grade",
      notes: "Closed-book in discussion section. Review Big-O vs Big-Omega.",
      completedBy: [],
    },
    {
      id: "dl-3",
      podId,
      title: "Midterm Examination 1",
      course: courseName,
      dueDate: addDays(14),
      dueTime: "7:00 PM",
      type: "Exam",
      completed: false,
      weight: "25% of Grade",
      notes: "Covers lectures 1–14. One two-sided cheat sheet allowed.",
      completedBy: [],
    },
    {
      id: "dl-4",
      podId,
      title: "Project 1: 2D Tile World Engine",
      course: courseName,
      dueDate: addDays(22),
      dueTime: "11:59 PM",
      type: "Project",
      completed: false,
      weight: "20% of Grade",
      notes: "Partner project. Randomized world generation with seed inputs.",
      completedBy: [],
    },
  ];
}

export function subscribeToDeadlines(
  podId: string,
  callback: (deadlines: SyllabusDeadline[]) => void
): () => void {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, "pods", podId, "deadlines"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const dls: SyllabusDeadline[] = [];
        snapshot.forEach((docSnap) => {
          dls.push({ id: docSnap.id, ...(docSnap.data() as Omit<SyllabusDeadline, "id">) });
        });
        if (dls.length > 0) {
          callback(dls);
        }
      });
      return unsubscribe;
    } catch (e) {
      console.warn("Firestore deadline listener fallback:", e);
    }
  }

  // Local simulated listener
  if (!deadlineSubscribers.has(podId)) {
    deadlineSubscribers.set(podId, new Set());
  }
  const subs = deadlineSubscribers.get(podId)!;
  subs.add(callback);

  const deadlines = getFromStorage<SyllabusDeadline[]>(LOCAL_STORAGE_DEADLINES_KEY, []);
  callback(deadlines);

  return () => {
    subs.delete(callback);
  };
}

export async function toggleDeadlineCompletion(
  podId: string,
  deadlineId: string,
  userInitials: string = "ME"
): Promise<void> {
  const current = getFromStorage<SyllabusDeadline[]>(LOCAL_STORAGE_DEADLINES_KEY, []);
  const updated = current.map((dl) => {
    if (dl.id === deadlineId) {
      const nextCompleted = !dl.completed;
      const completedBy = dl.completedBy || [];
      const nextCompletedBy = nextCompleted
        ? Array.from(new Set([...completedBy, userInitials]))
        : completedBy.filter((i) => i !== userInitials);
      return {
        ...dl,
        completed: nextCompleted,
        completedBy: nextCompletedBy,
      };
    }
    return dl;
  });

  setToStorage(LOCAL_STORAGE_DEADLINES_KEY, updated);

  if (isFirebaseConfigured && db) {
    try {
      const ref = doc(db, "pods", podId, "deadlines", deadlineId);
      const target = updated.find((d) => d.id === deadlineId);
      if (target) {
        await updateDoc(ref, {
          completed: target.completed,
          completedBy: target.completedBy,
        });
      }
    } catch (e) {
      console.warn("Firestore update deadline error:", e);
    }
  }

  const subs = deadlineSubscribers.get(podId);
  if (subs) {
    subs.forEach((cb) => cb(updated));
  }
}

export async function addCustomDeadline(
  podId: string,
  deadline: Omit<SyllabusDeadline, "id" | "podId" | "completed">
): Promise<void> {
  const newDl: SyllabusDeadline = {
    ...deadline,
    id: "dl-" + Date.now(),
    podId,
    completed: false,
    completedBy: [],
  };

  const current = getFromStorage<SyllabusDeadline[]>(LOCAL_STORAGE_DEADLINES_KEY, []);
  const updated = [...current, newDl];
  setToStorage(LOCAL_STORAGE_DEADLINES_KEY, updated);

  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, "pods", podId, "deadlines"), newDl);
    } catch (e) {
      console.warn("Firestore add deadline error:", e);
    }
  }

  const subs = deadlineSubscribers.get(podId);
  if (subs) {
    subs.forEach((cb) => cb(updated));
  }
}

export async function parseSyllabusFile(
  podId: string,
  file: File | { name: string; size?: number },
  primaryCourse: string
): Promise<SyllabusUploadResult> {
  // Simulate AI parsing delay
  await new Promise((resolve) => setTimeout(resolve, 1400));

  const now = new Date();
  const addDays = (d: number) => {
    const target = new Date(now.getTime() + d * 86400000);
    return target.toISOString().split("T")[0];
  };

  const cleanCourse = primaryCourse || "Selected Course";
  const parsedDeadlines: SyllabusDeadline[] = [
    {
      id: "ext-1",
      podId,
      title: "Lab 04: Git, Pointers, and Memory Allocation",
      course: cleanCourse,
      dueDate: addDays(3),
      dueTime: "11:59 PM",
      type: "Homework",
      completed: false,
      weight: "4% of Grade",
      notes: "Checkoff in discussion or via autograder submission.",
      completedBy: [],
    },
    {
      id: "ext-2",
      podId,
      title: "Midterm 1: Review Problem Set & Cheat Sheet",
      course: cleanCourse,
      dueDate: addDays(8),
      dueTime: "5:00 PM",
      type: "Exam",
      completed: false,
      weight: "20% of Grade",
      notes: "Comprehensive mock exam session scheduled with pod.",
      completedBy: [],
    },
    {
      id: "ext-3",
      podId,
      title: "Project 2: Search Trees & Red-Black Balanced BST",
      course: cleanCourse,
      dueDate: addDays(16),
      dueTime: "11:59 PM",
      type: "Project",
      completed: false,
      weight: "22% of Grade",
      notes: "Critical milestone: invariant testing and rotation benchmarks.",
      completedBy: [],
    },
    {
      id: "ext-4",
      podId,
      title: "Quiz 4: Dynamic Programming & Memoization",
      course: cleanCourse,
      dueDate: addDays(21),
      dueTime: "1:00 PM",
      type: "Quiz",
      completed: false,
      weight: "5% of Grade",
      notes: "Covers top-down memoization and bottom-up DP tables.",
      completedBy: [],
    },
    {
      id: "ext-5",
      podId,
      title: "Final Capstone Project Presentation",
      course: cleanCourse,
      dueDate: addDays(35),
      dueTime: "3:00 PM",
      type: "Project",
      completed: false,
      weight: "25% of Grade",
      notes: "Group live demo + 10-slide technical slide deck.",
      completedBy: [],
    },
  ];

  const current = getFromStorage<SyllabusDeadline[]>(LOCAL_STORAGE_DEADLINES_KEY, []);
  // Combine unique by title
  const existingTitles = new Set(current.map((c) => c.title.toLowerCase()));
  const brandNew = parsedDeadlines.filter((p) => !existingTitles.has(p.title.toLowerCase()));
  const merged = [...current, ...brandNew];

  setToStorage(LOCAL_STORAGE_DEADLINES_KEY, merged);

  const subs = deadlineSubscribers.get(podId);
  if (subs) {
    subs.forEach((cb) => cb(merged));
  }

  return {
    fileName: file.name,
    courseName: cleanCourse,
    deadlines: merged,
  };
}
