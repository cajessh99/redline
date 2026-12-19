import Link from "next/link";
import { PRIVACY_PAGE } from "../../lib/copy/privacy.ts";
import { Wordmark } from "../wordmark";
import { ColumnIcon } from "../law-icons";
import { brand } from "../brand";

export const metadata = { title: "Data Policies & Disclaimers · redline" };

// The plain-language page behind the sign-up notice (PRD section 9; QUESTIONS.md Q12). Open to
// everyone, signed in or not. The words live in lib/copy/privacy.ts.
export default function PrivacyPage() {
  return (
    <>
      <header className="masthead">
        <Wordmark />
        <Link href="/check" className="quiet-link">
          Check a contract
        </Link>
      </header>
      <main className="account">
        <article className="account-sheet privacy-sheet">
          <ColumnIcon />
          <h1 className="account-title">{PRIVACY_PAGE.title}</h1>
          <p className="account-lead">{brand(PRIVACY_PAGE.lead)}</p>
          {PRIVACY_PAGE.sections.map((section) => (
            <section key={section.heading} className="privacy-section">
              <h2>{brand(section.heading)}</h2>
              {section.paragraphs?.map((text) => <p key={text}>{brand(text)}</p>)}
              {section.items ? (
                <ul>
                  {section.items.map((text) => (
                    <li key={text}>{brand(text)}</li>
                  ))}
                </ul>
              ) : null}
              {section.links ? (
                <ul className="privacy-links">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="quiet-link" rel="noreferrer">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </article>
      </main>
    </>
  );
}
