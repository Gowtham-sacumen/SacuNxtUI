import { createBrowserRouter, Navigate, Outlet, useLocation } from "react-router";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { DataProvider } from "./context/DataContext";
import { MainLayout } from "./layouts/MainLayout";
import { LoginPage } from "./pages/LoginPage";
import { ConnectorsDashboard } from "./pages/ConnectorsDashboard";
import { ConnectorDetails } from "./pages/ConnectorDetails";
import { IntegrationDetails } from "./pages/IntegrationDetails";
import { IntegrationsDashboard } from "./pages/IntegrationsDashboard";
import { Support } from "./pages/Support";
import { AnalyticsDashboard } from "./pages/AnalyticsDashboard";
import { ErrorBoundary } from "./components/ErrorBoundary";

// Route guard component for redirects (inside providers)
function RouteGuard() {
  const { tenantId } = useAuth();
  const location = useLocation();
  const currentPath = location.pathname;

  // If no tenantId set and not on login page, redirect to login
  if (!tenantId && currentPath !== "/login") {
    return <Navigate to="/login" replace />;
  }

  // If tenantId set and on login page, redirect to dashboard
  if (tenantId && currentPath === "/login") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

// Wrapper with providers - AuthProvider wraps everything
function AppProviders() {
  return (
    <AuthProvider>
      <DataProvider>
        <RouteGuard />
      </DataProvider>
    </AuthProvider>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppProviders />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { index: true, element: <IntegrationsDashboard /> },
          { path: "connectors", element: <ConnectorsDashboard /> },
          { path: "connectors/:id", element: <ConnectorDetails /> },
          { path: "integrations/:id", element: (
            <ErrorBoundary>
              <IntegrationDetails />
            </ErrorBoundary>
          ) },
          { path: "analytics", element: <AnalyticsDashboard /> },
          { path: "support", element: <Support /> },
        ],
      },
      { path: "login", element: <LoginPage /> },
      { path: "*", element: <div className="p-8 text-slate-500 text-center font-bold text-xl">Page Not Found</div> },
    ],
  },
]);
