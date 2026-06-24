<!-- MACHINE-OWNED: updated per owner auth correction 2026-06-24 -->

# Auth & Cognito — Backend Map

## Canonical rule (owner-approved)

**All authentication uses AWS Cognito Managed Login (Hosted UI)** — the official Cognito sign-in site. Users enter email on Cognito’s page, not in the React SPA.

After email is entered, the system checks the **Laravel DB** for the user’s role:

| DB role | Cognito challenge | Notes |
|---------|-------------------|-------|
| **super-admin** | **RFA → phone** | Staff onboarding / create practice |
| **implementation** | **RFA → phone** | Staff onboarding / create practice |
| **practice-admin** | **Email OTP** | No RFA; user tagged in DB + `admin_practice` |

The React onboarding SPA **must not** implement custom email/OTP login forms. Unauthenticated access → redirect to Cognito via Laravel OAuth.

## Two user populations

| User type | Login UI | Challenge | Portal after login |
|-----------|----------|-----------|-------------------|
| **Staff** (super-admin, implementation) | Cognito Hosted UI | RFA (phone) | Create practice API (+ staff UI later) |
| **Practice admin** | Cognito Hosted UI | Email OTP | Standalone onboarding SPA (`/practice-admin/*`) |

## End-to-end onboarding flow

```mermaid
sequenceDiagram
    participant Staff as SuperAdmin_or_Implementation
    participant Cognito as AWS_Cognito_Hosted_UI
    participant API as CSI-Q-CSM
    participant DB
    participant Admin as PracticeAdmin
    participant SPA as Vite_SPA

    Staff->>Cognito: Sign in (email → RFA phone)
    Cognito->>API: OAuth callback
    API->>DB: Session + staff roles

    Staff->>API: POST /practices/onboarding
    API->>DB: practice + location + onboarding_invites
    API->>Cognito: AdminCreateUser (poc email) + practice-admin group
    API-->>Admin: Invite link (email)

    Admin->>SPA: Open /invite/{token}
    SPA->>API: GET /public/onboarding/{token}
    SPA-->>Admin: Practice summary (no login form)
    Admin->>Cognito: Sign in via Hosted UI (email → OTP)
    Cognito->>API: OAuth callback
    API->>DB: admin_practice link, invite accepted
    API-->>SPA: csm_token → /practice-admin/dashboard
    SPA->>API: GET /auth/me, locations, my-onboarding
```

## Existing Cognito infrastructure (reuse)

### Core service — OAuth + JWT verification

**File:** `../vk/CSIQ-CSM/app/Services/Csm/Auth/CognitoAuthService.php`

- `getAuthorizationRedirectUrl()` — redirect to Cognito Hosted UI
- `exchangeAuthorizationCode()` — code → tokens
- `getVerifiedIdentityFromIdToken()` — verify ID token, extract email/sub/groups
- JWT verification via Cognito JWKS
- Used by staff login callback and `CsmUserTokenAuth` middleware

### Staff web login controller (pattern to extend for practice admin)

**File:** `../vk/CSIQ-CSM/app/Http/Controllers/Csm/CsmCognitoAuthController.php`

- `/login` → redirect to Cognito Hosted UI
- `/auth/cognito/callback` — creates/updates `bs_csm_users`, syncs roles, sets `csm_token`
- **Practice admin must use this same Hosted UI path**, with Cognito/Laravel routing email OTP vs RFA based on DB role

### User provisioning in Cognito

**File:** `../vk/CSIQ-CSM/app/Services/Csm/CsmUserProvisioningService.php`

- `AdminCreateUser` when staff creates a practice
- Cognito group assignment via `CsmCognitoGroupProvisioner`
- Called during `POST /practices/onboarding` for practice-admin POC email

### API session middleware

**File:** `../vk/CSIQ-CSM/app/Http/Middleware/CsmUserTokenAuth.php`

- Validates `csm_token` cookie or Bearer Cognito access token
- All protected `/api/onboarding/*` routes use `csm-user-auth`

### RBAC

**File:** `../vk/CSIQ-CSM/app/Support/RbacRegistry.php`

- Roles: `super-admin`, `implementation`, `practice-admin`
- `GET /api/onboarding/auth/me` → onboarding envelope + `adminPracticeIds[]`

## Implementation gaps (vs canonical flow)

| Area | Current state | Required change |
|------|---------------|-----------------|
| Practice admin login | Custom React `/login` + `POST /auth/otp/*` API | **Remove/replace** — redirect to Cognito Hosted UI |
| `PracticeAdminCognitoOtpService` | Server-side `InitiateAuth` EMAIL_OTP | **Superseded** — OTP happens on Cognito UI |
| Invite landing | Shows OTP forms | Show practice summary + **Sign in with Cognito** button |
| OAuth callback | Staff-only in `CsmCognitoAuthController` | Extend for practice-admin invite completion + `admin_practice` link |
| Challenge routing | Not wired | DB role lookup drives RFA vs email OTP in Cognito pool config |

## AWS Cognito requirements

1. User pool supports **Managed Login / Hosted UI** (same UI staff already use).
2. Pool configured for **email OTP** challenge for practice-admin users.
3. Pool configured for **RFA/SMS MFA** for super-admin and implementation users.
4. App client callback URLs include onboarding SPA origin (via Laravel proxy).
5. Optional: Lambda triggers or Cognito advanced flows to branch challenge by DB role after email entry.

## Frontend responsibilities

| Route | Purpose |
|-------|---------|
| `/invite/:token` | Public — load invite meta, show practice details, link to Cognito login |
| `/practice-admin/*` | Protected — post-login onboarding UI |
| ~~`/login`~~ | **Do not use** for custom OTP — redirect to Cognito instead |

## Reference

- Full product context: `PROJECT_CONTEXT.md` §2 (Canonical auth + onboarding flow)
- Owner correction date: 2026-06-24
