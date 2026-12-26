# Mission X — Supabase Student Authentication Setup

The app now includes email/password student sign-up, sign-in, sign-out, a protected account page, and an email confirmation route using the existing `@supabase/ssr` server client.

## Supabase dashboard configuration

1. Open the `mission-x-dev` project.
2. Go to **Authentication → URL Configuration**.
3. For local development, set **Site URL** to `http://localhost:3000`.
4. Add `http://localhost:3000/auth/confirm` to the allowed Redirect URLs. Add the equivalent production URL only after deployment.
5. Go to **Authentication → Email Templates → Confirm signup**.
6. Set the confirmation link to:

   ```text
   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email
   ```

7. Ensure email/password authentication is enabled in **Authentication → Sign In / Providers**. Supabase's default email sender has rate and deliverability limits; configure SMTP before public launch.

## Sign-up behaviour

- The user enters display name, email and password (minimum 8 characters).
- Supabase Auth creates the user and the existing database trigger creates the application profile and default `student` role.
- When email confirmation is enabled, the user must click the email link. The `/auth/confirm` route verifies the one-time token and stores the session in cookies.
- `/account` checks the server-validated Supabase user and reads only that user's own profile/role rows.
- Signing up does **not** change `profiles.verification_status` from `unverified`. That status remains a trusted administrator decision; the client cannot grant itself verification.

## Local routes

- `/auth/sign-up` — create a student account
- `/auth/sign-in` — sign in with email and password
- `/auth/confirm` — one-time email confirmation handler
- `/account` — authenticated account summary and sign-out

## Important security boundary

No service-role or secret key is used. The browser only receives the publishable key. Row Level Security and the existing restricted profile/role grants remain responsible for authorizing database reads and writes. Owner onboarding, student evidence verification, inquiries, and admin moderation are not implemented by these authentication pages.
