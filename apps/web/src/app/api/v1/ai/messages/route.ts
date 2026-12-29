import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import {
  getOrCreateConversationRepo,
  getSnapshotForUser,
  saveConversationRepo,
} from "@/server/db/store";
import { createAIMessageSchema } from "@/schemas/dayspace";
import { runAIOrchestrator } from "@/server/providers/ai";
import { uid } from "@/lib/utils";

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = await req.json().catch(() => null);
  const parsed = createAIMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const snap = await getSnapshotForUser(user);
  const provider = parsed.data.provider ?? snap.profile.preferredAIProvider;
  const conv = await getOrCreateConversationRepo(user, parsed.data.conversationId, provider);

  const userMsg = {
    id: uid("msg"),
    role: "user" as const,
    content: parsed.data.message,
    provider: "local" as const,
    createdAt: new Date().toISOString(),
  };
  conv.messages.push(userMsg);
  if (conv.messages.length === 1) {
    conv.title = parsed.data.message.slice(0, 42);
  }

  const result = await runAIOrchestrator({
    message: parsed.data.message,
    preferredProvider: provider,
    snapshot: snap,
  });

  const assistantMsg = {
    id: uid("msg"),
    role: "assistant" as const,
    content: result.reply,
    provider: result.provider,
    createdAt: new Date().toISOString(),
    proposals: result.proposals,
  };
  conv.messages.push(assistantMsg);
  conv.updatedAt = new Date().toISOString();
  await saveConversationRepo(user);

  return NextResponse.json({
    conversation: conv,
    assistantMessage: assistantMsg,
  });
}
