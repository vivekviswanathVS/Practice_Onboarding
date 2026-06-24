# Discovery: Practice Admin Invite + Cognito Hosted UI Auth

**Task ID:** `practice-admin-invite-otp-auth`  
**Size:** Large  
**Date:** 2026-06-23 (updated 2026-06-24 — owner auth correction)

## Goal

Enable practice admin onboarding end-to-end:

1. **All users sign in via AWS Cognito Managed Login (Hosted UI)** — official Cognito page, not custom React forms.
2. Email checked against DB → **super-admin / implementation** get **RFA to phone**; **practice-admin** get **email OTP**.
3. After staff login, they **create a practice** → stored in DB + Cognito user for POC → **invite link emailed** to practice admin.
4. Practice admin opens invite link → sees practice summary → signs in via Cognito (email OTP) → **practice details onboarding UI**.

## Owner-approved auth rule

> Cognito must pop up on their official site where we put the email. The email is checked with the existing DB. If mapped to super-admin or implementation → RFA to phone. If practice-admin tagged in DB → email OTP. **It must be made this way only.**

Custom SPA login/OTP forms are **out of scope** and **incorrect**.

## Current state

### Backend (CSIQ-CSM)

| Component | Status |
|-----------|--------|
| `OnboardingPracticeController@create` | Implemented — DB + invite token |
| `PublicOnboardingInviteController` | Implemented — show/accept invite |
| `CsmCognitoAuthController` | **Real** — Hosted UI redirect + callback (staff) |
| `PracticeAdminCognitoOtpService` + `POST /auth/otp/*` | **Wrong approach** — bypasses Hosted UI; needs refactor/remove |
| `GET /auth/me` | Onboarding envelope + `adminPracticeIds` |
| `CsmUserProvisioningService` | Real — use at practice creation |

### Frontend (vite)

| Component | Status |
|-----------|--------|
| `/practice-admin/*` + AppShell | Done |
| `/invite/:token` invite landing | Partial — should show summary + Cognito redirect, not OTP forms |
| `LoginPage` + OTP molecules | **Wrong approach** — remove or replace with Cognito redirect |
| `AuthContext` / `ProtectedRoute` | Partial — guard should redirect to Cognito, not `/login` |

## API spec alignment

- `POST /practices/onboarding` — staff creates practice (authenticated)
- `GET /public/onboarding/{inviteToken}` — practice summary for invite landing
- `GET /auth/me` — session bootstrap after Cognito callback
- Password/OTP API endpoints in spec — **product decision:** OTP only via Cognito UI, not SPA API

## Reusable backend assets

```
app/Services/Csm/Auth/CognitoAuthService.php      # OAuth redirect + JWT verify
app/Http/Controllers/Csm/CsmCognitoAuthController.php  # Hosted UI pattern
app/Services/Csm/CsmUserProvisioningService.php   # AdminCreateUser at practice create
app/Http/Middleware/CsmUserTokenAuth.php          # csm_token cookie
app/Services/Onboarding/OnboardingPracticeCreationService.php
app/Services/Onboarding/OnboardingInviteService.php
```

## Gaps / risks

1. **Extend OAuth callback** for practice-admin invite completion (not separate OTP API).
2. **Cognito pool config** — email OTP for practice-admin; RFA for staff; role branching after email.
3. **Remove custom OTP UI/API** — current implementation diverges from owner intent.
4. **Invite URL** — SPA shows practice info; sign-in button → Cognito authorize URL with `state`/`inviteToken`.

## Recommended phasing (revised)

| Phase | Scope | Delivers |
|-------|-------|----------|
| **1** | Docs + remove/wire Cognito redirect | Canonical flow documented; SPA stops custom OTP |
| **2** | Extend OAuth callback for practice admin + invite accept | Hosted UI login completes invite |
| **3** | Cognito pool challenge routing | RFA vs OTP by DB role |
| **4** | Invite landing UX | Practice summary + Cognito sign-in CTA |

## Out of scope (this task)

- Custom React email/OTP login forms
- Server-side `InitiateAuth` OTP API as primary login path
