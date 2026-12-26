"use client";

import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { useEffect } from "react";
import { AlertIcon, CloseIcon, InfoIcon, ShieldCheckIcon } from "./icons";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-white hover:bg-brand-hover border border-transparent shadow-xs disabled:opacity-55",
  secondary:
    "bg-surface text-ink border border-border-strong hover:bg-surface-subtle disabled:opacity-55",
  ghost:
    "bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink border border-transparent disabled:opacity-55",
  danger:
    "bg-danger text-white hover:opacity-90 border border-transparent disabled:opacity-55",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors cursor-pointer disabled:cursor-not-allowed ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    />
  );
}

type BadgeTone = "neutral" | "brand" | "warning" | "success" | "danger";

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: "bg-surface-subtle text-ink-secondary border-border",
  brand: "bg-brand-soft text-brand border-brand-border",
  warning: "bg-warning-soft text-warning border-warning-border",
  success: "bg-success-soft text-success border-success-border",
  danger: "bg-danger-soft text-danger border-danger-border",
};

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium ${BADGE_TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  hint?: string;
  error?: string;
}

export function InputField({
  label,
  id,
  hint,
  error,
  className = "",
  ...props
}: InputFieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`h-10 w-full rounded-lg border bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-brand focus:outline-none ${
          error ? "border-danger" : "border-border-strong"
        } ${className}`}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  id: string;
  error?: string;
  children: ReactNode;
}

export function SelectField({
  label,
  id,
  error,
  className = "",
  children,
  ...props
}: SelectFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        className={`h-10 w-full rounded-lg border bg-surface px-3 text-sm text-ink transition-colors focus:border-brand focus:outline-none ${
          error ? "border-danger" : "border-border-strong"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type NoticeTone = "info" | "warning" | "danger" | "success";

export function NoticeBanner({
  tone = "info",
  title,
  children,
  className = "",
}: {
  tone?: NoticeTone;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const styles: Record<NoticeTone, string> = {
    info: "bg-brand-soft/70 border-brand-border text-ink",
    warning: "bg-warning-soft border-warning-border text-ink",
    danger: "bg-danger-soft border-danger-border text-danger",
    success: "bg-success-soft border-success-border text-success",
  };
  const Icon =
    tone === "warning" || tone === "danger"
      ? AlertIcon
      : tone === "success"
      ? ShieldCheckIcon
      : InfoIcon;

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`flex gap-3 rounded-lg border p-3.5 text-sm ${styles[tone]} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="space-y-0.5 leading-relaxed">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className="text-xs sm:text-sm opacity-95">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-surface-subtle text-ink-secondary">
        <InfoIcon className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary">
        {description}
      </p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load content",
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-danger-border bg-danger-soft/60 px-6 py-10 text-center"
    >
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-surface text-danger border border-danger-border">
        <AlertIcon className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary">
        {description}
      </p>
      {onRetry ? (
        <div className="mt-5 flex justify-center">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-card"
    >
      <div className="aspect-[4/3] w-full animate-pulse bg-surface-subtle" />
      <div className="space-y-3 p-4">
        <div className="flex justify-between gap-2">
          <div className="h-4 w-20 animate-pulse rounded bg-surface-subtle" />
          <div className="h-4 w-24 animate-pulse rounded bg-surface-subtle" />
        </div>
        <div className="h-5 w-3/4 animate-pulse rounded bg-surface-subtle" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-surface-subtle" />
        <div className="border-t border-border pt-3 flex items-center justify-between">
          <div className="h-5 w-28 animate-pulse rounded bg-surface-subtle" />
          <div className="h-4 w-16 animate-pulse rounded bg-surface-subtle" />
        </div>
      </div>
    </div>
  );
}

export function Dialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-surface shadow-popover"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-md p-1 text-ink-secondary hover:bg-surface-subtle hover:text-ink cursor-pointer"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[82vh] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
