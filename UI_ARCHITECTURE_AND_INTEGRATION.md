# Mission X — Frontend UI Architecture & Integration Guide

## Included Files (`src/`)
- `src/app/globals.css` — Tailwind CSS 4 design tokens and base layout styles
- `src/types/marketplace.ts` — Public-safe TypeScript domain & UI presentation interfaces
- `src/lib/format.ts` — INR currency formatting and category/availability helpers
- `src/components/ui/icons.tsx` — Zero-dependency accessible SVG icons
- `src/components/ui/primitives.tsx` — Button, Badge, InputField, SelectField, NoticeBanner, EmptyState, ErrorState, PropertyCardSkeleton, Dialog
- `src/components/layout/site-header.tsx` — Sticky desktop & mobile navigation bar
- `src/components/layout/site-footer.tsx` — Kolkata student hubs & platform footer
- `src/components/marketplace/search-bar.tsx` — Hero & compact accommodation search bar
- `src/components/marketplace/property-card.tsx` — Public-safe accommodation card
- `src/components/marketplace/filter-panel.tsx` — Desktop sidebar & mobile drawer filters
- `src/components/marketplace/image-gallery.tsx` — Interactive gallery + keyboard lightbox
- `src/components/marketplace/inquiry-panel.tsx` — Eligibility-aware contact inquiry card
- `src/components/marketplace/search-experience.tsx` — Search page workspace coordinator
- `src/components/marketplace/property-detail-view.tsx` — Full property detail view
- `src/components/auth/auth-form.tsx` — Sign-in & Student sign-up form
- `src/components/account/account-view.tsx` — Student account, verification & inquiries view
- `src/components/owner/owner-dashboard-view.tsx` — Authorized owner workspace prototype
- `src/app/layout.tsx`, `page.tsx`, `search/page.tsx`, `properties/[id]/page.tsx`, `auth/sign-in/page.tsx`, `auth/sign-up/page.tsx`, `account/page.tsx`, `demo/page.tsx`
- `src/data/preview-data.ts` — Isolated UI preview data (replace with Supabase SSR queries)

## Backend Integration Checklist
1. Extract `src/` into your Next.js 16 project root (review `src/app/layout.tsx` and existing auth routes before overwriting).
2. Replace `src/data/preview-data.ts` imports in Server Components with queries against `public.public_properties`, `public.public_listing_units`, and RLS-scoped tables.
3. Wire callbacks (`onSearch`, `onFilterChange`, `onContactInquiry`, `onSignIn`, `onSignUp`, `onUpdateProfile`, `onSignOut`) to your Server Actions / Supabase Auth / `create_contact_inquiry` RPC.
