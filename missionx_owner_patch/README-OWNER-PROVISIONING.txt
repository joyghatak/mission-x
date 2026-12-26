MISSION X — CONTROLLED OWNER PROVISIONING PATCH

WHAT THIS PATCH DOES
- Adds a private, one-time owner invitation allowlist.
- Existing users with the student role are skipped and reported; their role rows are not changed.
- Existing Auth users without the student role receive the owner role.
- New candidate addresses receive a Supabase Auth invitation. The signup trigger assigns ONLY the owner role to addresses on the private allowlist.
- All other signups continue to receive the student role.
- Disables the old self-service request_owner_role() escalation function.

FILES
1. supabase/migrations/20261221000100_invitation_only_owner_access.sql
2. scripts/provision-owners.mjs

INSTALL
1. Extract these folders into the Mission X repository root, preserving the paths.
2. Open the SQL migration file and run its complete contents in Supabase Dashboard > SQL Editor.
3. Confirm that .env.local contains:
   NEXT_PUBLIC_SUPABASE_URL=your project URL
   SUPABASE_SECRET_KEY=your server-side Supabase secret key
   Alternatively use SUPABASE_SERVICE_ROLE_KEY for a legacy service_role key.
   Never prefix the secret with NEXT_PUBLIC_ and never commit .env.local.
4. In Supabase Auth > URL Configuration, allow the redirect URL:
   http://localhost:3000/auth/confirm
   For invitations to people using another device, deploy the app, allow https://YOUR-APP-DOMAIN/auth/confirm, and set NEXT_PUBLIC_SITE_URL to that public URL before running the script. The script will NOT send new-user invitations to localhost unless ALLOW_LOCAL_OWNER_INVITES=true is explicitly set.
5. In Supabase Auth > Email Templates > Invite user, use a confirmation link that reaches the project's handler, for example:
   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite
   The confirmation route already supports the invite OTP type.
6. From PowerShell at the Mission X repository root, run:
   node .\scripts\provision-owners.mjs

SAFETY NOTES
- The script checks Supabase Auth users and user_roles before it performs any assignment.
- Any candidate with the student role is skipped even if other roles are also present. Give a different email for each skipped candidate.
- The script never changes student to owner and never deletes student roles.
- New invite emails use Supabase Auth email delivery. Confirm the project's SMTP/email delivery settings before sending real invitations.
- The script blocks invitations that would redirect to localhost by default, because recipients on other devices cannot open your local development server.
- This patch does not create an admin account or automatically approve/publish properties. Owner listings should remain drafts until a separate admin review workflow is available.
- If a run reports FAILED, inspect the exact error before retrying. Do not paste secret keys into chat or terminal screenshots.
