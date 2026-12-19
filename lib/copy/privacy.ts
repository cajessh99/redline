// What a reader is told about where their contract text goes (PRD section 9; QUESTIONS.md Q12,
// decided 2026-12-16: a tick box once at sign-up, linked to a plain-language page). Every line
// here has to be true of the product now. PRD section 9 "Not yet true, so not claimed" lists what
// must stay out until it is, such as a sub-processor list. The owner confirmed on 2026-12-17 that
// input and output logging is off on the OpenRouter account, and that zero data retention ("ZDR
// only", all other models) is on; a check run with it on still worked.

export const PRIVACY_PATH = "/privacy";

/** The box a reader ticks once, at sign-up. The check page has its own box for readers without an account. */
export const SIGN_UP_NOTICE = {
  label:
    "I understand redline isn't legal advice. The text of each contract I check is sent to an AI model, and redline keeps it until I delete it.",
  link: "Data Policies & Disclaimers",
  problem: "Tick the box first. redline won't create your account until you do.",
} as const;

export type PrivacySection = {
  heading: string;
  paragraphs?: readonly string[];
  items?: readonly string[];
  links?: readonly { label: string; href: string }[];
};

export const PRIVACY_PAGE: {
  title: string;
  lead: string;
  sections: readonly PrivacySection[];
} = {
  title: "Data Policies & Disclaimers",
  lead: "redline sends the text of your contract to an AI model to check it. The file stays on your computer.",
  sections: [
    {
      heading: "Your file stays on your computer",
      paragraphs: [
        "redline opens the file in your browser and pulls the text out there. If you ask it to read a scanned PDF, that happens in your browser too. With or without an account, redline never keeps the file.",
      ],
    },
    {
      heading: "Who sees the text",
      paragraphs: [
        "redline's server passes the text to an AI model through OpenRouter, a service that forwards each request to a model company. Every request goes to one company, Fireworks. If Fireworks can't answer, the check fails; redline doesn't send the text anywhere else. Questions you ask about a contract take the same route.",
      ],
    },
    {
      heading: "What OpenRouter and Fireworks say they keep",
      paragraphs: ["Both companies say this in their own documentation. redline can't check it."],
      items: [
        "OpenRouter says it doesn't keep the text you send, or the answer, unless the account holder turns on logging. It keeps details about each request, such as its size and how long it took. It says it doesn't sell the text.",
        "Fireworks says it holds the text in memory only while it answers, and doesn't train its models on it unless the customer agrees. It can keep recent text in memory for a few minutes to answer faster.",
        "redline checked on 17 December 2026 that logging is off on its OpenRouter account and that zero data retention is on. With zero data retention on, OpenRouter says it sends requests only to model companies that don't store them, and refuses any request that would need one that does. OpenRouter still keeps the details about each request described above.",
      ],
      links: [
        {
          label: "OpenRouter: privacy and logging",
          href: "https://openrouter.ai/docs/guides/features/privacy-and-logging",
        },
        {
          label: "Fireworks: data handling",
          href: "https://docs.fireworks.ai/guides/security_compliance/data_handling",
        },
      ],
    },
    {
      heading: "What redline keeps",
      items: [
        // The rate-limit bucket (lib/limits/model-calls.ts): an HMAC of the IP address, cleared after a
        // day by supabase/migrations/0008_model_call_limits.sql.
        "Without an account, redline doesn't keep your contract text or the result; they're gone when you leave the page. To limit how many checks one person can run in an hour, it keeps a code made from your IP address for a day, then deletes it. The address itself isn't stored.",
        "With an account, redline keeps the text, the result and your questions until you delete the document. Deleting a document deletes its results and questions with it.",
      ],
    },
    {
      // Deleting an account is done by hand on request (owner, 2026-12-19): redline isn't marketed,
      // and the people who can get in have the owner's email from their resume.
      heading: "Data deletion",
      paragraphs: [
        "You can delete your documents one at a time from your library. To delete your account and everything redline keeps for it, email jessijhill@gmail.com.",
      ],
    },
    {
      heading: "redline isn't legal advice",
      paragraphs: [
        "redline points to the sentences that match your redlines and drafts wording you could ask for instead. It doesn't tell you whether to sign.",
      ],
    },
  ],
};
