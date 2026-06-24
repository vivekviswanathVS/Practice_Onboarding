# Orbit Plans: Practice Admin Invite + Cognito Auth

**Task ID:** `practice-admin-invite-otp-auth`

| Document | Scope |
|----------|--------|
| **This file (`plan.md`)** | Index of phase plans |
| [`plan-invite-practice-admin-login.md`](./plan-invite-practice-admin-login.md) | **Active:** Invite link → Cognito OTP → practice-admin dashboard (not super-admin) |
| [`plan-new-onboarding-button.md`](./plan-new-onboarding-button.md) | New onboarding modal + live invite link generation |
| Below | Git push scope (earlier phase) |

---

## Active phase: invite → practice-admin login (summary)

**Problem:** Live invite link opens correctly, but after Cognito sign-in the user lands on **super-admin** instead of **`/practice-admin/dashboard`**.

**Fix focus:**
1. Stop `InviteLandingPage` from redirecting authenticated staff to super-admin
2. Backend OAuth callback: when `inviteToken` in session → **force** `/practice-admin/dashboard`
3. Invite-aware Cognito callback role sync (preserve practice-admin)
4. **Practice-admin auth:** AWS Cognito Hosted UI → **email OTP** (not RFA, not custom SPA OTP forms)
5. **Staff auth:** same Hosted UI → **RFA to phone** (unchanged)

Full plan: [`plan-invite-practice-admin-login.md`](./plan-invite-practice-admin-login.md)

**Status:** Plan only — wait for approval before `/orbit-implement`.

---

# Git Push Plan: Super Admin Login + Onboarding/Auth APIs

**Task ID:** `practice-admin-invite-otp-auth`  
**Size:** Medium (scoped push across two repos)  
**Repos:** `Practice_Onboarding` (frontend) + `CSIQ-CSM` (backend)  
**Status:** Plan only — **do not push until validated and approved**

---

## Goal

Push **only** the files required for:

1. **Super-admin (and staff) Cognito Hosted UI login** with role-based redirect to `/super-admin/*`, `/implementation/*`
2. **Practice onboarding + login APIs** (`/api/onboarding/*`, OAuth callback, invite flow, `auth/me`)
3. **Frontend wiring** for auth session, role routing, invite landing, and post-login shells

Exclude unrelated tooling, secrets, and work-in-progress UI that is not part of auth/onboarding.

---

## Proposed approach

| Step | Action |
|------|--------|
| 1 | **Unstage secrets immediately** — backend has `.env CSIQ-CSM` staged; never commit |
| 2 | **Two PRs** — one per repo (`Practice_Onboarding`, `CSIQ-CSM`) with linked descriptions |
| 3 | **Stage by path groups** below — use `git add <paths>` not `git add .` |
| 4 | **Run validation** (commands in profile) before push |
| 5 | **Push to feature branches** — e.g. `feature/onboarding-cognito-auth` on each remote |

### Commit message suggestion (both repos)

```
Add Cognito Hosted UI auth and onboarding portal APIs

Wire super-admin/implementation/practice-admin role routing, OAuth callback,
practice creation + invite APIs, and frontend auth shell.
```

---

## Frontend repo — files to push

**Remote:** `git@github.com:vivekviswanathVS/Practice_Onboarding.git`

### A. Auth + Cognito login (required)

| File | Why |
|------|-----|
| `src/api/auth.ts` | Cognito redirect URLs, `fetchAuthMe`, logout |
| `src/api/client.ts` | API client with credentials/cookie support for `csm_token` |
| `src/contexts/AuthContext.tsx` | Session bootstrap via `GET /auth/me` |
| `src/components/templates/ProtectedRoute.tsx` | Redirect unauthenticated users to Cognito |
| `src/components/templates/RoleProtectedRoute.tsx` | Role-gated routes per persona |
| `src/components/pages/PortalHomePage.tsx` | Post-login role resolver (`/home` → dashboard) |
| `src/utils/portalRole.ts` | Role priority: super-admin > implementation > practice-admin |
| `src/types/api/auth.ts` | Auth/me response types |
| `src/types/api/onboardingEnvelope.ts` | Shared API envelope types |
| `src/components/molecules/CognitoSignInButton.tsx` | Invite landing → Cognito CTA |
| `.env.example` | Documents `VITE_API_BASE_URL`, `VITE_LARAVEL_BASE_URL` for OAuth |

### B. Super-admin + implementation login shells (required)

| File | Why |
|------|-----|
| `src/App.tsx` | Role-based route tree (`/super-admin/*`, `/implementation/*`, `/practice-admin/*`) |
| `src/main.tsx` | App bootstrap (AuthProvider, router) |
| `src/components/templates/StaffAppShell.tsx` | Staff layout wrapper |
| `src/components/organisms/StaffSidebar.tsx` | Super-admin / implementation nav |
| `src/components/organisms/Topbar.tsx` | Shared top bar + logout |
| `src/components/pages/SuperAdminDashboardPage.tsx` | Super-admin landing after login |
| `src/components/pages/ImplementationDashboardPage.tsx` | Implementation landing after login |
| `src/components/pages/PlaceholderPage.tsx` | Placeholder routes until full UI |
| `src/components/templates/index.ts` | Barrel exports for shells/routes |
| `src/components/pages/index.ts` | Barrel exports for pages |

### C. Practice onboarding + invite login flow (required)

| File | Why |
|------|-----|
| `src/api/publicInvite.ts` | `GET /public/onboarding/{token}` for invite landing |
| `src/api/practiceAdmin.ts` | Practice-admin onboarding API client |
| `src/api/mappers/myOnboardingMapper.ts` | Maps API → UI for practice details |
| `src/components/pages/InviteLandingPage.tsx` | Invite URL → practice summary + Cognito sign-in |
| `src/components/organisms/InviteSummaryCard.tsx` | Practice summary on invite page |
| `src/contexts/LocationContext.tsx` | Location scope for practice-admin views |
| `src/hooks/useMyOnboarding.ts` | Practice-admin onboarding data hook |
| `src/types/api/practiceAdmin.ts` | Practice-admin API types |
| `src/types/myOnboarding.ts` | UI model types |

### D. Practice-admin post-login UI (required for full onboarding story)

| File | Why |
|------|-----|
| `src/components/templates/AppShell.tsx` | Practice-admin shell |
| `src/components/organisms/Sidebar.tsx` | Practice-admin navigation |
| `src/components/pages/DashboardPage.tsx` | Practice-admin dashboard |
| `src/components/pages/MyOnboardingPage.tsx` | Practice details onboarding UI |
| `src/components/organisms/MyOnboardingOverview.tsx` | Overview cards |
| `src/components/organisms/AccountSnapshotCard.tsx` | Account snapshot |
| `src/components/organisms/CallFlowCard.tsx` | Call flow section |
| `src/components/organisms/DevicesStatusCard.tsx` | Devices status |
| `src/components/organisms/PortingStatusCard.tsx` | Porting status |
| `src/components/organisms/PortingTimelineCard.tsx` | Porting timeline |
| `src/components/molecules/*` | Shared UI molecules used by onboarding pages |
| `src/components/organisms/index.ts` | Barrel exports |
| `src/components/molecules/index.ts` | Barrel exports |
| `src/components/atoms/index.ts` | Barrel exports |
| `src/utils/statusBadge.ts` | Status badge helper for onboarding UI |

### E. App infrastructure (required)

| File | Why |
|------|-----|
| `package.json` | Dependencies for portal |
| `package-lock.json` | Lockfile |
| `vite.config.ts` | Dev proxy to Laravel `/api/onboarding` |
| `.npmrc` | Registry config if needed for `@voicestack/component-library` |
| `src/styles/index.css` | App styles (replaces deleted `globals.css` / `tokens.css`) |

### F. Deletions (required — part of auth refactor)

| File | Why |
|------|-----|
| `src/components/templates/AppLayout.tsx` | Removed — replaced by role-specific shells |
| `src/laravel-main.tsx` | Removed — standalone SPA entry |
| `src/styles/globals.css` | Removed — consolidated into `index.css` |
| `src/styles/tokens.css` | Removed — consolidated into `index.css` |

### G. Optional / team decision

| File | Why include | Why skip |
|------|-------------|----------|
| `PROJECT_CONTEXT.md` | Onboarding architecture reference for reviewers | Not runtime code |
| `AGENTS.md` | Agent instructions | IDE-only |
| `.cursor/**` | Orbit workflow artifacts | Not product code; clutters PR |

**Recommendation:** Include `PROJECT_CONTEXT.md` + `.env.example` in the frontend PR. Exclude `.cursor/` and `AGENTS.md` unless the team wants them in repo.

---

## Backend repo — files to push

**Remote:** `git@github.com:vivekviswanathVS/CSIQ-CSM.git` (or `practice-onboarding2` if coordinating with that fork)

### A. Auth + Cognito OAuth (required)

| File | Why |
|------|-----|
| `app/Http/Controllers/Api/Onboarding/OnboardingAuthController.php` | `GET /auth/me`, logout, deprecated OTP endpoints |
| `app/Http/Controllers/Api/Onboarding/OnboardingCognitoAuthController.php` | `GET /auth/cognito` redirect + logout |
| `app/Http/Controllers/Csm/CsmCognitoAuthController.php` | OAuth callback extended for onboarding portal |
| `app/Services/Onboarding/OnboardingPortalAuthContext.php` | OAuth state: returnTo, inviteToken |
| `app/Services/Onboarding/OnboardingPortalLoginCompletionService.php` | Post-login cookie + role dashboard redirect |
| `app/Services/Onboarding/OnboardingSessionService.php` | Session helpers for portal OAuth |
| `resources/views/onboarding/portal-auth-callback.blade.php` | Sets `csm_token` cookie → SPA redirect |
| `routes/onboarding-web.php` | Web routes for Cognito redirect (session) |
| `config/onboarding.php` | `portal_base_url`, Cognito portal config |

### B. Onboarding + practice creation APIs (required)

| File | Why |
|------|-----|
| `routes/onboarding.php` | Full `/api/onboarding/*` route map |
| `app/Providers/RouteServiceProvider.php` | Registers onboarding routes |
| `app/Http/Controllers/Api/Onboarding/Concerns/RespondsWithOnboardingEnvelope.php` | Standard API envelope |
| `app/Http/Controllers/Api/Onboarding/OnboardingPracticeController.php` | `POST /practices/onboarding` — create practice + invite |
| `app/Http/Controllers/Api/Onboarding/PublicOnboardingInviteController.php` | Public invite show/accept |
| `app/Http/Controllers/Api/Onboarding/SuperAdminOnboardingController.php` | Super-admin onboarding endpoints |
| `app/Http/Controllers/Api/Onboarding/SuperAdminPortalController.php` | Super-admin portal endpoints |
| `app/Http/Controllers/Api/Onboarding/ImplementationOnboardingController.php` | Implementation endpoints |
| `app/Http/Controllers/Api/Onboarding/PracticeAdminOnboardingController.php` | Practice-admin `my-onboarding` etc. |
| `app/Http/Controllers/Api/Onboarding/OnboardingSharedController.php` | Shared lookups |
| `app/Http/Controllers/Api/Onboarding/OnboardingIntakeController.php` | Intake form API |
| `app/Http/Controllers/Api/Onboarding/OnboardingLocationDetailController.php` | Location detail tabs |
| `app/Services/Onboarding/OnboardingPracticeCreationService.php` | DB + Cognito provision at create |
| `app/Services/Onboarding/OnboardingInviteService.php` | Invite token lifecycle |
| `app/Services/Onboarding/PracticeAdminOnboardingService.php` | Practice-admin onboarding reads |
| `app/Contracts/Repositories/Onboarding/PracticeAdminOnboardingRepositoryInterface.php` | Repository contract |
| `app/Repositories/Onboarding/EloquentPracticeAdminOnboardingRepository.php` | Repository impl |

### C. Models + schema (required)

| File | Why |
|------|-----|
| `app/Models/User.php` | `adminPractices()` relationship (auth/me fix) |
| `app/Models/Practice.php` | Practice model updates |
| `app/Models/Location.php` | Location model updates |
| `app/Models/AdminPractice.php` | Pivot model |
| `app/Models/OnboardingInvite.php` | Invite records |
| `app/Models/CallFlowDetail.php` | Onboarding detail tables |
| `app/Models/DeviceDetail.php` | Onboarding detail tables |
| `app/Models/PortingEvent.php` | Porting timeline |
| `app/Models/PortingSummaryItem.php` | Porting summary |
| `database/migrations/2026_06_23_151643_create_userroles_table.php` | User roles (modified) |
| `database/migrations/2026_06_23_160000_onboarding_portal_schema.php` | Core onboarding schema |
| `database/migrations/2026_06_23_170000_create_onboarding_invites_table.php` | Invites table |
| `database/migrations/2026_06_24_120000_rename_bs_user_role_to_bs_user_roles.php` | Fixes role sync table name |
| `database/seeders/PracticeAdminOnboardingSeeder.php` | Demo seed for local/testing |

### D. RBAC + providers (required)

| File | Why |
|------|-----|
| `app/Providers/AppServiceProvider.php` | Binds onboarding services/repos |
| `app/Support/RbacRegistry.php` | Role definitions for portal |
| `app/CustomLibraries/Constants.php` | Shared constants used by auth/onboarding |

### E. Deprecated but still referenced (include)

| File | Why |
|------|-----|
| `app/Services/Onboarding/PracticeAdminCognitoOtpService.php` | Legacy OTP service — may return 410; keep until fully removed from routes |

### F. Tests (required)

| File | Why |
|------|-----|
| `tests/Feature/Api/Onboarding/OnboardingAuthMeTest.php` | Validates `auth/me` envelope |
| `tests/Feature/Api/Onboarding/OnboardingCognitoAuthRedirectTest.php` | Cognito redirect |
| `tests/Feature/Api/Onboarding/OnboardingPracticeCreationTest.php` | Practice create + invite |
| `tests/Feature/Api/Onboarding/PracticeAdminMyOnboardingTest.php` | Practice-admin reads |
| `tests/Feature/Api/Onboarding/PublicOnboardingInviteTest.php` | Public invite API |

---

## Files to EXCLUDE (do not push)

| File / path | Repo | Reason |
|-------------|------|--------|
| `.env CSIQ-CSM` | Backend | **Secrets** — currently staged; unstage with `git restore --staged ".env CSIQ-CSM"` |
| `.env`, `.env.local` | Both | Secrets |
| `.cursor/**` | Frontend | Orbit/IDE tooling — not product code |
| `AGENTS.md` | Frontend | Agent config — optional |
| `node_modules/`, `dist/` | Frontend | Build artifacts (gitignored) |
| `vendor/` | Backend | Composer deps (gitignored) |

---

## Suggested staging commands

### Frontend (`/home/vivekviswanath/vite`)

```bash
git add \
  .env.example .npmrc package.json package-lock.json vite.config.ts \
  src/App.tsx src/main.tsx src/styles/index.css \
  src/api/ src/contexts/ src/hooks/ src/utils/ src/types/ \
  src/components/

git add -u src/components/templates/AppLayout.tsx src/laravel-main.tsx \
  src/styles/globals.css src/styles/tokens.css

# Optional docs
git add PROJECT_CONTEXT.md
```

### Backend (`/home/vivekviswanath/vk/CSIQ-CSM`)

```bash
# Unstage secrets first
git restore --staged ".env CSIQ-CSM" 2>/dev/null || true

git add \
  app/Http/Controllers/Api/Onboarding/ \
  app/Http/Controllers/Csm/CsmCognitoAuthController.php \
  app/Services/Onboarding/ \
  app/Contracts/Repositories/Onboarding/ \
  app/Repositories/Onboarding/ \
  app/Models/AdminPractice.php app/Models/CallFlowDetail.php \
  app/Models/DeviceDetail.php app/Models/OnboardingInvite.php \
  app/Models/PortingEvent.php app/Models/PortingSummaryItem.php \
  app/Models/User.php app/Models/Practice.php app/Models/Location.php \
  app/Providers/AppServiceProvider.php app/Providers/RouteServiceProvider.php \
  app/Support/RbacRegistry.php app/CustomLibraries/Constants.php \
  config/onboarding.php routes/onboarding.php routes/onboarding-web.php \
  resources/views/onboarding/ \
  database/migrations/2026_06_23_* database/migrations/2026_06_24_* \
  database/seeders/PracticeAdminOnboardingSeeder.php \
  tests/Feature/Api/Onboarding/
```

---

## Test plan

| Area | Test |
|------|------|
| Super-admin login | Cognito Hosted UI → lands on `/super-admin/dashboard` |
| `auth/me` | Returns 200 with roles + `adminPracticeIds` (no SQL error) |
| Role guard | Super-admin cannot stay on `/practice-admin/*` — redirected |
| Practice create | Staff `POST /practices/onboarding` → invite token + email |
| Invite landing | `GET /public/onboarding/{token}` + SPA `/invite/:token` |
| Practice-admin login | Cognito → invite accept → `/practice-admin/dashboard` |
| Logout | Clears session, redirects to Cognito logout |

---

## Validation plan (from orbit profile)

Run **before push**:

```bash
# Frontend
cd /home/vivekviswanath/vite
npm install
npm run build

# Backend
cd /home/vivekviswanath/vk/CSIQ-CSM
composer install
php artisan migrate
php artisan test --filter=Onboarding
./vendor/bin/pint --test
```

Manual smoke: super-admin Cognito login on `127.0.0.1:5174` with Laravel on `:8000`.

---

## Rollback notes

| Risk | Mitigation |
|------|------------|
| Migrations on shared DB | Run migrations in staging first; keep down() methods |
| Cognito redirect URI mismatch | Ensure `COGNITO_REDIRECT_URI` and `onboarding.portal_base_url` match deployed URLs before prod |
| Partial push (frontend only) | Frontend will 404/401 without backend routes — push both PRs together or backend first |
| `.env CSIQ-CSM` accidentally committed | Rotate Cognito secrets immediately; use `git filter-repo` if pushed |

---

## Open blockers

1. **`.env CSIQ-CSM` is staged** on backend — must unstage before any commit
2. **`practice-admin` role** may be missing from `bs_roles` in some environments — verify seed/migration
3. **Cognito pool config** (RFA vs email OTP by role) is AWS-side — not in this file set
4. **`App.tsx` has debug Button** in super-admin route — consider removing before push (cosmetic WIP)
5. **Two backend remotes** (`origin` vs `practice-onboarding2`) — confirm target fork with team before push

---

## Approval

This is a **formal plan** for a scoped git push. Review the file lists above, confirm target remotes/branches, then run validation. Say **approve push** (or specify branch/remote) before `/orbit-implement` or manual `git commit` + `git push`.

**Do not implement or push in this `/orbit-plan` step.**
