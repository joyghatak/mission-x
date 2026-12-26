"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import type {
  AccountInquiryRecord,
  StudentAccountProfile,
} from "@/types/marketplace";
import { getCategoryShortLabel } from "@/lib/format";
import {
  Badge,
  Button,
  EmptyState,
  InputField,
  NoticeBanner,
} from "@/components/ui/primitives";

interface AccountViewProps {
  account: StudentAccountProfile;
  inquiries: AccountInquiryRecord[];
  onUpdateProfile?: (payload: {
    fullName: string;
    institutionName: string;
  }) => Promise<{ ok: boolean; message?: string }> | void;
  onSignOut?: () => void;
}

export function AccountView({
  account,
  inquiries,
  onUpdateProfile,
  onSignOut,
}: AccountViewProps) {
  const [fullName, setFullName] = useState(account.fullName);
  const [institutionName, setInstitutionName] = useState(
    account.institutionName ?? ""
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await onUpdateProfile?.({
        fullName: fullName.trim(),
        institutionName: institutionName.trim(),
      });
      setFeedback(
        res?.message ||
          "UI preview saved locally. Connect onUpdateProfile to update your Supabase profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container-page py-8 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            Account &amp; Inquiries
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage your student profile, verification readiness, and submitted
            accommodation inquiries.
          </p>
        </div>
        {onSignOut ? (
          <Button variant="secondary" size="sm" onClick={onSignOut}>
            Sign out
          </Button>
        ) : null}
      </div>

      {account.isPreviewData ? (
        <NoticeBanner tone="info" title="UI Preview Account">
          Showing isolated preview account data. Replace props with your
          authenticated Supabase session and profile record.
        </NoticeBanner>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[340px_1fr] items-start">
        <section className="space-y-4 rounded-xl border border-border bg-surface p-5 shadow-card">
          <h2 className="font-display text-base font-semibold text-ink">
            Verification &amp; Eligibility
          </h2>

          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-ink-secondary">Email</dt>
              <dd>
                <Badge tone={account.emailConfirmed ? "success" : "warning"}>
                  {account.emailConfirmed ? "Confirmed" : "Pending"}
                </Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-ink-secondary">Phone</dt>
              <dd>
                <Badge tone={account.phoneConfirmed ? "success" : "warning"}>
                  {account.phoneConfirmed
                    ? account.phoneMasked || "Confirmed"
                    : "Not confirmed"}
                </Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-ink-secondary">Student status</dt>
              <dd>
                <Badge
                  tone={
                    account.studentVerificationStatus === "verified"
                      ? "success"
                      : "warning"
                  }
                >
                  {account.studentVerificationStatus === "verified"
                    ? "Verified"
                    : account.studentVerificationStatus === "pending"
                    ? "Pending review"
                    : "Not started"}
                </Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
              <dt className="text-ink-secondary">Daily inquiry quota</dt>
              <dd className="font-medium text-ink">
                {account.dailyInquiriesUsed} / {account.dailyInquiriesLimit} used
              </dd>
            </div>
          </dl>

          {account.isAuthorizedOwner ? (
            <div className="border-t border-border pt-4">
              <Link
                href="/demo#owner-workspace"
                className="inline-flex h-9 w-full items-center justify-center rounded-lg bg-brand-soft px-3 text-xs font-semibold text-brand hover:bg-brand hover:text-white transition-colors"
              >
                Open Owner Workspace
              </Link>
            </div>
          ) : null}
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-base font-semibold text-ink">
              Profile Details
            </h2>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  id="mx-account-name"
                  label="Full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
                <InputField
                  id="mx-account-email"
                  label="Email address"
                  value={account.email}
                  disabled
                  hint="Managed through authentication."
                />
              </div>
              <InputField
                id="mx-account-institution"
                label="College / Institution"
                placeholder="e.g. UEM Kolkata"
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
              />
              {feedback ? <NoticeBanner tone="success">{feedback}</NoticeBanner> : null}
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </form>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                Recent Contact Inquiries
              </h2>
              <Link
                href="/search"
                className="text-xs font-medium text-brand hover:underline"
              >
                Browse stays
              </Link>
            </div>

            {inquiries.length === 0 ? (
              <EmptyState
                title="No inquiries yet"
                description="When you inquire about a PG, flat, or residential mess listing, your requests will appear here."
              />
            ) : (
              <div className="divide-y divide-border rounded-lg border border-border">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/properties/${inq.propertyId}`}
                          className="text-sm font-semibold text-ink hover:text-brand"
                        >
                          {inq.propertyName}
                        </Link>
                        <Badge tone="neutral">
                          {getCategoryShortLabel(inq.category)}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-secondary">
                        {inq.areaLabel}
                        {inq.unitLabel ? ` · ${inq.unitLabel}` : ""} ·{" "}
                        {inq.submittedAtLabel}
                      </p>
                    </div>
                    <Badge
                      tone={inq.status === "responded" ? "success" : "brand"}
                    >
                      {inq.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
