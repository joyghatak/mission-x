import "server-only";

import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/site-header";
import type { UserSessionSummary } from "@/types/marketplace";

export default async function AuthNav() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return <SiteHeader session={{ isAuthenticated: false }} />;
  }

  const [profileResult, rolesResult] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", user.id),
  ]);

  const roles = (rolesResult.data ?? []).map((row) => String(row.role));
  const role: UserSessionSummary["role"] = rolesResult.error
    ? undefined
    : roles.includes("admin")
      ? "admin"
      : roles.includes("owner")
        ? "owner"
        : roles.includes("student")
          ? "student"
          : undefined;

  const metadataName = user.user_metadata?.display_name;
  const fullName =
    profileResult.data?.display_name?.trim() ||
    (typeof metadataName === "string" ? metadataName.trim() : "") ||
    user.email?.split("@")[0] ||
    "Account";

  return (
    <SiteHeader
      session={{
        isAuthenticated: true,
        fullName,
        email: user.email ?? undefined,
        role,
        isAuthorizedOwner: !rolesResult.error && roles.includes("owner"),
      }}
    />
  );
}
