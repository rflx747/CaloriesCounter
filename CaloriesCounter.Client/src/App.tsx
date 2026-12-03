import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import AnalyticsPage from "./pages/AnalyticsPage";

function FullScreenLoader() {
  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-neutral-300 border-t-neutral-950 rounded-full animate-spin" />
    </div>
  );
}

function AppRoutes() {
  const { isLoading, isAuthenticated, needsOnboarding } = useAuth();

  if (isLoading) return <FullScreenLoader />;

  return (
    <Routes>
      <Route
        path="/auth"
        element={
          isAuthenticated ? (
            <Navigate to={needsOnboarding ? '/onboarding' : '/'} replace />
          ) : (
            <AuthPage />
          )
        }
      />

      <Route
        path="/onboarding"
        element={
          !isAuthenticated ? (
            <Navigate to="/auth" replace />
          ) : (
            <OnboardingPage />
          )
        }
      />

      <Route
        path="/"
        element={
          !isAuthenticated ? (
            <Navigate to="/auth" replace />
          ) : needsOnboarding ? (
            <Navigate to="/onboarding" replace />
          ) : (
            <DashboardPage />
          )
        }
      />

      <Route
          path="/profile"
          element={
            !isAuthenticated ? (
              <Navigate to="/auth" replace />
            ) : needsOnboarding ? (
              <Navigate to="/onboarding" replace />
            ) : (
              <ProfilePage />
            )
          }
        />
        <Route
          path="/analytics"
          element={
            !isAuthenticated ? (
              <Navigate to="/auth" replace />
            ) : needsOnboarding ? (
              <Navigate to="/onboarding" replace />
            ) : (
              <AnalyticsPage />
            )
          }
        />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}