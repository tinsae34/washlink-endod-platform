import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useContext,
} from "react";
import { authAPI } from "../services/api";
import toast from "react-hot-toast";

// --- Types ---
type User = {
  id: string | number;
  full_name: string;
  email: string;
  phone_number: string;
  role: "admin" | "manager" | "user" | "sales" | "premium_provider";
  is_active: boolean;
  provider_id?: string; // Premium provider document ID (for provider self-service)
  company_name?: string;
};

type AuthContextType = {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
  isProvider: boolean;
  providerId: string | null;
};

// --- Context ---
const AuthContext = createContext<AuthContextType | null>(null);

// --- Provider ---
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if user is authenticated on mount
  useEffect(() => {
    let mounted = true;

    async function checkAuth() {
      try {
        // Session is httpOnly cookie from /auth/admin/login — do not require localStorage token.
        const userData = await authAPI.getCurrentUser();
        if (mounted) {
          const enrichedUser = {
            ...userData,
            provider_id: userData.provider_id || localStorage.getItem("provider_id") || undefined,
            company_name: userData.company_name || localStorage.getItem("company_name") || undefined,
          };
          setUser(enrichedUser);
        }
      } catch {
        if (mounted) setUser(null);
        localStorage.removeItem("access_token");
        localStorage.removeItem("provider_id");
        localStorage.removeItem("company_name");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    checkAuth();
    return () => {
      mounted = false;
    };
  }, []);

  // --- login ---
  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      try {
        const response = await authAPI.login(email, password);

        if (!response.user) {
          toast.error("Invalid login response");
          return false;
        }

        if (!["admin", "manager", "sales", "premium_provider"].includes(response.user.role)) {
          toast.error("Access denied. Authorized role required.");
          return false;
        }

        // Store provider_id if premium_provider
        if (response.user.role === "premium_provider" && response.user.provider_id) {
          localStorage.setItem("provider_id", response.user.provider_id);
          if (response.user.company_name) {
            localStorage.setItem("company_name", response.user.company_name);
          }
        }
        if (response.access_token) {
          localStorage.setItem("access_token", response.access_token);
        }

        setUser(response.user);
        toast.success("Login successful!");
        return true;
      } catch (error: any) {
        const message = error.message || "Login failed";
        toast.error(message);
        return false;
      }
    },
    []
  );

  // --- logout ---
  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } finally {
      localStorage.removeItem("provider_id");
      localStorage.removeItem("company_name");
      setUser(null);
      toast.success("Logged out successfully");
    }
  }, []);

  // --- computed values ---
  const isProvider = user?.role === "premium_provider";
  const providerId = user?.provider_id || localStorage.getItem("provider_id") || null;

  // --- memoized context value ---
  const contextValue = useMemo(
    () => ({
      user,
      login,
      logout,
      loading,
      isAuthenticated: !!user,
      isProvider,
      providerId,
    }),
    [user, login, logout, loading, isProvider, providerId]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Hook ---
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
