import type { PlatformRole } from './auth.types';

export type PlanStatus = 'TRIAL' | 'ACTIVE' | 'SUSPENDED';

export type TenantRole = 'OWNER' | 'MANAGER' | 'STAFF';

export type OAuthProvider =
  | 'META_ADS'
  | 'WHATSAPP_CLOUD'
  | 'RAZORPAY'
  | 'CASHFREE';

export type OAuthStatus = 'CONNECTED' | 'EXPIRED' | 'DISCONNECTED';

export type PgBossJobState =
  | 'failed'
  | 'active'
  | 'created'
  | 'retry'
  | 'completed';

export interface TenantQuota {
  id: string;
  tenantId: string;
  planExpiresAt: string | null;
  monthlyLeadScrapeLimit: number;
  monthlyAiReplyLimit: number;
  monthlyVoiceBillLimit: number;
  monthlySmsLimit: number;
  updatedByProfileId: string;
  updatedAt: string;
}

export interface TenantUsage {
  id: string;
  tenantId: string;
  periodKey: string;
  leadScrapesUsed: number;
  aiRepliesUsed: number;
  voiceBillsUsed: number;
  smsSentUsed: number;
  updatedAt: string;
}

export interface SafeOAuthConnection {
  provider: OAuthProvider;
  status: OAuthStatus;
  externalAccountId: string;
  expiresAt: string | null;
}

export interface BotConfig {
  id: string;
  tenantId: string;
  autoOutreachEnabled: boolean;
  aiCloserEnabled: boolean;
  autoRecoveryEnabled: boolean;
  aiSystemTone: string;
  reminderDaysBefore: number;
  updatedByProfileId: string;
  updatedAt: string;
}

export interface HostTelemetry {
  platform: string;
  arch: string;
  cpuCores: number;
  cpuModel: string;
  cpuUsagePercent: number;
  loadAvg1m: number;
  totalMemMb: number;
  usedMemMb: number;
  freeMemMb: number;
  memUsagePercent: number;
}

export interface ProcessTelemetry {
  uptimeSeconds: number;
  heapUsedMb: number;
  rssMb: number;
}

export interface AdminOverview {
  tenants: {
    total: number;
    active: number;
    trial: number;
    suspended: number;
  };
  bots: {
    totalLeads: number;
    totalInvoices: number;
    totalCollectedPaise: string;
  };
  currentMonthUsage: {
    leadScrapes: number;
    aiReplies: number;
    voiceBills: number;
    smsSent: number;
  };
  queue: {
    activeJobs: number;
    failedJobs: number;
    retryJobs: number;
  };
  runtime: {
    host: HostTelemetry;
    process: ProcessTelemetry;
    dbPoolTotal: number;
    dbPoolIdle: number;
    dbPoolWaiting: number;
  };
}

export interface AdminTenantListItem {
  id: string;
  businessName: string;
  gstin: string | null;
  businessAddress?: string | null;
  businessCategory: string;
  currentPlanId?: string | null;
  currentPlan?: {
    id: string;
    code: string;
    name: string;
    pricePaise: string;
    billingCycleDays: number;
  } | null;
  planStatus: PlanStatus;
  createdAt: string;
  updatedAt: string;
  ownerProfile: {
    id: string;
    fullName: string;
    phone: string | null;
    email: string | null;
  };
  quota: TenantQuota | null;
  currentMonthUsage: TenantUsage | null;
  _count: {
    leads: number;
    invoices: number;
  };
  oauthConnections: SafeOAuthConnection[];
}

export interface AdminTenantMember {
  id: string;
  role: TenantRole;
  createdAt: string;
  profile: {
    id: string;
    fullName: string;
    phone: string | null;
    email: string | null;
    avatarUrl: string | null;
    platformRole: PlatformRole;
  };
}

export interface AdminTenantAuditLogItem {
  id: string;
  action: string;
  payloadJson: unknown;
  createdAt: string;
  adminProfile: {
    id: string;
    fullName: string;
  };
}

export interface AdminTenantDetail {
  id: string;
  businessName: string;
  gstin: string | null;
  businessAddress: string | null;
  businessCategory: string;
  currentPlanId?: string | null;
  currentPlan?: {
    id: string;
    code: string;
    name: string;
    pricePaise: string;
    billingCycleDays: number;
  } | null;
  planStatus: PlanStatus;
  createdAt: string;
  updatedAt: string;
  ownerProfile: {
    id: string;
    fullName: string;
    phone: string | null;
    email: string | null;
    avatarUrl: string | null;
  };
  members: AdminTenantMember[];
  botConfig: BotConfig | null;
  quota: TenantQuota | null;
  usages: TenantUsage[];
  oauthConnections: SafeOAuthConnection[];
  recentAuditLogs: AdminTenantAuditLogItem[];
}

export interface UpdateTenantPlanPayload {
  planStatus: PlanStatus;
  planExpiresAt: string | null;
}

export interface UpdateTenantQuotaPayload {
  monthlyLeadScrapeLimit?: number;
  monthlyAiReplyLimit?: number;
  monthlyVoiceBillLimit?: number;
  monthlySmsLimit?: number;
}

export interface CreateTenantAdminPayload {
  ownerFullName: string;
  ownerPhone: string;
  businessName: string;
  businessCategory: string;
  gstin?: string | null;
  businessAddress?: string | null;
  planId?: string | null;
  planStatus: PlanStatus;
  planExpiresAt?: string | null;
  monthlyLeadScrapeLimit?: number;
  monthlyAiReplyLimit?: number;
  monthlyVoiceBillLimit?: number;
  monthlySmsLimit?: number;
}

export interface UpdateTenantFullPayload {
  businessName?: string;
  businessCategory?: string;
  gstin?: string | null;
  businessAddress?: string | null;
  planId?: string | null;
  planStatus?: PlanStatus;
  planExpiresAt?: string | null;
  monthlyLeadScrapeLimit?: number;
  monthlyAiReplyLimit?: number;
  monthlyVoiceBillLimit?: number;
  monthlySmsLimit?: number;
}

export interface AdminTenantMutationResult {
  tenant: {
    id: string;
    businessName: string;
    businessCategory: string;
    gstin: string | null;
    businessAddress: string | null;
    planStatus: PlanStatus;
  };
  quota: TenantQuota;
  ownerProfile?: {
    id: string;
    fullName: string;
    phone: string | null;
  };
}

export interface PgBossJobItem {
  id: string;
  name: string;
  state: string;
  retryCount: number;
  createdOn: string;
  completedOn: string | null;
  output: unknown;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  payloadJson: unknown;
  createdAt: string;
  adminProfile: {
    id: string;
    fullName: string;
  };
  targetTenant: {
    id: string;
    businessName: string;
  } | null;
}
