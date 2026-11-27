import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import OnboardingPage from './pages/OnboardingPage';

function FullScreenLoader() {
  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-neutral-300 border-t-neutral-950 rounded-full animate-spin" />
    </div>
  );
}

function DashboardPlaceholder() {
  const { profile, logout } = useAuth();
  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="text-neutral-600">
        {profile?.name || profile?.email} - Daily goal: {profile?.dailyCaloriesGoal} kcal
      </p>
      <button
        onClick={logout}
        className="px-6 py-2.5 rounded-full bg-neutral-950 text-white text-sm font-medium cursor-pointer"
      >
        Log out
      </button>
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
            <DashboardPlaceholder />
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