# PRD – Campus Event Hub (v1)

> Product Requirements Document written for **humans and coding agents**. Keep it short, specific and testable.
> Commit it as `docs/PRD.md` and update it whenever scope changes.

## 1. Goal
Campus Event Hub helps university students discover campus club events in one central feed and enables student club organizers to publish, manage, and track event RSVPs without exceeding room capacity.

## 2. Users & roles
| Role | Description | What they can do |
|------|-------------|------------------|
| Guest | Not signed in | Browse and search/filter public campus events and view event details |
| Member | Signed-in student or club organizer | Browse/search/filter events, RSVP/cancel RSVP to events, create events, and edit/delete events they own |

## 3. User stories & acceptance criteria
Use MoSCoW priority: **M**ust / **S**hould / **C**ould / **W**on't (this course).

### US-01 (Must) – Manage Campus Events (CRUD)
**As a** club organizer, **I want** to create, view, edit, and delete campus events, **so that** students always see accurate schedules and locations.

Acceptance criteria (Given / When / Then):
- **Given** I open the Event Hub page, **when** the page loads, **then** I see the list of existing events returned by `GET /api/events` ordered by `eventDate` ascending.
- **Given** I submit the Create Event form with an empty title or capacity ≤ 0, **when** the request hits `POST /api/events`, **then** the server returns HTTP `400` with `{ "error": "..." }` and displays a clear inline error message without saving.
- **Given** I enter valid title, category, location, date/time, and capacity, **when** I submit the form, **then** `POST /api/events` returns HTTP `201` with the created event and it appears in the event list immediately.
- **Given** an existing event is in the list, **when** I edit its fields and save (`PUT /api/events/:id`) or delete it (`DELETE /api/events/:id`), **then** the updated or removed state is persisted in SQLite and reflected in the UI after reload.

### US-02 (Must) – Search & Filter Events (Session 3 – Feature 1)
**As a** student, **I want** to search events by keyword and filter by category and upcoming date, **so that** I can quickly find relevant events.

Acceptance criteria (Given / When / Then):
- **Given** multiple events exist in different categories (`Tech`, `Music`, `Sports`, `Volunteer`, `Academic`), **when** I call `GET /api/events?q=ai&category=Tech` or type in the search/filter controls, **then** only matching events (case-insensitive on title/description/location) are returned and displayed.
- **Given** past and future events exist, **when** the "Upcoming only" filter is enabled (`?upcoming=true`), **then** only events with `eventDate` greater than or equal to the current timestamp are shown.
- **Given** no events match the active search or category filter, **when** results render, **then** the UI shows a friendly empty state with a "Clear filters" action.

### US-03 (Must) – Authentication & Organizer Ownership (Session 3 – Feature 2)
**As a** club organizer, **I want** to sign up and sign in securely, **so that** only signed-in users can create events and only the organizer who created an event can edit or delete it.

Acceptance criteria (Given / When / Then):
- **Given** a new user submits name, email, and password (≥ 6 chars) to `POST /api/auth/register`, **when** the email is unique, **then** the server hashes the password, creates the user, and returns HTTP `201` with `{ token, user }` (without `passwordHash`).
- **Given** an unauthenticated user sends `POST /api/events`, `PUT /api/events/:id`, or `DELETE /api/events/:id`, **when** no valid Bearer token is provided, **then** the server returns HTTP `401` with `{ "error": "Authentication required" }`.
- **Given** User B is signed in and attempts `PUT /api/events/:id` or `DELETE /api/events/:id` on an event owned by User A, **when** the server checks `event.organizerId !== req.user.id`, **then** it returns HTTP `403` with `{ "error": "You can only modify your own events" }` and does not display Edit/Delete buttons to non-owners in the UI.

### US-04 (Must) – Event RSVP & Capacity Limit (Session 4 – Feature 3)
**As a** student, **I want** to RSVP to an event and cancel my RSVP, **so that** I reserve a seat and organizers see accurate attendance counts without overbooking.

Acceptance criteria (Given / When / Then):
- **Given** I am signed in and an event has remaining seats (`rsvpCount < capacity`), **when** I click **RSVP** (`POST /api/events/:id/rsvp`), **then** the server returns HTTP `201`, records my RSVP, and increments `rsvpCount` by 1.
- **Given** I have already RSVPed to an event, **when** I send `POST /api/events/:id/rsvp` again, **then** the server returns HTTP `409` with `{ "error": "You have already RSVPed to this event" }` and does not double-count.
- **Given** an event is already at full capacity (`rsvpCount >= capacity`), **when** another user sends `POST /api/events/:id/rsvp`, **then** the server returns HTTP `409` with `{ "error": "Event is at full capacity" }` and the RSVP button is disabled in the UI.
- **Given** I have RSVPed to an event, **when** I click **Cancel RSVP** (`DELETE /api/events/:id/rsvp`), **then** the server returns HTTP `200`, removes my RSVP, and decrements `rsvpCount` by 1.

### US-05 (Must) – My Events & Attendance View (Planned for MVP)
**As a** student or organizer, **I want** a toggle/filter for "My Organized Events" and "My RSVPs", **so that** I can manage my schedule in one click.

Acceptance criteria (Given / When / Then):
- **Given** I am signed in, **when** I select the "My RSVPs" tab, **then** I see only events I have RSVPed to.
- **Given** I am signed in, **when** I select the "My Events" tab, **then** I see only events where I am the organizer.

### US-06 (Should) – AI Event Tag & Summary Assistant (Planned for Session 5+)
**As an** organizer, **I want** an optional AI helper to suggest a concise summary and category from a rough event description, **so that** publishing takes under 30 seconds.

### US-07 (Could) – Calendar `.ics` Export
**As a** student, **I want** to download an `.ics` calendar invite for an event I RSVPed to.

### US-08 (Won't) – Paid Ticketing & Payment Gateway
Out of scope for this course: online ticket payments, QR check-in hardware, and multi-campus tenant administration.

## 4. Data model (first version)
| Entity | Key fields | Relations |
|--------|-----------|-----------|
| `User` | `id`, `email`, `passwordHash`, `name`, `createdAt` | `1–n Event`, `1–n Rsvp` |
| `Event` | `id`, `title`, `description`, `category`, `location`, `eventDate`, `capacity`, `organizerId`, `createdAt`, `updatedAt` | `n–1 User`, `1–n Rsvp` |
| `Rsvp` | `id`, `eventId`, `userId`, `createdAt` (unique `(eventId, userId)`) | `n–1 Event`, `n–1 User` |

## 5. Main screens / flow
1. **Home / Event Feed (`/`):** Header with app title + auth status, Search & Category/Upcoming filter bar, "Create Event" form/drawer (for signed-in users), and responsive grid of Event cards showing title, category badge, date, location, remaining seats, RSVP button, and Edit/Delete controls (owner-only).
2. **Auth Modal / Panel (`/login` or inline panel):** Sign In / Sign Up tabs with email, password, and display name.
3. **Create / Edit Event Form:** Validated inputs for title, category, location, date/time, capacity, and description.

## 6. Non-functional requirements (keep them measurable)
- `GET /api/events` responds in `< 300 ms` locally with up to 100 events.
- Passwords are salted and hashed (never stored or returned in plaintext); ownership and capacity rules are enforced server-side in Express/Prisma.
- All request bodies are validated with `zod` and return `{ "error": "<message>" }` on HTTP `400`.
- Main event feed layout renders cleanly with zero horizontal overflow at `375 px` viewport width.

## 7. Out of scope
- Paid ticket checkout, refunds, or third-party payment gateways.
- Real-time WebSocket chat or comment threads on events.
- Email/SMS push notifications or OAuth social login (email + password JWT only).
- Image upload to external object storage (text-first cards in v1).

## 8. Constraints
- Stack: React + Vite + TypeScript (`client/`), Node.js + Express + TypeScript (`server/`), Prisma ORM + SQLite locally (`server/prisma/schema.prisma`), `zod` validation, npm workspaces.
- Free-tier only; no paid third-party APIs required for core flows.
- Protected `main` branch; all changes merged via reviewed branches/PRs.

## 9. Open questions
- Should `capacity` updates below the current `rsvpCount` be blocked with HTTP `400`? (Planned: yes, validate in `PUT /api/events/:id` once RSVPs exist.)

