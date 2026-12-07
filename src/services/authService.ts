import type { ApiSuccessResponse } from '../types/api.types';
import type {
  Profile,
  RefreshTokenResult,
  RequestOtpResult,
  VerifyOtpResult
} from '../types/auth.types';
import { apiClient } from './apiClient';

export const authService = {
  async requestOtp(phone: string): Promise<RequestOtpResult> {
    const response = await apiClient.post<ApiSuccessResponse<RequestOtpResult>>(
      '/auth/request-otp',
      { phone }
    );
    return response.data.data;
  },

  async verifyOtp(phone: string, otp: string): Promise<VerifyOtpResult> {
    const response = await apiClient.post<ApiSuccessResponse<VerifyOtpResult>>(
      '/auth/verify-otp',
      { phone, otp }
    );
    return response.data.data;
  },

  async getMe(): Promise<Profile> {
    const response = await apiClient.get<ApiSuccessResponse<Profile>>('/profiles/me');
    return response.data.data;
  },

  async refresh(refreshToken: string): Promise<RefreshTokenResult> {
    const response = await apiClient.post<ApiSuccessResponse<RefreshTokenResult>>(
      '/auth/refresh',
      { refreshToken }
    );
    return response.data.data;
  },

  async logout(): Promise<{ loggedOut: true }> {
    const response = await apiClient.post<ApiSuccessResponse<{ loggedOut: true }>>(
      '/auth/logout'
    );
    return response.data.data;
  }
};
