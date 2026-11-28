import { create } from "zustand";

// Leer usuario de localStorage al iniciar
const getStoredUser = () => {
  try {
    const accessToken = sessionStorage.getItem("accessToken");
    if (!accessToken) {
      localStorage.removeItem("user");
      return null;
    }

    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
};

export const useAuth = create((set, get) => ({
  user: getStoredUser(),
  setUser: (user) => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
    set({ user });
  },
  updateUser: (updates) => {
    const currentUser = get().user;
    if (currentUser) {
      const updatedUser = { ...currentUser, ...updates };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      set({ user: updatedUser });
    }
  },
}));
