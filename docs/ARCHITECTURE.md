# TITIKWARGA Architecture

This document describes the current TypeScript domain model and service
contracts, then proposes the relational schema for the planned NestJS +
Prisma backend.

## Current TypeScript Domain Model

All current domain types are declared in `src/types/report.ts`.

### `UserRole`

```ts
export type UserRole = "WARGA" | "ADMIN";
```

The demo application supports two roles:

- `WARGA`: resident reporting and support actions.
- `ADMIN`: neighborhood official status, note, and moderation actions.

### `UserProfile`

```ts
export interface UserProfile {
  id: string;
  name: string;
  block: string;
  role: UserRole;
  avatarInitials: string;
}
```

`UserProfile` represents the active browser session. The current demo stores
this object in `localStorage` under `titikwarga:current-user`.

### `ReportCategory`

```ts
export type ReportCategory =
  | "Jalan & Paving"
  | "Lampu PJU"
  | "Saluran Air"
  | "Kebersihan"
  | "Keamanan";
```

### `ReportUrgency`

```ts
export type ReportUrgency = "Normal" | "Mendesak" | "Darurat";
```

The UI uses urgency rank `Darurat` -> `Mendesak` -> `Normal` for
`urgent-first` sorting.

### `ReportStatus`

```ts
export type ReportStatus = "MENUNGGU" | "DIPROSES" | "SELESAI";
```

This is the report lifecycle managed by the Admin RT action modal.

### `Report`

```ts
export interface Report {
  id: string;
  ticketCode: string;
  title: string;
  category: ReportCategory;
  locationDetail: string;
  urgency: ReportUrgency;
  status: ReportStatus;
  description: string;
  adminNote?: string;
  upvoteCount: number;
  upvotedBy: string[];
  authorId: string;
  authorName: string;
  authorBlock: string;
  createdAt: string;
  updatedAt: string;
}
```

Important model relationships:

- `authorId` identifies the report author.
- `authorName` and `authorBlock` are denormalized display fields in the current
  demo.
- `upvotedBy` contains user IDs that have supported the report.
- `upvoteCount` is kept in sync with `upvotedBy.length`.
- `createdAt` and `updatedAt` are ISO strings.
- `adminNote` is optional and shown as the official RT response.

### Supporting Types

```ts
export type SortOption =
  | "most-upvoted"
  | "newest"
  | "urgent-first";

export interface ReportFilter {
  status?: ReportStatus;
  category?: ReportCategory;
  search?: string;
}

export interface CreateReportInput {
  title: string;
  category: ReportCategory;
  locationDetail: string;
  urgency: ReportUrgency;
  description: string;
}

export type UpdateReportInput = Partial<CreateReportInput>;
```

`ReportFilter` is declared for future service filtering, while the current
`src/app/page.tsx` performs search/filter/sort in the browser using React
`useMemo`.

## Current Service Contracts

### `authService`

Declared in `src/services/authService.ts`.

```ts
getCurrentUser(): Promise<UserProfile>;
switchRole(role: UserRole): Promise<UserProfile>;
loginCustomWarga(name: string, block: string): Promise<UserProfile>;
```

#### `getCurrentUser`

- On the server, returns `demoWarga`.
- In the browser, reads and validates `titikwarga:current-user`.
- Falls back to `demoWarga` for missing or invalid storage.

#### `switchRole`

- `WARGA` persists the demo Warga profile.
- `ADMIN` persists the demo Admin RT profile.
- The returned profile is used immediately by `src/app/page.tsx`.

#### `loginCustomWarga`

- Trims name and block.
- Uses demo Warga values when an input is blank.
- Creates a unique custom Warga ID.
- Generates initials from the first two name words.
- Persists the custom profile to `localStorage`.

### `reportService`

Declared in `src/services/reportService.ts`.

```ts
getAllReports(): Promise<Report[]>;
createReport(
  input: CreateReportInput,
  author?: UserProfile,
): Promise<Report>;
updateReport(
  id: string,
  updates: UpdateReportInput,
): Promise<Report | null>;
updateStatusAndNote(
  id: string,
  status: ReportStatus,
  adminNote?: string,
): Promise<Report | null>;
toggleUpvote(
  reportId: string,
  userId: string,
): Promise<Report | null>;
deleteReport(id: string): Promise<boolean>;
resetDemoData(): Promise<Report[]>;
```

#### `getAllReports`

- On the server, returns cloned `mockReports`.
- In the browser, reads `titikwarga:reports`.
- Seeds the key with `mockReports` when no saved value exists.
- Filters malformed entries using a lightweight `isReport` guard.
- Returns cloned reports so callers do not mutate stored arrays directly.

#### `createReport`

- Resolves the author from the explicit `author` argument or
  `authService.getCurrentUser()`.
- Generates a UUID-like ID with a `crypto.randomUUID()` fallback.
- Generates the next `#RT03-XXX` ticket code.
- Creates a report with `MENUNGGU` status.
- Sets `upvoteCount` to `1` and `upvotedBy` to the author's ID.
- Writes the new report to the front of the list.

#### `updateReport`

- Finds the report by ID.
- Applies partial `CreateReportInput` fields.
- Updates `updatedAt`.
- Returns `null` when the report does not exist.

The current UI only exposes this method for a Warga-owned report in
`MENUNGGU` status.

#### `updateStatusAndNote`

- Updates `status` and `updatedAt`.
- Replaces `adminNote` only when the argument is not `undefined`.
- Returns `null` when the report does not exist.

The current admin modal requires an 8-character official note for
`DIPROSES` and `SELESAI`.

#### `toggleUpvote`

- Adds or removes `userId` in `upvotedBy`.
- Recalculates `upvoteCount` from the resulting array.
- Updates `updatedAt`.
- Returns `null` when the report does not exist.

#### `deleteReport`

- Removes the report by ID.
- Returns `true` if a report was removed.
- Returns `false` if no matching report existed.

#### `resetDemoData`

- Clones all six seeded reports.
- Writes the clone to `localStorage`.
- Returns a fresh cloned array.

## SSR and Local Persistence

The services intentionally avoid touching `window` during server rendering.
The initial UI state in `src/app/page.tsx` is also deterministic:

1. `user` starts as `demoWarga`.
2. `reports` starts as `mockReports`.
3. A client `useEffect` calls `authService.getCurrentUser()` and
   `reportService.getAllReports()` together.
4. Persisted browser values replace the initial values after hydration.

This is the current hydration guard. It should remain in place until the
application adopts server-provided session/report data.

## Proposed Prisma Schema

The following schema is a proposed backend target. It normalizes civic upvotes
into `ReportUpvote`, keeps author identity in `User`, and preserves the
existing UI-facing field names through an API mapper.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  WARGA
  ADMIN
}

enum ReportCategory {
  JalanAndPaving
  LampuPJU
  SaluranAir
  Kebersihan
  Keamanan
}

enum ReportUrgency {
  Normal
  Mendesak
  Darurat
}

enum ReportStatus {
  MENUNGGU
  DIPROSES
  SELESAI
}

model User {
  id             String         @id @default(cuid())
  name           String
  block          String
  role           UserRole       @default(WARGA)
  avatarInitials String
  reports        Report[]       @relation("ReportAuthor")
  upvotes        ReportUpvote[]
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt
}

model Report {
  id             String         @id @default(cuid())
  ticketCode     String         @unique
  title          String
  category       ReportCategory
  locationDetail String
  urgency        ReportUrgency
  status         ReportStatus   @default(MENUNGGU)
  description    String
  adminNote      String?
  upvoteCount    Int            @default(0)
  authorId       String
  author         User           @relation("ReportAuthor", fields: [authorId], references: [id])
  upvotes        ReportUpvote[]
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt

  @@index([status])
  @@index([category])
  @@index([urgency])
  @@index([authorId])
}

model ReportUpvote {
  reportId  String
  userId    String
  report    Report   @relation(fields: [reportId], references: [id], onDelete: Cascade)
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@id([reportId, userId])
  @@index([userId])
}
```

Prisma enum values are identifiers, so the proposed category enum uses
`JalanAndPaving`, `LampuPJU`, `SaluranAir`, `Kebersihan`, and `Keamanan`.
The NestJS API mapper should translate these database values to the current
TypeScript strings such as `"Jalan & Paving"` and `"Lampu PJU"`.

## Mapping Current Data to the Backend

| Current UI field | Proposed backend representation |
| --- | --- |
| `UserProfile.id` | `User.id` |
| `UserProfile.name` | `User.name` |
| `UserProfile.block` | `User.block` |
| `UserProfile.role` | `User.role` |
| `UserProfile.avatarInitials` | `User.avatarInitials` |
| `Report.authorId` | `Report.authorId` -> `User.id` |
| `Report.authorName` | `Report.author.name` |
| `Report.authorBlock` | `Report.author.block` |
| `Report.upvotedBy` | `ReportUpvote` rows |
| `Report.upvoteCount` | `Report.upvoteCount` or a transactionally computed count |
| `Report.adminNote` | `Report.adminNote` |
| `Report.createdAt` / `updatedAt` | Prisma `DateTime` values mapped to ISO strings |

The current UI expects `upvotedBy: string[]`, while the proposed database uses
a join table. The NestJS response mapper should convert `ReportUpvote[]` into
`upvotedBy`, and include `authorName` / `authorBlock` in the returned `Report`
shape.

## Suggested NestJS Endpoint Mapping

| Service method | Suggested endpoint |
| --- | --- |
| `authService.getCurrentUser()` | `GET /auth/me` |
| `authService.switchRole()` | `PATCH /auth/role` |
| `authService.loginCustomWarga()` | `POST /auth/custom-warga` |
| `reportService.getAllReports()` | `GET /reports` |
| `reportService.createReport()` | `POST /reports` |
| `reportService.updateReport()` | `PATCH /reports/:id` |
| `reportService.updateStatusAndNote()` | `PATCH /reports/:id/status` |
| `reportService.toggleUpvote()` | `POST /reports/:id/upvotes` and `DELETE /reports/:id/upvotes` |
| `reportService.deleteReport()` | `DELETE /reports/:id` |

The backend should enforce authorization:

- Only the report author can edit or cancel a `MENUNGGU` report.
- Only `ADMIN` can change status, write official notes, or delete reports.
- An authenticated user can add/remove their own upvote.
- Status transitions should be validated as
  `MENUNGGU` -> `DIPROSES` -> `SELESAI`.
- Upvote creation/removal and `upvoteCount` updates should be transactional.
