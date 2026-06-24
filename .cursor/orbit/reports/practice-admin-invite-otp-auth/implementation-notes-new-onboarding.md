# Implementation Notes: New Onboarding Modal + Live Invite Link

**Date:** 2026-06-24  
**Task:** `practice-admin-invite-otp-auth` (new onboarding button phase)

## Shipped

### Frontend
- **New onboarding** button in staff `Topbar` (super-admin + implementation shells)
- **`NewOnboardingModal`** — 3 input steps + success step with server `inviteLink`, Copy, Open link
- **`POST /practices/onboarding`** client in `src/api/practiceOnboarding.ts`
- **`InviteLandingPage`** — Cognito `returnTo` → `/practice-admin/dashboard`

### Backend
- Migration `2026_06_24_140000_add_location_intake_columns_to_locations.php`
- **`OnboardingPracticeCreationService`** persists intake fields on `locations` and seeds `device_details` / `porting_summary_items` from toggles

## Live link contract

```
{ONBOARDING_PORTAL_BASE_URL}/invite/{onboarding_invites.token}
```

Set `ONBOARDING_PORTAL_BASE_URL=http://127.0.0.1:5174` in backend `.env` for local testing.

## Manual smoke

1. Super-admin login → **New onboarding** (top right)
2. Complete modal → copy **invite link** from success step
3. Incognito → open link → Sign in with Cognito using **POC email**
4. Confirm `/practice-admin/dashboard` loads

## Env requirements for live POC login

- `ONBOARDING_AUTH_DEV_BYPASS=false` (or Cognito user must exist)
- `CSM_DEFAULT_PROVISIONED_PASSWORD` set
- `VITE_LARAVEL_BASE_URL=http://127.0.0.1:8000`
- `practice-admin` role in `bs_roles`
