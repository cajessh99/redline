import Link from "next/link";
import TrySample from "./try-sample";
import LandingAnalytics from "./landing-analytics";
import { clauses, parties } from "./sample";
import { PRODUCT_RED_LINES } from "../lib/red-lines/defaults.ts";
import { LANDING_NAMES } from "../lib/red-lines/landing-names.ts";
import { Wordmark } from "./wordmark";
import { Brand } from "./brand";
import { RiseOnView } from "./rise-on-view";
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
            <div className="support">
              <p>Upload a contract you haven&apos;t signed, or paste its text.</p>
              <ul className="support-list">
                <li>
                  <strong>Flags</strong> what works against you
                </li>
                <li>
                  <strong>Ranks</strong> it by what you&apos;d lose
                </li>
                <li>
                  <strong>Quotes</strong> the exact sentence
                </li>
              </ul>
            </div>
            <Link href="/check" className="action">
              Check a contract
            </Link>
            <p className="action-note">
              No account required, but <Link href="/sign-up">Sign up</Link> is available to save your
              documents.
            </p>
          </div>
        </section>

        <div className="ornament" aria-hidden="true">
          <ColumnIcon />
        </div>

        <section className="band band-split" aria-labelledby="rules">
          <div className="band-text">
            <ColumnIcon className="band-icon" />
            <h2 id="rules">Protect yourself before you sign</h2>
            <p>
              These eleven redline reviews help clarify details like who owns your work, when you
              These eleven redline reviews help clarify details like who owns your work, when you
              get paid, how the contract can end, or additional fees.{" "}
              <Link href="/red-lines">See what each one covers</Link>.
            </p>
          </div>
          <div className="red-lines-sheet">
            <p className="sheet-note" id="red-lines-note">
              <Brand /> targets:
            </p>
            <ul className="red-lines" aria-labelledby="red-lines-note">
              {PRODUCT_RED_LINES.map((r) => (
                <li key={r.id}>{LANDING_NAMES[r.id]}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="band try-band" aria-labelledby="try">
          <div className="try-head">
            <ColumnIcon className="band-icon" />
            <h2 id="try">Try it</h2>
            <p className="types">
              <Brand /> reads client contracts, vendor and supplier contracts, employment offers and
              non-competes, leases, memberships and subscriptions, and terms of service.
            </p>
          </div>
          <TrySample />
        </section>

        <section className="band band-split" aria-labelledby="reads">
          <div className="band-text">
            <ColumnIcon className="band-icon" />
            <h2 id="reads">What <Brand /> evaluates</h2>
          </div>
          <div className="reads-panel">
            <ul className="reads-list">
              <li>Client contracts</li>
              <li>Vendor and supplier contracts</li>
              <li>Employment offers and non-competes</li>
              <li>Leases</li>
              <li>Memberships and subscriptions</li>
              <li>Terms of service</li>
            </ul>
            <div className="disclaimer">
              <p className="disclaimer-label">Disclaimers</p>
              <div className="disclaimer-body">
                <p>
                  <strong>Scans and photos</strong> are read only if you ask. Text recognition can
                  misread words, so you&apos;ll check the text against your pages first, and a scan
                  too unclear to read reliably is turned away.
                </p>
                <p>
                  <strong>Not legal advice.</strong> <Brand /> reports what your contract says, not
                  what the law allows where you live or whether you should sign.
                </p>
              </div>
            </div>
          </div>
        </section>

        <RiseOnView className="close" aria-labelledby="close">
          <h2 id="close">Have a contract you haven&apos;t signed yet?</h2>
          <div className="close-action">
            <Link href="/check" className="action">
              Check a contract
            </Link>
            <p className="close-note">
              Your file is read in your browser, and only its text is kept, or{" "}
              <Link href="/sign-in">Sign in</Link>
            </p>
          </div>
        </RiseOnView>
      </main>
      <LandingAnalytics />
    </>
  );
}
