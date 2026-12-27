"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, FolderKanban, Plus, Trash2 } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { formatShortDate } from "@/lib/utils";
import type { Priority, TaskStatus } from "@/types/dayspace";

const STATUS_COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: "BACKLOG", label: "Backlog" },
  { id: "TODO", label: "To Do" },
  { id: "IN_PROGRESS", label: "In Progress" },
  { id: "COMPLETED", label: "Completed" },
];

const PRIORITY_BADGE: Record<Priority, string> = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-blue-50 text-blue-700",
  HIGH: "bg-amber-50 text-amber-800",
  URGENT: "bg-rose-50 text-rose-700",
};

export function TasksExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [selectedProject, setSelectedProject] = useState<string>("ALL");
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<Priority>("MEDIUM");
  const [newStatus, setNewStatus] = useState<TaskStatus>("TODO");
  const [viewMode, setViewMode] = useState<"board" | "list">("board");

  if (loading || !snapshot) {
    return <div className="p-8 text-sm text-slate-500">Loading tasks...</div>;
  }

  const filteredTasks = snapshot.tasks.filter((t) =>
    selectedProject === "ALL" ? true : t.projectId === selectedProject
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const res = await fetch("/api/v1/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        priority: newPriority,
        status: newStatus,
        projectId: selectedProject === "ALL" ? null : selectedProject,
        category: "Work",
        dueDate: new Date().toISOString().slice(0, 10),
      }),
    });
    if (res.ok) {
      setNewTitle("");
      await refresh();
      toast("Task added");
    }
  };

  const updateStatus = async (taskId: string, status: TaskStatus) => {
    await fetch(`/api/v1/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await refresh();
  };

  const toggleSubtask = async (taskId: string, subtaskId: string) => {
    const task = snapshot.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const subtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    await fetch(`/api/v1/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subtasks }),
    });
    await refresh();
  };

  const deleteTask = async (taskId: string) => {
    await fetch(`/api/v1/tasks/${taskId}`, { method: "DELETE" });
    await refresh();
    toast("Task deleted", "info");
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#F7F8FC]">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-700">
              Focused Workspace
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
              Tasks & Projects
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode("board")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                viewMode === "board" ? "bg-blue-700 text-white" : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              Board
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                viewMode === "list" ? "bg-blue-700 text-white" : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              List
            </button>
          </div>
        </div>

        {/* Project filter strip */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedProject("ALL")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedProject === "ALL"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <FolderKanban className="h-3.5 w-3.5" />
            All Projects ({snapshot.tasks.length})
          </button>
          {snapshot.projects.map((p) => {
            const count = snapshot.tasks.filter((t) => t.projectId === p.id).length;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedProject(p.id)}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedProject === p.id
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.colorHex }} />
                {p.title} ({count})
              </button>
            );
          })}
        </div>

        {/* Quick add form */}
        <form
          onSubmit={handleCreate}
          className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-xs"
        >
          <Plus className="h-4 w-4 text-blue-600 ml-1 shrink-0" />
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a clear, actionable task..."
            className="min-w-[200px] flex-1 bg-transparent text-sm focus:outline-none"
          />
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as Priority)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as TaskStatus)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
          >
            {STATUS_COLUMNS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-blue-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
          >
            Create
          </button>
        </form>

        {viewMode === "board" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {STATUS_COLUMNS.map((col) => {
              const items = filteredTasks.filter((t) => t.status === col.id);
              return (
                <div key={col.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      {col.label}
                    </h2>
                    <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[11px] text-slate-500 border border-slate-200">
                      {items.length}
                    </span>
                  </div>
                  {items.map((task) => (
                    <div
                      key={task.id}
                      className="group rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-sm font-medium ${
                            task.status === "COMPLETED" ? "line-through text-slate-400" : "text-slate-900"
                          }`}
                        >
                          {task.title}
                        </p>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="text-slate-300 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition"
                          aria-label="Delete task"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {task.subtasks.length > 0 && (
                        <div className="space-y-1 border-t border-slate-100 pt-2">
                          {task.subtasks.map((st) => (
                            <button
                              key={st.id}
                              onClick={() => toggleSubtask(task.id, st.id)}
                              className="flex w-full items-center gap-1.5 text-left text-xs text-slate-600 hover:text-slate-900"
                            >
                              {st.completed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                              )}
                              <span className={st.completed ? "line-through text-slate-400" : ""}>
                                {st.title}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${PRIORITY_BADGE[task.priority]}`}>
                          {task.priority}
                        </span>
                        <select
                          value={task.status}
                          onChange={(e) => updateStatus(task.id, e.target.value as TaskStatus)}
                          className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] text-slate-600"
                        >
                          {STATUS_COLUMNS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                  {items.length === 0 && (
                    <p className="py-6 text-center text-xs text-slate-400">Clear</p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {filteredTasks.map((task) => (
              <div key={task.id} className="flex items-center gap-3 px-4 py-3">
                <button
                  onClick={() => updateStatus(task.id, task.status === "COMPLETED" ? "TODO" : "COMPLETED")}
                >
                  {task.status === "COMPLETED" ? (
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
                  ) : (
                    <Circle className="h-4.5 w-4.5 text-slate-300" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-medium ${task.status === "COMPLETED" ? "line-through text-slate-400" : "text-slate-900"}`}>
                    {task.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {task.category} {task.dueDate ? `· Due ${formatShortDate(task.dueDate)}` : ""}
                  </p>
                </div>
                <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${PRIORITY_BADGE[task.priority]}`}>
                  {task.priority}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
