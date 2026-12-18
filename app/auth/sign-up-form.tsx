"use client";

import Link from "next/link";
import { useActionState } from "react";
import { PRIVACY_PATH, SIGN_UP_NOTICE } from "../../lib/copy/privacy.ts";
import { signUp, type SignUpState } from "./actions.ts";
import { brand, Brand } from "../brand";

const initial: SignUpState = { status: "form", error: null, email: "" };

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, initial);

  if (state.status === "check-email") {
    return (
      <div role="status">
        <h1 className="account-title">Check your email</h1>
        <p className="account-lead">
          <Brand /> sent a link to <strong>{state.email}</strong>. Open it to confirm your account.
        </p>
      </div>
    );
  }

  return (
    <>
      <h1 className="account-title">Create an account</h1>
      <p className="account-lead">An account keeps every contract you check in your own library.</p>
      <form action={action} className="account-form" noValidate>
        {state.error ? (
          <p className="account-error" role="alert">
            {brand(state.error)}
          </p>
        ) : null}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.email}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
          />
        </div>
        <div className="account-acknowledge">
          <label htmlFor="acknowledge" className="check-acknowledge">
            <input
              id="acknowledge"
              type="checkbox"
              name="acknowledge"
              value="yes"
              required
              aria-describedby="acknowledge-link"
            />{" "}
            {SIGN_UP_NOTICE.label}
          </label>
          <p id="acknowledge-link" className="account-acknowledge-link">
            <Link href={PRIVACY_PATH} className="quiet-link" target="_blank">
              {SIGN_UP_NOTICE.link}
            </Link>
          </p>
        </div>
        <button type="submit" className="action" disabled={pending}>
          {pending ? "Creating your account…" : "Create account"}
        </button>
      </form>
    </>
  );
}
