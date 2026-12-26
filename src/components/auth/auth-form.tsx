"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import { Button, InputField, NoticeBanner } from "@/components/ui/primitives";

interface AuthFormProps {
  mode: "sign-in" | "sign-up";
  initialError?: string | null;
  initialConfirmationMessage?: string | null;
  onSignIn?: (payload: {
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }> | void;
  onSignUp?: (payload: {
    fullName: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string; needsEmailConfirmation?: boolean }> | void;
}

export function AuthForm({
  mode,
  initialError = null,
  initialConfirmationMessage = null,
  onSignIn,
  onSignUp,
}: AuthFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(initialError);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    initialConfirmationMessage
  );

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (mode === "sign-up" && fullName.trim().length < 2) {
      errors.fullName = "Enter your full name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Enter a valid email address.";
    }
    if (password.length < 8) {
      errors.password = "Password must be at least 8 characters.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    setConfirmationMessage(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (mode === "sign-in") {
        const res = await onSignIn?.({ email: email.trim(), password });
        if (res && !res.ok) {
          setServerError(res.error || "Invalid email or password.");
        } else if (!onSignIn) {
          setConfirmationMessage(
            "UI preview only: connect onSignIn to your Supabase Auth handler."
          );
        }
      } else {
        const res = await onSignUp?.({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        });
        if (res && !res.ok) {
          setServerError(res.error || "Unable to complete registration.");
        } else {
          setConfirmationMessage(
            res?.needsEmailConfirmation === false
              ? "Account created."
              : "Check your inbox to confirm your email address before signing in."
          );
        }
      }
    } catch {
      setServerError("Authentication service could not be reached. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-border bg-surface p-6 sm:p-8 shadow-card">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          Mission X Account
        </p>
        <h1 className="font-display text-2xl font-semibold text-ink">
          {mode === "sign-in" ? "Sign in to your account" : "Create a student account"}
        </h1>
        <p className="text-sm text-ink-secondary">
          {mode === "sign-in"
            ? "Access your saved inquiries and student verification status."
            : "Standard registration creates a Student account. Owner access requires separate authorization."}
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {serverError ? <NoticeBanner tone="danger">{serverError}</NoticeBanner> : null}
        {confirmationMessage ? (
          <NoticeBanner tone="success" title="Next step">
            {confirmationMessage}
          </NoticeBanner>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        {mode === "sign-up" ? (
          <InputField
            id="mx-auth-name"
            label="Full name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Ananya Sen"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={fieldErrors.fullName}
            required
          />
        ) : null}

        <InputField
          id="mx-auth-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="student@example.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          required
        />

        <InputField
          id="mx-auth-password"
          label="Password"
          type="password"
          autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
          placeholder="Minimum 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          hint={mode === "sign-up" ? "Use at least 8 characters." : undefined}
          required
        />

        <Button type="submit" fullWidth size="lg" disabled={submitting}>
          {submitting
            ? mode === "sign-in"
              ? "Signing in..."
              : "Creating account..."
            : mode === "sign-in"
            ? "Sign in"
            : "Create Student Account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-secondary">
        {mode === "sign-in" ? (
          <>
            New to Mission X?{" "}
            <Link href="/auth/sign-up" className="font-medium text-brand hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already registered?{" "}
            <Link href="/auth/sign-in" className="font-medium text-brand hover:underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
