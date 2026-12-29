"use client";

import React, { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { formatShortDate } from "@/lib/utils";
import type { Priority, TaskStatus } from "@/types/dayspace";

const STATUS_COLUMNS: { id: TaskStatus; code: string; label: string; led: string }[] = [
  { id: "BACKLOG", code: "00", label: "Backlog", led: "#8E8A80" },
  { id: "TODO", code: "01", label: "To Do", led: "#3A7AFE" },
  { id: "IN_PROGRESS", code: "02", label: "Active", led: "#E9A929" },
  { id: "COMPLETED", code: "03", label: "Done", led: "#2CE0A0" },
];

const PRIORITY_COLOR: Record<Priority, string> = {
  LOW: "#8E8A80",
  MEDIUM: "#3A7AFE",
  HIGH: "#FF4F17",
  URGENT: "#E03E3E",
};

export function TasksExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [selectedProject, setSelectedProject] = useState<string>("ALL");
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<Priority>("MEDIUM");
  const [newStatus, setNewStatus] = useState<TaskStatus>("TODO");
  const [viewMode, setViewMode] = useState<"board" | "list">("board");

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#5A5851]">
        {"//"} WARMING UP TKT-03 TICKET PRINTER...
      </div>
    );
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
        category: "Focus",
        dueDate: new Date().toISOString().slice(0, 10),
      }),
    });
    if (res.ok) {
      setNewTitle("");
      await refresh();
      toast("Ticket printed");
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
    toast("Ticket discarded", "info");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5">
      {/* Header Module */}
      <header className="hw-module p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#1F5E5B", color: "#1F5E5B" }}
            />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
              TKT-03 // THERMAL TICKET BOARD ({filteredTasks.length})
            </span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18191B]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Tasks &amp; Projects
          </h1>
        </div>

        <div className="hw-well p-1 flex items-center gap-1">
          <button
            onClick={() => setViewMode("board")}
            className={`px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] ${
              viewMode === "board" ? "hw-keycap text-[#18191B]" : "text-[#5A5851]"
            }`}
          >
            Trays
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] ${
              viewMode === "list" ? "hw-keycap text-[#18191B]" : "text-[#5A5851]"
            }`}
          >
            Stack
          </button>
        </div>
      </header>

      {/* Project Filter Strip */}
      {snapshot.projects.length > 0 && (
        <div className="hw-well p-1.5 flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setSelectedProject("ALL")}
            className={`px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
              selectedProject === "ALL" ? "hw-keycap text-[#18191B]" : "text-[#5A5851]"
            }`}
          >
            ALL ({snapshot.tasks.length})
          </button>
          {snapshot.projects.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProject(p.id)}
              className={`px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                selectedProject === p.id ? "hw-keycap text-[#18191B]" : "text-[#5A5851]"
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>
      )}

      {/* Thermal Ticket Printer Input Strip */}
      <form
        onSubmit={handleCreate}
        className="hw-module p-3.5 flex flex-wrap items-center gap-3"
      >
        <div className="hw-well flex-1 min-w-[220px] flex items-center gap-2.5 px-3 py-2">
          <Plus className="h-4 w-4 text-[#FF4F17] shrink-0" />
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Punch a new task ticket..."
            className="w-full bg-transparent text-sm font-medium text-[#18191B] placeholder:text-[#7E7B73] focus:outline-none"
          />
        </div>
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value as Priority)}
          className="hw-keycap px-3 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#18191B]"
        >
          <option value="LOW">PRI: LOW</option>
          <option value="MEDIUM">PRI: MED</option>
          <option value="HIGH">PRI: HIGH</option>
          <option value="URGENT">PRI: URGENT</option>
        </select>
        <select
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value as TaskStatus)}
          className="hw-keycap px-3 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#18191B]"
        >
          {STATUS_COLUMNS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} {c.label.toUpperCase()}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="hw-keycap-orange px-5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em]"
        >
          Print
        </button>
      </form>

      {/* Columns / Stack */}
      {viewMode === "board" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STATUS_COLUMNS.map((col) => {
            const items = filteredTasks.filter((t) => t.status === col.id);
            return (
              <section key={col.id} className="hw-module p-3.5 flex flex-col gap-3 min-h-[340px]">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="hw-led h-2 w-2"
                      style={{ backgroundColor: col.led, color: col.led }}
                    />
                    <h2 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#18191B]">
                      {col.code} {"//"} {col.label}
                    </h2>
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-[#5A5851] tabular-nums">
                    {String(items.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="hw-well p-2.5 flex-1 space-y-2.5">
                  {items.map((task) => (
                    <article key={task.id} className="hw-ticket group p-3 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className="hw-led mt-1.5 h-2 w-2 shrink-0"
                            style={{
                              backgroundColor: PRIORITY_COLOR[task.priority],
                              color: PRIORITY_COLOR[task.priority],
                            }}
                            title={task.priority}
                          />
                          <p
                            className={`text-sm font-semibold leading-snug ${
                              task.status === "COMPLETED"
                                ? "line-through text-[#8E8A80]"
                                : "text-[#18191B]"
                            }`}
                          >
                            {task.title}
                          </p>
                        </div>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="text-[#8E8A80] opacity-0 transition group-hover:opacity-100 hover:text-[#FF4F17]"
                          aria-label="Delete task"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {task.subtasks.length > 0 && (
                        <div className="space-y-1.5 border-t border-dashed border-[#18191B]/15 pt-2">
                          {task.subtasks.map((st) => (
                            <button
                              key={st.id}
                              onClick={() => toggleSubtask(task.id, st.id)}
                              className="flex w-full items-center gap-2 text-left text-xs text-[#5A5851] hover:text-[#18191B]"
                            >
                              <span
                                className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border ${
                                  st.completed
                                    ? "border-[#18191B] bg-[#18191B] text-[#FAF8F2]"
                                    : "border-[#18191B]/30 bg-[#EFECE4]"
                                }`}
                              >
                                {st.completed && <Check className="h-2.5 w-2.5" />}
                              </span>
                              <span className={st.completed ? "line-through opacity-60" : ""}>
                                {st.title}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between border-t border-dashed border-[#18191B]/18 pt-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#5A5851]">
                        <span>{task.priority}</span>
                        <select
                          value={task.status}
                          onChange={(e) => updateStatus(task.id, e.target.value as TaskStatus)}
                          className="bg-transparent font-semibold text-[#18191B] focus:outline-none cursor-pointer"
                        >
                          {STATUS_COLUMNS.map((c) => (
                            <option key={c.id} value={c.id}>
                              → {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </article>
                  ))}
                  {items.length === 0 && (
                    <p className="py-10 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#7E7B73]">
                      {"//"} EMPTY TRAY
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <section className="hw-module p-4">
          <div className="hw-well p-2.5 space-y-2">
            {filteredTasks.length === 0 ? (
              <p className="py-10 text-center font-mono text-xs uppercase text-[#7E7B73]">
                {"//"} NO TICKETS PRINTED
              </p>
            ) : (
              filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className="hw-ticket flex items-center gap-3.5 px-4 py-3"
                >
                  <button
                    onClick={() =>
                      updateStatus(task.id, task.status === "COMPLETED" ? "TODO" : "COMPLETED")
                    }
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                      task.status === "COMPLETED"
                        ? "border-[#18191B] bg-[#18191B] text-[#FAF8F2]"
                        : "border-[#18191B]/35 bg-[#EFECE4]"
                    }`}
                  >
                    {task.status === "COMPLETED" && <Check className="h-3 w-3" />}
                  </button>
                  <span
                    className={`flex-1 text-sm font-semibold ${
                      task.status === "COMPLETED" ? "line-through text-[#8E8A80]" : "text-[#18191B]"
                    }`}
                  >
                    {task.title}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-[#5A5851]">
                    {task.priority}
                  </span>
                  <span className="font-mono text-[10px] text-[#7E7B73] tabular-nums">
                    {task.dueDate ? formatShortDate(task.dueDate) : "—"}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}
