# Implementation notes — practice-admin-invite-otp-auth

## Rework (2026-06-24) — Cognito Hosted UI

Auth reworked per owner correction: **all login via AWS Cognito Managed Login (Hosted UI)**. Custom React OTP forms removed.

### Backend (CSIQ-CSM)

- **`OnboardingCognitoAuthController`** — `GET /api/onboarding/auth/cognito` starts OAuth (web session); `GET /api/onboarding/auth/cognito/logout`
- **`OnboardingPortalAuthContext`** + **`OnboardingPortalLoginCompletionService`** — portal session flags, invite completion after callback
- **`CsmCognitoAuthController`** — callback delegates to portal completion service (SPA redirect + cookie vs staff blade)
- **`routes/onboarding-web.php`** — web middleware routes for Cognito redirect (proxied from Vite)
- **`OnboardingPracticeCreationService`** — provisions practice-admin in Cognito + DB + `admin_practice` at create
- **`OnboardingAuthController`** — OTP endpoints return **410** (deprecated)

### Frontend (vite)

- **`CognitoSignInButton`** — navigates to `/api/onboarding/auth/cognito`
- **`InviteLandingPage`** — practice summary only; no OTP/registration forms
- **`ProtectedRoute`** — unauthenticated → Cognito redirect (not `/login`)
- Removed: `LoginPage`, `OtpRequestForm`, `OtpVerifyForm`
- **`/login`** route redirects to dashboard (triggers protected Cognito redirect)

### Flow

1. Staff signs in via Cognito Hosted UI (RFA) — existing `CsmCognitoAuthController`
2. Staff `POST /practices/onboarding` → DB + Cognito user for POC + invite link
3. Practice admin opens `/invite/{token}` → summary + **Sign in with Cognito**
4. Cognito Hosted UI (email OTP) → `/auth/cognito/callback` → `csm_token` + redirect to SPA
5. Callback completes pending invite (`admin_practice`) when `inviteToken` was in session

### Tests

- 10 onboarding feature tests pass (includes `OnboardingCognitoAuthRedirectTest`)
- Frontend `npm run build` + lint pass

### AWS / env

- Cognito app client callback: `http://127.0.0.1:8000/auth/cognito/callback` (unchanged)
- Portal login entry: `http://127.0.0.1:5174/api/onboarding/auth/cognito` (Vite proxy → Laravel)
- Pool must support email OTP for practice-admin and RFA for staff (Cognito-side config)

### Post-fix (2026-06-24) — bs_user_roles table

Cognito callback was failing because migration created `bs_user_role` but `User::roles()` expects `bs_user_roles`.

- Migration `2026_06_24_120000_rename_bs_user_role_to_bs_user_roles` renames table
- Pending `onboarding_invites` migration also applied
- Local dev: portal callback errors now include underlying message when `APP_ENV=local`
