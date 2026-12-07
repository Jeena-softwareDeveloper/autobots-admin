export type PlatformRole = 'USER' | 'SUPER_ADMIN';

export interface Profile {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  avatarUrl: string | null;
  preferredLanguage: string;
  platformRole: PlatformRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RequestOtpResult {
  sessionId: string;
  expiresAt: string;
}

export interface VerifyOtpResult {
  accessToken: string;
  refreshToken: string;
  profile: Profile;
}

export interface RefreshTokenResult {
  accessToken: string;
}
