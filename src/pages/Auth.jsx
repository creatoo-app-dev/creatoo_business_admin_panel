import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [businessId, setBusinessId] = useState(null);
  const [userId, setUserId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedBusinessId = localStorage.getItem("businessId");
    const storedUserId = localStorage.getItem("userId");

    if (storedToken) {
      setToken(storedToken);
      setBusinessId(
        storedBusinessId !== null ? Number(storedBusinessId) : null,
      );
      setUserId(storedUserId !== null ? Number(storedUserId) : null);
    }
    setIsLoading(false);
  }, []);

  const handleSetAuth = (token, businessId, userId) => {
    setToken(token);
    setBusinessId(businessId);
    setUserId(userId);
    localStorage.setItem("token", token);
    localStorage.setItem("businessId", String(businessId));
    localStorage.setItem("userId", String(userId));
  };

  const handleLogout = () => {
    setToken(null);
    setBusinessId(null);
    setUserId(null);
    localStorage.removeItem("token");
    localStorage.removeItem("businessId");
    localStorage.removeItem("userId");
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        businessId,
        userId,
        setAuth: handleSetAuth,
        logout: handleLogout,
        isAuthenticated: !!token,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
