"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChatMessage, StudyPod, UserProfile } from "@/types/studybuddy";
import {
  subscribeToPodChat,
  sendChatMessage,
} from "@/lib/services";
import { isFirebaseConfigured } from "@/lib/firebase";
import {
  Send,
  MessageSquare,
  CheckCheck,
} from "lucide-react";

interface Props {
  pod: StudyPod;
  user: UserProfile;
}

export const GroupChatPanel: React.FC<Props> = ({ pod, user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new message
  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // Setup Real-time Firestore onSnapshot Subscription
  useEffect(() => {
    // Subscribes to real Firestore or simulated prototype real-time listener
    const unsubscribe = subscribeToPodChat(pod.id, (updatedMessages) => {
      setMessages(updatedMessages);
      scrollToBottom();
    });

    return () => {
      unsubscribe();
    };
  }, [pod.id]);

  useEffect(() => {
    scrollToBottom("auto");
  }, [messages.length]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isSending) return;

    setIsSending(true);
    setInputText("");

    try {
      await sendChatMessage(pod.id, user, trimmed, pod);

      // Simulate temporary typing indicator for peer response
      setTimeout(() => {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          scrollToBottom();
        }, 1200);
      }, 400);
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setIsSending(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputText(prompt);
  };

  const formatTime = (ts: number | string) => {
    const date = new Date(typeof ts === "string" ? Number(ts) : ts);
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  };

  return (
    <div className="flex h-full flex-col rounded-3xl border border-zinc-200 bg-white shadow-xs overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center justify-between border-b border-zinc-100 bg-white px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-zinc-950">
                {pod.name} Chat
              </h4>
              <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live</span>
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              4 members • {isFirebaseConfigured ? "Firestore onSnapshot active" : "Real-time sync simulated"}
            </p>
          </div>
        </div>

        {/* Member Initials Group */}
        <div className="flex -space-x-2 overflow-hidden">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white ring-2 ring-white">
            {user.name.split(" ").map((n) => n[0]).join("")}
          </div>
          {pod.members.map((m) => (
            <div
              key={m.id}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-700 text-[10px] font-bold text-white ring-2 ring-white"
              title={m.name}
            >
              {m.initials}
            </div>
          ))}
        </div>
      </div>

      {/* Message History Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-zinc-50/40">
        {messages.map((msg) => {
          const isMe = msg.isCurrentUser || msg.senderId === user.id;

          if (msg.systemNotification) {
            return (
              <div key={msg.id} className="flex justify-center my-2">
                <div className="max-w-md rounded-2xl bg-indigo-50/90 border border-indigo-100/80 px-4 py-2 text-center text-xs text-indigo-900 shadow-2xs leading-relaxed">
                  {msg.text}
                </div>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2.5 ${
                isMe ? "justify-end" : "justify-start"
              }`}
            >
              {/* Other sender's avatar */}
              {!isMe && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-800 text-[11px] font-bold text-white shadow-2xs">
                  {msg.senderInitials || "SC"}
                </div>
              )}

              {/* Message Bubble Container */}
              <div
                className={`max-w-[78%] sm:max-w-[72%] flex flex-col ${
                  isMe ? "items-end" : "items-start"
                }`}
              >
                {!isMe && (
                  <span className="mb-1 text-[11px] font-semibold text-zinc-600 pl-1">
                    {msg.senderName}
                  </span>
                )}

                <div
                  className={`rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs ${
                    isMe
                      ? "bg-indigo-600 text-white rounded-br-xs"
                      : "bg-white text-zinc-900 border border-zinc-200/90 rounded-bl-xs"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>

                <div
                  className={`mt-1 flex items-center gap-1 text-[10px] text-zinc-400 px-1`}
                >
                  <span>{formatTime(msg.timestamp)}</span>
                  {isMe && <CheckCheck className="h-3 w-3 text-indigo-500" />}
                </div>
              </div>
            </div>
          );
        })}

        {/* Real-time typing bubble */}
        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-zinc-500 pl-1">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-zinc-200 text-[10px] font-bold text-zinc-700">
              {pod.members[0].initials}
            </div>
            <div className="rounded-xl bg-white border border-zinc-200 px-3 py-1.5 flex items-center gap-1.5 shadow-2xs">
              <span className="text-[11px] text-zinc-500">{pod.members[0].name.split(" ")[0]} is typing</span>
              <span className="flex gap-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:0.2s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:0.4s]" />
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Discussion Starters */}
      <div className="border-t border-zinc-100 bg-white px-4 pt-2.5 pb-1 flex gap-1.5 overflow-x-auto text-[11px] text-zinc-600 scrollbar-none">
        <button
          type="button"
          onClick={() => handleQuickPrompt(`Are we confirmed for ${pod.bestMeetingTime.formatted}?`)}
          className="rounded-full bg-zinc-100 hover:bg-zinc-200 px-3 py-1 whitespace-nowrap transition cursor-pointer"
        >
          📅 Confirm meeting time
        </button>
        <button
          type="button"
          onClick={() => handleQuickPrompt("Who has started Project 1? Let's pair-program.")}
          className="rounded-full bg-zinc-100 hover:bg-zinc-200 px-3 py-1 whitespace-nowrap transition cursor-pointer"
        >
          💻 Pair-program project
        </button>
        <button
          type="button"
          onClick={() => handleQuickPrompt("I uploaded our class syllabus into the deadline tracker!")}
          className="rounded-full bg-zinc-100 hover:bg-zinc-200 px-3 py-1 whitespace-nowrap transition cursor-pointer"
        >
          📑 Sync syllabus dates
        </button>
      </div>

      {/* Input Area */}
      <div className="border-t border-zinc-100 bg-white p-3">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Message ${pod.name}...`}
            className="flex-1 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
