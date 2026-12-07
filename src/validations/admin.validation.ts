import { z } from 'zod';

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const INDIAN_PHONE_REGEX = /^\+91[6-9]\d{9}$/;

export const updateTenantPlanSchema = z.object({
  planStatus: z.enum(['TRIAL', 'ACTIVE', 'SUSPENDED']),
  planExpiresAt: z.string().nullable()
});

export const updateTenantQuotaSchema = z.object({
  monthlyLeadScrapeLimit: z.coerce.number().int().min(1).max(1000000),
  monthlyAiReplyLimit: z.coerce.number().int().min(1).max(1000000),
  monthlyVoiceBillLimit: z.coerce.number().int().min(1).max(1000000),
  monthlySmsLimit: z.coerce.number().int().min(1).max(1000000)
});

export const createTenantAdminSchema = z.object({
  ownerFullName: z.string().trim().min(2, 'Owner name must be at least 2 characters').max(120),
  ownerPhone: z
    .string()
    .trim()
    .regex(INDIAN_PHONE_REGEX, 'Owner phone must be a valid 10-digit Indian mobile number (+91)'),
  businessName: z.string().trim().min(2, 'Business name must be at least 2 characters').max(160),
  businessCategory: z.string().trim().min(2, 'Business category is required').max(80),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(GSTIN_REGEX, 'Enter a valid 15-character GSTIN')
    .nullable()
    .optional(),
  businessAddress: z.string().trim().max(400).nullable().optional(),
  planId: z.string().uuid().nullable().optional(),
  planStatus: z.enum(['TRIAL', 'ACTIVE', 'SUSPENDED']),
  planExpiresAt: z.string().nullable().optional(),
  monthlyLeadScrapeLimit: z.coerce.number().int().min(1).max(1000000),
  monthlyAiReplyLimit: z.coerce.number().int().min(1).max(1000000),
  monthlyVoiceBillLimit: z.coerce.number().int().min(1).max(1000000),
  monthlySmsLimit: z.coerce.number().int().min(1).max(1000000)
});

export const updateTenantFullSchema = z.object({
  businessName: z.string().trim().min(2, 'Business name must be at least 2 characters').max(160),
  businessCategory: z.string().trim().min(2, 'Business category is required').max(80),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(GSTIN_REGEX, 'Enter a valid 15-character GSTIN')
    .nullable()
    .optional(),
  businessAddress: z.string().trim().max(400).nullable().optional(),
  planId: z.string().uuid().nullable().optional(),
  planStatus: z.enum(['TRIAL', 'ACTIVE', 'SUSPENDED']),
  planExpiresAt: z.string().nullable().optional(),
  monthlyLeadScrapeLimit: z.coerce.number().int().min(1).max(1000000),
  monthlyAiReplyLimit: z.coerce.number().int().min(1).max(1000000),
  monthlyVoiceBillLimit: z.coerce.number().int().min(1).max(1000000),
  monthlySmsLimit: z.coerce.number().int().min(1).max(1000000)
});
