import { NavLink, useLocation } from 'react-router-dom'
import { NavigationMenu } from '@voicestack/component-library'
import { AnalyticsIcon, InternalCallsIcon } from '@voicestack/component-library/icons'
import type { PortalRole } from '../../utils/portalRole'
import { prefixForRole } from '../../utils/portalRole'

type StaffSidebarProps = {
  role: PortalRole
}

export function StaffSidebar({ role }: StaffSidebarProps) {
  const { pathname } = useLocation()
  const base = prefixForRole(role)

  const navItems = [
    {
      to: `${base}/dashboard`,
      label: 'Dashboard',
      icon: AnalyticsIcon,
      end: true,
    },
    {
      to: `${base}/accounts`,
      label: 'Accounts',
      icon: InternalCallsIcon,
    },
  ] as const

  const footerLabel =
    role === 'super-admin' ? 'Super admin workspace' : 'Implementation workspace'

  return (
    <NavigationMenu
      practiceName="VoiceStack"
      activePath={pathname}
      hideExpandCollapse
      className="sticky top-0 h-screen shrink-0"
    >
      <NavigationMenu.Header />
      <NavigationMenu.Group groupName="Workspace">
        {navItems.map((item) => (
          <NavigationMenu.Item
            key={item.to}
            to={item.to}
            navName={item.label}
            icon={item.icon}
            LinkComponent={NavLink}
            end={'end' in item ? item.end : false}
            activeItemClassName="bg-brand-50 font-semibold text-brand-700"
            inactiveItemClassName="text-gray-700"
          />
        ))}
      </NavigationMenu.Group>
      <NavigationMenu.Footer>
        <p className="px-2 text-[11px] font-medium uppercase tracking-wider text-gray-500">
          {footerLabel}
        </p>
      </NavigationMenu.Footer>
    </NavigationMenu>
  )
}
