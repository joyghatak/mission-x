"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import type {
  ContactInquiryPayload,
  InquiryEligibilityState,
  ListingUnit,
} from "@/types/marketplace";
import { formatInr, getRentalBasisLabel } from "@/lib/format";
import { LockIcon, ShieldCheckIcon } from "@/components/ui/icons";
import { Button, NoticeBanner, SelectField } from "@/components/ui/primitives";

interface InquiryPanelProps {
  propertyId: string;
  propertyName: string;
  startingRentInr: number;
  units: ListingUnit[];
  eligibility: InquiryEligibilityState;
  onContactInquiry?: (
    payload: ContactInquiryPayload
  ) => Promise<{ ok: boolean; message?: string }> | void;
}

export function InquiryPanel({
  propertyId,
  propertyName,
  startingRentInr,
  units,
  eligibility,
  onContactInquiry,
}: InquiryPanelProps) {
  const [unitId, setUnitId] = useState(units[0]?.id ?? "");
  const [moveInMonth, setMoveInMonth] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const selectedUnit = units.find((u) => u.id === unitId) ?? units[0];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmittedNotice(null);

    if (!moveInMonth) {
      setError("Select your planned move-in month.");
      return;
    }
    if (message.trim().length < 12) {
      setError("Add a short note (at least 12 characters) for the property owner.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await onContactInquiry?.({
        propertyId,
        unitId: selectedUnit?.id,
        moveInMonth,
        message: message.trim(),
      });
      if (result && !result.ok) {
        setError(result.message || "Unable to submit inquiry right now.");
      } else {
        setSubmittedNotice(
          result?.message ||
            "UI preview captured. Connect onContactInquiry to your backend RPC to submit live inquiries."
        );
        setMessage("");
      }
    } catch {
      setError("Something went wrong while sending your inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <aside className="rounded-xl border border-border bg-surface p-5 shadow-card space-y-5">
      <div className="border-b border-border pb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          Starting rent
        </p>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="font-display text-2xl font-semibold text-ink">
            {formatInr(selectedUnit?.rentAmountInr ?? startingRentInr)}
          </span>
          {selectedUnit ? (
            <span className="text-xs text-ink-muted">
              {getRentalBasisLabel(selectedUnit.rentalBasis)}
            </span>
          ) : null}
        </div>
      </div>

      {eligibility.status === "unauthenticated" ? (
        <div className="space-y-3">
          <NoticeBanner tone="info" title="Sign in to contact the owner">
            Student verification protects both students and property owners.
            Exact address and contact details are never shown publicly.
          </NoticeBanner>
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/auth/sign-in"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-brand px-4 text-sm font-medium text-white hover:bg-brand-hover"
            >
              Sign in
            </Link>
            <Link
              href="/auth/sign-up"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-border-strong bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle"
            >
              Register
            </Link>
          </div>
        </div>
      ) : eligibility.status === "phone_unconfirmed" ? (
        <div className="space-y-3">
          <NoticeBanner tone="warning" title="Phone confirmation required">
            Confirm your phone number in your account settings before submitting
            contact inquiries for {propertyName}.
          </NoticeBanner>
          <Link
            href="/account"
            className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-border-strong bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle"
          >
            Go to Account
          </Link>
        </div>
      ) : eligibility.status === "student_unverified" ? (
        <div className="space-y-3">
          <NoticeBanner tone="warning" title="Student verification pending">
            Contact inquiries are available once your student status is verified.
          </NoticeBanner>
          <Link
            href="/account"
            className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-border-strong bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle"
          >
            Check verification status
          </Link>
        </div>
      ) : eligibility.status === "daily_limit_reached" ? (
        <NoticeBanner tone="warning" title="Daily inquiry limit reached">
          You have used all {eligibility.dailyLimit} contact inquiries allowed
          today. You can send new inquiries tomorrow.
        </NoticeBanner>
      ) : eligibility.status === "own_listing" ? (
        <NoticeBanner tone="info" title="This is your own listing">
          You cannot submit a student contact inquiry on a property you manage.
        </NoticeBanner>
      ) : eligibility.status === "listing_unavailable" ? (
        <NoticeBanner tone="warning" title="Inquiries currently paused">
          This listing is not accepting new inquiries at the moment.
        </NoticeBanner>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="flex items-center justify-between text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5 font-medium text-success">
              <ShieldCheckIcon className="h-4 w-4" />
              Eligible to inquire
            </span>
            <span>
              {eligibility.remainingToday} of {eligibility.dailyLimit} left today
            </span>
          </div>

          {units.length > 0 ? (
            <SelectField
              id="mx-inquiry-unit"
              label="Preferred room / unit"
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
            >
              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.label} — {formatInr(unit.rentAmountInr)}
                </option>
              ))}
            </SelectField>
          ) : null}

          <div className="space-y-1.5">
            <label
              htmlFor="mx-move-in-month"
              className="block text-sm font-medium text-ink"
            >
              Expected move-in month
            </label>
            <input
              id="mx-move-in-month"
              type="month"
              value={moveInMonth}
              onChange={(e) => setMoveInMonth(e.target.value)}
              className="h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="mx-inquiry-message"
              className="block text-sm font-medium text-ink"
            >
              Message to property owner
            </label>
            <textarea
              id="mx-inquiry-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Introduce yourself (college, course year, preferred visit time)..."
              className="w-full rounded-lg border border-border-strong bg-surface p-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
              required
            />
          </div>

          {error ? <NoticeBanner tone="danger">{error}</NoticeBanner> : null}
          {submittedNotice ? (
            <NoticeBanner tone="success">{submittedNotice}</NoticeBanner>
          ) : null}

          <Button type="submit" fullWidth size="lg" disabled={submitting}>
            {submitting ? "Sending inquiry..." : "Send Contact Inquiry"}
          </Button>
        </form>
      )}

      <div className="flex items-start gap-2 border-t border-border pt-4 text-xs text-ink-muted">
        <LockIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p>
          Private address and owner phone number remain protected until the
          inquiry workflow approves contact exchange.
        </p>
      </div>
    </aside>
  );
}
