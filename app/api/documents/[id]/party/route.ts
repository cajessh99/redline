import { rerunWithParty, RERUN_ERROR_MESSAGES } from "../../../../../lib/analysis/rerun.ts";
import { redLineIdsOf, rulebookFor } from "../../../../../lib/analysis/rulebook.ts";
import { supabaseDocumentStore } from "../../../../../lib/server/analysis-store.ts";
import { readerRedLineList } from "../../../../../lib/server/red-line-store.ts";
import { serverModelClient } from "../../../../../lib/server/model.ts";
import { takeModelCall } from "../../../../../lib/server/rate-limit.ts";
import { createSupabaseServerClient } from "../../../../../lib/supabase/server.ts";

// Two checks run side by side, then a look for gaps, then a question about who loses
// (lib/analysis/full-check.ts). Each model call usually takes seconds and is given up after 120 s.
// This is the longest the whole check may take, whatever its calls add up to.
export const maxDuration = 300;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SIGNED_OUT = "Sign in again to change your party on this contract.";

function refuse(status: number, code: string, message: string): Response {
  return Response.json({ ok: false, error: { code, message } }, { status });
}

/**
 * POST { party, redLineIds? }. Reruns the analysis of the reader's stored document as that party,
 * using the text already stored for it, and stores the new party and analysis together. The
 * request carries no text. redLineIds are the red lines the check being changed used (CONTEXT.md
 * D18), chosen from the reader's saved list; without it, the ones switched on there now are used.
 * Anything else in the body is ignored.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await params;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return refuse(401, "signed_out", SIGNED_OUT);
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return refuse(401, "signed_out", SIGNED_OUT);

  if (!UUID.test(id)) return refuse(404, "not_found", RERUN_ERROR_MESSAGES.not_found);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return refuse(400, "bad_request", RERUN_ERROR_MESSAGES.bad_request);
  }

  const limited = await takeModelCall(request, supabase, data.user.id, (m) => console.error(`[rerun] ${m}`));
  if (limited) return limited;

  const rulebook = await rulebookFor(() => readerRedLineList(supabase), redLineIdsOf(body));
  if (!rulebook.ok && rulebook.code === "bad_request") {
    console.error(`[rerun] refused redlines: ${rulebook.error}`);
    return refuse(400, "bad_request", RERUN_ERROR_MESSAGES.bad_request);
  }
  if (!rulebook.ok) {
    console.error(`[rerun] loading redlines failed: ${rulebook.error}`);
    return refuse(500, "red_lines_unavailable", RERUN_ERROR_MESSAGES.red_lines_unavailable);
  }

  const outcome = await rerunWithParty(id, body, {
    model: serverModelClient(),
    store: supabaseDocumentStore(supabase),
    redLines: rulebook.redLines,
    log: (message) => console.error(`[rerun] ${message}`),
  });

  if (!outcome.ok) return Response.json({ ok: false, error: outcome.error }, { status: outcome.status });
  const { diagnostics, ...forReader } = outcome;
  console.info(`[rerun] ${JSON.stringify(diagnostics)}`);
  return Response.json(forReader);
}
