"use client";

import { useEffect, useState } from "react";
import { ACCESS_PATH, ACCESS_SEEN_COOKIE } from "../lib/access.ts";
import { Brand } from "./brand";

export const GATE_COPY = {
  heading: "is private for now",
  body: "Enter the password from my resume to try it.",
  label: "Password",
  button: "Enter",
  wrong: "That password isn't right. Check the one on my resume.",
} as const;

// The password form over the blurred landing page (lib/access.ts). The server renders it, so it
// shows without script; once script runs it steps aside for a visitor who has already entered the
// password. Hiding it unlocks nothing: the proxy still checks the access cookie on every other page
// and API call.
export function SiteGate() {
  const [open, setOpen] = useState(true);
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    if (document.cookie.split("; ").includes(`${ACCESS_SEEN_COOKIE}=1`)) setOpen(false);
    setWrong(new URLSearchParams(window.location.search).get("access") === "wrong");
  }, []);

  if (!open) return null;
  return (
    <div className="site-gate" role="dialog" aria-modal="true" aria-labelledby="site-gate-title">
      <form className="site-gate-card" method="post" action={ACCESS_PATH}>
        <h2 id="site-gate-title">
          <Brand /> {GATE_COPY.heading}
        </h2>
        <p>{GATE_COPY.body}</p>
        <label htmlFor="site-gate-password">{GATE_COPY.label}</label>
        <input
          id="site-gate-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          aria-invalid={wrong || undefined}
          aria-describedby={wrong ? "site-gate-wrong" : undefined}
        />
        {wrong ? (
          <p id="site-gate-wrong" className="site-gate-wrong" role="alert">
            {GATE_COPY.wrong}
          </p>
        ) : null}
        <button type="submit" className="action">
          {GATE_COPY.button}
        </button>
      </form>
    </div>
  );
}
