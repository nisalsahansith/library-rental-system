
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Merge guest cart into authenticated user's cart
  const mergeGuestCart = async () => {
    const guestId = localStorage.getItem("guestId");

    if (!guestId) {
      return;
    }

    try {
      await api.post("/cart/merge-guest", {
        guestId
      });

      // Remove guest ID only after successful merge
      localStorage.removeItem("guestId");

      console.log("Guest cart merged successfully.");
    } catch (error) {
      // Keep guest ID so the merge can be attempted again
      console.error(
        "Guest cart merge failed:",
        error.response?.data?.message || error.message
      );
    }
  };

  // Check whether the user already has a valid session
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/users/me");

        setUser(response.data.user || response.data);

        // Attempt to merge any existing guest cart
        await mergeGuestCart();
      } catch (error) {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Login
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password
    });

    const token = response.data.token;

    if (!token) {
      throw new Error("Login response did not contain a token.");
    }

    localStorage.setItem("token", token);

    try {
      const profileResponse = await api.get("/users/me");

      setUser(
        profileResponse.data.user || profileResponse.data
      );

      // Merge guest cart after successful authentication
      await mergeGuestCart();

    } catch (error) {
      localStorage.removeItem("token");
      setUser(null);
      throw error;
    }

    return response.data;
  };

  // Register
  const register = async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password
    });

    // Automatically log in after registration
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);

      try {
        const profileResponse = await api.get("/users/me");

        setUser(
          profileResponse.data.user || profileResponse.data
        );

        // Merge guest cart after successful registration
        await mergeGuestCart();

      } catch (error) {
        localStorage.removeItem("token");
        setUser(null);
        throw error;
      }
    } else {
      // Login handles the guest cart merge
      await login(email, password);
    }

    return response.data;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
