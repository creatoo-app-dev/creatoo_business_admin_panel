/**
 * Module: Business Admin App
 * File Purpose: Global Authentication Context Provider.
 * Handle user login, logout, and persistent session management via localStorage.
 * WARNING: CRITICAL - Currently uses dummy credentials (admin/admin123) for login.
 * This MUST be replaced with a real API call for production.
 */
import React, { createContext, useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../config/appConfig";

// Create the authentication context
const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Setup Axios 401 response interceptor
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          console.warn(
            "⚠️ [401 Unauthorized] Session expired. Redirecting to login...",
          );
          localStorage.removeItem("token");
          localStorage.removeItem("businessId");
          localStorage.removeItem("business_user");
          setUser(null);
          navigate("/login");
        }
        return Promise.reject(error);
      },
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [navigate]);

  // Check for existing session on initial load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          // Set basic user with token to prevent blocking
          setUser({ token });

          // Store business ID from localStorage if available
          const storedBusinessId = localStorage.getItem("businessId");
          if (storedBusinessId) {
            setUser((prev) => ({
              ...prev,
              id: parseInt(storedBusinessId, 10),
              role: "admin", // Business owners have admin role
            }));
            console.log(
              "Business ID loaded from localStorage:",
              storedBusinessId,
            );
          }
        }
      } catch (error) {
        console.error("Auth check failed:", error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Login function with dummy credentials
  const login = async (username, password) => {
    try {
      // Dummy credentials
      const dummyCredentials = {
        username: "admin",
        password: "admin123",
      };

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Check credentials
      if (
        username === dummyCredentials.username &&
        password === dummyCredentials.password
      ) {
        const userData = {
          id: 1,
          username: "admin",
          name: "Admin User",
          email: "admin@example.com",
          role: "admin",
          token: "dummy-jwt-token",
        };

        localStorage.setItem("token", userData.token);
        setUser(userData);
        return { success: true };
      } else {
        throw new Error("Invalid username or password");
      }
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: error.message };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        const response = await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Logout failed");
        }
      }
    } catch (error) {
      console.error("Logout error:", error);
      // Continue with local logout even if API call fails
    } finally {
      // Clear local storage and reset user state
      localStorage.removeItem("token");
      setUser(null);
      navigate("/login");
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    token: user?.token || localStorage.getItem("token"),
    businessId:
      user?.id ||
      (localStorage.getItem("businessId")
        ? parseInt(localStorage.getItem("businessId"), 10)
        : null),
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
