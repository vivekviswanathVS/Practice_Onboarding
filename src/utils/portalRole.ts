import type { AuthRole } from '../types/api/auth'

export type PortalRole = 'super-admin' | 'implementation-engineer' | 'practice-admin'

const ROLE_ORDER: PortalRole[] = ['super-admin', 'implementation-engineer', 'practice-admin']

const ROLE_PREFIX: Record<PortalRole, string> = {
  'super-admin': '/super-admin',
  'implementation-engineer': '/implementation',
  'practice-admin': '/practice-admin',
}

export function resolvePortalRole(roles: AuthRole[]): PortalRole | null {
  const names = new Set(roles.map((role) => role.roleName))

  for (const role of ROLE_ORDER) {
    if (names.has(role)) {
      return role
    }
  }

  return null
}

/** Prefer the role that matches the current route when the user has that assignment. */
export function resolvePortalRoleForPath(pathname: string, roles: AuthRole[]): PortalRole | null {
  const pathRole = portalRoleFromPath(pathname)
  const names = new Set(roles.map((role) => role.roleName))

  if (pathRole !== null && names.has(pathRole)) {
    return pathRole
  }

  return resolvePortalRole(roles)
}

export function dashboardPathForRole(role: PortalRole): string {
  return `${ROLE_PREFIX[role]}/dashboard`
}

export function prefixForRole(role: PortalRole): string {
  return ROLE_PREFIX[role]
}

export function portalRoleFromPath(pathname: string): PortalRole | null {
  if (pathname.startsWith('/super-admin')) return 'super-admin'
  if (pathname.startsWith('/implementation')) return 'implementation-engineer'
  if (pathname.startsWith('/practice-admin')) return 'practice-admin'
  return null
}
