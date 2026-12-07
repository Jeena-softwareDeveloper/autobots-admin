import type {
  AdminOverview,
  AdminTenantDetail,
  AdminTenantListItem,
  AdminTenantMutationResult,
  AuditLogEntry,
  CreateTenantAdminPayload,
  PgBossJobItem,
  PgBossJobState,
  PlanStatus,
  TenantQuota,
  UpdateTenantFullPayload,
  UpdateTenantPlanPayload,
  UpdateTenantQuotaPayload
} from '../types/admin.types';
import type { ApiSuccessResponse, CursorPage } from '../types/api.types';
import { apiClient } from './apiClient';

export const adminService = {
  async getOverview(): Promise<AdminOverview> {
    const response = await apiClient.get<ApiSuccessResponse<AdminOverview>>(
      '/admin/overview'
    );
    return response.data.data;
  },

  async listTenants(params: {
    cursor?: string;
    limit?: number;
    planStatus?: PlanStatus;
    search?: string;
  } = {}): Promise<CursorPage<AdminTenantListItem>> {
    const response = await apiClient.get<
      ApiSuccessResponse<CursorPage<AdminTenantListItem>>
    >('/admin/tenants', { params });
    return response.data.data;
  },

  async getTenantDetail(tenantId: string): Promise<AdminTenantDetail> {
    const response = await apiClient.get<ApiSuccessResponse<AdminTenantDetail>>(
      `/admin/tenants/${encodeURIComponent(tenantId)}`
    );
    return response.data.data;
  },

  async createTenant(
    payload: CreateTenantAdminPayload
  ): Promise<AdminTenantMutationResult> {
    const response = await apiClient.post<
      ApiSuccessResponse<AdminTenantMutationResult>
    >('/admin/tenants', payload);
    return response.data.data;
  },

  async updateTenant(
    tenantId: string,
    payload: UpdateTenantFullPayload
  ): Promise<AdminTenantMutationResult> {
    const response = await apiClient.patch<
      ApiSuccessResponse<AdminTenantMutationResult>
    >(`/admin/tenants/${encodeURIComponent(tenantId)}`, payload);
    return response.data.data;
  },

  async updateTenantPlan(
    tenantId: string,
    payload: UpdateTenantPlanPayload
  ): Promise<{ tenant: { id: string; planStatus: PlanStatus }; quota: TenantQuota }> {
    const response = await apiClient.patch<
      ApiSuccessResponse<{
        tenant: { id: string; planStatus: PlanStatus };
        quota: TenantQuota;
      }>
    >(`/admin/tenants/${encodeURIComponent(tenantId)}/plan`, payload);
    return response.data.data;
  },

  async updateTenantQuota(
    tenantId: string,
    payload: UpdateTenantQuotaPayload
  ): Promise<TenantQuota> {
    const response = await apiClient.patch<ApiSuccessResponse<TenantQuota>>(
      `/admin/tenants/${encodeURIComponent(tenantId)}/quota`,
      payload
    );
    return response.data.data;
  },

  async listJobs(params: {
    cursor?: string;
    limit?: number;
    state?: PgBossJobState;
    name?: string;
  } = {}): Promise<CursorPage<PgBossJobItem>> {
    const response = await apiClient.get<ApiSuccessResponse<CursorPage<PgBossJobItem>>>(
      '/admin/jobs',
      { params }
    );
    return response.data.data;
  },

  async retryJob(
    jobId: string
  ): Promise<{ retried: true; jobId: string; queueName: string }> {
    const response = await apiClient.post<
      ApiSuccessResponse<{ retried: true; jobId: string; queueName: string }>
    >(`/admin/jobs/${encodeURIComponent(jobId)}/retry`);
    return response.data.data;
  },

  async listAuditLogs(params: {
    cursor?: string;
    limit?: number;
    targetTenantId?: string;
  } = {}): Promise<CursorPage<AuditLogEntry>> {
    const response = await apiClient.get<ApiSuccessResponse<CursorPage<AuditLogEntry>>>(
      '/admin/audit-logs',
      { params }
    );
    return response.data.data;
  }
};
