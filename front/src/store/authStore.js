import { create } from "zustand";
import API from "../utils/axios";

export const useAuthStore = create((set) => ({
  user: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,
  isCheckingAuth: true,
  message: null,
   pendingVerification: false, 
  email: null, 

  

  // Updated verifyEmail to also set user + authentication status immediately
 verifyEmail: async (code) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await API.post("/auth/verify-email", { code });

      if (data.success && data.user) {
        set({
          isLoading: false,
          isAuthenticated: true,
          user: data.user,
          message: data.message,
          pendingVerification: false, // clear pending state
          email: null,                // clear email
        });
      } else {
        set({
          isLoading: false,
          error: data.message || "Verification failed",
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || "Verification failed",
      });
    }
  },

  //Updated login flow to handle verification mail logic
  login: async (email, password) => {
  set({ isLoading: true, error: null, message: null });
  try {
    const { data } = await API.post("/auth/login", { email, password });

    if (data.requiresVerification) {
      // Email sent, wait for verification
      set({ isLoading: false, message: data.message, pendingVerification: true, email: data.email });
      return { requiresVerification: true, email: data.email };
    }

    if (data.success) {
      set({ user: data.user, isAuthenticated: true, isLoading: false, message: null, pendingVerification: false });
      return data.user;
    }

    set({ isLoading: false, error: data.message || "Login failed", pendingVerification: false });
    return null;
  } catch (error) {
    set({
      isLoading: false,
      error: error.response?.data?.message || "Login failed",
      pendingVerification: false,
    });
    return null;
  }
},

  //checkAuth remains unchanged
  checkAuth: async () => {
  set({ isCheckingAuth: true, error: null });
  try {
    const { data } = await API.get("/auth/check-auth");
    if (data.user) {
      set({ isAuthenticated: true, user: data.user, isCheckingAuth: false });
    } else {
      set({ isAuthenticated: false, user: null, isCheckingAuth: false });
    }
  } catch (error) {
    // Optionally, only log unexpected errors
    if (error.response?.status !== 401) {
      console.error(error);
    }
    set({ isAuthenticated: false, user: null, isCheckingAuth: false });
  }
},

  logout: async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      console.error(error);
    } finally {
      set({ isAuthenticated: false, user: null });
      localStorage.removeItem("token");
    }
  },

  forgotPassword: async (email) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await API.post("/auth/forgot-password", { email });
      set({ isLoading: false, message: data.message });
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || error.message,
      });
    }
  },

  resetPassword: async (token, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await API.post(`/auth/reset-password/${token}`, {
        password,
      });
      set({ isLoading: false, message: data.message });
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || error.message,
      });
      throw error;
    }
  },
}));
