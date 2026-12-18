import Link from "next/link";
import { connection } from "next/server";
import { currentReader } from "../../lib/supabase/server.ts";
import { MastheadLinks, SIGNED_IN_LINKS } from "../auth/masthead-links.tsx";
import { ColumnIcon } from "../law-icons";
import { Wordmark } from "../wordmark";
import { RedlineList, REDLINES_PAGE_COPY } from "./redline-list.tsx";
import { brand } from "../brand";

export const metadata = { title: "What redline checks · redline" };

// Open to everyone (CONTEXT.md D22): the fixed list every check uses, read only.
export default async function RedLinesPage() {
  await connection(); // depends on the request: the session cookie
  const reader = await currentReader();

  return (
    <>
      <header className="masthead">
        <Wordmark />
        {reader ? (
          <MastheadLinks links={[SIGNED_IN_LINKS.library, SIGNED_IN_LINKS.check]} />
        ) : (
          <Link href="/check" className="quiet-link">
            Check a contract
          </Link>
        )}
      </header>
      <main className="account">
        <article className="account-sheet privacy-sheet redlines-sheet">
          <ColumnIcon />
          <h1 className="account-title">{brand(REDLINES_PAGE_COPY.title)}</h1>
          <p className="account-lead">{brand(REDLINES_PAGE_COPY.lead)}</p>
          <RedlineList />
        </article>
      </main>
    </>
  );
}
