# Mission X — One-hour MVP patch

This patch is designed for the existing Mission X repository and its current Next.js 16 + Supabase setup. It does not modify SQL migrations, database rows, RLS policies, `.env.local`, or service-role credentials.

## Included application work

- Homepage search submit now navigates to `/search` with location, type and budget in the URL.
- Homepage navigation links to Browse stays, Demo property, Sign in and Create account.
- Search has persistent navigation, filter editing, empty state, approved photo thumbnails and property detail links.
- `/properties/[id]` reads published-safe property and listing views, approved public photos, public amenities and active charge items.
- Property photo gallery includes an enlarged viewer with previous/next controls and Escape/arrow-key support.
- `/demo` is a separate static walkthrough of the fictional draft record using all eight local AI-generated sample images.
- `/auth/sign-up`, `/auth/sign-in`, `/auth/confirm` and `/account` provide student email/password authentication with server-side Supabase SSR actions and session cookies.
- Sign-up relies on the existing database trigger to create the profile and default `student` role. It does not mark the student as verified.

## Apply safely

1. Stop the Next.js dev server with `Ctrl + C`.
2. Open PowerShell in the repository root:

   ```powershell
   cd C:\Users\joygh\Documents\GitHub\mission-x
   ```

3. Back up existing local work before extracting the patch:

   ```powershell
   $backup = Join-Path $HOME ("Documents\MissionX-before-MVP-" + (Get-Date -Format "yyyyMMdd-HHmmss"))
   New-Item -ItemType Directory -Force -Path $backup | Out-Null
   foreach ($path in @("src\app\page.tsx", "src\app\search\page.tsx", "src\app\demo\page.tsx")) {
       if (Test-Path $path) {
           $target = Join-Path $backup $path
           New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
           Copy-Item $path $target -Force
       }
   }
   if (Test-Path "public\demo") {
       Copy-Item "public\demo" (Join-Path $backup "public\demo") -Recurse -Force
   }
   Write-Host "Backup created at $backup"
   ```

4. Extract `MissionX_OneHour_MVP_Patch.zip` directly into the repository root and allow files to be added/replaced. The ZIP does not include `.env.local`.
5. Run the verification script from the repository root:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\apply-missionx-mvp.ps1
   ```

6. Run all local quality checks:

   ```powershell
   npx tsc --noEmit
   npm run lint
   npm run build
   ```

7. Start and test the app:

   ```powershell
   npm run dev
   ```

   Open `http://localhost:3000/`.

## Supabase email configuration required

Follow `docs/auth-setup.md` in the extracted patch. In particular, set the local Site URL and allowed redirect URL, enable email/password auth, and update the Confirm signup email template to pass a token hash to `/auth/confirm`. Without this dashboard-side configuration, email confirmation will not complete.

## Routes to demonstrate

- `/` — connected homepage search form and navigation.
- `/search` — live search against published-safe Supabase views.
- `/properties/<published-property-uuid>` — live published property details and approved photo gallery.
- `/demo` — static preview of the seeded draft property, with the eight AI-generated sample visuals and database walkthrough.
- `/auth/sign-up` — student registration.
- `/auth/sign-in` — student login.
- `/account` — protected account overview and sign-out.

## Important boundaries

- The seeded demo accommodation remains `draft`; it stays out of public search. `/demo` is a separate presentation snapshot and does not query private draft tables or change publication status.
- The eight sample images are AI-generated illustrative visuals, not photographs of an inspected or verified property. Copies under `public/demo` are presentation assets; the original Supabase draft Storage objects remain private.
- Public detail pages read only `public_properties`, `public_listing_units`, approved public photo rows, and RLS-protected public amenity/charge data. Exact addresses, exact coordinates and owner contact fields are not queried.
- Student account creation is implemented. Student identity verification is separate and remains unverified until a trusted administrative workflow changes it.
- Owner onboarding, property publishing, actual inquiry submission, admin moderation, bookings and payment are not included in this patch.
- The development database reconciliation recorded 23/23 checks, but this is not penetration testing or production security certification.

## Verification status

All TypeScript/TSX files in this archive passed a syntax-transpilation check in the preparation environment. Full TypeScript, ESLint, production-build and browser end-to-end checks must be run on the existing local repository after extraction; they have not been run here against your exact local dependency installation.
