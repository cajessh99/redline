import Link from "next/link";
import { connection } from "next/server";
import { supabaseConfig } from "../../lib/env.ts";
import { productRedLinesForCheck } from "../../lib/analysis/rulebook.ts";
import { readerRedLineList } from "../../lib/server/red-line-store.ts";
import { createSupabaseServerClient, currentReader } from "../../lib/supabase/server.ts";
import type { PickableRedLine } from "./red-line-picker.tsx";
import { MastheadLinks, SIGNED_IN_LINKS } from "../auth/masthead-links.tsx";
import { CheckFlow } from "./check-flow.tsx";

export const metadata = { title: "Check a contract · Redline" };

/**
 * The red lines the check page offers (CONTEXT.md D18): the saved list when signed in, the product
 * red lines otherwise. Null when a signed-in reader's list can't be loaded.
 */
async function redLinesForPicker(signedIn: boolean): Promise<PickableRedLine[] | null> {
  if (!signedIn) return productRedLinesForCheck().map(({ id, title, enabled }) => ({ id, title, enabled }));
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  try {
    return (await readerRedLineList(supabase)).map(({ id, title, enabled }) => ({ id, title, enabled }));
  } catch (error) {
    console.error(`[check] loading red lines failed: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

// Open to everyone. Signed in, the result is stored; signed out, it is not (BUILD-REPORT.md B3).
export default async function CheckPage() {
  await connection(); // depends on the request: the session cookie
  const reader = await currentReader();
  const redLines = await redLinesForPicker(reader !== null);

  return (
    <>
      <header className="masthead">
        <Link href="/" className="wordmark">
          Redline
        </Link>
        {reader ? (
          <MastheadLinks links={[SIGNED_IN_LINKS.library, SIGNED_IN_LINKS.redLines]} />
        ) : (
          <Link href="/sign-in" className="quiet-link">
            Sign in
          </Link>
        )}
      </header>
      <main className="check">
        <CheckFlow accountsOpen={supabaseConfig() !== null} signedIn={reader !== null} redLines={redLines} />
      </main>
    </>
  );
}
