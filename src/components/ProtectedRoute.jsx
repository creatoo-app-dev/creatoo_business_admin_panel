// import React from 'react';
// import { Navigate, useLocation } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// const ProtectedRoute = ({ children }) => {
//   const { user, loading } = useAuth();
//   const location = useLocation();

//   if (loading) {
//     return <div className="d-flex justify-content-center mt-5">
//       <div className="spinner-border" role="status">
//         <span className="visually-hidden">Loading...</span>
//       </div>
//     </div>;
//   }

//   if (!user) {
//     // Redirect to /login but save the current location they were trying to go to
//     return <Navigate to="/login" state={{ from: location }} replace />;
//   }

//   return children;
// };

// export default ProtectedRoute;

import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Spinner } from "react-bootstrap";
import subscriptionService from "../api/subscriptionService";
import { toast } from "react-toastify";
import InactiveBusinessModal from "./InactiveBusinessModal";

const ProtectedRoute = ({ children, requireSubscription = true }) => {
  const { user, loading: authLoading } = useAuth();
  const location = useLocation();
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);

  useEffect(() => {
    const checkSubscription = async () => {
      if (!authLoading && user) {
        try {
          const response = await subscriptionService.getCurrentSubscription();
          console.log("ProtectedRoute: Subscription API response:", response);

          // Handle the API response structure with subscription object
          if (response && response.subscription) {
            console.log(
              "ProtectedRoute: Setting subscription data:",
              response.subscription,
            );
            setSubscription(response.subscription);
          } else {
            console.log(
              "ProtectedRoute: No subscription data in response, setting null",
            );
            console.error("Unexpected subscription response format:", response);
            setSubscription(null);
            toast.error("Invalid subscription data received");
          }
        } catch (error) {
          console.error("Error checking subscription:", error);
          // If there's an error, we'll treat it as no active subscription
          // but we'll still allow access to the subscription status page
          if (!location.pathname.startsWith("/subscription-status")) {
            toast.error("Failed to verify subscription status");
          }
        } finally {
          setSubscriptionLoading(false);
        }
      } else if (!authLoading) {
        setSubscriptionLoading(false);
      }
    };

    checkSubscription();
  }, [authLoading, user, location.pathname]);

  const isLoading = authLoading || (user && subscriptionLoading);

  console.log("ProtectedRoute Debug:", {
    authLoading,
    subscriptionLoading,
    isLoading,
    user: !!user,
    subscription,
    location: location.pathname,
    requireSubscription,
  });

  if (isLoading) {
    console.log("ProtectedRoute: Loading...");
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (!user) {
    // Redirect to /login but save the current location they were trying to go to
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Business pending/blocked approval guard
  const storedApprovalStatus = localStorage.getItem("approval_status");
  if (storedApprovalStatus === "pending") {
    return <Navigate to="/approval-pending" replace />;
  }
  if (storedApprovalStatus === "blocked") {
    return <Navigate to="/account-blocked" replace />;
  }

  // Always allow access to subscription-status page
  if (location.pathname === "/subscription-status") {
    console.log("ProtectedRoute: Allowing access to subscription-status page");
    return children;
  }

  // For all other protected routes, check subscription status
  if (requireSubscription) {
    const hasActiveSubscription = subscription?.status === "active";

    console.log("ProtectedRoute: Subscription check:", {
      requireSubscription,
      subscription,
      hasActiveSubscription,
      subscriptionStatus: subscription?.status,
    });

    if (!hasActiveSubscription) {
      console.log(
        "ProtectedRoute: No active subscription, redirecting to subscription-status",
      );
      // If user is trying to access dashboard but has no subscription, show subscription status page
      if (location.pathname === "/dashboard" || location.pathname === "/") {
        return (
          <Navigate
            to="/subscription-status"
            state={{ from: location }}
            replace
          />
        );
      }
      // For other routes, also redirect to subscription status
      return (
        <Navigate
          to="/subscription-status"
          state={{ from: location }}
          replace
        />
      );
    }

    console.log(
      "ProtectedRoute: Active subscription confirmed, allowing access to:",
      location.pathname,
    );
  }

  console.log("ProtectedRoute: Rendering children for", location.pathname);
  console.log("ProtectedRoute: Children prop type:", typeof children);
  console.log("ProtectedRoute: Children prop:", children);
  return (
    <>
      <InactiveBusinessModal />
      {children}
    </>
  );
};

export default ProtectedRoute;
