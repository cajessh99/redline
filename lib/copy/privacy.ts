// What a reader is told about where their contract text goes (PRD section 9; QUESTIONS.md Q12,
// decided 2026-12-16: a tick box once at sign-up, linked to a plain-language page). Every line
// here has to be true of the product now. PRD section 9 "Not yet true, so not claimed" lists what
// must stay out until it is, such as account deletion. The owner confirmed on 2026-12-17 that
// input and output logging is off on the OpenRouter account, and that zero data retention ("ZDR
// only", all other models) is on; a check run with it on still worked.

export const PRIVACY_PATH = "/privacy";

/** The box a reader ticks once, at sign-up. The check page has its own box for readers without an account. */
export const SIGN_UP_NOTICE = {
  label:
    "I understand Redline isn't legal advice. The text of each contract I check is sent to an AI model, and Redline keeps it until I delete it.",
  link: "Where your contract text goes",
  problem: "Tick the box first. Redline won't create your account until you do.",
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
  title: "Where your contract text goes",
  lead: "Redline sends the text of your contract to an AI model to check it. The file stays on your computer.",
  sections: [
    {
      heading: "Your file stays on your computer",
      paragraphs: [
        "Redline opens the file in your browser and pulls the text out there. If you ask it to read a scanned PDF, that happens in your browser too. With or without an account, Redline never keeps the file.",
      ],
    },
    {
      heading: "Who sees the text",
      paragraphs: [
        "Redline's server passes the text to an AI model through OpenRouter, a service that forwards each request to a model company. Every request goes to one company, Fireworks. If Fireworks can't answer, the check fails; Redline doesn't send the text anywhere else. Questions you ask about a contract take the same route.",
      ],
    },
    {
      heading: "What OpenRouter and Fireworks say they keep",
      paragraphs: ["Both companies say this in their own documentation. Redline can't check it."],
      items: [
        "OpenRouter says it doesn't keep the text you send, or the answer, unless the account holder turns on logging. It keeps details about each request, such as its size and how long it took. It says it doesn't sell the text.",
        "Fireworks says it holds the text in memory only while it answers, and doesn't train its models on it unless the customer agrees. It can keep recent text in memory for a few minutes to answer faster.",
        "Redline checked on 17 December 2026 that logging is off on its OpenRouter account and that zero data retention is on. With zero data retention on, OpenRouter says it sends requests only to model companies that don't store them, and refuses any request that would need one that does. OpenRouter still keeps the details about each request described above.",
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
      heading: "What Redline keeps",
      items: [
        "Without an account, Redline keeps nothing. The text and the result are gone when you leave the page.",
        "With an account, Redline keeps the text, the result and your questions until you delete the document. Deleting a document deletes its results and questions with it.",
      ],
    },
    {
      heading: "What Redline can't do yet",
      paragraphs: [
        "You can't delete your account from inside Redline yet. You can delete your documents one at a time from your library.",
      ],
    },
    {
      heading: "Redline isn't legal advice",
      paragraphs: [
        "Redline points to the sentences that match your red lines and drafts wording you could ask for instead. It doesn't tell you whether to sign.",
      ],
    },
  ],
};
