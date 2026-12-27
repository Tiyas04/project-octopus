/**
 * Neon Functions helper
 * Resolves the branch-scoped invocation URL for functions declared in `neon.ts`.
 */

export function getNeonFunctionUrl(slug: string): string | null {
  const branchId = process.env.NEON_BRANCH_ID;
  const suffix = process.env.NEON_FUNCTION_HOST_SUFFIX;
  if (!branchId || !suffix) return null;
  const normalizedSuffix = suffix.startsWith(".") ? suffix.slice(1) : suffix;
  return `https://${branchId}-${slug}.${normalizedSuffix}/`;
}

export function isNeonFunctionsConfigured(): boolean {
  return Boolean(process.env.NEON_BRANCH_ID && process.env.NEON_FUNCTION_HOST_SUFFIX);
}

export async function invokeNeonFunction(slug: string): Promise<{
  ok: boolean;
  url: string | null;
  status?: number;
  body?: string;
  error?: string;
}> {
  const url = getNeonFunctionUrl(slug);
  if (!url) {
    return { ok: false, url: null, error: "NEON_BRANCH_ID or NEON_FUNCTION_HOST_SUFFIX missing" };
  }
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const body = await res.text();
    return { ok: res.ok, url, status: res.status, body };
  } catch (err) {
    return {
      ok: false,
      url,
      error: err instanceof Error ? err.message : "Function call failed",
    };
  }
}
