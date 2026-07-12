import React, { createContext, useState, useEffect, useContext } from "react";
import { saveToken, getToken, removeToken, saveUser, getUser, clearStorage } from "../storage/storage.js";
import { loginService, signupService, checkAuthService } from "../services/auth.service.js";
import { updateUserProfileService } from "../services/user.service.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session when app starts
  useEffect(() => {
    const restoreSession = async () => {
      try {
        setIsLoading(true);
        const storedToken = await getToken();
        if (storedToken) {
          setToken(storedToken);
          // Verify with backend
          try {
            const authResponse = await checkAuthService();
            if (authResponse && authResponse.success && authResponse.user) {
              setUser(authResponse.user);
              await saveUser(authResponse.user);
            } else {
              await logout();
            }
          } catch (err) {
            console.log("Token validation failed, clearing session...");
            await logout();
          }
        } else {
          setUser(null);
          setToken(null);
        }
      } catch (error) {
        console.error("Error restoring session:", error);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Login
  const login = async ({ email, password }) => {
    const data = await loginService({ email, password });
    if (data.success && data.token && data.user) {
      setToken(data.token);
      setUser(data.user);
      await saveToken(data.token);
      await saveUser(data.user);
      return data.user;
    } else {
      throw new Error(data.error || data.message || "Login failed");
    }
  };

  // Signup
  const signup = async ({ name, email, password, profilePic, bio }) => {
    const data = await signupService({ name, email, password, profilePic, bio });
    if (data.success && data.token && data.user) {
      setToken(data.token);
      setUser(data.user);
      await saveToken(data.token);
      await saveUser(data.user);
      return data.user;
    } else {
      throw new Error(data.error || data.message || "Signup failed");
    }
  };

  // Update Profile
  const updateProfile = async ({ name, bio, imageUri }) => {
    const data = await updateUserProfileService({ name, bio, imageUri });
    if (data.success && data.user) {
      setUser(data.user);
      await saveUser(data.user);
      return data.user;
    } else {
      throw new Error(data.error || data.message || "Profile update failed");
    }
  };

  // Logout
  const logout = async () => {
    setUser(null);
    setToken(null);
    await clearStorage();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user && !!token,
        login,
        signup,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
