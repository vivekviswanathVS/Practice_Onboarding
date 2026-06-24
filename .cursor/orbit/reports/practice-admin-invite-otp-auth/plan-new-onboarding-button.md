# Implementation Plan: New Onboarding Button + Create Practice Flow

**Task ID:** `practice-admin-invite-otp-auth` (phase: new onboarding modal)  
**Size:** Medium–Large  
**Repos:** vite (frontend) + CSI-Q-CSM (backend)  
**Status:** Plan only — **wait for approval before `/orbit-implement`**

**Reference UI:** `/home/vivekviswanath/VK/onboarding-portal/newindex.html`  
**API spec:** `/home/vivekviswanath/VK/docs/ONBOARDING_PORTAL_API_SPEC.md` § Modal: New Onboarding

---

## Goal

Add a **“New onboarding”** primary button in the **top-right** of the staff shell (super-admin + implementation). Clicking opens a **multi-step modal** matching the reference HTML. On submit for a **new practice**:

1. Persist all required DB rows (practice, location, invite, practice-admin user, role, admin link)
2. Return a **live, usable practice-admin invite link** — not a mock or slug URL
3. Practice admin opens that link → sees summary → **Cognito Hosted UI** sign-in → lands on **`/practice-admin/dashboard`** with their practice data visible

### Live invite link (owner requirement)

The link shown after create **must work end-to-end** when opened in a browser (incognito / different device). It is **not** the fake slug URL from the reference HTML mock (`generateInviteLink` in `newindex.html` builds `https://app.voicestack.com/practice-admin/onboarding/{slug}` — **do not use this pattern**).

**Canonical live URL (server-generated only):**

```
{ONBOARDING_PORTAL_BASE_URL}/invite/{token}
```

Example (local): `http://127.0.0.1:5174/invite/inv_a1b2c3…`

The `{token}` must be the real `onboarding_invites.token` row created in the same transaction as the practice. The SPA must never construct the link client-side.

---

## Reference UI mapping

### Button placement

From `newindex.html`:

| Reference location | Element | React target |
|--------------------|---------|--------------|
| Topbar area (staff views) | Not in global topbar — on **page head** beside Filters/Export | **Primary placement:** extend `Topbar` with optional `actions` slot **before the avatar** |
| Dashboard page head (L894) | `btn btn-primary btn-new-onboarding` | Visible on `/super-admin/dashboard` and `/implementation/dashboard` |
| Pipeline page head (L1147) | Same button | Visible on `/super-admin/pipeline` (when built) |

**Recommended v1 placement:** Add button to **`StaffAppShell` → `Topbar`** top-right (between breadcrumb spacer and avatar), `role`-gated to `super-admin` and `implementation-engineer` only. Matches “top right” request and keeps it available on all staff pages without duplicating per page.

Alternative (closer to mock): page-head only on dashboard — **defer** unless product prefers page-local CTA.

### Modal structure (from `#newOnboardingModal`, L2538–2702)

| Step | UI | Fields |
|------|-----|--------|
| **0 — Practice type** | Two cards: New practice / Existing practice | `practiceType`: `new` \| `existing` |
| **1 — Practice basics** | New: name, location type chips, org type chips, email. Existing: practice dropdown | See payload below |
| **2 — Location intake** | Location name, POC name/email/phone, PMS, integrations textarea, 3 toggles | `locationIntake.*` |
| **Success** | Check icon, invite link + Copy, metadata line | Display **`data.inviteLink` from API** + “Open link” (new tab) + Copy |

**v1 scope (this task):** Implement **`practiceType: new` only**. Hide or disable “Existing practice” card until `POST /practices/{id}/locations` is fully implemented (currently stub).

---

## Live link: what makes it work

For the generated link to be **live** (POC can view their practice-admin page), all of the following must be true:

| # | Requirement | Owner / layer |
|---|-------------|---------------|
| 1 | `inviteLink` built server-side from `config('onboarding.portal_base_url')` + `/invite/` + token | Backend `OnboardingPracticeCreationService` (already) |
| 2 | `ONBOARDING_PORTAL_BASE_URL` matches the SPA origin users open (e.g. `http://127.0.0.1:5174` local) | `.env` both repos |
| 3 | SPA route `/invite/:inviteToken` exists and loads invite metadata | Frontend `InviteLandingPage` (already) |
| 4 | `GET /api/onboarding/public/onboarding/{token}` returns 200 for pending, non-expired token | Backend `PublicOnboardingInviteController` (already) |
| 5 | POC user exists in **Cognito** with email = `locationIntake.pocEmail` | `CsmUserProvisioningService` at create (`noMail: true` — user must exist in pool) |
| 6 | POC has `practice-admin` in `bs_user_roles` + `admin_practice` row | Provisioning at create (already) |
| 7 | Sign-in passes `inviteToken` into OAuth session | `CognitoSignInButton` → `GET …/auth/cognito?inviteToken=` (already) |
| 8 | OAuth callback completes invite + sets `csm_token` cookie + redirects to practice-admin dashboard | `OnboardingPortalLoginCompletionService` (already) |
| 9 | POC signs into Cognito with **same email** as `pocEmail` on invite | Cognito Hosted UI (product) |
| 10 | `GET /auth/me` returns `practice-admin` role + `adminPracticeIds` includes new practice | Backend auth (fixed `adminPractices` timestamps) |
| 11 | SPA renders `/practice-admin/dashboard` (and onboarding pages) | Frontend routes (already) |

### Live link flow (POC browser)

```mermaid
sequenceDiagram
    participant Staff
    participant API
    participant DB
    participant POC as PracticeAdmin_Browser
    participant SPA
    participant Cognito

    Staff->>API: POST /practices/onboarding
    API->>DB: practices, locations, onboarding_invites (token)
    API->>DB: users, bs_user_roles, admin_practice
    API->>Cognito: AdminCreateUser(pocEmail)
    API-->>Staff: inviteLink = {base}/invite/{token}

    Note over POC: Opens link in incognito (live test)
    POC->>SPA: GET /invite/{token}
    SPA->>API: GET /public/onboarding/{token}
    API-->>SPA: practiceName, pocEmail, status pending
    POC->>Cognito: Sign in via Hosted UI (inviteToken in session)
    Cognito->>API: OAuth callback
    API->>DB: invite accepted, admin_practice confirmed
    API-->>SPA: csm_token cookie → redirect /practice-admin/dashboard
    SPA->>API: GET /auth/me
    SPA-->>POC: Practice-admin dashboard visible
```

### Environment config (required for live links)

| Variable | Repo | Purpose |
|----------|------|---------|
| `ONBOARDING_PORTAL_BASE_URL` | Backend | Prefix for `inviteLink` — **must equal SPA URL** |
| `ONBOARDING_LARAVEL_BASE_URL` | Backend | OAuth session host (`:8000` local) |
| `VITE_LARAVEL_BASE_URL` | Frontend | Cognito redirect hits Laravel directly |
| `COGNITO_REDIRECT_URI` | Backend | Must be Laravel callback (`:8000/auth/cognito/callback`) |
| `CSM_DEFAULT_PROVISIONED_PASSWORD` | Backend | Required when Cognito provision runs at create |
| `ONBOARDING_AUTH_DEV_BYPASS` | Backend | If `true`, Cognito user **not** created — link opens but **Hosted UI login fails** unless user exists manually |

**Local live test:** Set `ONBOARDING_AUTH_DEV_BYPASS=false`, ensure Cognito pool has provision path working, use real POC email you can receive OTP for.

### UI rules for live link (modal success step)

| Rule | Why |
|------|-----|
| Show **`response.data.inviteLink` verbatim** | Only server knows correct base URL + token |
| Add **Copy** + **Open link** ( `window.open(inviteLink)` ) | Staff can verify link loads invite page |
| Show **expiry** from `data.expiresAt` | POC knows deadline |
| Show **POC email** reminder | Must match Cognito sign-in email |
| Never call client-side `slugify` / mock URL builders | Reference HTML mock is not live |

### Small fix planned for invite landing (live redirect)

`InviteLandingPage` currently passes `returnTo: /home` to Cognito. For invite flow, change to:

```
returnTo: `${window.location.origin}/practice-admin/dashboard`
```

Backend `OnboardingPortalLoginCompletionService` already resolves role dashboard when returnTo is `/home`, but explicit returnTo avoids extra hop and failed redirects if `auth/me` errors.

---

## End-to-end flow

```mermaid
sequenceDiagram
    participant Staff as SuperAdmin/Implementation
    participant SPA as Vite SPA
    participant API as Laravel /api/onboarding
    participant DB
    participant Cognito
    participant POC as PracticeAdmin

    Staff->>SPA: Click "New onboarding"
    SPA->>SPA: Open modal (steps 0→1→2)
    Staff->>SPA: Fill form + Create
    SPA->>API: POST /practices/onboarding
    API->>DB: practices, locations, onboarding_invites
    API->>DB: users, bs_user_roles, admin_practice
    API->>Cognito: AdminCreateUser (pocEmail, practice-admin)
    API-->>SPA: 201 inviteLink, inviteToken, ids
    SPA->>SPA: Success step — show link + Copy

    POC->>SPA: GET /invite/{token}
    SPA->>API: GET /public/onboarding/{token}
    POC->>Cognito: Sign in (Hosted UI, email OTP)
    Cognito->>API: OAuth callback + invite accept
    API->>DB: admin_practice, invite accepted
    API-->>SPA: csm_token cookie
    SPA->>API: GET /auth/me
    SPA->>POC: /practice-admin/dashboard
```

---

## Proposed approach

### Frontend (new work)

1. **`Topbar` / `StaffAppShell`** — Add optional `headerActions` prop; render **“New onboarding”** `Button` (primary, sm) top-right for staff roles.
2. **`NewOnboardingModal`** (new organism) — Port modal from reference:
   - Step pills: Practice type → Practice basics → Location intake → Invite link
   - Use `@voicestack/component-library` (`Button`, `Modal` if available, or custom overlay matching reference)
   - Client-side validation mirroring `validateOnboardingStep1/2` in reference JS
3. **`createPracticeOnboarding` API** — `POST /api/onboarding/practices/onboarding` in new `src/api/practiceOnboarding.ts`
4. **Wire submit** — Map form → API payload; on success show **`data.inviteLink`** only (server URL); Copy + Open link
5. **Error handling** — Show API `message` on 422/500; keep modal open on failure
6. **Invite landing tweak** — `InviteLandingPage` Cognito `returnTo` → `/practice-admin/dashboard` for live POC landing

### Backend (extend existing — mostly done)

`OnboardingPracticeCreationService` + `OnboardingPracticeController@create` **already implement** core flow. Extend to persist **location intake fields** currently validated but dropped.

### Out of scope (this task)

- Existing-practice / add-location modal path (`POST /practices/{id}/locations` stub)
- Email delivery of invite link (API returns link; staff copies manually — matches reference success step)
- Full accounts/pipeline pages
- Custom OTP / SPA login forms

---

## Database: tables and fields

### Tables written on **new practice** create (required)

| Table | When | Fields populated (v1) |
|-------|------|---------------------|
| **`practices`** | Create | `uuid`, `name`, `email`, `location_type`, `organization_type`, `onboarding_status` = `awaiting_intake` |
| **`locations`** | Create | `uuid`, `practice_id`, `location_name`, `location`, `short_name`, `onboarding_stage` = `Intake`, `stage_index` = 1 |
| **`onboarding_invites`** | Create | `token`, `practice_id`, `location_id`, `poc_email`, `poc_name`, `status` = pending, `expires_at` |
| **`users`** | Provision POC | `name`, `username`, `email`, `uuid` (via `CsmUserProvisioningService`) |
| **`bs_user_roles`** | Provision POC | `user_id`, `role_id` for `practice-admin` |
| **`admin_practice`** | Provision POC | `user_id`, `practice_id` |

### Tables to extend in v1 (intake fields from modal — **gap today**)

| Table | Fields | Source from modal |
|-------|--------|-------------------|
| **`locations`** | `existing_provider` | `locationIntake.pmsProvider` |
| **`locations`** | `from_carrier` or notes column | Optional: store integrations summary in `existing_integrations` **if column added**, or defer to intake step 1 |
| **`device_details`** | Seed 1–2 rows | From `hasDeskphones`, `softphonesOnly` toggles (status labels) |
| **`porting_summary_items`** | Seed 1 row | From `requiresPorting` toggle |

**Recommendation:** Add migration `location_intake_snapshots` **OR** extend `locations` with nullable columns:

```sql
-- Option A (minimal): add to locations
poc_phone, pms_provider, existing_integrations,
has_deskphones, softphones_only, requires_porting
```

Option A keeps create flow self-contained without a separate intake table. Align column names with API camelCase → snake mapping in service.

### Tables **not** filled at create (filled later by practice admin)

| Table | When |
|-------|------|
| `call_flow_details`, `porting_events` (full timeline) | Practice-admin 8-step intake |
| `phone_details`, `agent_details`, documents | Intake steps 2–7 |

---

## API contract (already exists)

### `POST /api/onboarding/practices/onboarding`

**Auth:** Staff with `super-admin` or `implementation-engineer` (verify middleware on route).

**Request** (matches spec + controller validation):

```json
{
  "practiceType": "new",
  "practiceName": "Bayside Family Dental",
  "locationType": "single",
  "organizationType": "non-dso",
  "email": "admin@practice.com",
  "locationName": "San Diego — Harbor Blvd",
  "locationIntake": {
    "pocName": "Dr. Reyes",
    "pocEmail": "poc@practice.com",
    "pocPhone": "+16195550100",
    "pmsProvider": "Dentrix",
    "existingIntegrations": "Weave, RingCentral",
    "hasDeskphones": true,
    "softphonesOnly": false,
    "requiresPorting": true
  }
}
```

**Response `201`:**

```json
{
  "message": "Practice onboarding created successfully.",
  "data": {
    "practiceId": 29,
    "locationId": 45,
    "onboardingStatus": "awaiting_intake",
    "inviteToken": "inv_…",
    "inviteLink": "http://127.0.0.1:5174/invite/inv_…",
    "expiresAt": "2026-07-22T00:00:00Z"
  }
}
```

### Downstream (already wired — no new work unless broken)

| Step | Endpoint |
|------|----------|
| Invite preview | `GET /api/onboarding/public/onboarding/{token}` |
| Cognito login | `GET /api/onboarding/auth/cognito?inviteToken=…` |
| OAuth callback | Laravel `/auth/cognito/callback` → `portal-auth-callback` |
| Session | `GET /api/onboarding/auth/me` |
| Practice-admin UI | SPA `/practice-admin/*` |

---

## Files to change

### Frontend (vite)

| File | Change |
|------|--------|
| `src/components/organisms/Topbar.tsx` | Add `actions?: ReactNode` slot before avatar |
| `src/components/templates/StaffAppShell.tsx` | Pass “New onboarding” button for staff roles; open modal state |
| `src/components/organisms/NewOnboardingModal.tsx` | **New** — 4-step modal per reference UI |
| `src/components/organisms/index.ts` | Export modal |
| `src/api/practiceOnboarding.ts` | **New** — `createPracticeOnboarding()`, optional `fetchOnboardingOptions()` |
| `src/types/api/practiceOnboarding.ts` | **New** — request/response types |
| `src/components/molecules/ChipGroup.tsx` | **New** (optional) — location type / org type chips |
| `src/components/molecules/ToggleRow.tsx` | **New** (optional) — deskphones / softphones / porting rows |
| `src/components/pages/InviteLandingPage.tsx` | Fix `returnTo` for Cognito → `/practice-admin/dashboard` |

### Backend (CSIQ-CSM)

| File | Change |
|------|--------|
| `app/Services/Onboarding/OnboardingPracticeCreationService.php` | Persist `locationIntake` fields to `locations` (+ optional device/porting seeds) |
| `database/migrations/2026_06_24_*_add_location_intake_columns.php` | **New** — intake columns on `locations` (if not using JSON column) |
| `app/Models/Location.php` | Add fillable/casts for new columns |
| `tests/Feature/Api/Onboarding/OnboardingPracticeCreationTest.php` | Integration test: create → DB token → public show 200 → `inviteLink` pattern |
| `tests/Feature/Api/Onboarding/OnboardingInviteLiveLinkTest.php` | **New** — create + public show with real token (optional) |
| `routes/onboarding.php` | Confirm auth middleware on `POST practices/onboarding` |

**Reuse as-is:** `OnboardingPracticeController`, `OnboardingInviteService`, `CognitoSignInButton`, `PublicOnboardingInviteController`

---

## UI component breakdown (from reference)

```
Topbar
├── Breadcrumbs (left)
├── flex-1 spacer
├── [NEW] Button "New onboarding" (primary, + icon)
└── Avatar (right)

NewOnboardingModal
├── Head: title + subtitle + close
├── Step pills (4)
├── Body
│   ├── Step 0: practice type cards
│   ├── Step 1: practice name, chips, email
│   ├── Step 2: location + POC + PMS + toggles
│   └── Success: invite link box + copy
└── Footer: Back | Cancel | Continue / Create
```

Copy button text from reference: **“Create & generate link”** on final step (step 2).

---

## Test plan

| # | Test | Expected |
|---|------|----------|
| 1 | Super-admin sees button; practice-admin does not | Role gating |
| 2 | Modal step navigation + validation | Cannot advance without required fields |
| 3 | Submit new practice | `201`, success step shows **`data.inviteLink` from API** |
| 4 | **Live link — open in incognito** | Invite page loads practice name + POC email; no 404/410 |
| 5 | **Live link — public API** | `GET /public/onboarding/{token}` 200 while pending |
| 6 | DB assertions | Rows in `practices`, `locations`, `onboarding_invites`, `users`, `admin_practice` |
| 7 | Cognito provision | User in pool with `pocEmail` (or documented dev bypass limitation) |
| 8 | **Live link — POC Cognito login** | Lands on `/practice-admin/dashboard`; practice name/context visible |
| 9 | **Live link — auth/me** | `practice-admin` role + `adminPracticeIds` contains new `practiceId` |
| 10 | Copy invite link | Clipboard equals server `inviteLink` exactly |
| 11 | Open link button | New tab loads same invite page as pasted URL |
| 12 | Wrong email on Cognito | Callback shows `auth_error`; invite stays pending |

### Live link acceptance (definition of done)

Staff completes modal → copies link → opens in **incognito** → sees invite summary → signs in with **POC email** via Cognito → **practice-admin dashboard loads without blank screen or redirect loop**.

---

## Validation plan

```bash
# Frontend
cd /home/vivekviswanath/vite
npm install
npm run build

# Backend
cd /home/vivekviswanath/vk/CSIQ-CSM
composer install
php artisan migrate
php artisan test --filter=OnboardingPracticeCreation
php artisan test --filter=PublicOnboardingInvite
./vendor/bin/pint --test
```

Manual **live link** smoke (required before merge):

1. Set `ONBOARDING_PORTAL_BASE_URL=http://127.0.0.1:5174` and Cognito provision enabled
2. Super-admin → New onboarding → create with real test POC email
3. Copy `inviteLink` from success step
4. Incognito → paste link → Sign in with Cognito using **same POC email**
5. Confirm `/practice-admin/dashboard` renders (not blank, not stuck on `/home`)

---

## Rollback notes

| Risk | Mitigation |
|------|------------|
| Migration adds columns to `locations` | Reversible migration; nullable columns |
| Partial Cognito provision after DB insert | Service already throws; transaction covers DB; document manual cleanup if Cognito fails mid-flight |
| Wrong POC email on invite | Staff must re-create or add admin UI to regenerate invite (out of scope) |

---

## Open blockers

1. **`practice-admin` role** must exist in `bs_roles` — verify seeder/migration before live E2E
2. **`POST /practices/{id}/locations`** is stub — defer “Existing practice” path
3. **Location intake fields** not persisted today — backend extension required for “all necessary fields”
4. **`CSM_DEFAULT_PROVISIONED_PASSWORD`** / Cognito env must be set — **without Cognito user, link opens but login is not live**
5. **`ONBOARDING_AUTH_DEV_BYPASS=true`** — invite page works but Hosted UI login may fail; disable for live link validation
6. **`ONBOARDING_PORTAL_BASE_URL` mismatch** — link points to wrong host → invite page 404 (common local misconfig)
7. **Component library Modal** — confirm `@voicestack/component-library` has Dialog/Modal; else build overlay from reference CSS patterns
8. **Reference HTML mock URLs** — implementers must not port `generateInviteLink()` slug logic; use API `inviteLink` only

---

## Approval

Review UI placement (topbar vs page-head), v1 scope (new practice only), and DB column approach. Approve before implementation.

**Do not implement in this `/orbit-plan` step.**
