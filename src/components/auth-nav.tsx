import "server-only";

import { io } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/site-header";

import type { UserSessionSummary } from "@/types/marketplace";

export default async function AuthNav() {
  // Read the current request's authentication session.
  await io();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  // Guest navigation.
  if (authError || !user) {
    return (
      <SiteHeader
        session={{ isAuthenticated: false }}
      />
    );
  }

  // Read only the authenticated user's own profile and roles.
  const [profileResult, rolesResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .maybeSingle(),

    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id),
  ]);

  const roles = (rolesResult.data ?? []).map((row) =>
    String(row.role)
  );

  // Determine the primary role without granting permissions.
  const role: UserSessionSummary["role"] = rolesResult.error
    ? undefined
    : roles.includes("admin")
      ? "admin"
      : roles.includes("owner")
        ? "owner"
        : roles.includes("student")
          ? "student"
          : undefined;

  // Prefer the database profile's display name.
  const metadataName = user.user_metadata?.display_name;

  const fullName =
    profileResult.data?.display_name?.trim() ||
    (typeof metadataName === "string" ? metadataName.trim() : "") ||
    user.email?.split("@")[0] ||
    "Account";

  const session: UserSessionSummary = {
    isAuthenticated: true,
    fullName,
    email: user.email ?? undefined,
    role,
    isAuthorizedOwner:
      !rolesResult.error && roles.includes("owner"),
  };

  return <SiteHeader session={session} />;
}