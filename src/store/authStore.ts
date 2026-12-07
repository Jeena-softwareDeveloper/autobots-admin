import { create } from 'zustand';
import { registerSessionExpiredHandler } from '../services/apiClient';
import { authService } from '../services/authService';
import { tokenStorage } from '../services/tokenStorage';
import type { Profile } from '../types/auth.types';

export type AuthStatus = 'hydrating' | 'unauthenticated' | 'authenticated';

interface AuthState {
  status: AuthStatus;
  profile: Profile | null;
  unauthorizedNotice: string | null;
  hydrateSession: () => Promise<boolean>;
  setSuperAdminSession: (
    tokens: { accessToken: string; refreshToken: string },
    profile: Profile
  ) => boolean;
  clearNotice: () => void;
  signOut: () => Promise<void>;
}

const SUPER_ADMIN_DENIED_MESSAGE =
  'Access denied: Super Admin privileges are required for this control room.';

export const useAuthStore = create<AuthState>((set) => {
  const clearLocalSession = (notice: string | null = null): void => {
    tokenStorage.clearAll();
    set({
      status: 'unauthenticated',
      profile: null,
      unauthorizedNotice: notice
    });
  };

  registerSessionExpiredHandler(() => clearLocalSession(null));

  return {
    status: 'hydrating',
    profile: null,
    unauthorizedNotice: null,

    hydrateSession: async () => {
      set({ status: 'hydrating' });
      const accessToken = tokenStorage.getAccessToken();
      const refreshToken = tokenStorage.getRefreshToken();

      if (!accessToken && !refreshToken) {
        clearLocalSession(null);
        return false;
      }

      try {
        const profile = await authService.getMe();
        if (profile.platformRole !== 'SUPER_ADMIN') {
          clearLocalSession(SUPER_ADMIN_DENIED_MESSAGE);
          return false;
        }
        set({
          status: 'authenticated',
          profile,
          unauthorizedNotice: null
        });
        return true;
      } catch {
        clearLocalSession(null);
        return false;
      }
    },

    setSuperAdminSession: (tokens, profile) => {
      if (profile.platformRole !== 'SUPER_ADMIN') {
        clearLocalSession(SUPER_ADMIN_DENIED_MESSAGE);
        return false;
      }
      tokenStorage.setTokens(tokens.accessToken, tokens.refreshToken);
      set({
        status: 'authenticated',
        profile,
        unauthorizedNotice: null
      });
      return true;
    },

    clearNotice: () => set({ unauthorizedNotice: null }),

    signOut: async () => {
      await authService.logout().catch(() => undefined);
      clearLocalSession(null);
    }
  };
});
