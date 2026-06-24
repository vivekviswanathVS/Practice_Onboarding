import { NavLink, useLocation } from 'react-router-dom'
import { NavigationMenu } from '@voicestack/component-library'
import {
  ActivityIcon,
  AnalyticsIcon,
  DocumentIcon,
  InternalCallsIcon,
  UsersIcon,
} from '@voicestack/component-library/icons'

const navItems = [
  {
    to: '/practice-admin/dashboard',
    label: 'Dashboard',
    icon: AnalyticsIcon,
    end: true,
  },
  {
    to: '/practice-admin/my-onboarding',
    label: 'My onboarding',
    icon: ActivityIcon,
  },
  {
    to: '/practice-admin/practice-details',
    label: 'Practice Details',
    icon: InternalCallsIcon,
  },
  {
    to: '/practice-admin/documents',
    label: 'Documents',
    icon: DocumentIcon,
  },
  {
    to: '/practice-admin/contact-team',
    label: 'Contact Team',
    icon: UsersIcon,
  },
] as const

export function Sidebar() {
  const { pathname } = useLocation()

  return (
    <NavigationMenu
      practiceName="VoiceStack"
      activePath={pathname}
      hideExpandCollapse
      className="sticky top-0 h-screen shrink-0 bg-brand-800!"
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
          Onboarding portal
        </p>
      </NavigationMenu.Footer>
    </NavigationMenu>
  )
}
