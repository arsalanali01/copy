import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import ManagerDashboard from "./pages/ManagerDashboard";
import ManagerRequestDetailsPage from "./pages/ManagerRequestDetailsPage";
import VendorDetailsPage from "./pages/VendorDetailsPage";
import TenantDashboard from "./pages/TenantDashboard";
import MaintenancePortal from "./pages/MaintenancePortal";
import MaintenanceRequestDetail from "./pages/MaintenanceRequestDetail";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./contexts/AuthContext";

const App: React.FC = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* Manager dashboard */}
      <Route
        path="/manager"
        element={
          <ProtectedRoute allowedRoles={["manager", "admin"]}>
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/requests/:requestId"
        element={
          <ProtectedRoute allowedRoles={["manager", "admin"]}>
            <ManagerRequestDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/vendors/:id"
        element={
          <ProtectedRoute allowedRoles={["manager", "admin"]}>
            <VendorDetailsPage />
          </ProtectedRoute>
        }
      />

      {/* Maintenance portal – for now, manager/admin only */}
      <Route
        path="/maintenance"
        element={
          <ProtectedRoute allowedRoles={["manager", "admin"]}>
            <MaintenancePortal />
          </ProtectedRoute>
        }
      />
      <Route
        path="/maintenance/requests/:requestId"
        element={
          <ProtectedRoute allowedRoles={["manager", "admin"]}>
            <MaintenanceRequestDetail />
          </ProtectedRoute>
        }
      />

      {/* Tenant dashboard */}
      <Route
        path="/tenant"
        element={
          <ProtectedRoute allowedRoles={["tenant"]}>
            <TenantDashboard />
          </ProtectedRoute>
        }
      />

      {/* Root: send logged-in users to their dashboard */}
      <Route
        path="/"
        element={
          user ? (
            <Navigate
              to={
                user.email === "maintenance@example.com"
                  ? "/maintenance"
                  : user.role === "manager" || user.role === "admin"
                    ? "/manager"
                    : "/tenant"
              }
              replace
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
