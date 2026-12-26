import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";

loadEnvConfig(process.cwd());

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SECRET =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY;
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000";
const SITE_HOSTNAME = new URL(SITE_URL).hostname.toLowerCase();
const IS_LOCAL_SITE = ["localhost", "127.0.0.1", "::1"].includes(SITE_HOSTNAME);
const ALLOW_LOCAL_INVITES = process.env.ALLOW_LOCAL_OWNER_INVITES === "true";

const CANDIDATE_EMAILS = [
  "joyghatak0099@gmail.com",
  "joyghatak28@gmail.com",
  "lordofthedarknessprime1@gmail.com",
  "joyghatak09@gmail.com",
  "joyghtk@gmail.com",
];

if (!SUPABASE_URL || !SUPABASE_SECRET) {
  console.error(
    "Missing server credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) in .env.local. Do not use a publishable/anon key here."
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});

async function listAllAuthUsers() {
  const allUsers = [];
  const perPage = 100;

  for (let page = 1; page <= 100; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw new Error(`Unable to list Auth users: ${error.message}`);

    const pageUsers = data?.users ?? [];
    allUsers.push(...pageUsers);
    if (pageUsers.length < perPage) return allUsers;
  }

  throw new Error("Stopped after 100 pages while listing Auth users. Check the project manually.");
}

async function getRoleMap(userIds) {
  const roleMap = new Map();
  if (userIds.length === 0) return roleMap;

  const { data, error } = await supabase
    .from("user_roles")
    .select("user_id, role")
    .in("user_id", userIds);

  if (error) throw new Error(`Unable to read user roles: ${error.message}`);
  for (const row of data ?? []) {
    const current = roleMap.get(row.user_id) ?? new Set();
    current.add(row.role);
    roleMap.set(row.user_id, current);
  }
  return roleMap;
}

async function addOwnerRole(userId) {
  const { error } = await supabase
    .from("user_roles")
    .upsert(
      { user_id: userId, role: "owner" },
      { onConflict: "user_id,role", ignoreDuplicates: true }
    );
  if (error) throw new Error(error.message);
}

async function inviteNewOwner(email) {
  const { error: prepareError } = await supabase.rpc("prepare_owner_email_invite", {
    p_email: email,
  });
  if (prepareError) throw new Error(`Could not prepare secure owner invite: ${prepareError.message}`);

  const redirectTo = `${SITE_URL.replace(/\/$/, "")}/auth/confirm`;
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
    redirectTo,
  });

  if (error) {
    await supabase.rpc("cancel_owner_email_invite", { p_email: email });
    throw new Error(`Invitation failed: ${error.message}`);
  }

  const invitedUser = data?.user;
  if (!invitedUser?.id) {
    throw new Error("Supabase did not return the invited user ID. Verify Auth > Users before retrying.");
  }

  const { data: ownerRole, error: verifyError } = await supabase
    .from("user_roles")
    .select("user_id")
    .eq("user_id", invitedUser.id)
    .eq("role", "owner")
    .maybeSingle();

  if (verifyError) throw new Error(`Invite sent, but owner role verification failed: ${verifyError.message}`);
  if (!ownerRole) {
    throw new Error("Invite sent, but the Auth trigger did not assign the owner role. Stop and inspect the migration before retrying.");
  }

  return invitedUser.id;
}

async function main() {
  console.log("Mission X owner provisioning — checking all candidates before changing roles.\n");

  const users = await listAllAuthUsers();
  const usersByEmail = new Map(
    users
      .filter((user) => user.email)
      .map((user) => [user.email.trim().toLowerCase(), user])
  );
  const matchedUsers = CANDIDATE_EMAILS
    .map((email) => usersByEmail.get(email.toLowerCase()))
    .filter(Boolean);
  const roleMap = await getRoleMap(matchedUsers.map((user) => user.id));

  const results = [];
  const skippedStudentEmails = [];
  const replacementNeeded = [];

  for (const rawEmail of CANDIDATE_EMAILS) {
    const email = rawEmail.trim().toLowerCase();
    const existingUser = usersByEmail.get(email);

    try {
      if (existingUser) {
        const roles = roleMap.get(existingUser.id) ?? new Set();

        if (roles.has("student")) {
          skippedStudentEmails.push(email);
          replacementNeeded.push(email);
          results.push({ email, result: "SKIPPED — already has student role" });
          continue;
        }

        if (roles.has("owner")) {
          results.push({ email, result: "Already an owner — no change" });
          continue;
        }

        await addOwnerRole(existingUser.id);
        results.push({ email, result: "Owner role added to existing non-student account" });
        continue;
      }

      if (IS_LOCAL_SITE && !ALLOW_LOCAL_INVITES) {
        results.push({
          email,
          result: "WAITING — set NEXT_PUBLIC_SITE_URL to a public app URL before sending an invitation",
        });
        continue;
      }

      const invitedUserId = await inviteNewOwner(email);
      results.push({ email, result: `Owner invitation sent (${invitedUserId})` });
    } catch (error) {
      results.push({ email, result: `FAILED — ${error instanceof Error ? error.message : String(error)}` });
    }
  }

  console.table(results);

  if (skippedStudentEmails.length > 0) {
    console.log("\nNEW EMAILS REQUIRED — these addresses were NOT promoted because they already have the student role:");
    for (const email of skippedStudentEmails) console.log(` - ${email}`);
  } else {
    console.log("\nNo candidate email was skipped for having the student role.");
  }

  const failures = results.filter((row) => row.result.startsWith("FAILED"));
  if (failures.length > 0) {
    console.log("\nSome addresses need attention. Do not rerun blindly; inspect the failure messages first.");
    process.exitCode = 1;
  }

  console.log(`\nCompleted. ${replacementNeeded.length} replacement email(s) are needed.`);
}

main().catch((error) => {
  console.error("Owner provisioning stopped:", error instanceof Error ? error.message : error);
  process.exit(1);
});
