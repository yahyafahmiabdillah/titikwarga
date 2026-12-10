# TITIKWARGA — Community Facility Reporting & Transparency App

[Live Demo](https://example.com/live-demo) · [App Preview](https://example.com/app-preview)

TITIKWARGA is a mobile-first community service application for reporting,
tracking, and resolving neighborhood facility issues in RT 03 / RW 05.

Residents often have no simple, shared place to report broken roads, street
lights, drainage, sanitation, or security issues. Information is usually
fragmented across chats and informal conversations, making it difficult to
know which problems affect the most residents, what the RT has done, or
whether a repair has been completed.

TITIKWARGA creates one transparent civic workspace for that process. Residents
can submit and support facility reports, while the RT can review reports,
update their status, publish official notes, moderate entries, and export the
visible report set for an RT meeting.

## Key Features

### Role-Based Experience

#### Warga (Resident)

- Create a report for a damaged or unsafe neighborhood facility with a
  category, detailed location, urgency, title, and description.
- Use **"Saya Juga Terdampak"** to add or remove a civic upvote. The support
  count is used by the "Dukungan Terbanyak" sort and as a tie-breaker for
  urgency-first sorting, helping urgent community issues rise to the top.
- Edit or cancel a report owned by the current resident while it remains in
  `MENUNGGU` status.
- Search across ticket code, title, location, description, author, and
  category.
- Filter by `MENUNGGU`, `DIPROSES`, `SELESAI`, or facility category.
- Sort reports by community support, newest submission, or urgency.
- Switch to the demo Admin RT role or create a custom resident profile from
  the sidebar.

#### Admin RT (Neighborhood Official)

- Open a report's **"Tindak Lanjuti"** panel to move it through:
  `MENUNGGU` -> `DIPROSES` -> `SELESAI`.
- Add an official RT note for work updates or completion details.
- Moderate reports by deleting entries when required.
- Export the currently filtered and visible report set to a UTF-8 CSV file for
  RT meeting recaps.
- Use the same reporting and civic-upvote tools available to residents.

### Mobile-First UX & Anti-Slop Design

- Sticky header that morphs during scroll: the header changes padding,
  background opacity, border, and backdrop blur after the page passes 24px.
- Slide-over burger sidebar drawer for role switching, custom resident login,
  category filters, emergency contacts, and demo-data reset.
- One-click Warga/Admin role switcher with role-aware actions and controls.
- Staggered first-load entrance and once-per-card viewport reveal animations
  powered by Framer Motion.
- Reduced-motion support, accessible dialog behavior, keyboard Escape
  handling, body scroll locking, and visible focus treatment.
- Toast feedback for report creation/edit/delete, upvotes, role changes,
  admin updates, data reset, and CSV export.
- **Civic Editorial** visual system with a warm paper/chalk palette, rust,
  amber, and sage status tones, compact 44px minimum controls, and:
  - `Bricolage Grotesque` for display text
  - `Plus Jakarta Sans` for interface text
  - `JetBrains Mono` for tickets, counts, and data

## Tech Stack

- **Next.js 16 App Router** — application shell, metadata, root layout, and
  static production rendering.
- **React 19** — component state and interaction workflows.
- **TypeScript** — strict domain types and service contracts.
- **Tailwind CSS 4** — responsive utilities, theme tokens, and global styles.
- **Framer Motion** — drawer/modal transitions, staggered entrance, scroll
  reveal, and toast animation.
- **Lucide React** — consistent interface icons.
- **localStorage** — current demo persistence for active user and reports.

## Project Structure

```text
src/
├── app/
│   ├── favicon.ico
│   ├── globals.css          # Tailwind import, Civic Editorial tokens,
│   │                         # base styles, card effects, reduced motion
│   ├── layout.tsx           # Metadata, Indonesian HTML language,
│   │                         # next/font setup, root layout
│   └── page.tsx             # Main client page, state, filters, sorting,
│                             # workflows, CSV export, toast orchestration
├── components/
│   ├── AdminActionModal.tsx # Admin status + official note modal
│   ├── FloatingControls.tsx # Add report, CSV export, scroll-to-top controls
│   ├── KampungSummaryStrip.tsx
│   │                         # Waiting/In Progress/Completed counts
│   ├── MotionPrimitives.tsx # Stagger, first-load item, scroll reveal
│   ├── NavbarHeader.tsx     # Sticky morphing header and role badge
│   ├── ReportCard.tsx       # Report details, upvote, edit/delete/admin actions
│   ├── ReportFormModal.tsx  # Create/edit report form and validation
│   ├── SidebarDrawer.tsx    # Role/profile, filters, contacts, reset action
│   ├── Toast.tsx            # Animated feedback notification
│   └── useDialogBehavior.ts # Escape close + body scroll lock
├── data/
│   └── mockReports.ts       # Demo Warga/Admin profiles and six seeded reports
├── services/
│   ├── authService.ts       # Async user/session contract with localStorage
│   └── reportService.ts     # Async report CRUD/upvote/status contract
└── types/
    └── report.ts            # Domain types, form payloads, filters, sort options
```

The app currently has one route: `/` from `src/app/page.tsx`. The
`src/app/layout.tsx` file supplies the shared metadata and font variables.

## Getting Started

### Requirements

- Node.js 20 or newer
- npm

### Local Setup

```bash
git clone https://github.com/yahyafahmiabdillah/titikwarga.git
cd titikwarga
npm install
npm run dev
```

Open `http://localhost:3000`.

### Validation

```bash
npm run lint
npm run build
```

## Architecture & Backend Readiness

The UI uses `src/services/authService.ts` and `src/services/reportService.ts`
as asynchronous service boundaries. Their methods return `Promise` values
with domain types from `src/types/report.ts`, which keeps component code
independent from the current persistence implementation.

### SSR Hydration Guard

The initial client state is seeded with `demoWarga` and `mockReports`, matching
the server-visible values returned by the services. Browser-only storage is
guarded by `typeof window === "undefined"`:

- `authService.getCurrentUser()` returns `demoWarga` during server rendering,
  then reads `titikwarga:current-user` in the browser.
- `reportService.getAllReports()` returns cloned mock reports during server
  rendering, then reads or seeds `titikwarga:reports` in the browser.
- `src/app/page.tsx` loads persisted values in a client `useEffect`, replacing
  the deterministic initial state after hydration.

This prevents browser `localStorage` from changing the server render or causing
a hydration mismatch.

### Future NestJS + Prisma Integration

The current service methods already resemble REST/API operations:

- `getCurrentUser()` -> `GET /auth/me`
- `switchRole()` / `loginCustomWarga()` -> authenticated auth/session endpoints
- `getAllReports()` -> `GET /reports`
- `createReport()` -> `POST /reports`
- `updateReport()` -> `PATCH /reports/:id`
- `updateStatusAndNote()` -> `PATCH /reports/:id/status`
- `toggleUpvote()` -> `POST` / `DELETE /reports/:id/upvotes`
- `deleteReport()` -> `DELETE /reports/:id`
- `resetDemoData()` -> demo-only endpoint or local development utility

Replacing localStorage calls with authenticated `fetch`/HTTP calls preserves
the existing `Promise` contracts and lets the UI continue using the same
components. A NestJS controller/service can use Prisma for relational
persistence, authorization, report ticket generation, transactional upvote
updates, and role checks.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the TypeScript model
schema, exact service contracts, and a proposed Prisma schema for `User`,
`Report`, and `ReportUpvote`.
