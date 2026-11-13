"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChatMessage, PodMember, UserProfile } from "@/types/studybuddy";
import {
  subscribeToDirectChat,
  sendDirectMessage,
} from "@/lib/services";
import {
  Send,
  X,
  MessageCircle,
  CheckCheck,
  Flame,
  Sun,
  Moon,
  BookOpen,
} from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  activePeer: PodMember;
  allPeers: PodMember[];
  onSelectPeer: (peer: PodMember) => void;
  user: UserProfile;
}

export const DirectChatDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  activePeer,
  allPeers,
  onSelectPeer,
  user,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // Subscribe to 1-on-1 direct chat with active peer
  useEffect(() => {
    if (!isOpen || !activePeer) return;

    const unsubscribe = subscribeToDirectChat(activePeer, user, (updatedMessages) => {
      setMessages(updatedMessages);
      scrollToBottom();
    });

    return () => {
      unsubscribe();
    };
  }, [isOpen, activePeer, user]);

  useEffect(() => {
    scrollToBottom("auto");
  }, [messages.length, isOpen]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isSending) return;

    setIsSending(true);
    setInputText("");

    try {
      await sendDirectMessage(activePeer, user, trimmed);

      // Typing feedback
      setTimeout(() => {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          scrollToBottom();
        }, 1200);
      }, 350);
    } catch (err) {
      console.error("Direct message send failed:", err);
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Dimmed backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <aside className="w-screen max-w-md sm:max-w-lg bg-white shadow-2xl border-l border-zinc-200 flex flex-col animate-in slide-in-from-right duration-300">
          {/* Top Header */}
          <div className="border-b border-zinc-200 bg-white px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Direct Peer Message</span>
                </span>
                <span className="text-xs text-zinc-400">• Private 1-on-1</span>
              </div>

              <button
                onClick={onClose}
                className="rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition cursor-pointer"
                title="Close chat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Active Peer Card */}
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative">
                  {activePeer.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activePeer.avatarUrl}
                      alt={activePeer.name}
                      className="h-12 w-12 rounded-2xl object-cover ring-2 ring-indigo-500/20"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-sm font-bold text-white shadow-xs">
                      {activePeer.initials}
                    </div>
                  )}
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full ring-2 ring-white ${
                      activePeer.status === "online"
                        ? "bg-emerald-500"
                        : activePeer.status === "studying"
                        ? "bg-amber-500"
                        : "bg-zinc-400"
                    }`}
                  />
                </div>

                <div>
                  <h3 className="text-base font-bold text-zinc-950 flex items-center gap-2">
                    <span>{activePeer.name}</span>
                    <span className="text-[11px] font-normal text-zinc-400 capitalize">
                      ({activePeer.status})
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-500">
                    {activePeer.major} • {activePeer.university || "University"}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-500">
                    <span className="flex items-center gap-1 text-indigo-600 font-medium">
                      <BookOpen className="h-3 w-3" />
                      <span>{activePeer.sharedCourses[0] || "Shared Course"}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      {activePeer.habits.timePreference === "Morning" ? (
                        <Sun className="h-3 w-3 text-amber-500" />
                      ) : (
                        <Moon className="h-3 w-3 text-indigo-500" />
                      )}
                      <span>{activePeer.habits.timePreference}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Match Score Badge */}
              <div className="shrink-0 text-right">
                <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-black text-emerald-700">
                  <Flame className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{activePeer.compatibilityScore}%</span>
                </span>
                <p className="text-[10px] text-zinc-400 mt-0.5">Match</p>
              </div>
            </div>

            {/* Quick Pod Peer Switcher Tabs */}
            <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center gap-1.5 overflow-x-auto text-xs">
              <span className="text-[11px] font-semibold text-zinc-400 mr-1">Switch:</span>
              {allPeers.map((peer) => (
                <button
                  key={peer.id}
                  onClick={() => onSelectPeer(peer)}
                  className={`rounded-xl px-2.5 py-1 font-medium transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    peer.id === activePeer.id
                      ? "bg-indigo-600 text-white font-semibold shadow-xs"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  <span>{peer.name.split(" ")[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Direct Message History */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-zinc-50/50">
            {messages.map((msg) => {
              const isMe = msg.isCurrentUser || msg.senderId === user.id;

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2.5 ${
                    isMe ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isMe && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-xs font-bold text-white shadow-xs">
                      {activePeer.initials}
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] flex flex-col ${
                      isMe ? "items-end" : "items-start"
                    }`}
                  >
                    {!isMe && (
                      <span className="mb-1 text-[11px] font-semibold text-zinc-600 pl-1">
                        {activePeer.name}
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

                    <div className="mt-1 flex items-center gap-1 text-[10px] text-zinc-400 px-1">
                      <span>{formatTime(msg.timestamp)}</span>
                      {isMe && <CheckCheck className="h-3 w-3 text-indigo-500" />}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Peer Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-zinc-500 pl-1">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-200 text-[10px] font-bold text-zinc-700">
                  {activePeer.initials}
                </div>
                <div className="rounded-xl bg-white border border-zinc-200 px-3 py-1.5 flex items-center gap-1.5 shadow-2xs">
                  <span className="text-[11px] text-zinc-500">{activePeer.name.split(" ")[0]} is typing</span>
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

          {/* Quick Prompts for this peer */}
          <div className="border-t border-zinc-100 bg-white px-4 pt-2.5 pb-1 flex gap-1.5 overflow-x-auto text-[11px] text-zinc-600 scrollbar-none">
            <button
              type="button"
              onClick={() => handleQuickPrompt(`Hey ${activePeer.name.split(" ")[0]}, are you free to study together this week?`)}
              className="rounded-full bg-zinc-100 hover:bg-zinc-200 px-3 py-1 whitespace-nowrap transition cursor-pointer"
            >
              📅 Free to study?
            </button>
            <button
              type="button"
              onClick={() => handleQuickPrompt("Do you want to compare notes on the upcoming problem set?")}
              className="rounded-full bg-zinc-100 hover:bg-zinc-200 px-3 py-1 whitespace-nowrap transition cursor-pointer"
            >
              📝 Compare notes
            </button>
            <button
              type="button"
              onClick={() => handleQuickPrompt("I just downloaded the syllabus .ics calendar deadlines!")}
              className="rounded-full bg-zinc-100 hover:bg-zinc-200 px-3 py-1 whitespace-nowrap transition cursor-pointer"
            >
              ⚡ Syllabus dates
            </button>
          </div>

          {/* Input Area */}
          <div className="border-t border-zinc-200 bg-white p-3.5">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Message ${activePeer.name.split(" ")[0]} privately...`}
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
        </aside>
      </div>
    </div>
  );
};
