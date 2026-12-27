import { serverEnv } from "@/server/env";
import { uid } from "@/lib/utils";
import type { AIActionProposalDTO, DayspaceSnapshot } from "@/types/dayspace";

export interface AIOrchestratorResult {
  reply: string;
  provider: "groq" | "gemini" | "local";
  proposals: AIActionProposalDTO[];
}

function buildPermittedContext(snapshot: DayspaceSnapshot): string {
  const sections: string[] = [];
  if (snapshot.privacy.allowAITasksRead) {
    const pending = snapshot.tasks.filter((t) => t.status !== "COMPLETED" && t.status !== "CANCELLED");
    sections.push(
      `Pending tasks (${pending.length}): ${pending
        .slice(0, 6)
        .map((t) => `${t.title} [${t.priority}${t.dueDate ? `, due ${t.dueDate}` : ""}]`)
        .join("; ")}`
    );
  }
  if (snapshot.privacy.allowAIMediaRead) {
    const reading = snapshot.books.filter((b) => b.status === "CURRENTLY_READING");
    const watching = snapshot.watchlist.filter((w) => w.status === "WATCHING" || w.status === "WANT_TO_WATCH");
    sections.push(
      `Reading: ${reading.map((b) => `${b.title} (p.${b.currentPage}/${b.pageCount})`).join(", ") || "none"}`
    );
    sections.push(
      `Watchlist: ${watching.slice(0, 4).map((w) => `${w.title} (${w.status})`).join(", ") || "none"}`
    );
  }
  if (snapshot.privacy.allowAIJournalRead) {
    sections.push(
      `Recent journal moods: ${snapshot.journal
        .slice(0, 3)
        .map((j) => `${j.entryDate}: ${j.title} (${j.mood})`)
        .join("; ")}`
    );
  } else {
    sections.push("Private journal: EXCLUDED by user privacy settings.");
  }
  if (!snapshot.privacy.allowAIPhotosRead) {
    sections.push("Private photos: EXCLUDED by user privacy settings.");
  }
  return sections.join("\n");
}

function runLocalAssistant(message: string, snapshot: DayspaceSnapshot): AIOrchestratorResult {
  const lower = message.toLowerCase();
  const proposals: AIActionProposalDTO[] = [];
  const today = new Date().toISOString().slice(0, 10);
  const tomorrowDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  if (lower.includes("add a task") || lower.includes("create a task") || lower.includes("remind me to")) {
    const cleaned = message
      .replace(/^(please\s+)?(add a task to|create a task to|add task|remind me to)\s+/i, "")
      .replace(/\s+(tomorrow|today)$/i, "")
      .trim();
    const title = cleaned.length > 2 ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : "Follow up on personal note";
    const dueDate = lower.includes("tomorrow") ? tomorrowDate : today;
    proposals.push({
      id: uid("prop"),
      actionType: "CREATE_TASK",
      summary: `Create task: "${title}" (due ${dueDate})`,
      payload: {
        title,
        priority: lower.includes("urgent") ? "HIGH" : "MEDIUM",
        category: "Personal",
        dueDate,
      },
      status: "PENDING",
      createdAt: new Date().toISOString(),
    });
    return {
      reply: `I prepared a structured task proposal below. Review it and click **Confirm** to add it to your Tasks & Projects workspace — nothing is saved until you approve.`,
      provider: "local",
      proposals,
    };
  }

  if (lower.includes("plan my day") || lower.includes("schedule")) {
    const openTasks = snapshot.tasks.filter((t) => t.status === "TODO" || t.status === "IN_PROGRESS").slice(0, 3);
    proposals.push({
      id: uid("prop"),
      actionType: "CREATE_EVENT",
      summary: `Block 90m focus session today (15:00 – 16:30)`,
      payload: {
        title: openTasks[0] ? `Focus: ${openTasks[0].title.slice(0, 38)}` : "Afternoon Deep Work Block",
        category: "Deep Work",
        colorHex: "#0F766E",
        calendarDate: today,
        startTime: "15:00",
        endTime: "16:30",
      },
      status: "PENDING",
      createdAt: new Date().toISOString(),
    });
    const listText = openTasks.length
      ? openTasks.map((t, i) => `${i + 1}. **${t.title}** (${t.priority})`).join("\n")
      : "No urgent tasks queued — enjoy a spacious day.";
    return {
      reply: `Here is a balanced plan built only from your permitted context:\n\n${listText}\n\nI also suggested a calm 90-minute afternoon focus block below if you'd like to lock it onto your Planner.`,
      provider: "local",
      proposals,
    };
  }

  if (lower.includes("habit")) {
    const title = message.replace(/.*habit\s+(to|for)?\s*/i, "").trim() || "15-minute evening stretch";
    proposals.push({
      id: uid("prop"),
      actionType: "CREATE_HABIT",
      summary: `Add daily habit: "${title}"`,
      payload: { title, description: "Gentle consistency ritual added via DAYSPACE AI." },
      status: "PENDING",
      createdAt: new Date().toISOString(),
    });
    return {
      reply: `Small rituals compound quietly. Here's a proposed daily habit for your **Growth Space** — confirm when ready.`,
      provider: "local",
      proposals,
    };
  }

  if (lower.includes("watch") || lower.includes("movie") || lower.includes("series")) {
    const picks = snapshot.watchlist.filter((w) => w.status === "WANT_TO_WATCH" || w.status === "WATCHING");
    return {
      reply: picks.length
        ? `From your **Entertainment Lounge**, tonight fits:\n\n${picks
            .map((w) => `• **${w.title}** (${w.type === "MOVIE" ? "Film" : "Series"}, ${w.releaseYear}) — *${w.status.replaceAll("_", " ")}*`)
            .join("\n")}\n\nWant something gentler or darker? Let me know your mood.`
        : "Your watchlist is clear! Explore **Entertainment Lounge** to bookmark something cinematic.",
      provider: "local",
      proposals,
    };
  }

  if (lower.includes("book") || lower.includes("read")) {
    const unfinished = snapshot.books.filter((b) => b.status === "CURRENTLY_READING" || b.status === "PAUSED" || b.status === "WANT_TO_READ");
    return {
      reply: unfinished.length
        ? `Here are the books still waiting on your shelf:\n\n${unfinished
            .map((b) => `• **${b.title}** by ${b.authors.join(", ")} — ${b.currentPage}/${b.pageCount} pages`)
            .join("\n")}\n\nEven 20 quiet pages tonight keeps your reading rhythm alive.`
        : "You've completed everything on your shelf! Visit **Reading Room** to discover your next title.",
      provider: "local",
      proposals,
    };
  }

  if (lower.includes("journal") || lower.includes("summary") || lower.includes("summarize")) {
    if (!snapshot.privacy.allowAIJournalRead) {
      return {
        reply: `I respect your boundary: **Private Journal Access is currently OFF**. I cannot read or summarize your journal entries unless you enable it in **Settings → Privacy Controls**.`,
        provider: "local",
        proposals,
      };
    }
    const latest = snapshot.journal[0];
    return {
      reply: latest
        ? `With your permission enabled, your latest entry **"${latest.title}"** (${latest.entryDate}, mood: *${latest.mood}*) reflects on slowing down and giving each part of life its own quiet texture.`
        : "No journal entries yet — whenever you write, I can summarize gently with your permission.",
      provider: "local",
      proposals,
    };
  }

  const openCount = snapshot.tasks.filter((t) => t.status !== "COMPLETED" && t.status !== "CANCELLED").length;
  return {
    reply: `I'm running in **local companion mode** (paste \`GROQ_API_KEY\` or \`GEMINI_API_KEY\` in \`.env.local\` anytime for live model responses).\n\nRight now you have **${openCount} active tasks**, **${snapshot.habits.length} habits**, and **${snapshot.books.filter((b) => b.status === "CURRENTLY_READING").length} book in progress**. Ask me to add a task, plan your day, recommend something to watch, or check your reading shelf.`,
    provider: "local",
    proposals,
  };
}

export async function runAIOrchestrator(params: {
  message: string;
  preferredProvider: "groq" | "gemini";
  snapshot: DayspaceSnapshot;
}): Promise<AIOrchestratorResult> {
  const { message, preferredProvider, snapshot } = params;
  const context = buildPermittedContext(snapshot);
  const systemPrompt = `You are DAYSPACE AI, a calm, thoughtful personal companion inside a Life OS.
Rules:
- Never claim to have modified the database directly.
- Respect excluded private context strictly.
- Keep responses concise, warm, and well-structured.

Permitted Context:
${context}`;

  // Neon AI Gateway (unified OpenAI-compatible endpoint across providers)
  if (serverEnv.isNeonAIGatewayConfigured) {
    const gatewayBase = process.env.NEON_AI_GATEWAY_BASE_URL!.replace(/\/$/, "");
    const gatewayToken = process.env.NEON_AI_GATEWAY_TOKEN!;
    try {
      const modelsRes = await fetch(`${gatewayBase}/v1/models`, {
        headers: { Authorization: `Bearer ${gatewayToken}` },
        signal: AbortSignal.timeout(5000),
      });
      if (modelsRes.ok) {
        const modelsData = (await modelsRes.json()) as {
          data?: Array<{ id: string; enabled?: boolean }>;
        };
        const firstEnabled = (modelsData.data ?? []).find((m) => m.enabled !== false);
        if (firstEnabled) {
          const res = await fetch(`${gatewayBase}/v1/chat/completions`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${gatewayToken}`,
            },
            body: JSON.stringify({
              model: firstEnabled.id,
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: message },
              ],
              temperature: 0.6,
              max_tokens: 600,
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as {
              choices?: { message?: { content?: string } }[];
            };
            const content = data.choices?.[0]?.message?.content?.trim();
            if (content) {
              const localProposals = runLocalAssistant(message, snapshot).proposals;
              return { reply: content, provider: "groq", proposals: localProposals };
            }
          }
        }
      }
    } catch {
      // Gateway unavailable or credits not enabled yet — fall through gracefully
    }
  }

  if (preferredProvider === "groq" && serverEnv.isGroqConfigured) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: serverEnv.groqModel,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
          temperature: 0.6,
          max_tokens: 600,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const content = data.choices?.[0]?.message?.content?.trim();
        if (content) {
          const localProposals = runLocalAssistant(message, snapshot).proposals;
          return { reply: content, provider: "groq", proposals: localProposals };
        }
      }
    } catch {
      // Gracefully fall back to local orchestrator
    }
  }

  if (preferredProvider === "gemini" && serverEnv.isGeminiConfigured) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${serverEnv.geminiModel}:generateContent?key=${process.env.GEMINI_API_KEY}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nUser: ${message}` }] }],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (content) {
          const localProposals = runLocalAssistant(message, snapshot).proposals;
          return { reply: content, provider: "gemini", proposals: localProposals };
        }
      }
    } catch {
      // Gracefully fall back to local orchestrator
    }
  }

  return runLocalAssistant(message, snapshot);
}
