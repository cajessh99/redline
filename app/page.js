import Link from "next/link";
import TrySample from "./try-sample";
import LandingAnalytics from "./landing-analytics";
import { clauses, parties } from "./sample";
import { PRODUCT_RED_LINES } from "../lib/red-lines/defaults.ts";
import { LANDING_NAMES } from "../lib/red-lines/landing-names.ts";
import { Wordmark } from "./wordmark";
import { Brand } from "./brand";
import { RiseOnView } from "./rise-on-view";
import { PRIVACY_PATH } from "../lib/copy/privacy.ts";
import { sitePassword } from "../lib/access.ts";
import { SiteGate } from "./site-gate";
import { ScalesIcon } from "./law-icons";

export default function Landing() {
  return (
    <>
      <header className="masthead">
        <Wordmark />
        <nav aria-label="Site" className="masthead-nav">
          <Link href={PRIVACY_PATH}>Data Policies &amp; Disclaimers</Link>
          <Link href="/sign-in">Sign in</Link>
        </nav>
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
              documents or redlines.
            </p>
          </div>
        </section>

        <RiseOnView className="band band-split rise" threshold={0.12} aria-labelledby="rules">
          <div className="band-text">
            <h2 id="rules">Protect yourself before you sign</h2>
            <p>
              These eleven redline reviews help clarify details like who owns your work, when you
              get paid, how the contract can end, or additional fees.
            </p>
          </div>
          {/* What redline reads first, then what it looks for in those contracts. */}
          <div className="rules-panel">
            <div className="rules-reads">
              <p className="rules-reads-label">
                <Brand /> reads
              </p>
              <ul className="reads-inline">
                <li>Client contracts</li>
                <li>Vendor and supplier contracts</li>
                <li>Employment offers and non-competes</li>
                <li>Leases</li>
                <li>Memberships and subscriptions</li>
                <li>Terms of service</li>
              </ul>
            </div>
            <div className="red-lines-sheet">
            <p className="sheet-note" id="red-lines-note">
              <Brand /> targets
            </p>
            {/* Numbered like the clauses of a contract: the list reads as part of an agreement. */}
            <ol className="red-lines" aria-labelledby="red-lines-note">
              {PRODUCT_RED_LINES.map((r, i) => (
                <li key={r.id}>
                  <span className="red-line-no" aria-hidden="true">
                    {i + 1}.
                  </span>
                  {LANDING_NAMES[r.id]}
                </li>
              ))}
            </ol>
            </div>
          </div>
        </RiseOnView>

        <RiseOnView className="band try-band rise" threshold={0.08} aria-labelledby="try">
          <div className="try-head">
            <h2 id="try">Try it</h2>
          </div>
          <TrySample />
        </RiseOnView>

        {/* Set apart across the full width, under its own title, so no visitor can miss it. */}
        <RiseOnView className="band disclaimers rise" aria-labelledby="disclaimers">
          <h2 id="disclaimers" className="disclaimers-title">
            Disclaimers
          </h2>
          <p className="disclaimer-item">
            <strong>Not legal advice.</strong> <Brand /> reports what your contract says, not what
            the law allows where you live or whether you should sign.
          </p>
          <p className="disclaimer-item">
            <strong>Scans and photos</strong> are read only if you ask. Text recognition can misread
            words, so you&apos;ll check the text against your pages first, and a scan too unclear to
            read reliably is turned away.
          </p>
          <p className="disclaimer-item">
            <strong>Your contract text.</strong> Your file stays on your computer. <Brand /> sends
            only its text to an AI model, through a service with logging off and zero data
            retention on. With an account, <Brand /> keeps the text and result until you delete the
            document. <Link href={PRIVACY_PATH}>Data Policies &amp; Disclaimers</Link>
          </p>
        </RiseOnView>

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
      {/* The site password, when one is set (lib/access.ts): the page shows blurred behind it. */}
      {sitePassword() ? <SiteGate /> : null}
      <LandingAnalytics />
    </>
  );
}
