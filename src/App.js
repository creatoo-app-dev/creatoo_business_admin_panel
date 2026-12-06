import React, { useState, useEffect } from "react";
import MetricsGate from "./components/MetricsGate";
import MaintenanceGate from "./components/MaintenanceGate";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
  Outlet,
} from "react-router-dom";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";

import Dashboard from "./pages/Dashboard";
import CustomerActivity from "./pages/CustomerActivity";
import VisitTierData from "./pages/VisitTierData";
import Associate from "./pages/Associate";
import AssociateVisitHistory from "./pages/AssociateVisitHistory";
import StaffOperations from "./pages/StaffOperations";
import CustomerHistory from "./pages/CustomerHistory";
import RewardsManagement from "./pages/RewardsManagement";
import BusinessProfile from "./pages/BusinessProfile";
import SubscriptionStatus from "./pages/SubscriptionStatus";
import Openapp from "./pages/link_opner/Openapp";
import QRGenerator from "./pages/QRGenerator";
import Bookings from "./pages/Bookings";
import SmartLeads from "./pages/SmartLeads";
import Wallet from "./pages/Wallet";
import Reviews from "./pages/Reviews";
// import PostsManagement from './pages/PostsManagement';
// import Notifications from './pages/Notifications';
// import Orders from './pages/Orders';
// import EngagementInsights from './pages/EngagementInsights';
import CategorySetup from "./pages/CategorySetup";
import { ToastContainer } from "react-toastify";
import VerifyOtp from "./pages/VerifyOtp";
import ApprovalPending from "./pages/ApprovalPending";
import AccountBlocked from "./pages/AccountBlocked";

import "bootstrap/dist/css/bootstrap.min.css";
import "antd/dist/antd.css";
import "./App.css";
import { AuthProvider, useAuth } from "./context/AuthContext";

const Layout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved === "true" || false;
  });

  const { logout } = useAuth();
  const location = useLocation();

  const handleLogout = () => {
    logout();
  };

  const toggleSidebar = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem("sidebarCollapsed", newState);
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    document.body.setAttribute("data-bs-theme", savedTheme);
  }, []);

  return (
    <div className="app-container" style={{ display: "flex" }}>
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
        onLogout={handleLogout}
      />
      <div
        className={`main-content ${sidebarCollapsed ? "collapsed" : ""}`}
        style={{
          flex: 1,
          marginLeft: sidebarCollapsed ? "80px" : "250px",
          transition: "margin-left 0.2s",
          padding: "20px",
          minHeight: "100vh",
          backgroundColor: "#f5f5f5",
        }}
      >
        <Outlet />
      </div>
    </div>
  );
};

const ProtectedLayout = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return user ? <Layout /> : <Navigate to="/login" replace />;
};

const App = () => {
  return (
    <MaintenanceGate tableName="business_telemetry_logs">
      <MetricsGate tableName="business_telemetry_logs">
        <Router>
          <AuthProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/verify-otp" element={<VerifyOtp />} />
              <Route path="/approval-pending" element={<ApprovalPending />} />
              <Route path="/account-blocked" element={<AccountBlocked />} />

              <Route
                element={
                  <ProtectedRoute requireSubscription={false}>
                    <ProtectedLayout />
                  </ProtectedRoute>
                }
              >
                <Route
                  path="/subscription-status"
                  element={<SubscriptionStatus />}
                />
              </Route>

              <Route
                element={
                  <ProtectedRoute requireSubscription={true}>
                    <ProtectedLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route
                  path="/customer-activity"
                  element={<CustomerActivity />}
                />
                <Route path="/visit-tier" element={<VisitTierData />} />
                <Route
                  path="/associate-visit-history"
                  element={<AssociateVisitHistory />}
                />
                <Route path="/associate" element={<Associate />} />
                <Route path="/staff" element={<StaffOperations />} />
                <Route path="/customer-history" element={<CustomerHistory />} />
                <Route path="/rewards" element={<RewardsManagement />} />
                <Route path="/profile/:id?" element={<BusinessProfile />} />
                <Route path="/generateqr" element={<QRGenerator />} />
                <Route path="/link_opner" element={<Openapp />} />
                <Route path="/bookings" element={<Bookings />} />
                <Route path="/leads" element={<SmartLeads />} />
                <Route path="/wallet" element={<Wallet />} />
                <Route path="/reviews" element={<Reviews />} />
                {/*
            <Route path="/posts" element={<PostsManagement />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/orders" element={<Orders />} />
            */}
                <Route path="/category-setup" element={<CategorySetup />} />
              </Route>

              <Route path="/openapp/:id" element={<Openapp />} />
            </Routes>
          </AuthProvider>
        </Router>
      </MetricsGate>
    </MaintenanceGate>
  );
};

export default App;
