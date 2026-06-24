import { Navigate, Route, Routes } from 'react-router-dom'
import { RoleProtectedRoute } from './components/templates/RoleProtectedRoute'
import { AppShell, StaffAppShell } from './components/templates'
import {
  DashboardPage,
  ImplementationDashboardPage,
  InviteLandingPage,
  MyOnboardingPage,
  PlaceholderPage,
  PortalHomePage,
  SuperAdminDashboardPage,
} from './components/pages'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/home" element={<PortalHomePage />} />
      <Route path="/invite/:inviteToken" element={<InviteLandingPage />} />
      <Route path="/login" element={<Navigate to="/home" replace />} />

      <Route
        path="/super-admin"
        element={
          <RoleProtectedRoute allowedRole="super-admin">
            
            
            <StaffAppShell role="super-admin" workspaceLabel="Super admin" />
          </RoleProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<SuperAdminDashboardPage />} />
        <Route
          path="accounts"
          element={
            <PlaceholderPage
              title="Accounts"
              description="Practice accounts and new onboarding creation."
            />
          }
        />
      </Route>

      <Route
        path="/implementation"
        element={
          <RoleProtectedRoute allowedRole="implementation-engineer">
            <StaffAppShell role="implementation-engineer" workspaceLabel="Implementation" />
          </RoleProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ImplementationDashboardPage />} />
        <Route
          path="accounts"
          element={
            <PlaceholderPage
              title="Assigned accounts"
              description="Implementation engineer account list."
            />
          }
        />
      </Route>

      <Route
        path="/practice-admin"
        element={
          <RoleProtectedRoute allowedRole="practice-admin">
            <AppShell />
          </RoleProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="my-onboarding" element={<MyOnboardingPage />} />
        <Route
          path="practice-details"
          element={
            <PlaceholderPage
              title="Practice Details"
              description="Nine-step practice intake form."
            />
          }
        />
        <Route
          path="documents"
          element={
            <PlaceholderPage
              title="Documents"
              description="Upload and manage required onboarding documents."
            />
          }
        />
        <Route
          path="contact-team"
          element={
            <PlaceholderPage
              title="Contact Team"
              description="Reach your assigned VoiceStack implementation team."
            />
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  )
}

export default App
