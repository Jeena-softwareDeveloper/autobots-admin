import type { ApiSuccessResponse } from '../types/api.types';
import type {
  CreateSubscriptionPlanPayload,
  SubscriptionPlanItem,
  UpdateSubscriptionPlanPayload
} from '../types/plan.types';
import { apiClient } from './apiClient';

export const planService = {
  async listPlans(): Promise<SubscriptionPlanItem[]> {
    const response = await apiClient.get<ApiSuccessResponse<SubscriptionPlanItem[]>>(
      '/admin/plans'
    );
    if (!response.data || !Array.isArray(response.data.data)) {
      throw new Error('Unexpected response while loading subscription plans');
    }
    return response.data.data;
  },

  async createPlan(
    payload: CreateSubscriptionPlanPayload
  ): Promise<SubscriptionPlanItem> {
    const response = await apiClient.post<ApiSuccessResponse<SubscriptionPlanItem>>(
      '/admin/plans',
      payload
    );
    return response.data.data;
  },

  async updatePlan(
    planId: string,
    payload: UpdateSubscriptionPlanPayload
  ): Promise<SubscriptionPlanItem> {
    const response = await apiClient.patch<ApiSuccessResponse<SubscriptionPlanItem>>(
      `/admin/plans/${encodeURIComponent(planId)}`,
      payload
    );
    return response.data.data;
  },

  async deletePlan(
    planId: string
  ): Promise<{ mode: 'disabled' | 'deleted'; plan: SubscriptionPlanItem }> {
    const response = await apiClient.delete<
      ApiSuccessResponse<{ mode: 'disabled' | 'deleted'; plan: SubscriptionPlanItem }>
    >(`/admin/plans/${encodeURIComponent(planId)}`);
    return response.data.data;
  }
};
