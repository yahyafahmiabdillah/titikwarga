# TITIKWARGA — Community Facility Reporting & Transparency App

TITIKWARGA is a mobile-first community service application for reporting,
tracking, and resolving neighborhood facility issues in RT 03 / RW 05.

Residents often have no simple way to report problems, see which issues
already have community support, or monitor whether local administrators have
taken action. TITIKWARGA brings those conversations into one transparent
workspace where reports can be submitted, prioritized, discussed, and tracked
from **MENUNGGU** (Waiting) to **DIPROSES** (In Progress) and **SELESAI**
(Completed).

## Key Features

### Warga (Resident)

- Submit community reports with category, location, urgency, and description.
- Add or remove support for reports that also affect the resident.
- Search reports by ticket, location, title, description, author, or category.
- Filter reports by status or facility category.
- Sort reports by community support, newest submission, or urgency.
- Edit or cancel an owned report while it remains in the waiting status.
- Switch between demo Warga and Admin RT roles.
- Create a custom resident profile for the current browser session.

### Admin RT (Neighborhood Administrator)

- Review all reports in a single, filterable workspace.
- Change report status between Waiting, In Progress, and Completed.
- Add official RT notes with progress updates or completion details.
- Delete reports when required.
- Export the currently visible report set to a UTF-8 CSV file.
- Use the same reporting and support tools available to residents.

## Tech Stack

- **Next.js 16 App Router** — server-rendered application shell and static
  production output.
- **React 19 + TypeScript** — typed, component-based UI and state management.
- **Tailwind CSS 4** — responsive civic design system and utility styling.
- **Framer Motion** — accessible modal, drawer, toast, and reveal animations.
- **Lucide React** — consistent iconography.
- **localStorage** — current demo persistence for users and report data.

The application currently uses a browser-based demo data layer. The
`src/services/` modules expose asynchronous contracts that mirror future API
calls, so they can be replaced with authenticated REST requests without
rewriting the UI. This structure is ready for a **NestJS + Prisma** backend,
with report, auth, role, and status operations moving from local storage to
server-side endpoints and a relational database.

## Project Structure

```text
src/
├── app/
│   ├── layout.tsx         # Metadata, fonts, and root layout
│   ├── page.tsx           # Main application state and workflows
│   └── globals.css        # Tailwind theme and global design tokens
├── components/
│   ├── ReportCard.tsx     # Report display and role-aware actions
│   ├── ReportFormModal.tsx
│   ├── AdminActionModal.tsx
│   ├── SidebarDrawer.tsx
│   ├── Toast.tsx
│   └── ...                # Navigation, summary, motion, and controls
├── services/
│   ├── authService.ts     # Async auth/profile contract
│   └── reportService.ts   # Async report CRUD and status contract
├── data/
│   └── mockReports.ts     # Seed users and reports
└── types/
    └── report.ts          # Shared domain and input types
```

## Run Locally

Requirements:

- Node.js 20 or newer
- npm

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Validation Commands

```bash
npm run lint
npm run build
```

The current demo stores report and role changes in browser `localStorage`.
Use the reset action in the sidebar to restore the seeded demo dataset.
