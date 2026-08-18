import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import NotificationMessageHandler from '../components/NotificationMessageHandler'
import AppLayout from '../layouts/AppLayout'
import LoginPage from '../pages/Login/LoginPage'
import DashboardPage from '../pages/Dashboard/DashboardPageNew'
import IncomePage from '../pages/Income/IncomePage'
import ExpensePage from '../pages/Expenses/ExpensePage'
import ReportsPage from '../pages/Reports/ReportsPage'
import GoalsPage from '../pages/Goals/GoalsPage'
import BudgetPage from '../pages/Budget/BudgetPlanningPage'
import BillsPage from '../pages/Bills/BillsPage'
import SignupPage from '../pages/Auth/SignupPage'
import ForgotPasswordPage from '../pages/Auth/ForgotPasswordPage'
import ResetPasswordPage from '../pages/Auth/ResetPasswordPage'
import VerifyEmailPage from '../pages/Auth/VerifyEmailPage'
import FamilySetupPage from '../pages/Family/FamilySetupPage'
import FamilySettingsPage from '../pages/Family/FamilySettingsPage'
import ProtectedRoute from '../components/common/ProtectedRoute'
import FamilyRoute from '../components/common/FamilyRoute'
import useAuth from '../hooks/useAuth'
import { RouteProvider } from '../context/RouteContext'
import FamilyPage from '../pages/Family/FamilyPage'
import LandingPage from '../pages/Landing'
import AdminDashboardPage from '../pages/Dashboard/AdminDashboardPage'
import AdminUsersPage from '../pages/Dashboard/AdminUsersPage'

const InvestmentsDashboardPage = lazy(() => import('../pages/Investments/InvestmentsDashboardPage'))
const AIInsightsPage = lazy(() => import('../pages/AIInsights/AIInsights'))

// function RootRoute() {
//   const auth = useAuth();

//   if (auth.isLoading) return null;

//   if (!auth.isAuthenticated) {
//     return <LandingPage />;
//   }

//   return auth.familyId ? (
//     <Navigate to="/dashboard" replace />
//   ) : (
//     <Navigate to="/family/setup" replace />
//   );
// }

function PostLoginRedirect() {
  const auth = useAuth()
  if (auth.isLoading) return null
  if (!auth.isAuthenticated) return <Navigate to="/landing" replace />
  // Admin users skip family checks and go to admin dashboard
  if (auth.isAdmin) return <Navigate to="/admin" replace />
  return auth.familyId ? <Navigate to="/dashboard" replace /> : <Navigate to="/family/setup" replace />
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <RouteProvider>
        {/* Centralized handler for notification click navigation (from SW and foreground notifications) */}
        <NotificationMessageHandler />
        <Routes>
          <Route path="/" element={<PostLoginRedirect />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/post-login" element={<PostLoginRedirect />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot" element={<ForgotPasswordPage />} />
          <Route path="/reset" element={<ResetPasswordPage />} />
          <Route path="/verify" element={<VerifyEmailPage />} />

          {/* family setup - accessible only to authenticated users without a family */}
          <Route element={<ProtectedRoute requireFamily={false} />}>
            <Route path="/family/setup" element={<FamilySetupPage />} />
          </Route>

          {/* protected app routes */}
          <Route element={<ProtectedRoute requireFamily={true} />}>
            <Route path="/" element={<AppLayout />}> 
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="admin" element={<AdminDashboardPage />} />
              <Route path="admin/users" element={<AdminUsersPage />} />
              <Route path="income" element={<IncomePage />} />
              <Route path="investments" element={<Suspense fallback={<div />}><InvestmentsDashboardPage /></Suspense>} />
              <Route path="bills" element={<BillsPage />} />
              <Route path="family" element={<FamilyPage />} />
              <Route path="goals" element={<GoalsPage />} />
              <Route path="budget" element={<BudgetPage />} />
              <Route path="expenses" element={<ExpensePage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="ai-insights" element={<Suspense fallback={<div />}><AIInsightsPage /></Suspense>} />

              {/* family required routes */}
              <Route element={<FamilyRoute />}>
                <Route path="family/settings" element={<FamilySettingsPage />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </RouteProvider>
    </BrowserRouter>
  )
}
