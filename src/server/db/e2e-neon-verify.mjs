import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = "http://127.0.0.1:3130";

async function run() {
  const server = spawn("npx.cmd", ["next", "start", "-p", "3130"], {
    shell: true,
    stdio: "ignore",
  });

  try {
    // Wait until server is ready
    let ready = false;
    for (let i = 0; i < 20; i++) {
      try {
        const res = await fetch(`${BASE}/api/v1/health`);
        if (res.status === 200) {
          ready = true;
          break;
        }
      } catch {
        // retry
      }
      await sleep(500);
    }
    if (!ready) throw new Error("Server failed to start on port 3130");

    // 1. Postgres via /api/v1/health + task write-through roundtrip
    const health = await (await fetch(`${BASE}/api/v1/health`)).json();
    console.log("1_POSTGRES_HEALTH:", health.status, "db=", health.postgres?.database, "ok=", health.postgres?.ok, "branch=", health.branch);

    const taskCreateRes = await fetch(`${BASE}/api/v1/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Neon E2E Verification Task",
        priority: "HIGH",
        category: "QA",
        dueDate: "2026-12-27",
      }),
    });
    const created = await taskCreateRes.json();
    await sleep(1500);
    const sql = neon(process.env.DATABASE_URL);
    const pgRows = await sql`SELECT id, title FROM dayspace_tasks WHERE id = ${created.task.id}`;
    console.log("1_POSTGRES_WRITE_PERSISTED:", pgRows.length === 1, "title=", pgRows[0]?.title);
    await fetch(`${BASE}/api/v1/tasks/${created.task.id}`, { method: "DELETE" });

    // 2. Neon Auth
    const authRes = await fetch(`${BASE}/api/auth/get-session`);
    const authContentType = authRes.headers.get("content-type") || "";
    const authBody = await authRes.text();
    console.log("2_NEON_AUTH_GET_SESSION:", "status=", authRes.status, "contentType=", authContentType, "body=", authBody.slice(0, 80));

    // 3. Neon Object Storage (upload -> presign download -> verify -> delete)
    const uploadRes = await fetch(`${BASE}/api/v1/storage/uploads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "e2e-check.txt",
        content: "hello-dayspace-neon-storage",
        contentType: "text/plain",
      }),
    });
    const uploaded = await uploadRes.json();
    const downloadedText = await (await fetch(uploaded.url)).text();
    console.log("3_OBJECT_STORAGE:", "uploadStatus=", uploadRes.status, "bucket=", uploaded.bucket, "contentMatch=", downloadedText === "hello-dayspace-neon-storage");
    await fetch(`${BASE}/api/v1/storage/uploads?key=${encodeURIComponent(uploaded.key)}`, {
      method: "DELETE",
    });

    // 4. Neon Functions
    const fnRes = await (await fetch(`${BASE}/api/v1/functions/hello`)).json();
    console.log("4_NEON_FUNCTION_HELLO:", "ok=", fnRes.ok, "status=", fnRes.status, "body=", JSON.stringify(fnRes.body));

    // 5. Neon AI Gateway (/v1/models check)
    const gwBase = process.env.NEON_AI_GATEWAY_BASE_URL.replace(/\/$/, "");
    const gwRes = await fetch(`${gwBase}/v1/models`, {
      headers: { Authorization: `Bearer ${process.env.NEON_AI_GATEWAY_TOKEN}` },
    });
    const gwData = await gwRes.json().catch(() => ({}));
    const models = gwData.data || [];
    const enabledCount = models.filter((m) => m.enabled !== false).length;
    console.log("5_AI_GATEWAY_MODELS:", "status=", gwRes.status, "totalModels=", models.length, "enabledModels=", enabledCount, "sampleReason=", models[0]?.unavailable_reason || "none");

    // 6. Neon Realtime (seal live SQL query)
    const rtRes = await fetch(`${BASE}/api/v1/tasks/live`, { method: "POST" });
    const rtData = await rtRes.json();
    console.log("6_NEON_REALTIME_SEAL:", "status=", rtRes.status, "hasSealedQuery=", Boolean(rtData.sealedQuery), "urlHost=", rtData.url ? new URL(rtData.url).host : "none");
  } finally {
    server.kill("SIGTERM");
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("E2E_FAILED:", err?.message || err);
    process.exit(1);
  });
