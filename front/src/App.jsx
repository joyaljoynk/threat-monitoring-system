import { Routes, Route, Navigate ,useLocation} from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { useAuthStore } from "./store/authStore";

import LoginPage from "./pages/LoginPage";
import VerificationEmailPage from "./pages/VerificationEmailPage";
import ForgotPasswordPage from "./pages/loginandacces/ForgotPasswordPage";
import ResetPasswordPage from "./pages/loginandacces/ResetPasswordPage";
import UserDashboard from "./pages/user/user-dashboard"; 
import AdminDashboard from "./pages/admin/admin-dashboard";
import AdminUser from "./pages/admin/adminuser";
import NewUser from "./pages/admin/adminadders/adduser";
import AdminCustomer from "./pages/admin/admincustomer";
import NewCustomer from "./pages/admin/adminadders/addcustomer";
import Properties from "./pages/admin/adminproperties";
import Incident from "./pages/admin/adminincident";
import Playback from "./pages/admin/adminplayback";
import PlaybackComments from "./pages/admin/comments/playbackcomments";
import IncidentComments from "./pages/admin/comments/incidentcomments";
import CustomerDashboard from "./pages/customer/customer-dashboard";
import CustomerIncident from "./pages/customer/customerincident";
import CustomerIncidentComments from "./pages/customer/comments/incidentcomments";
import CustomerPlayback from "./pages/customer/customerplayback";
import CustomerPlaybackComments from "./pages/customer/comments/playbackcomment";
import StaffDashboard from "./pages/staff/staff-dashboard";
import StaffIncident from "./pages/staff/staffincident";
import StaffPlayback from "./pages/staff/staffplayback";
import StaffIncidentComments from "./pages/staff/comments/incidentcomments";
import StaffPlaybackComments from "./pages/staff/comments/playbackcomments";
import SupervisorDashboard from "./pages/supervisor/supervisor-dashboard";
import SupervisorIncident from "./pages/supervisor/supervisorincident";
import SupeIncidentComments from "./pages/supervisor/comments/incidentcomments";
import SupePlayback from "./pages/supervisor/supervisorplayback";
import SupePlaybackComments from "./pages/supervisor/comments/playbackcomments";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]); 

  return null;
};
const ProtectRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated && !user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const AuthenticatedUserRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (isAuthenticated && user) {
    switch (user.role) {
      case "admin":
        return <Navigate to="/admin-dashboard" replace />;
      case "customer":
      return <Navigate to="/customer-dashboard" replace />;
      case "staff":
        return <Navigate to="/staff-dashboard" replace />;
      case "user":
        return <Navigate to="/user-dashboard" replace />;
      case "supervisor":
        return <Navigate to="/supervisor-dashboard" replace />;
      default:
        return <Navigate to="/dashboard" replace />;
    }
  }
  return children; 
};

const PendingVerificationRoute = ({ children }) => {
  const { pendingVerification } = useAuthStore();
  if (!pendingVerification) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  const { isCheckingAuth, checkAuth } = useAuthStore();

  // Run checkAuth only once on app mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth) return <div>Loading...</div>;

  return (
    <div>
      <ScrollToTop />
      <Routes>
        {/* Redirect root */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route
          path="/login"
          element={
            <AuthenticatedUserRoute>
              <LoginPage />
            </AuthenticatedUserRoute>
          }
        />

        <Route
          path="/verify-email"
          element={
            <PendingVerificationRoute>
              <VerificationEmailPage />
            </PendingVerificationRoute>
          }
        />

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

        <Route
          path="/user-dashboard"
          element={
            <ProtectRoute>
              <UserDashboard />
            </ProtectRoute>
          }
        />
        <Route
          path="/admin-dashboard"
          element={
            <ProtectRoute>
              <AdminDashboard />
            </ProtectRoute>
          }
        />
        <Route
          path="/adminuser"
          element={
            <ProtectRoute>
              <AdminUser />
            </ProtectRoute>
          }
        />
        <Route
          path="/adduser"
          element={
            <ProtectRoute>
              <NewUser />
            </ProtectRoute>
          }
        />
        <Route
          path="/admincustomer"
          element={
            <ProtectRoute>
              <AdminCustomer />
            </ProtectRoute>
          }
        />
        <Route
          path="/addcustomer"
          element={
            <ProtectRoute>
              <NewCustomer />
            </ProtectRoute>
          }
        />
        <Route
          path="/adminproperties"
          element={
            <ProtectRoute>
              <Properties />
            </ProtectRoute>
          }
        />
        <Route
          path="/adminplayback"
          element={
            <ProtectRoute>
              <Playback />
            </ProtectRoute>
          }
        />
        <Route
          path="/adminincident"
          element={
            <ProtectRoute>
              <Incident />
            </ProtectRoute>
          }
        />
        <Route
          path="/admin/comments/playbackcomments/:incidentId"
          element={
            <ProtectRoute>
              <PlaybackComments />
            </ProtectRoute>
          }
        />
        <Route
          path="/admin/comments/incidentcomments/:incidentId"
          element={
            <ProtectRoute>
              <IncidentComments />
            </ProtectRoute>
          }
        />
        <Route
          path="/customer-dashboard"
          element={
            <ProtectRoute>
              <CustomerDashboard />
            </ProtectRoute>
          }
        />
        <Route
          path="/customerincident"
          element={
            <ProtectRoute>
              <CustomerIncident />
            </ProtectRoute>
          }
        />
        <Route
          path="/customer/comments/incidentcomments/:incidentId"
          element={
            <ProtectRoute>
              <CustomerIncidentComments />
            </ProtectRoute>
          }
        />
        <Route
          path="/customerplayback"
          element={
            <ProtectRoute>
              <CustomerPlayback />
            </ProtectRoute>
          }
        />
        <Route
          path="/customer/comments/playbackcomment/:incidentId"
          element={
            <ProtectRoute>
              <CustomerPlaybackComments/>
            </ProtectRoute>
          }
        />
        <Route
          path="/staff-dashboard"
          element={
            <ProtectRoute>
              <StaffDashboard />
            </ProtectRoute>
          }
        />
        <Route
          path="/staffincident"
          element={
            <ProtectRoute>
              <StaffIncident />
            </ProtectRoute>
          }
        />
        <Route
          path="/staffplayback"
          element={
            <ProtectRoute>
              <StaffPlayback />
            </ProtectRoute>
          }
        />
        <Route
          path="/staff/comments/incidentcomments/:incidentId"
          element={
            <ProtectRoute>
              <StaffIncidentComments />
            </ProtectRoute>
          }
        />
        <Route
          path="/staff/comments/playbackcomments/:incidentId"
          element={
            <ProtectRoute>
              <StaffPlaybackComments />
            </ProtectRoute>
          }
        />
        <Route
        path="/supervisor-dashboard"
        element={
          <ProtectRoute>
            <SupervisorDashboard />
          </ProtectRoute>
        }
      />
      <Route
        path="/supervisorincident"
        element={
          <ProtectRoute>
            <SupervisorIncident />
          </ProtectRoute>
        }
      />
      <Route
          path="/supervisor/comments/incidentcomments/:incidentId"
          element={
            <ProtectRoute>
              <SupeIncidentComments />
            </ProtectRoute>
          }
        />
        <Route
        path="/supervisorplayback"
        element={
          <ProtectRoute>
            <SupePlayback />
          </ProtectRoute>
        }
      />
      <Route
          path="/supervisor/comments/playbackcomments/:incidentId"
          element={
            <ProtectRoute>
              <SupePlaybackComments />
            </ProtectRoute>
          }
        />
      
      </Routes>
      <Toaster />
    </div>
  );
}

export default App;