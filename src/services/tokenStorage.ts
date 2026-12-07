const KEYS = {
  ACCESS_TOKEN: 'jeenora_admin_access_token',
  REFRESH_TOKEN: 'jeenora_admin_refresh_token'
} as const;

export const tokenStorage = {
  getAccessToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }
    return window.localStorage.getItem(KEYS.ACCESS_TOKEN);
  },

  setAccessToken(token: string): void {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.setItem(KEYS.ACCESS_TOKEN, token);
  },

  getRefreshToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }
    return window.localStorage.getItem(KEYS.REFRESH_TOKEN);
  },

  setTokens(accessToken: string, refreshToken: string): void {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.setItem(KEYS.ACCESS_TOKEN, accessToken);
    window.localStorage.setItem(KEYS.REFRESH_TOKEN, refreshToken);
  },

  clearAll(): void {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.removeItem(KEYS.ACCESS_TOKEN);
    window.localStorage.removeItem(KEYS.REFRESH_TOKEN);
  }
};
