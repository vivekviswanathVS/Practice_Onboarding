# Implementation Notes: Invite → Practice-Admin Login Redirect

**Task ID:** `practice-admin-invite-otp-auth`  
**Date:** 2026-06-24

## Implemented (Phases A–C)

### Frontend
- **`InviteLandingPage`** — Removed blind super-admin redirect; email-aware routing for matching POC; staff session warning + sign-out CTA; Cognito copy clarifies email OTP (not phone).
- **`RoleProtectedRoute`** — Uses `resolvePortalRoleForPath` so `/practice-admin/*` allows users with practice-admin role on that path.
- **`portalRole.ts`** — Added `resolvePortalRoleForPath`.
- **`ProtectedRoute`** — Unauthenticated `/practice-admin/*` redirects to Cognito with `returnTo=/practice-admin/dashboard`.
- **`NewOnboardingModal`** — Incognito / POC email testing hint on success step.

### Backend
- **`OnboardingPortalLoginCompletionService`** — Invite OAuth always redirects to `/practice-admin/dashboard`; invite auth errors return to `/invite/{token}?auth_error=`.
- **`OnboardingPortalAuthContext`** — Added `peekInviteToken`.
- **`CsmCognitoAuthController`** — Invite OAuth preserves DB-provisioned roles (skips JWT group sync).

### Tests
- `tests/Unit/Services/Onboarding/OnboardingPortalLoginCompletionServiceTest.php` (2 tests)

## Manual verification

1. Create practice with POC email **different from staff email**.
2. Copy invite link → **incognito** → invite summary page (not super-admin).
3. Sign in with Cognito as POC → should land on `/practice-admin/dashboard`.
4. Opening invite while logged in as staff shows amber banner (no auto-redirect).

## Phase D (not in app code — infra)

Cognito user pool must route **practice-admin** → email OTP and **staff** → RFA. Requires AWS pool / Lambda configuration with infra owner.

## Validation run

```bash
npm run build                                          # pass
php artisan test tests/Unit/Services/Onboarding/OnboardingPortalLoginCompletionServiceTest.php  # pass
php artisan test --filter=Api\\\\Onboarding            # portal onboarding tests pass
```
