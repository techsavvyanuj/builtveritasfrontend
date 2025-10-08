import {
  createContext,
  useState,
  useContext,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import authService from "../services/auth.service";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in on mount
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      // Add id field if missing (for backward compatibility)
      if (!currentUser.id && currentUser._id) {
        currentUser.id = currentUser._id;
      }
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email, password, role) => {
    try {
      const response = await authService.login(email, password, role);

      if (!response.user) {
        throw new Error("Login response missing user data");
      }

      // Update user state
      setUser(response.user);

      return response;
    } catch (error) {
      console.error("AuthContext: Login Error:", error);

      // Ensure we always throw an Error object with a message
      if (error instanceof Error) {
        throw error;
      } else if (typeof error === "string") {
        throw new Error(error);
      } else {
        throw new Error(error?.message || "Login failed");
      }
    }
  }, []);

  const register = useCallback(async (userData) => {
    try {
      const response = await authService.register(userData);

      // Verify response structure
      if (!response?.user) {
        throw new Error("Invalid response from server");
      }

      setUser(response.user);

      if (response.role === "vendor_supplier") {
        navigate("/dashboard/vendor");
      } else if (response.role === "construction_firm") {
        navigate("/dashboard/firm");
      } else {
        navigate("/dashboard/client");
      }

      return response;
    } catch (error) {
      console.error("Registration Error:", error);
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const isAuthenticated = useCallback(() => authService.isAuthenticated(), []);

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
