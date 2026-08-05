import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { DataProvider } from './context/DataContext.jsx'
import AppLayout from './components/AppLayout.jsx'
import AuthPage from './pages/AuthPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import PlannerPage from './pages/PlannerPage.jsx'
import ReportsPage from './pages/ReportsPage.jsx'
import ReportDetailsPage from './pages/ReportDetailsPage.jsx'
import ResourceRequestsPage from './pages/ResourceRequestsPage.jsx'
import InventoryPage from './pages/InventoryPage.jsx'
import InventoryRequestDecisionPage from './pages/InventoryRequestDecisionPage.jsx'
import OrganisationsPage from './pages/OrganisationsPage.jsx'
import SharedInfoPage from './pages/SharedInfoPage.jsx'
import ResponderAppPage from './pages/ResponderAppPage.jsx'
import MobileAssessmentPage from './pages/MobileAssessmentPage.jsx'

function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-screen">Loading Ziva...</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/signup" element={<AuthPage mode="signup" />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <DataProvider>
              <AppLayout />
            </DataProvider>
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="planner" element={<PlannerPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="reports/:id" element={<ReportDetailsPage />} />
        <Route path="resource-requests" element={<ResourceRequestsPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="inventory/requests/:requestId" element={<InventoryRequestDecisionPage />} />
        <Route path="organisations" element={<OrganisationsPage />} />
        <Route path="shared-info" element={<SharedInfoPage />} />
        <Route path="responder" element={<ResponderAppPage />} />
        <Route path="responder/report" element={<MobileAssessmentPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
