import Link from "next/link";
import FlaggedPage from "./flagged-page";
import LandingAnalytics from "./landing-analytics";
import { clauses, flags, parties, receipt } from "./sample";
import { PRODUCT_RED_LINES } from "../lib/red-lines/defaults.ts";
import { SCOPE_STATEMENT } from "../lib/copy/scope.ts";
import { Wordmark } from "./wordmark";
import { ColumnIcon, ScalesIcon } from "./law-icons";

export default function Landing() {
  return (
    <>
      <header className="masthead">
        <Wordmark />
        <Link href="/sign-in" className="quiet-link">
          Sign in
        </Link>
      </header>

      <main>
        <section className="hero" aria-labelledby="headline">
          <div className="hero-sheet" aria-hidden="true">
            <p className="hero-sheet-title">Independent Contractor Agreement</p>
            <p className="hero-sheet-parties">Between {parties}.</p>
            {clauses.map((c) => (
              <p key={c.id}>
                {c.id} {c.flag ? <span className="hero-strike">{c.text}</span> : c.text}
              </p>
            ))}
          </div>
          <div className="hero-copy">
            <ScalesIcon className="hero-icon" />
            <h1 id="headline">Understand what you&apos;re signing</h1>
            <p className="support">
              Upload a contract you haven&apos;t signed, or paste its text. redline flags each clause
              that matches one of your redlines, ranks it by what you couldn&apos;t get back, and quotes the sentence
              word for word so you can find it in your own copy.
            </p>
            <Link href="/check" className="action">
              Check a contract
            </Link>
            <p className="action-note">
              No account needed. <Link href="/sign-up">Sign up</Link> if you want to keep your
              checks and your own redlines.
            </p>
          </div>
        </section>

        <div className="ornament" aria-hidden="true">
          <ColumnIcon />
        </div>

        <section className="opening" aria-labelledby="sample">
          <div className="pitch">
            <ColumnIcon className="band-icon" />
            <h2 id="sample">Try it on a sample contract</h2>
            <p className="types">
              Reads client contracts, vendor and supplier contracts, employment offers and
              non-competes, leases, memberships and subscriptions, and terms of service.
            </p>
          </div>
          <div className="desk">
            <FlaggedPage />
          </div>
        </section>

        <section className="band" aria-labelledby="answer">
          <div className="band-text">
            <ColumnIcon className="band-icon" />
            <h2 id="answer">Every redline gets an answer</h2>
            <p>
              Flags come first, Severe before Moderate before Minor. A redline with no match still
              gets a line of its own, showing the sentence that covers it or &ldquo;redline found no
              sentence about this.&rdquo;
            </p>
          </div>
          <ol className="result" aria-label="Result for the sample contract">
            {flags.map((f) => (
              <li key={f.key} className="result-row" data-tier={f.tier.toLowerCase()}>
                <span className="stamp">{f.tier}</span>
                <span className="result-line">{f.redLine}</span>
                <q className="result-source">{f.source}</q>
              </li>
            ))}
            {receipt.map((r) => (
              <li key={r} className="result-row result-receipt">
                <span className="stamp stamp-plain">No flag</span>
                <span className="result-line">{r}</span>
                <span className="result-source">redline found no sentence about this.</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="band band-split" aria-labelledby="rules">
          <div className="band-text">
            <ColumnIcon className="band-icon" />
            <h2 id="rules">Checked for you from the start</h2>
            <p>
              You don&apos;t need to know which clauses to look for. All eleven redlines below are on
              when you start, covering things like who owns your work, when you get paid, and how
              the contract can end. If you know what matters to you, switch some off, edit the
              wording, or add your own.
            </p>
          </div>
          <div className="red-lines-sheet">
            <p className="sheet-note" id="red-lines-note">
              Switched on when you start
            </p>
            <ul className="red-lines" aria-labelledby="red-lines-note">
              {PRODUCT_RED_LINES.map((r) => (
                <li key={r.id}>{r.title}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="band band-split" aria-labelledby="reads">
          <div className="band-text">
            <ColumnIcon className="band-icon" />
            <h2 id="reads">What redline reads, and what it won&apos;t</h2>
          </div>
          <div className="reads">
            <div>
              <h3>Reads</h3>
              <ul>
                <li>Client contracts</li>
                <li>Vendor and supplier contracts</li>
                <li>Employment offers and non-competes</li>
                <li>Leases</li>
                <li>Memberships and subscriptions</li>
                <li>Terms of service</li>
              </ul>
            </div>
            <div>
              <h3>Won&apos;t read unless you ask</h3>
              <ul>
                <li>
                  Scanned or photographed documents. redline reads them only if you choose to, with
                  text recognition that can misread words.
                </li>
              </ul>
            </div>
          </div>
          <p className="legal scope-statement">{SCOPE_STATEMENT}</p>
          <p className="legal">
            redline isn&apos;t legal advice. It reports what your contract says. It doesn&apos;t say
            what the law allows where you live, or whether you should sign.
          </p>
        </section>

        <section className="close" aria-labelledby="close">
          <h2 id="close">Have a contract you haven&apos;t signed yet?</h2>
          <Link href="/check" className="action">
            Check a contract
          </Link>
          <p className="close-note">Your file is read in your browser, and only its text is kept.</p>
        </section>
      </main>
      <LandingAnalytics />
    </>
  );
}
