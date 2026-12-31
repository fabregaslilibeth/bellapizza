"use client";

import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { signInWithGoogle } from "@/lib/auth";
import s from "./shell/shell.module.css";

// Closing Google's window is a choice, not a problem.
const SILENT = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

export default function LoginButton({ onError }: { onError: (message: string) => void }) {
  const [isLoading, setIsLoading] = useState(false);

  const signIn = async () => {
    setIsLoading(true);
    onError("");
    try {
      await signInWithGoogle();
    } catch (error) {
      const code = (error as { code?: string })?.code ?? "";
      if (code === "auth/popup-blocked") onError("Your browser blocked the Google window. Allow pop-ups and try again.");
      else if (!SILENT.includes(code)) onError("Google log in isn’t working right now. Use your email instead.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button type="button" className={s.google} onClick={signIn} disabled={isLoading}>
      <FcGoogle size={22} aria-hidden />
      {isLoading ? "Waiting for Google" : "Continue with Google"}
    </button>
  );
}
