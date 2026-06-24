# Implementation Plan: Invite Link → Practice-Admin Cognito Login

**Task ID:** `practice-admin-invite-otp-auth` (phase: invite redirect + POC login)  
**Size:** Medium  
**Repos:** `Practice_Onboarding` (frontend) + `CSIQ-CSM` (backend)  
**Status:** Plan only — **wait for approval before `/orbit-implement`**

**Owner auth rule (canonical):**

| Persona | Sign-in surface | Second factor | Must NOT use |
|---------|-----------------|---------------|--------------|
| **Super-admin / implementation (staff)** | AWS Cognito **Hosted UI** | **RFA to phone** | Email OTP as primary staff challenge |
| **Practice-admin (POC)** | AWS Cognito **Hosted UI** | **Email OTP** | RFA / SMS MFA / authenticator app / custom SPA OTP forms |

> Practice admin **must** use AWS Cognito — the same Hosted UI entry point as staff — but the **challenge after email entry must be email OTP, not RFA**. Role branching happens in Cognito (by group / pool config) after the user enters their email on the official Cognito page.

**Builds on:** [`discovery.md`](./discovery.md), [`plan-new-onboarding-button.md`](./plan-new-onboarding-button.md)

---

## Auth persona matrix (owner requirement)

Both personas share one OAuth client and one callback (`GET /auth/cognito/callback`). They diverge **only** in Cognito challenge type after email is entered on the Hosted UI.

```mermaid
flowchart TD
    A[User opens Cognito Hosted UI] --> B[Enter email on official Cognito page]
    B --> C{Email in bs_csm_users?}
    C -->|No| X[Reject — not provisioned]
    C -->|Yes| D{Primary RBAC role}
    D -->|super-admin or implementation-engineer| E[RFA challenge to phone]
    D -->|practice-admin| F[Email OTP challenge]
    E --> G[OAuth callback → staff dashboard]
    F --> H[OAuth callback → /practice-admin/dashboard]
```

### What the application owns

| Layer | Staff (RFA) | Practice-admin (email OTP) |
|-------|-------------|----------------------------|
| **Frontend** | `redirectToCognitoLogin({ returnTo: /home })` | `CognitoSignInButton` on `/invite/:token` with `inviteToken` + `returnTo: /practice-admin/dashboard` |
| **Backend entry** | `GET /api/onboarding/auth/cognito` | Same endpoint — `inviteToken` stored in session |
| **Provisioning** | Seeded staff user + Cognito group `super-admin` / `implementation-engineer` | `CsmUserProvisioningService` at practice create → group `practice-admin` |
| **Post-login** | `OnboardingPortalLoginCompletionService` → `/super-admin/dashboard` or `/implementation/dashboard` | Same service — **force** `/practice-admin/dashboard` when invite flow |
| **Challenge type (OTP vs RFA)** | **Not in Laravel/React** — Cognito user pool | **Not in Laravel/React** — Cognito user pool |

### What the application must NOT build

| Anti-pattern | Status | Action in this phase |
|--------------|--------|----------------------|
| Custom React email + OTP input forms | Exists in older molecules | **Do not use** for practice-admin; remove or leave unreachable |
| `POST /auth/otp/request` + `POST /auth/otp/verify` (`PracticeAdminCognitoOtpService`) | Deprecated (410) | Keep 410; **do not** revive as primary login |
| Server `InitiateAuth` with `EMAIL_OTP` from SPA | Wrong — bypasses Hosted UI | Out of scope / remove in cleanup phase |
| Practice-admin RFA / SMS MFA | Wrong for POC persona | Block via Cognito group policy (infra) |
| Separate login URL for practice-admin | Wrong | Single Hosted UI; role decides challenge |

---

## Problem statement

Staff can create a practice and copy a **live invite link** (`{ONBOARDING_PORTAL_BASE_URL}/invite/{token}`), but when the practice admin uses that link they end up on the **super-admin** dashboard instead of **`/practice-admin/dashboard`**.

The invite link URL itself is correct. The failure is in **session/role routing** after Cognito login (and when opening the link while already signed in as staff).

---

## Expected end-to-end flow

```mermaid
sequenceDiagram
    participant Staff
    participant SPA
    participant API
    participant Cognito
    participant POC as PracticeAdmin

    Staff->>API: POST /practices/onboarding (POC email ≠ staff email)
    API-->>Staff: inviteLink = /invite/{token}

    Note over POC: Incognito / clean session
    POC->>SPA: GET /invite/{token}
    SPA->>API: GET /public/onboarding/{token}
    SPA-->>POC: Practice summary + "Sign in with Cognito"

    POC->>API: GET /api/onboarding/auth/cognito?inviteToken=&returnTo=/practice-admin/dashboard
    API->>Cognito: Hosted UI (email → email OTP challenge)
    Cognito->>API: OAuth callback
    API->>API: completePendingInviteForUser
    API-->>SPA: csm_token cookie + redirect /practice-admin/dashboard
    SPA->>API: GET /auth/me
    SPA-->>POC: Practice-admin dashboard (not super-admin)
```

---

## Root-cause analysis

| # | Cause | Symptom |
|---|--------|---------|
| 1 | **`InviteLandingPage` auto-redirect** — if `isAuthenticated`, calls `resolvePortalRole()` which prefers **super-admin** over practice-admin | Staff clicks “Open link” while logged in → lands on `/super-admin/dashboard` without seeing invite |
| 2 | **`RoleProtectedRoute`** — user with super-admin role visiting `/practice-admin/*` is redirected to super-admin dashboard | Even if OAuth callback sends to `/practice-admin/dashboard`, wrong role bounces user away |
| 3 | **Same email for staff + POC** | Provisioning fails or user retains super-admin role; Cognito login resolves as staff |
| 4 | **OAuth callback `roles()->sync()` from Cognito JWT groups** | If JWT carries staff groups, DB roles overwritten away from practice-admin |
| 5 | **`resolveReturnTo` fallback to `/home`** when session `returnTo` lost | `/home` → `PortalHomePage` → role priority picks super-admin |
| 6 | **Invite OAuth context not forcing practice-admin destination** | Backend honors generic role dashboard instead of invite-scoped redirect |
| 7 | **Cognito pool not configured for email OTP (practice-admin)** | Hosted UI may show wrong challenge (MFA/RFA) or fail login — infra blocker |

---

## Proposed approach

### Phase A — Frontend: invite page must not hijack staff sessions

**File:** `src/components/pages/InviteLandingPage.tsx`

| Change | Detail |
|--------|--------|
| Remove blind authenticated redirect | Delete/replace `useEffect` that navigates to `dashboardPathForRole(resolvePortalRole(...))` for any logged-in user |
| Email-aware handling | If authenticated and `user.email === invite.pocEmail` → navigate to `/practice-admin/dashboard` |
| Staff session guard | If authenticated and email **≠** `pocEmail` → show banner: *“You are signed in as {email}. Sign out and sign in as {pocEmail} to access this practice.”* + **Sign out** button (`redirectToCognitoLogout` or clear session then reload invite) |
| Keep Cognito CTA | `CognitoSignInButton` with `inviteToken` + `returnTo: ${origin}/practice-admin/dashboard` (already correct) |
| No auto Cognito redirect | Do not call `redirectToCognitoLogin` on mount — POC must click sign-in after reading summary |

**Optional UX (modal success step):** `NewOnboardingModal` success copy — *“Test this link in an incognito window using the POC email below.”*

---

### Phase B — Backend: invite OAuth always lands on practice-admin

**File:** `app/Services/Onboarding/OnboardingPortalLoginCompletionService.php`

| Change | Detail |
|--------|--------|
| Invite-scoped redirect | After successful login, if `inviteToken` was in session (even after `completePendingInviteForUser`), set `$returnTo = {portal_base}/practice-admin/dashboard` — **do not** use `dashboardUrlForUser()` role priority |
| Preserve explicit `returnTo` | If session `returnTo` path starts with `/practice-admin`, keep it |
| Email mismatch | If invite completion throws `AuthorizationException` (wrong email), redirect to invite URL with `auth_error` (not `/home`) |

**File:** `app/Http/Controllers/Csm/CsmCognitoAuthController.php`

| Change | Detail |
|--------|--------|
| Invite-aware role sync | When `onboarding.invite_token` in session: **do not** `roles()->sync()` from Cognito groups if that would remove `practice-admin` or add staff roles; prefer DB practice-admin assignment from provisioning |
| Alternative (stricter) | When invite token present, skip JWT group sync entirely; trust pre-provisioned `bs_user_roles` |

---

### Phase C — Frontend: role guard safety for invite return

**File:** `src/components/templates/RoleProtectedRoute.tsx`

| Change | Detail |
|--------|--------|
| Narrow redirect | When navigating to `/practice-admin/*` and user has `practice-admin` role (even if they also have other roles — unlikely for POC), allow access |
| Consider `adminPracticeIds`** | If `auth/me` exposes practice scope, gate practice-admin shell on non-empty `adminPracticeIds` |

**File:** `src/utils/portalRole.ts`

| Change | Detail |
|--------|--------|
| Context-aware resolver (optional) | Add `resolvePortalRoleForPath(pathname, roles)` — on `/practice-admin/*` prefer `practice-admin` if present |

---

### Phase D — Cognito Hosted UI: practice-admin email OTP (not RFA)

**This is the owner-critical requirement:** practice admin uses **AWS Cognito Hosted UI** with **email OTP** after entering email. They must **never** be prompted for RFA to phone, SMS MFA, or authenticator app.

#### D1 — Cognito user pool configuration (infra owner)

| Setting | Staff groups (`super-admin`, `implementation-engineer`) | Practice-admin group (`practice-admin`) |
|---------|----------------------------------------------------------|----------------------------------------|
| Sign-in | Hosted UI / Managed Login | Same Hosted UI |
| After email | **RFA → phone** | **Email OTP** (one-time code to email) |
| MFA method | Phone (SMS/voice) as configured | **Email OTP only** — disable phone MFA on this group |
| User creation | Seeder / admin UI | `AdminCreateUser` at `POST /practices/onboarding` |
| Cognito group | `super-admin` or `implementation-engineer` | `practice-admin` |

**Recommended AWS approach (pick one with infra owner):**

1. **Group-based challenge (preferred)** — Cognito pre-auth or define-auth Lambda reads email → looks up `bs_csm_users` + role → returns `EMAIL_OTP` challenge for `practice-admin`, `SMS_MFA` / custom RFA for staff.
2. **Separate app clients** — Only if Lambda approach is blocked; still same Hosted UI domain, different client IDs per persona (higher maintenance).
3. **Essentials tier email OTP** — Enable Cognito **email OTP** sign-in for the pool; restrict staff users to phone MFA via group overrides so staff never fall through to email-only.

**Verification checklist (manual, incognito):**

- [ ] POC email opens Hosted UI from invite page
- [ ] After entering email, Cognito sends **code to email** (not phone)
- [ ] No authenticator / SMS prompt for practice-admin
- [ ] Staff email on same pool gets **phone RFA** (not email OTP)
- [ ] Successful POC login redirects to `/practice-admin/dashboard`

#### D2 — Backend provisioning alignment

| File | Requirement |
|------|-------------|
| `CsmUserProvisioningService` | `AdminCreateUser` + add to Cognito group `practice-admin` only (no staff groups) |
| `OnboardingPracticeCreationService` | `skipCognito: false` in prod (`ONBOARDING_AUTH_DEV_BYPASS=false`) |
| `config/onboarding.php` | `practice_admin_role` = `practice-admin` matches Cognito group name |

#### D3 — Frontend copy (invite landing)

Update invite sign-in card text to state clearly:

- *“Sign in with AWS Cognito using {pocEmail}. You will receive a **one-time code by email** — not a phone verification.”*

No OTP input fields in the SPA — only the Cognito redirect button.

#### D4 — Deprecate wrong OTP path

| Component | Action |
|-----------|--------|
| `PracticeAdminCognitoOtpService` | Leave in repo but unused; routes return 410 |
| `OnboardingAuthController@requestOtp/verifyOtp` | Keep 410 with message pointing to Hosted UI |
| OTP molecules / `LoginPage` | Ensure not linked from `/invite/*` or `/practice-admin/*` |

**First login:** POC uses Hosted UI with provisioned email → Cognito may show new-password / verify email → **email OTP** challenge → OAuth callback → practice-admin dashboard.

---

## Files to change

### Frontend (`Practice_Onboarding`)

| File | Why |
|------|-----|
| `src/components/pages/InviteLandingPage.tsx` | Fix staff-session hijack; email-aware sign-in/sign-out UX |
| `src/components/templates/RoleProtectedRoute.tsx` | Prevent super-admin bounce when POC has practice-admin role |
| `src/utils/portalRole.ts` | Optional path-aware role resolution for `/practice-admin/*` |
| `src/components/organisms/NewOnboardingModal.tsx` | Incognito / POC email testing hint on success step |
| `src/api/auth.ts` | Optional: `buildCognitoLogoutUrl` return to current invite URL |

### Backend (`CSIQ-CSM`)

| File | Why |
|------|-----|
| `app/Services/Onboarding/OnboardingPortalLoginCompletionService.php` | Force practice-admin redirect when invite flow |
| `app/Http/Controllers/Csm/CsmCognitoAuthController.php` | Invite-aware role sync on callback |
| `app/Services/Onboarding/OnboardingPortalAuthContext.php` | Optional: default `returnTo` to invite page when token present |
| `tests/Feature/Api/Onboarding/OnboardingPortalLoginCompletionTest.php` | **New** — invite callback redirect assertions |
| `tests/Feature/Csm/CsmCognitoAuthCallbackTest.php` | Extend — invite session + practice-admin role preserved |

### Config (both repos — verify, not necessarily commit secrets)

| Variable | Purpose |
|----------|---------|
| `ONBOARDING_PORTAL_BASE_URL=http://127.0.0.1:5174` | Invite link prefix |
| `VITE_LARAVEL_BASE_URL=http://127.0.0.1:8000` | OAuth hits Laravel session |
| `COGNITO_REDIRECT_URI=http://127.0.0.1:8000/auth/cognito/callback` | Callback host |
| `ONBOARDING_AUTH_DEV_BYPASS=false` | Real Cognito user at create |

---

## Test plan

### Automated

| Test | Repo | Assert |
|------|------|--------|
| `OnboardingCognitoAuthRedirectTest` | Backend | Session stores `inviteToken` + `returnTo` |
| **New** `OnboardingPortalLoginCompletionTest` | Backend | After callback with invite context → redirect URL ends with `/practice-admin/dashboard` |
| **New** `CsmCognitoAuthCallbackInviteTest` | Backend | POC user keeps `practice-admin` role; invite marked accepted |
| `npm run build` | Frontend | Typecheck + bundle |

### Manual (definition of done)

1. Super-admin creates practice with POC email **`poc-test@voicestack.com`** (not staff email).
2. Copy **live** `inviteLink` from modal success step.
3. **Incognito window** → open link → see practice summary (not super-admin dashboard).
4. Click **Sign in with Cognito** → **AWS Hosted UI** → enter POC email.
5. Cognito prompts for **email OTP** (code sent to email) — **confirm no phone RFA / SMS MFA** appears.
6. Complete OTP → OAuth callback → land on **`http://127.0.0.1:5174/practice-admin/dashboard`**.
7. `GET /auth/me` shows `practice-admin` role and `adminPracticeIds` includes new practice.
8. **Contrast test:** sign in as super-admin on same pool → must get **phone RFA**, not email OTP.
9. Negative: open invite link in **same browser as super-admin** → sign-out prompt, not auto-redirect to super-admin.

### Cognito auth acceptance criteria (practice-admin)

| Criterion | Pass |
|-----------|------|
| Login surface is Cognito Hosted UI (official AWS page) | Required |
| Challenge after email is **email OTP** | Required |
| **No** RFA to phone for practice-admin | Required |
| **No** custom SPA OTP form | Required |
| Post-login destination is `/practice-admin/dashboard` | Required |

---

## Validation plan (from `orbit.yaml` profile)

```bash
# Frontend (repo root)
npm run build

# Backend (CSIQ-CSM)
php artisan test --filter=Onboarding
php artisan test --filter=CsmCognitoAuth
./vendor/bin/pint --test
```

---

## Rollback / mitigation

| Risk | Mitigation |
|------|------------|
| Invite redirect breaks staff `/home` login | Only override redirect when `inviteToken` was in OAuth session |
| Role sync skip breaks staff Cognito login | Gate invite-aware sync behind `portalAuthContext->isPortalOAuth()` + session invite token |
| Cognito OTP not ready | Document blocker; staff can still create practices; POC login blocked until pool config |

---

## Open blockers

| Blocker | Owner | Notes |
|---------|-------|-------|
| **Cognito pool: practice-admin → email OTP, staff → RFA** | Infra / AWS | **Primary blocker for owner auth rule**; app only routes to Hosted UI |
| Cognito Lambda (define-auth / pre-auth) to branch by DB role | Infra + backend | Needed if single pool cannot split challenges by group alone |
| POC must exist in Cognito (`AdminCreateUser`) | Backend env | `ONBOARDING_AUTH_DEV_BYPASS=false` + valid AWS credentials |
| POC email must differ from staff accounts | Product / QA | Enforced server-side; show clear 422 in modal |
| Multi-role users (staff + practice-admin same email) | Product | **Disallowed** for v1 — separate emails per persona |
| `PracticeAdminCognitoOtpService` InitiateAuth failures in logs | Infra | Confirms wrong path was attempted; Hosted UI is the fix, not more InitiateAuth |

---

## Out of scope (this phase)

- Custom React OTP/login forms
- Email delivery of invite link (staff copies link manually)
- Cognito pre-auth Lambda implementation (document only if pool config insufficient)
- Git push / PR creation (see [`plan.md`](./plan.md) for push scope)

---

## Approval gate

Per `orbit.yaml` → `require_approval_before_edits: formal_only`.  
**Do not implement until this plan is approved.**

After approval, run `/orbit-implement` in this order:

1. **Phase A + B** — invite page + backend redirect (practice-admin dashboard, not super-admin)
2. **Phase C** — role guards
3. **Manual incognito E2E** — confirm redirect fix with existing Cognito config
4. **Phase D** — work with infra owner to enable **email OTP for `practice-admin` group only** (no RFA); verify staff still gets RFA
