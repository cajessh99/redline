import { runAnalysis, RUN_ERROR_MESSAGES } from "../../../lib/analysis/run.ts";
import { redLineIdsOf, rulebookFor } from "../../../lib/analysis/rulebook.ts";
import { supabaseAnalysisStore } from "../../../lib/server/analysis-store.ts";
import { readerRedLineList } from "../../../lib/server/red-line-store.ts";
import { serverModelClient } from "../../../lib/server/model.ts";
import { takeModelCall } from "../../../lib/server/rate-limit.ts";
import { createSupabaseServerClient } from "../../../lib/supabase/server.ts";

// Two checks run side by side, then a look for gaps, then a question about who loses
// (lib/analysis/full-check.ts). Each model call usually takes seconds and is given up after 120 s.
// This is the longest the whole check may take, whatever its calls add up to.
export const maxDuration = 300;

/**
 * POST { text, party, title?, redLineIds? }. The text is the normalised text the reader was shown;
 * the file never reaches the server. redLineIds are the red lines the reader switched on for this
 * check (CONTEXT.md D18), chosen from their saved list when signed in or from the eleven product
 * red lines when not; without it, the ones switched on are used. Signed in, the document and
 * analysis are stored together; signed out, or with accounts not configured, nothing is stored
 * (BUILD-REPORT.md B3).
 */
export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, error: { code: "bad_request", message: RUN_ERROR_MESSAGES.bad_request } },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  let store = null;
  let loadReaderRedLines = null;
  let readerId: string | null = null;
  if (supabase) {
    const { data, error } = await supabase.auth.getUser();
    if (!error && data.user) {
      readerId = data.user.id;
      store = supabaseAnalysisStore(supabase);
      loadReaderRedLines = () => readerRedLineList(supabase);
    }
  }
  const limited = await takeModelCall(request, supabase, readerId, (m) => console.error(`[analyse] ${m}`));
  if (limited) return limited;
  const rulebook = await rulebookFor(loadReaderRedLines, redLineIdsOf(body));
  if (!rulebook.ok && rulebook.code === "bad_request") {
    console.error(`[analyse] refused redlines: ${rulebook.error}`);
    return Response.json(
      { ok: false, error: { code: "bad_request", message: RUN_ERROR_MESSAGES.bad_request } },
      { status: 400 },
    );
  }
  if (!rulebook.ok) {
    console.error(`[analyse] loading redlines failed: ${rulebook.error}`);
    return Response.json(
      { ok: false, error: { code: "red_lines_unavailable", message: RUN_ERROR_MESSAGES.red_lines_unavailable } },
      { status: 500 },
    );
  }

  const outcome = await runAnalysis(body, {
    model: serverModelClient(),
    store,
    redLines: rulebook.redLines,
    log: (message) => console.error(`[analyse] ${message}`),
  });

  if (!outcome.ok) {
    return Response.json({ ok: false, error: outcome.error }, { status: outcome.status });
  }
  // Diagnostics are for the operator, not the reader.
  const { diagnostics, ...forReader } = outcome;
  console.info(`[analyse] ${JSON.stringify(diagnostics)}`);
  return Response.json(forReader);
}
