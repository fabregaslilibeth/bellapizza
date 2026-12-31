"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { signInWithEmail, signUpWithEmail } from "@/lib/auth";
import { Field } from "@/components/profile/ui";
import ui from "@/components/profile/profile.module.css";
import LoginButton from "./LoginButton";
import Sheet from "./shell/Sheet";
import s from "./shell/shell.module.css";

const MESSAGES: Record<string, string> = {
  "auth/user-not-found": "There’s no account with this email. Create one instead?",
  "auth/wrong-password": "That password isn’t right. Try again.",
  "auth/invalid-credential": "That email and password don’t match. Try again.",
  "auth/email-already-in-use": "You already have an account with this email. Log in instead.",
  "auth/weak-password": "Use at least 6 characters for your password.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
  "auth/network-request-failed": "We couldn’t connect. Check your internet and try again.",
};

/** A button that opens the log in and sign up pop-up. */
export default function EmailLoginButton({
  className,
  signUp = false,
  children,
}: {
  className?: string;
  /** Open on "Create account". */
  signUp?: boolean;
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSignUp, setIsSignUp] = useState(signUp);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const setMode = (next: boolean) => {
    setIsSignUp(next);
    setError("");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      await (isSignUp ? signUpWithEmail : signInWithEmail)(email, password);
      setIsOpen(false);
      setEmail("");
      setPassword("");
    } catch (err) {
      const code = (err as { code?: string })?.code ?? "";
      if (code === "auth/email-already-in-use") setIsSignUp(false);
      setError(MESSAGES[code] ?? "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button type="button" className={className} onClick={() => setIsOpen(true)}>
        {children}
      </button>
      <Sheet
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={isSignUp ? "Create your account" : "Welcome back"}
        focusField
      >
        <div className={s.scroll}>
          <div className={s.modes} role="group" aria-label="Log in or create an account">
            <button type="button" aria-pressed={!isSignUp} onClick={() => setMode(false)}>
              Log in
            </button>
            <button type="button" aria-pressed={isSignUp} onClick={() => setMode(true)}>
              Create account
            </button>
          </div>
          <form onSubmit={submit} className={s.stack}>
            <Field
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Field
              label="Password"
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              hint={isSignUp ? "At least 6 characters." : undefined}
              required
              minLength={isSignUp ? 6 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && (
              <p className={s.warn} role="alert">
                {error}
              </p>
            )}
            <button type="submit" className={`${ui.primary} ${s.big}`} disabled={isLoading}>
              {isLoading ? "One moment" : isSignUp ? "Create account" : "Log in"}
            </button>
          </form>
          <p className={s.or}>or</p>
          <LoginButton onError={setError} />
        </div>
      </Sheet>
    </>
  );
}
