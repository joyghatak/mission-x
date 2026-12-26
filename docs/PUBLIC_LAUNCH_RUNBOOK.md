# Mission X — Public launch runbook

This runbook covers the student and owner workflows committed to the feature branch. It does not claim that the remote database or SMS provider has been configured.

## 1. Apply the pending migrations

Review and apply only migrations not already present in the target project's migration history, in timestamp order:
- 20261226000100_pilot_feedback.sql
- 20261226000200_public_launch_workflows.sql

The latter creates the private student-evidence bucket and table, seeds initial Kolkata institution choices, adds owner draft creation and moderation functions, and adds admin storage policies for photo approval. Do not reset the database or replay earlier non-idempotent Group A migrations.

Use a backup and a separate development project first. Confirm every SQL statement succeeds and inspect the resulting schema, triggers, grants, RLS and storage policies before applying to the intended production database.

## 2. Bootstrap one trusted administrator

Create/sign up the trusted operator's account first. In the Supabase SQL Editor, replace the UUID placeholder with the exact auth.users.id for that account:

    insert into public.user_roles (user_id, role)
    values ('<AUTH_USER_UUID>', 'admin')
    on conflict do nothing;

Do not give the admin role to ordinary users and do not add a public self-service admin flow. Keep a record of who has privileged access and periodically review it.

## 3. Configure phone verification

In Supabase Authentication:
- Enable the Phone provider.
- Configure an SMS provider supported by the Supabase project.
- Configure the sender identity, delivery limits, anti-abuse controls and supported countries.
- Test OTP issue, expiry, wrong-code, retry and successful phone-change verification with a real test number.
- Confirm the profile trigger updates profiles.phone and profiles.phone_verified_at.

The application route is /account/phone. A UI being present does not mean the Supabase SMS provider is ready.

## 4. Configure Auth URLs

Set the final public application URL in Supabase Auth Site URL and allow-list the exact confirmation / reset / callback URLs required by the app. Keep Preview URLs limited to the development/testing environment. Verify email confirmation and password recovery end-to-end.

## 5. Test student verification

Use a separate student account. Upload a current institution document through /account/verification. Confirm:
- The object is stored in the private student-verification-proofs bucket.
- A student can read only their own evidence/request.
- Another student cannot read it or create a request for that account.
- An admin can access the evidence through a short-lived signed URL.
- Only the admin review RPC can move the request to approved/rejected and update the profile verification status.

Do not upload Aadhaar, banking information or unrelated personal documents. Define a retention/deletion period and a support process before public launch.

## 6. Test owner and property workflows

Use a separate owner/test account:
- Request owner workspace access at /owner.
- Verify the phone before drafting a property.
- Create a real test draft and verify exact address/contact fields are not public.
- Upload genuine photos to the private draft-property-photos bucket.
- Submit for review.
- As the admin, independently verify the owner's authority to advertise the property; do not rely only on uploaded images or a self-assertion.
- Preview photos through signed private URLs, approve them into property-photos, and publish only after checking the listing details.
- Confirm anonymous /search sees only the published property and approved photos.

Reject any false or unverifiable listing. Never use the fictional /pilot catalogue as the source of public listing records.

## 7. Test enquiries and role isolation

Use at least two student accounts and two owner accounts. Test:
- A student with unverified phone cannot send an enquiry.
- A student without approved student status cannot send an enquiry.
- A verified student can send a message to a published, available listing.
- The same student cannot enquire about their own listing.
- A phone is revealed to an owner only when explicit enquiry-level consent is selected.
- The owner can see only enquiries for their own properties.
- The student can see and withdraw only their own eligible enquiry.
- The owner can update allowed enquiry statuses but cannot rewrite student identity/message snapshots.
- Daily rate limiting works, and requests to drafts, rejected, full, suspended or unpublished listings fail.

Run direct RLS tests as authenticated roles, not only through the UI. Verify private addresses and student documents are never accessible to unrelated users.

## 8. Legal and operational gate

Before public access, complete and review:
- /privacy and /terms drafts. Replace placeholders with the real operator and monitored support details.
- Document retention/deletion schedule, consent language, complaint/report process and abuse-response ownership.
- Owner identity/property-authority verification procedure.
- Listing freshness/availability update process and moderation response targets.
- Backups, restore test, incident response, rate limits and alerting.
- Accessibility, mobile, browser, load and end-to-end smoke tests.

These pages are explicitly marked as drafts. Do not represent them as final legal policies.

## 9. Vercel

The Vercel Preview currently has SSO protection. Keep it protected while the above checks run. Once the database and workflows pass:
1. Merge the reviewed feature PR through the normal GitHub process.
2. Confirm the main-branch production build and environment scopes.
3. Configure the production domain and Supabase Auth URLs.
4. Remove preview/team access restrictions only after confirming public-safe data and routes.
5. Complete a production smoke test without exposing private keys or user data.

No production SSO/domain setting should be changed solely to make an unverified preview appear public.
