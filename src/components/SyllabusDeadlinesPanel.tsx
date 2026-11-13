"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  SyllabusDeadline,
  StudyPod,
  UserProfile,
  DeadlineType,
} from "@/types/studybuddy";
import {
  subscribeToDeadlines,
  toggleDeadlineCompletion,
  addCustomDeadline,
  parseSyllabusFile,
} from "@/lib/services";
import { downloadIcsFile } from "@/lib/icsExport";
import {
  FileSpreadsheet,
  UploadCloud,
  Calendar,
  Plus,
  Sparkles,
  Check,
  X,
  RefreshCw,
  Award,
  Download,
  CheckCircle2,
} from "lucide-react";

interface Props {
  pod: StudyPod;
  user: UserProfile;
}

export const SyllabusDeadlinesPanel: React.FC<Props> = ({ pod, user }) => {
  const [deadlines, setDeadlines] = useState<SyllabusDeadline[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [isDragOver, setIsDragOver] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [icsDownloadedAlert, setIcsDownloadedAlert] = useState<string | null>(null);

  // Form for custom deadline
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<DeadlineType>("Homework");
  const [newDueDate, setNewDueDate] = useState("");
  const [newDueTime, setNewDueTime] = useState("11:59 PM");
  const [newWeight, setNewWeight] = useState("10% of Grade");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeToDeadlines(pod.id, (dls) => {
      setDeadlines(dls);
    });
    return () => {
      unsubscribe();
    };
  }, [pod.id]);

  const handleProcessFile = async (file: File | { name: string; size?: number }) => {
    setIsParsing(true);
    try {
      const result = await parseSyllabusFile(pod.id, file, pod.primaryCourse);
      setUploadedFileName(result.fileName);
      setDeadlines(result.deadlines);

      // Automatically generate and download the .ics file for calendar import
      const downloadedName = downloadIcsFile(result.deadlines, pod.primaryCourse);
      setIcsDownloadedAlert(
        `Downloaded ${downloadedName}! Double-click the file to sync with Apple Calendar, Google Calendar, or Outlook.`
      );
      setTimeout(() => setIcsDownloadedAlert(null), 8000);
    } catch (err) {
      console.error("Failed to parse syllabus:", err);
    } finally {
      setIsParsing(false);
    }
  };

  const handleManualIcsDownload = () => {
    if (deadlines.length === 0) return;
    const downloadedName = downloadIcsFile(deadlines, pod.primaryCourse);
    setIcsDownloadedAlert(
      `Downloaded ${downloadedName}! Import into your calendar app to stay on top of pod deadlines.`
    );
    setTimeout(() => setIcsDownloadedAlert(null), 6000);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleProcessFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleProcessFile(files[0]);
    }
  };

  const handleLoadDemoSyllabus = () => {
    handleProcessFile({
      name: `${pod.primaryCourse.replace(/[^a-zA-Z0-9]/g, "_")}_Syllabus_Fall.pdf`,
      size: 1024 * 450,
    });
  };

  const handleToggle = async (dlId: string) => {
    const initials = user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
    await toggleDeadlineCompletion(pod.id, dlId, initials);
  };

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    await addCustomDeadline(pod.id, {
      title: newTitle.trim(),
      course: pod.primaryCourse,
      dueDate: newDueDate || new Date().toISOString().split("T")[0],
      dueTime: newDueTime,
      type: newType,
      weight: newWeight,
    });

    setNewTitle("");
    setShowAddModal(false);
  };

  // Filter deadlines
  const filteredDeadlines = deadlines.filter((dl) => {
    if (selectedFilter === "All") return true;
    return dl.type === selectedFilter;
  });

  const completedCount = deadlines.filter((d) => d.completed).length;
  const progressPercent =
    deadlines.length > 0
      ? Math.round((completedCount / deadlines.length) * 100)
      : 0;

  const getTypeBadgeColor = (type: DeadlineType) => {
    switch (type) {
      case "Exam":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "Project":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Homework":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "Quiz":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      default:
        return "bg-zinc-50 text-zinc-700 border-zinc-200";
    }
  };

  return (
    <div className="flex h-full flex-col rounded-3xl border border-zinc-200 bg-white shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-100 bg-white px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-zinc-950">
              Shared Syllabus Deadlines
            </h4>
            <p className="text-xs text-zinc-500">
              {uploadedFileName ? `Synced with ${uploadedFileName}` : "Upload syllabus to auto-extract deadlines & .ics"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Download ICS Button */}
          <button
            onClick={handleManualIcsDownload}
            disabled={deadlines.length === 0}
            className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer disabled:opacity-50"
            title="Download .ics file to import into Apple Calendar or Google Calendar"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export .ics Calendar</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1 rounded-xl bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Add Task</span>
          </button>
        </div>
      </div>

      {/* ICS Download Success Notification Toast */}
      {icsDownloadedAlert && (
        <div className="mx-4 mt-3 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">{icsDownloadedAlert}</p>
            <p className="text-[11px] text-emerald-700 mt-0.5">
              📅 Compatible with Apple Calendar, Google Calendar, Outlook, and phone calendars.
            </p>
          </div>
          <button
            onClick={() => setIcsDownloadedAlert(null)}
            className="text-emerald-500 hover:text-emerald-700 p-0.5"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
        {/* Upload Zone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition cursor-pointer ${
            isDragOver
              ? "border-indigo-600 bg-indigo-50/70"
              : "border-zinc-300 bg-zinc-50/60 hover:border-indigo-400 hover:bg-zinc-50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.txt"
            onChange={handleFileChange}
            className="hidden"
          />

          {isParsing ? (
            <div className="py-4 text-center">
              <RefreshCw className="mx-auto h-8 w-8 text-indigo-600 animate-spin" />
              <p className="mt-3 text-xs font-semibold text-zinc-900">
                Extracting dates and generating .ics calendar file...
              </p>
              <p className="text-[11px] text-zinc-500 mt-1">
                Parsing exam schedules, project deliverables, and preparing calendar sync
              </p>
            </div>
          ) : (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 mb-3 shadow-xs">
                <UploadCloud className="h-6 w-6" />
              </div>
              <h5 className="text-xs font-bold text-zinc-900 sm:text-sm">
                Drag &amp; drop syllabus PDF or click to browse
              </h5>
              <p className="mt-1 text-[11px] text-zinc-500 max-w-sm">
                Upload your course syllabus to automatically extract deadlines and download an <strong>.ics calendar file</strong> ready for your calendar app!
              </p>

              {/* 1-Click Demo Syllabus Button */}
              <div className="mt-4 pt-3 border-t border-zinc-200/80 w-full flex justify-center">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLoadDemoSyllabus();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Upload Sample {pod.primaryCourse} Syllabus &amp; Download .ics</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Progress Bar & Summary */}
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-zinc-900 flex items-center gap-1.5">
              <Award className="h-4 w-4 text-indigo-600" />
              <span>Pod Completion Progress</span>
            </span>
            <span className="font-bold text-zinc-900">
              {completedCount} / {deadlines.length} done ({progressPercent}%)
            </span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-zinc-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500 border-t border-zinc-200/60 pt-2">
            <span className="truncate max-w-[220px]">
              {uploadedFileName ? `📄 ${uploadedFileName}` : "Syllabus dates active"}
            </span>

            <button
              type="button"
              onClick={handleManualIcsDownload}
              className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
            >
              <Download className="h-3 w-3" />
              <span>Download .ics Calendar</span>
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {["All", "Exam", "Project", "Homework", "Quiz"].map((f) => (
            <button
              key={f}
              onClick={() => setSelectedFilter(f)}
              className={`rounded-xl px-3 py-1 font-medium transition cursor-pointer ${
                selectedFilter === f
                  ? "bg-zinc-900 text-white shadow-xs"
                  : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Interactive Checklist */}
        <div className="space-y-2.5">
          {filteredDeadlines.map((item) => (
            <div
              key={item.id}
              onClick={() => handleToggle(item.id)}
              className={`group flex items-start gap-3 rounded-2xl border p-3.5 transition cursor-pointer ${
                item.completed
                  ? "border-emerald-200/70 bg-emerald-50/30 opacity-75"
                  : "border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-2xs"
              }`}
            >
              {/* Checkbox */}
              <div
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border transition ${
                  item.completed
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : "border-zinc-300 bg-white group-hover:border-indigo-600"
                }`}
              >
                {item.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </div>

              {/* Deadline details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getTypeBadgeColor(
                      item.type
                    )}`}
                  >
                    {item.type}
                  </span>

                  {item.weight && (
                    <span className="text-[11px] text-zinc-400 font-medium">
                      • {item.weight}
                    </span>
                  )}
                </div>

                <h5
                  className={`mt-1 text-xs sm:text-sm font-semibold text-zinc-900 leading-snug ${
                    item.completed ? "line-through text-zinc-400" : ""
                  }`}
                >
                  {item.title}
                </h5>

                {item.notes && (
                  <p className="mt-0.5 text-[11px] text-zinc-500 line-clamp-1">
                    {item.notes}
                  </p>
                )}

                <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
                  <span className="flex items-center gap-1 font-medium text-zinc-700">
                    <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                    <span>Due: {item.dueDate}</span>
                    {item.dueTime && <span>at {item.dueTime}</span>}
                  </span>

                  {item.completedBy && item.completedBy.length > 0 && (
                    <span className="text-[10px] text-emerald-700 bg-emerald-100/70 rounded-md px-1.5 py-0.5 font-bold">
                      Completed by {item.completedBy.join(", ")}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {filteredDeadlines.length === 0 && (
            <div className="rounded-2xl border border-zinc-100 bg-zinc-50 p-6 text-center text-xs text-zinc-500">
              No deadlines found for &quot;{selectedFilter}&quot;. Try switching filters or add a new task.
            </div>
          )}
        </div>
      </div>

      {/* Add Custom Deadline Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-zinc-900/10">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h4 className="text-base font-bold text-zinc-950">
                Add Shared Pod Deadline
              </h4>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddCustom} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                  Deliverable Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Midterm 2 Mock Exam"
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-xs text-zinc-900 focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as DeadlineType)}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:border-indigo-600 focus:outline-none"
                  >
                    <option value="Exam">Exam</option>
                    <option value="Project">Project</option>
                    <option value="Homework">Homework</option>
                    <option value="Quiz">Quiz</option>
                    <option value="Reading">Reading</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                    Grade Weight
                  </label>
                  <input
                    type="text"
                    value={newWeight}
                    onChange={(e) => setNewWeight(e.target.value)}
                    placeholder="e.g. 15% of Grade"
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                    Due Time
                  </label>
                  <input
                    type="text"
                    value={newDueTime}
                    onChange={(e) => setNewDueTime(e.target.value)}
                    placeholder="11:59 PM"
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shadow-xs"
                >
                  Add to Pod
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
