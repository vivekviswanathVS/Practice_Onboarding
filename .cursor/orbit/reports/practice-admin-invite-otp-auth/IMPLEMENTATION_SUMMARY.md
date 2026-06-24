# Practice Admin Invite + Cognito Hosted UI — Implementation Summary

**Task ID:** `practice-admin-invite-otp-auth`  
**Date:** 2026-06-24  
**Repos:** Frontend (`/home/vivekviswanath/vite`) · Backend (`/home/vivekviswanath/vk/CSIQ-CSM`)

This document describes what was built, how auth was corrected per owner requirements, and how to run/test the flow locally.

---

## 1. Product goal

Enable end-to-end practice admin onboarding:

1. **Staff** (super-admin or implementation engineer) creates a new practice in the system.
2. A **practice admin** receives an **invite link** for their practice.
3. The practice admin opens the link, sees practice details, and signs in via **AWS Cognito Hosted UI** (official Cognito sign-in page).
4. After login, they access the **VoiceStack onboarding portal** (`/practice-admin/*`) scoped to their practice.

---

## 2. Locked auth rule (owner-approved)

> All authentication happens on **AWS Cognito Managed Login (Hosted UI)** — the official Cognito site. The React SPA does **not** collect email or OTP.

After the user enters their email on Cognito, the system checks the **Laravel DB** role:

| Persona | DB signal | Cognito challenge |
|---------|-----------|-------------------|
| Super-admin | Role in DB | **RFA → phone** |
| Implementation engineer | Role in DB | **RFA → phone** |
| Practice admin | User in DB + `admin_practice` pivot | **Email OTP** |

Challenge routing (RFA vs OTP) is configured in **AWS Cognito**; Laravel handles OAuth callback, session, and invite completion.

---

## 3. End-to-end flow

```mermaid
sequenceDiagram
    participant Staff as SuperAdmin_or_Implementation
    participant Cognito as Cognito_Hosted_UI
    participant API as Laravel_CSI-Q-CSM
    participant DB
    participant Admin as PracticeAdmin
    participant SPA as Vite_SPA_5174

    Staff->>Cognito: Sign in (email → RFA phone)
    Cognito->>API: OAuth callback /auth/cognito/callback
    API->>DB: Session + staff roles

    Staff->>API: POST /api/onboarding/practices/onboarding
    API->>DB: practice + location + onboarding_invites
    API->>Cognito: AdminCreateUser (POC email) + practice-admin group
    API-->>Admin: Invite link emailed

    Admin->>SPA: GET /invite/{token}
    SPA->>API: GET /public/onboarding/{token}
    SPA-->>Admin: Practice summary + Sign in with Cognito
    Admin->>Cognito: Sign in (email → OTP)
    Cognito->>API: OAuth callback
    API->>DB: Complete invite (admin_practice)
    API-->>SPA: csm_token cookie → /practice-admin/dashboard
    SPA->>API: GET /auth/me, locations, my-onboarding
```

---

## 4. What was built (first pass)

Initial implementation wired My Onboarding APIs and a **custom React OTP login** (later superseded).

| Area | Delivered |
|------|-----------|
| My Onboarding API | Locations, session, my-onboarding endpoints + frontend integration |
| Practice creation | `OnboardingPracticeCreationService`, `onboarding_invites` table |
| Public invite API | `GET/POST /public/onboarding/{token}` |
| Auth bootstrap | `AuthContext`, `ProtectedRoute`, `GET /auth/me` onboarding envelope |
| Invite landing | `/invite/:token` route + `InviteSummaryCard` |

**Problem:** Custom `/login` page and `POST /auth/otp/*` bypassed Cognito Hosted UI. Owner corrected this on 2026-06-24.

---

## 5. Auth rework (2026-06-24)

### Removed (incorrect approach)

| Item | Location |
|------|----------|
| Custom login page | `LoginPage.tsx` (deleted) |
| OTP form components | `OtpRequestForm.tsx`, `OtpVerifyForm.tsx` (deleted) |
| Server-side InitiateAuth OTP | `PracticeAdminCognitoOtpService` (unused; endpoints return 410) |
| SPA OTP API calls | `requestOtp()` / `verifyOtp()` removed from `src/api/auth.ts` |

### Added / updated (correct approach)

#### Backend (`CSIQ-CSM`)

| File | Purpose |
|------|---------|
| `app/Http/Controllers/Api/Onboarding/OnboardingCognitoAuthController.php` | Portal OAuth entry + logout |
| `app/Services/Onboarding/OnboardingPortalAuthContext.php` | Session flags: portal mode, return URL, invite token |
| `app/Services/Onboarding/OnboardingPortalLoginCompletionService.php` | Post-login: SPA redirect + cookie, invite completion |
| `routes/onboarding-web.php` | Web routes (session required) for Cognito redirect |
| `app/Providers/RouteServiceProvider.php` | Registers onboarding web routes under `/api/onboarding` |
| `app/Http/Controllers/Csm/CsmCognitoAuthController.php` | Callback uses portal completion service |
| `app/Services/Onboarding/OnboardingPracticeCreationService.php` | Provisions practice-admin in Cognito + DB at create |
| `app/Http/Controllers/Api/Onboarding/OnboardingAuthController.php` | OTP endpoints deprecated (410) |

#### Frontend (`vite`)

| File | Purpose |
|------|---------|
| `src/api/auth.ts` | `buildCognitoLoginUrl()`, `redirectToCognitoLogin()`, `redirectToCognitoLogout()` |
| `src/components/molecules/CognitoSignInButton.tsx` | CTA → Cognito redirect |
| `src/components/pages/InviteLandingPage.tsx` | Practice summary + Cognito sign-in (no OTP forms) |
| `src/components/templates/ProtectedRoute.tsx` | Unauthenticated → Cognito redirect |
| `src/contexts/AuthContext.tsx` | Logout clears session + Cognito logout redirect |
| `src/App.tsx` | `/login` redirects to dashboard (triggers protected Cognito flow) |

---

## 6. API routes reference

### Public (no session)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/onboarding/public/onboarding/{token}` | Invite metadata for landing page |
| `POST` | `/api/onboarding/public/onboarding/{token}/accept` | Accept invite (server-side; not used in SPA login flow) |
| `GET` | `/api/onboarding/auth/cognito` | **Start Cognito Hosted UI login** (web session) |
| `GET` | `/api/onboarding/auth/cognito/logout` | Cognito logout + return to portal |

Query params for `/auth/cognito`:

- `inviteToken` — optional; completed on OAuth callback
- `returnTo` — optional; SPA URL after login (default: `{portal_base_url}/practice-admin/dashboard`)

### Deprecated

| Method | Endpoint | Status |
|--------|----------|--------|
| `POST` | `/api/onboarding/auth/otp/request` | **410 Gone** |
| `POST` | `/api/onboarding/auth/otp/verify` | **410 Gone** |

### Protected (requires `csm_token` cookie)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/onboarding/auth/me` | User, roles, policies, `adminPracticeIds` |
| `POST` | `/api/onboarding/auth/logout` | Clear API session |
| `GET` | `/api/onboarding/practice-admin/locations` | Location dropdown |
| `GET` | `/api/onboarding/practice-admin/my-onboarding` | My Onboarding data |
| `POST` | `/api/onboarding/practices/onboarding` | Staff creates practice + invite |

### Staff OAuth (unchanged)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/auth/cognito` | Staff Cognito redirect |
| `GET` | `/auth/cognito/callback` | Shared OAuth callback (staff blade or SPA redirect) |

---

## 7. Frontend routes

| Route | Access | Behavior |
|-------|--------|----------|
| `/invite/:inviteToken` | Public | Practice summary + **Sign in with Cognito** |
| `/practice-admin/*` | Protected | App shell; redirects to Cognito if unauthenticated |
| `/login` | Redirect | → `/practice-admin/dashboard` (triggers Cognito if needed) |

---

## 8. Configuration

### Backend `.env` (CSIQ-CSM)

```env
# Cognito (required for Hosted UI)
COGNITO_DOMAIN=https://your-pool.auth.region.amazoncognito.com
COGNITO_CLIENT_ID=...
COGNITO_REDIRECT_URI=http://127.0.0.1:8000/auth/cognito/callback

# Onboarding portal
ONBOARDING_PORTAL_BASE_URL=http://127.0.0.1:5174
CSM_DEFAULT_PROVISIONED_PASSWORD=...   # required for AdminCreateUser at practice create

# Optional local dev — skip Cognito user creation at practice create only
ONBOARDING_AUTH_DEV_BYPASS=false
```

### Frontend `.env` (vite)

```env
VITE_API_BASE_URL=/api/onboarding
```

Vite proxies `/api` → Laravel `:8000`, so cookies set on callback work for same-origin API calls from `:5174`.

---

## 9. Local dev quick start

```bash
# Backend
cd /home/vivekviswanath/vk/CSIQ-CSM
php artisan migrate
php artisan db:seed --class=PracticeAdminOnboardingSeeder
php artisan serve   # :8000

# Frontend
cd /home/vivekviswanath/vite
npm run dev         # :5174
```

**Manual test path:**

1. Open `http://127.0.0.1:5174/invite/{token}` or any `/practice-admin/*` route.
2. Click **Sign in with Cognito** (or get redirected automatically).
3. Complete sign-in on Cognito’s official page (email → OTP for practice admin).
4. Land on `/practice-admin/dashboard` with session cookie set.

---

## 10. Tests and validation

### Backend (PHPUnit)

```bash
cd /home/vivekviswanath/vk/CSIQ-CSM
php artisan test --filter='OnboardingCognitoAuthRedirectTest|OnboardingPracticeCreationTest|PublicOnboardingInviteTest|OnboardingAuthMeTest|PracticeAdminMyOnboardingTest'
```

**10 onboarding feature tests pass**, including:

- Cognito redirect stores portal session + invite token
- Deprecated OTP endpoints return 410
- Practice creation, public invite, auth/me envelope

### Frontend

```bash
cd /home/vivekviswanath/vite
npm run lint
npm run build
```

Both pass (2 pre-existing `react-refresh` warnings in context files).

---

## 11. Documentation updated

| File | Contents |
|------|----------|
| `PROJECT_CONTEXT.md` | Canonical auth flow, sequence diagrams, implementation status |
| `.cursor/orbit/generated/auth-cognito-backend.md` | Backend auth map for Cognito Hosted UI |
| `.cursor/orbit/reports/practice-admin-invite-otp-auth/discovery.md` | Discovery + owner correction |
| `.cursor/orbit/reports/practice-admin-invite-otp-auth/plan.md` | Plan (superseded OTP section retained for reference) |
| `.cursor/orbit/reports/practice-admin-invite-otp-auth/implementation-notes.md` | Short implementation log |

---

## 12. Known dependencies / blockers

1. **AWS Cognito pool** must support Managed Login / Hosted UI with **email OTP** for practice admins and **RFA/SMS** for staff. This is configured in AWS, not in this codebase.
2. **Callback URL** must be registered in Cognito app client: `http://127.0.0.1:8000/auth/cognito/callback` (and production equivalent).
3. **Practice admin must exist in DB** before Cognito login succeeds — provisioning happens at `POST /practices/onboarding`.
4. **Staff create-practice UI** in React is deferred; API is wired and testable via PHPUnit/Postman.

---

## 13. Suggested next steps

- Run `/orbit-finish` for formal validation handoff.
- Confirm Cognito pool challenge routing (RFA vs email OTP) in AWS console.
- Build super-admin “New onboarding” modal UI (consumes existing create API).
- E2E test with real Cognito pool in a staging environment.

---

*Generated as implementation handoff for task `practice-admin-invite-otp-auth`.*
