export type BillingCycle = 'MONTHLY' | 'QUARTERLY' | 'YEARLY';

export interface PlanQuotas {
  leads: number;
  aiReplies: number;
  invoices: number;
  reminders: number;
}

export interface SubscriptionPlanItem {
  id: string;
  code: string;
  name: string;
  description: string | null;
  billingCycle: BillingCycle;
  durationDays: number;
  priceInr: number;
  priceUsd: number | null;
  pricePaise: string;
  billingCycleDays: number;
  badgeText: string | null;
  features: string[];
  quotasJson: Partial<PlanQuotas>;
  monthlyLeadScrapeLimit: number;
  monthlyAiReplyLimit: number;
  monthlyVoiceBillLimit: number;
  monthlySmsLimit: number;
  featuresJson: string[];
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
  updatedByProfileId: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    tenants: number;
    orders: number;
  };
}

export interface CreateSubscriptionPlanPayload {
  code: string;
  name: string;
  description?: string | null;
  billingCycle: BillingCycle;
  durationDays: number;
  priceInr: number;
  priceUsd?: number | null;
  badgeText?: string | null;
  features: string[];
  quotasJson: PlanQuotas;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface UpdateSubscriptionPlanPayload {
  name?: string;
  description?: string | null;
  billingCycle?: BillingCycle;
  durationDays?: number;
  priceInr?: number;
  priceUsd?: number | null;
  badgeText?: string | null;
  features?: string[];
  quotasJson?: PlanQuotas;
  isPopular?: boolean;
  isActive?: boolean;
  sortOrder?: number;
}
