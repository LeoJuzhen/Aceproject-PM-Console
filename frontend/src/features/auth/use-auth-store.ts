import { create } from 'zustand';
import { CurrentUser } from './auth-api';

type AuthState = {
  accessToken: string | null;
  currentUser: CurrentUser | null;
  setSession: (accessToken: string, currentUser: CurrentUser) => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  currentUser: null,
  setSession: (accessToken, currentUser) => set({ accessToken, currentUser }),
  clearSession: () => set({ accessToken: null, currentUser: null }),
}));
