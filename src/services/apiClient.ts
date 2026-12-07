import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig
} from 'axios';
import { env } from '../config/env';
import type {
  ApiError,
  ApiErrorResponse,
  ApiSuccessResponse
} from '../types/api.types';
import type { RefreshTokenResult } from '../types/auth.types';
import { tokenStorage } from './tokenStorage';

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export class ApiClientError extends Error implements ApiError {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

let sessionExpiredHandler: (() => void) | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function registerSessionExpiredHandler(handler: () => void): void {
  sessionExpiredHandler = handler;
}

async function performSingleFlightRefresh(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) {
      return null;
    }

    try {
      const response = await axios.post<ApiSuccessResponse<RefreshTokenResult>>(
        `${env.API_BASE_URL.replace(/\/+$/, '')}/auth/refresh`,
        { refreshToken },
        { timeout: 15000 }
      );
      const nextAccessToken = response.data.data.accessToken;
      tokenStorage.setAccessToken(nextAccessToken);
      return nextAccessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

function normalizeAxiosError(error: AxiosError<ApiErrorResponse>): ApiClientError {
  const statusCode = error.response?.status ?? 0;
  const serverError = error.response?.data?.error;
  const code = serverError?.code ?? (statusCode === 0 ? 'NETWORK_ERROR' : 'HTTP_ERROR');
  const message =
    serverError?.message ??
    (statusCode === 0
      ? 'Unable to connect to Jeenora API server.'
      : error.message);

  return new ApiClientError(statusCode, code, message, serverError?.details);
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL.replace(/\/+$/, ''),
  timeout: 20000,
  headers: {
    Accept: 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken();
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (rawError: unknown) => {
    if (!axios.isAxiosError<ApiErrorResponse>(rawError)) {
      return Promise.reject(rawError);
    }

    const originalRequest = rawError.config as RetriableRequestConfig | undefined;
    const status = rawError.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/refresh') &&
      !originalRequest.url?.includes('/auth/verify-otp')
    ) {
      originalRequest._retry = true;
      const newToken = await performSingleFlightRefresh();
      if (newToken) {
        originalRequest.headers.set('Authorization', `Bearer ${newToken}`);
        return apiClient(originalRequest);
      }

      tokenStorage.clearAll();
      if (sessionExpiredHandler) {
        sessionExpiredHandler();
      }
      return Promise.reject(normalizeAxiosError(rawError));
    }

    const normalized = normalizeAxiosError(rawError);
    if (status === 403 && normalized.code === 'FORBIDDEN_SUPER_ADMIN_ONLY') {
      tokenStorage.clearAll();
      if (sessionExpiredHandler) {
        sessionExpiredHandler();
      }
    }

    return Promise.reject(normalized);
  }
);
