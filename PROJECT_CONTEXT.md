# VoiceStack Practice Onboarding Portal — Project Context

Living reference for contributors and AI assistants working on this codebase. Captures locked decisions, conventions, and how we should work together.

---

## 1. What this project is

**Product:** VoiceStack **Practice Onboarding Portal** — a customer-facing onboarding experience for practice admins (dental/practice customers). This is **not** the internal CSM dashboard.

| Item | Location |
|------|----------|
| **Frontend repo** | `/home/vivekviswanath/vite` — standalone Vite SPA on `:5174` |
| **Backend repo** | `/home/vivekviswanath/vk/CSIQ-CSM` — Laravel API at **`/api/onboarding`** |
| **GitHub** | `git@github.com:vivekviswanathVS/Practice_Onboarding.git` |

**Reference assets (outside the vite repo):**

| Asset | Path |
|-------|------|
| UI prototype | `/home/vivekviswanath/VK/onboarding-portal/newindex.html` (also `index.html`) |
| API spec | `/home/vivekviswanath/VK/docs/ONBOARDING_PORTAL_API_SPEC.md` |
| DB schema | `/home/vivekviswanath/Downloads/design.dbml` |

---

## 2. Locked architecture decisions

These are **non-negotiable unless explicitly changed** by the project owner.

| Topic | Decision |
|-------|----------|
| **UI structure** | **Atomic Design** — `atoms` / `molecules` / `organisms` / `templates` / `pages` under `src/components/` |
| **Component library** | **VoiceStack first** — `@voicestack/component-library`, `@voicestack/theme`, Tailwind v4 via `src/styles/index.css` |
| **Deployment model** | **Standalone SPA** — practice admin sees **only** the onboarding portal UI (no CSM sidebar, no Laravel embed). An earlier Laravel-mount experiment was removed. |
| **v1 scope** | **Multi-role onboarding portal** — super-admin, implementation engineer, and practice admin each have role-prefixed routes |
| **RBAC** | **Real roles from `GET /auth/me`**, not the HTML prototype’s demo role switcher |
| **Single location** | Auto-select the only location; **hide** the location picker when `locationType === 'single'` or there is one location |
| **Routing** | `/home` after Cognito login → role dashboard: `/super-admin/*`, `/implementation/*`, `/practice-admin/*` |
| **Auth (locked)** | **All users authenticate via AWS Cognito Managed Login (Hosted UI)** — the official Cognito sign-in site. **No custom React OTP/login forms.** After email entry, Laravel DB role mapping decides the challenge: **super-admin / implementation** → **RFA to phone**; **practice-admin** (tagged in DB) → **email OTP**. Session via `csm_token` cookie + `credentials: 'include'` after OAuth callback. |
| **API base URL** | `/api/onboarding` (not `/api/v1/onboarding`) — see `src/api/client.ts` and `.env.example` |
| **API envelope** | `{ message, data [, totalItems, currentPage, lastPage, perPage, practiceId, practiceName, locationType ] }` |
| **Local dev** | Vite `:5174` proxies `/api` → Laravel `:8000` (`vite.config.ts`) |

### Auth model (three layers)

| Layer | Owner | Question answered |
|-------|-------|-------------------|
| Authentication | **AWS Cognito Managed Login** + Laravel callback | Who is this person? |
| Challenge routing | Laravel DB (role on user record) | RFA (staff) or email OTP (practice admin)? |
| Authorization | Laravel DB (roles + policies) | What are they allowed to do? |
| Portal persona | React (on top of `/auth/me`) | Which onboarding UI do they see? |

Practice admin is a **standalone product surface** — not a module inside the existing Laravel CSM dashboard.

### Canonical auth + onboarding flow (owner-approved)

**Rule:** Login UI is **always** Cognito’s official Hosted UI / Managed Login page (e.g. `*.auth.<region>.amazoncognito.com`). The React SPA **never** renders email/OTP input forms for authentication.

#### Step 1 — Sign in (all personas)

```mermaid
sequenceDiagram
    participant User
    participant SPA as Vite_SPA_or_Staff_App
    participant API as Laravel
    participant DB
    participant Cognito as AWS_Cognito_Hosted_UI

    User->>SPA: Visit app or protected route
    SPA->>API: Redirect to login (or link to Cognito authorize URL)
    API->>Cognito: OAuth authorize redirect
    User->>Cognito: Enter email on official Cognito page
    Cognito->>API: Pre-auth / callback checks email in DB
    alt super-admin or implementation (DB role)
        Cognito->>User: RFA code to registered phone
    else practice-admin (DB role + admin_practice)
        Cognito->>User: Email OTP
    end
    User->>Cognito: Complete challenge
    Cognito->>API: OAuth callback (code / tokens)
    API->>DB: Sync user, roles, session
    API-->>SPA: Set csm_token cookie, redirect by persona
```

| Persona | DB signal | Cognito challenge | After login |
|---------|-----------|-------------------|-------------|
| **Super-admin** | Role mapped in DB | **RFA → phone** | Staff/onboarding tools (create practice) |
| **Implementation engineer** | Role mapped in DB | **RFA → phone** | Same staff capabilities for onboarding |
| **Practice admin** | User tagged in DB + `admin_practice` pivot | **Email OTP** (no RFA) | Practice onboarding portal SPA |

#### Step 2 — Staff creates a practice

After super-admin or implementation engineer is authenticated:

1. They create a **new practice** (+ location/intake) via onboarding API.
2. Laravel persists **practice + location** in DB and provisions the **practice admin POC** in **AWS Cognito** (user + group + DB link).
3. An **invite link** is generated and **sent to the practice admin** (email).

#### Step 3 — Practice admin invite → portal

1. Practice admin opens the **invite link** in the SPA (e.g. `/invite/{token}`).
2. SPA shows **practice/location summary** (from public invite API) — informational only, not a login form.
3. User clicks **Sign in** → redirect to **Cognito Hosted UI**.
4. They enter **email**; Cognito sends **email OTP** (practice-admin path).
5. OAuth callback → Laravel sets session → redirect to **`/practice-admin/*`**.
6. SPA loads **practice details / onboarding UI** scoped to their practice (locations, my-onboarding, etc.).

```mermaid
sequenceDiagram
    participant Staff as SuperAdmin_or_Implementation
    participant API as OnboardingAPI
    participant DB
    participant Cognito
    participant Admin as PracticeAdmin
    participant SPA as Vite_SPA

    Staff->>API: POST /practices/onboarding (authenticated)
    API->>DB: practices + locations + onboarding_invites
    API->>Cognito: Provision practice-admin user (poc email)
    API-->>Staff: inviteLink sent to practice admin

    Admin->>SPA: Open invite link
    SPA->>API: GET /public/onboarding/{token}
    API-->>SPA: practiceName, locationName, pocEmail
    Admin->>Cognito: Sign in via Hosted UI (email → OTP)
    Cognito->>API: OAuth callback
    API->>DB: Link admin_practice, mark invite accepted
    API-->>SPA: csm_token + redirect /practice-admin/dashboard
    SPA->>API: GET /auth/me, locations, my-onboarding
    SPA-->>Admin: Practice details UI
```

#### What the SPA owns vs Cognito

| Concern | Owner |
|---------|--------|
| Email entry, OTP entry, RFA entry | **Cognito Hosted UI only** |
| Invite landing (practice summary) | React SPA |
| Post-login onboarding pages | React SPA |
| Role-based challenge selection | Cognito + Laravel DB lookup |
| Session cookie | Laravel after callback |

**Do not build** custom `/login` pages with email/OTP fields. Unauthenticated users should be sent to Cognito (via Laravel redirect or authorize URL).

### My Onboarding data flow (wired today)

```mermaid
sequenceDiagram
    participant Shell as AppShell
    participant Ctx as LocationContext
    participant Page as MyOnboardingPage
    participant API as CSI-Q-CSM

    Ctx->>API: GET /practice-admin/locations
    API-->>Ctx: locations + practice meta
    Ctx->>API: POST /practice-admin/session/locations
    Page->>API: GET /practice-admin/my-onboarding?locationId
    API-->>Page: overview + portingTimeline
```

---

## 3. Frontend conventions

### Atomic layer rules

Think carefully before placing a component. Prefer reuse over one-offs.

| Layer | Purpose | Examples in this repo |
|-------|---------|----------------------|
| **Atoms** | Smallest UI primitives, no business context | `StatusPill` |
| **Molecules** | Small composed UI blocks | `PageHeader`, `StatusListRow`, `LocationSelect`, `Breadcrumb`, `SnapshotField`, `TimelineItem`, `IconTextRow` |
| **Organisms** | Larger sections / cards | `Sidebar`, `Topbar`, `MyOnboardingOverview`, `AccountSnapshotCard`, `DevicesStatusCard`, `PortingStatusCard`, `CallFlowCard`, `PortingTimelineCard` |
| **Templates** | Page layout shells | `AppShell` |
| **Pages** | Route-level orchestration only — loading, error, data wiring | `MyOnboardingPage`, `DashboardPage`, `PlaceholderPage` |

**Pages should not contain business logic or API mapping.** Use hooks, contexts, and mappers instead.

### Folder layout

```
src/
├── api/
│   ├── client.ts              # fetch wrapper, credentials: 'include'
│   ├── practiceAdmin.ts       # practice-admin endpoints
│   └── mappers/               # API shape → UI types
├── contexts/                  # shared shell state (e.g. LocationContext)
├── hooks/                     # page data hooks (e.g. useMyOnboarding)
├── types/
│   ├── myOnboarding.ts        # UI-facing types
│   └── api/                   # API response types (camelCase)
├── components/
│   ├── atoms/
│   ├── molecules/
│   ├── organisms/
│   ├── templates/
│   └── pages/
└── styles/index.css           # Tailwind + VoiceStack theme imports
```

### API layer rules

- All HTTP calls go through `src/api/client.ts`.
- API modules return typed data from the envelope (`message` + `data`).
- **Mappers** (`src/api/mappers/`) translate API camelCase → existing UI types in `src/types/`.
- Do not put UI formatting logic inside API fetch functions.

### VoiceStack quirks

- `Tabs.List` requires an `items` prop; use `type="primary"` where needed.
- Library exports `ChecvronRightIcon` (typo), not `ChevronRightIcon`.
- `Button` uses `buttonType` and `color` props (see `DashboardPage.tsx` for examples).
- Nexus registry for `@voicestack/*` packages is configured in `.npmrc`.

---

## 4. Backend conventions (CSI-Q-CSM)

| Item | Detail |
|------|--------|
| **Routes file** | `routes/onboarding.php` — registered at `/api/onboarding` in `RouteServiceProvider.php` |
| **Middleware** | `csm-user-auth` on protected onboarding routes |
| **Response trait** | `RespondsWithOnboardingEnvelope` — standard `{ message, data }` shape |

### Practice-admin endpoints (My Onboarding — implemented)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/onboarding/practice-admin/locations` | Topbar location dropdown + practice meta |
| `POST` | `/api/onboarding/practice-admin/session/locations` | Persist selected location(s) in session |
| `GET` | `/api/onboarding/practice-admin/my-onboarding?locationId={id}` | Overview + porting timeline tabs |

### Service layer

- **Service:** `App\Services\Onboarding\PracticeAdminOnboardingService`
- **Repository:** `App\Repositories\Onboarding\EloquentPracticeAdminOnboardingRepository`
- **Controller:** `PracticeAdminOnboardingController` — injects service, returns envelope
- **Practice scope:** `admin_practice` pivot table links users to practices
- **Demo seeder:** `PracticeAdminOnboardingSeeder` (Bayside Family Dental — La Jolla / San Diego)
- **Feature tests:** `tests/Feature/Api/Onboarding/PracticeAdminMyOnboardingTest.php`

Business logic lives in Laravel services/repositories, **not** in React.

---

## 5. Current implementation status

| Area | Status |
|------|--------|
| Atomic scaffold + Tailwind/VoiceStack | Done |
| Practice-admin shell (sidebar, topbar) | Done |
| My Onboarding page UI | Done |
| My Onboarding API integration | Done (mock data removed) |
| Location context + session persistence | Done |
| Dashboard | Placeholder / smoke test only |
| Documents, Practice Details, Contact Team | Placeholder pages |
| Auth bootstrap (`GET /auth/me`) in React | Done (`AuthContext`, `ProtectedRoute`) |
| Practice admin invite landing | Done — practice summary + Cognito Hosted UI sign-in |
| Cognito Hosted UI login (all personas) | Done — redirect via `/api/onboarding/auth/cognito`; callback sets `csm_token` |
| Custom SPA OTP login | Removed (deprecated API returns 410) |
| Super-admin / implementation create-practice | API exists; staff UI deferred |

### Out of scope (unless explicitly requested)

- Multi-location `GET /practice-admin/my-onboarding/multi` UI
- Full 11-stage onboarding pipeline logic
- Custom React login/OTP forms (superseded — use Cognito Hosted UI)
- Super-admin React shell (Billing, Reports, etc.) — create-practice API only for now

---

## 6. How the AI should work

Working agreement between the project owner and AI assistants:

1. **Get approval before starting** — present a detailed plan or description for non-trivial tasks. Do not delete or rebuild without sign-off.
2. **Think like a senior frontend developer** — choose the atomic layer deliberately. Consider bottlenecks and reuse before finalizing placement.
3. **Component-by-component pace** — the owner specifies what to build next. Avoid jumping ahead to unrequested pages or features.
4. **Minimize scope** — smallest correct diff. Do not refactor or touch unrelated code.
5. **Match existing conventions** — naming, imports, VoiceStack patterns, API envelope handling, file structure.
6. **No mock data in production paths** — wire real APIs. Business logic belongs in Laravel services, not React components.
7. **Do not commit or push unless asked** — follow git safety rules (no force push, no amend unless conditions are met).
8. **Verify changes** — run `npm run build` and `npm run lint` for frontend; run relevant PHPUnit tests for backend changes.
9. **Use reference docs** — consult `ONBOARDING_PORTAL_API_SPEC.md` and `design.dbml` rather than guessing API or schema shapes.

---

## 7. Local dev quick start

### Frontend

```bash
cd /home/vivekviswanath/vite
npm install
npm run dev
# → http://127.0.0.1:5174
```

Optional env (defaults are fine for local proxy):

```bash
# .env
VITE_API_BASE_URL=/api/onboarding
```

### Backend

```bash
cd /home/vivekviswanath/vk/CSIQ-CSM
php artisan serve
# → http://127.0.0.1:8000

php artisan migrate
php artisan db:seed --class=PracticeAdminOnboardingSeeder
```

### Auth requirements for API calls

- Browser must have a valid `csm_token` cookie after **Cognito Hosted UI** login and Laravel OAuth callback.
- Unauthenticated users hitting protected routes → redirect to Cognito (not an in-app login form).
- Practice admin user must exist in `admin_practice` for the practice they manage.
- Vite proxy makes `/api` same-origin from the browser on `:5174`, so `credentials: 'include'` works without extra CORS setup.

### Verify frontend

```bash
npm run lint
npm run build
```

### Verify backend (My Onboarding)

```bash
php artisan test --filter=PracticeAdminMyOnboardingTest
```

---

## 8. Key file index

| Purpose | Path |
|---------|------|
| Routes | `src/App.tsx` |
| API client | `src/api/client.ts` |
| Practice-admin API | `src/api/practiceAdmin.ts` |
| My Onboarding mapper | `src/api/mappers/myOnboardingMapper.ts` |
| Location state | `src/contexts/LocationContext.tsx` |
| My Onboarding hook | `src/hooks/useMyOnboarding.ts` |
| App shell | `src/components/templates/AppShell.tsx` |
| My Onboarding page | `src/components/pages/MyOnboardingPage.tsx` |
| Vite proxy config | `vite.config.ts` |
| Laravel onboarding routes | `../vk/CSIQ-CSM/routes/onboarding.php` |
| Laravel controller | `../vk/CSIQ-CSM/app/Http/Controllers/Api/Onboarding/PracticeAdminOnboardingController.php` |

---

*Last updated: Cognito Hosted UI auth model (owner correction); custom SPA OTP login superseded.*
