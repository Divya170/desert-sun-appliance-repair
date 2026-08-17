# Desert Sun Appliance Repair

A full-stack implementation of the Desert Sun Appliance Repair prototype — a Phoenix, AZ appliance
repair business site with a public marketing/booking front end and a staff admin area.

**Stack:** Next.js 14 (App Router) · NestJS 10 · SQLite 3 (TypeORM + better-sqlite3)

---

## Quick start

```bash
npm run setup     # installs backend + frontend deps, seeds the database
npm run dev       # runs API on :4000 and web on :3000
```

Then open **http://localhost:3000**.

Staff area: **http://localhost:3000/admin** — sign in with `admin@desertsun.test` / `admin123`
(change these in `backend/.env` before deploying).

### Running the apps separately

```bash
npm run dev:api   # NestJS on http://localhost:4000/api
npm run dev:web   # Next.js on http://localhost:3000
```

### Production build

```bash
npm run build
npm start
```

---

## Project structure

```
desert-sun-appliance-repair/
├── backend/                  # NestJS API
│   ├── src/
│   │   ├── entities/         # 11 TypeORM entities
│   │   ├── modules/
│   │   │   ├── auth/         # JWT admin auth + route guard
│   │   │   ├── catalog/      # appliances, FAQs, areas, slots, settings
│   │   │   ├── service-requests/   # the core booking domain
│   │   │   ├── contact/      # contact form messages
│   │   │   └── uploads/      # photo upload handling
│   │   ├── common/           # validation pipe, exception filter
│   │   ├── database/         # data source + seed script
│   │   └── main.ts
│   ├── uploads/              # uploaded photos (gitignored)
│   └── .env
├── frontend/                 # Next.js App Router
│   ├── app/
│   │   ├── page.tsx          # home
│   │   ├── services/ about/ service-areas/ faq/ contact/ schedule/
│   │   └── admin/            # dashboard, requests, messages, content
│   ├── components/           # Header, Footer, forms, admin shell
│   └── lib/                  # API client, types, formatters
├── database/
│   └── app.sqlite
└── package.json
```

---

## What the prototype defined, and how it maps

The source prototype was a single self-contained component with all seven pages driven by state
flags. Content, validation rules, and interaction behaviour were extracted from it rather than
reinvented, so the delivered app matches the original exactly.

| Prototype behaviour | Implementation |
| --- | --- |
| 7 page states (`isHome`, `isServices`, …) | 7 Next.js routes |
| 5 hardcoded appliance objects | `appliances` table, served via API |
| 7 hardcoded FAQ objects | `faqs` table, editable in admin |
| `validate()` rules on the form | Mirrored in `class-validator` DTOs **and** client-side for instant feedback |
| Phone ≥ 10 digits after stripping non-digits | Custom `PhoneDigits` validator |
| Problem description ≥ 12 characters | `@MinLength(12)` with the original error copy |
| Photo array capped at 6 | Enforced in the upload controller and the UI |
| Area check: `phoenix` or `/^850\d\d$/` | `zipPrefixes` column + `/service-areas/check` endpoint |
| Service filter chips | Client filter with URL sync (`?filter=Washer`) |
| FAQ accordion, appliance tabs | Client components preserving ARIA attributes |
| `submitted` success screen | Success state with a generated reference number |
| `[Phone number]`, `[Business hours]` placeholders | `site_settings` rows, editable in admin — no code change needed |

Every piece of copy that the prototype marked as *"to be supplied by client"* became an editable
setting or content block rather than a hardcoded string.

---

## Data model

| Table | Purpose |
| --- | --- |
| `appliances` | Service categories with descriptions and display order |
| `faqs` | Questions and answers |
| `service_areas` | Coverage areas with ZIP prefixes and confirmed/pending status |
| `time_slots` | Appointment windows |
| `service_requests` | Repair bookings — the core transactional table |
| `request_photos` | Uploaded images, linked to a request |
| `contact_messages` | Contact form submissions |
| `testimonials` | Customer reviews |
| `content_blocks` | Process steps, values, technicians, highlights |
| `site_settings` | Key/value site copy and contact details |
| `admin_users` | Staff logins (bcrypt hashed) |

### Request lifecycle

```
new ──> reviewing ──> scheduled ──> completed
 │          │             │
 └──────────┴─────────────┴────────> cancelled
```

Transitions are enforced server-side. `completed` and `cancelled` are terminal, and a request
cannot be marked `scheduled` without an appointment date. Invalid moves return a clear message
rather than silently succeeding — e.g. *"A new request cannot move to completed. Allowed:
reviewing, scheduled, cancelled."*

---

## API reference

Base URL: `http://localhost:4000/api`. Endpoints marked 🔒 require `Authorization: Bearer <token>`.

### Public

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/appliances` | List categories (`?filter=`, `?all=true`) |
| `GET` | `/appliances/:slug` | Single category |
| `GET` | `/faqs` | Published FAQs |
| `GET` | `/service-areas` | All areas |
| `GET` | `/service-areas/check?q=` | Coverage lookup by city or ZIP |
| `GET` | `/time-slots` | Appointment windows |
| `GET` | `/testimonials` | Reviews |
| `GET` | `/content-blocks?group=` | Process / values / technicians / highlights |
| `GET` | `/settings` | Site copy and contact details |
| `POST` | `/service-requests` | Submit a repair request |
| `GET` | `/service-requests/lookup/:reference` | Customer self-service lookup |
| `POST` | `/contact-messages` | Send a contact message |
| `POST` | `/uploads` | Upload photos (multipart, max 6, 8 MB each, images only) |
| `DELETE` | `/uploads/:id` | Remove an unattached photo |

### Admin 🔒

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/auth/login` | Returns a 12-hour JWT |
| `GET` | `/auth/me` | Current admin |
| `GET` | `/service-requests` | Search, filter, sort, paginate |
| `GET` | `/service-requests/stats` | Dashboard counts |
| `GET` `PATCH` `DELETE` | `/service-requests/:id` | View, update status/notes/appointment, delete |
| `GET` `PATCH` `DELETE` | `/contact-messages/:id` | Manage messages |
| `POST` `PATCH` `DELETE` | `/appliances/:id` | Manage categories |
| `POST` `PATCH` `DELETE` | `/faqs/:id` | Manage questions |
| `POST` `PATCH` `DELETE` | `/service-areas/:id` | Manage coverage |
| `PATCH` | `/settings` | Update site copy |

Request list supports `?search=`, `?status=`, `?appliance=`, `?from=`, `?to=`, `?sortBy=`,
`?sortDir=`, `?page=`, `?limit=`. Search covers name, phone, email, address, reference,
brand, and problem text.

---

## Validation

Rules live in NestJS DTOs and are mirrored client-side so users get instant feedback while the
server stays authoritative. Failed validation returns errors keyed by field name:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": {
    "phone": "That phone number looks too short.",
    "problem": "A little more detail helps — what happens and when?"
  }
}
```

The frontend renders each message inline beneath its input and scrolls to the first error,
matching the prototype's behaviour.

---

## Application states

Every list and form handles the full set of states: **loading** (skeletons and spinners),
**empty** (distinguishing "nothing yet" from "nothing matches your filters"), **error** (with a
retry action), **success** (confirmation screens and toasts), and **validation**. Destructive
actions require inline confirmation. Buttons disable during in-flight requests to prevent
double submission.

---

## Responsive design

Layouts use intrinsic CSS Grid (`repeat(auto-fit, minmax(...))`) and fluid `clamp()` typography,
so they adapt continuously rather than snapping at fixed breakpoints. The navigation switches to a
hamburger menu at 900px, and a sticky call/schedule bar appears on mobile. All interactive targets
meet a 44px minimum. `prefers-reduced-motion` is respected throughout.

---

## Configuration

`backend/.env`:

```
PORT=4000
JWT_SECRET=change-me-in-production
ADMIN_EMAIL=admin@desertsun.test
ADMIN_PASSWORD=admin123
DB_PATH=../database/app.sqlite
UPLOAD_DIR=./uploads
CORS_ORIGIN=http://localhost:3000
```

`frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

> **Before deploying:** change `JWT_SECRET` and the admin credentials, and set `synchronize: false`
> in `backend/src/database/data-source.ts` in favour of generated migrations.

---

## Notes for the client

The prototype contained bracketed placeholders (phone number, business hours, warranty terms,
technician names, testimonials, additional service areas). These are all stored as editable data.
Fill them in from **Admin → Content** — no developer involvement needed:

- **Site details** — phone, email, hours, hero copy, about paragraphs
- **Appliances** — add categories beyond the initial five
- **FAQs** — including the estimate and warranty policies
- **Service areas** — promote pending locations to confirmed and set their ZIP prefixes

Changing a service area's ZIP prefixes immediately updates the coverage checker on the public site.
