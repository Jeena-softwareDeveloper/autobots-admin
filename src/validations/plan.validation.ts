import { z } from 'zod';

const PLAN_CODE_REGEX = /^[A-Z0-9_]{3,50}$/;

export const subscriptionPlanFormSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      PLAN_CODE_REGEX,
      'Plan code must be 3-50 uppercase letters, digits, or underscores'
    ),
  name: z.string().trim().min(2, 'Plan name must be at least 2 characters').max(80),
  description: z.string().trim().max(300).nullable().optional(),
  billingCycle: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY']),
  durationDays: z.coerce.number().int().min(1).max(3650),
  priceInr: z.coerce
    .number()
    .int()
    .min(1, 'INR price must be at least ₹1')
    .max(10000000),
  priceUsd: z.union([
    z.literal('').transform(() => null),
    z.coerce.number().int().min(1).max(1000000)
  ]).nullable(),
  badgeText: z.string().trim().max(40).nullable().optional(),
  features: z
    .array(z.string().trim().min(1, 'Feature cannot be empty').max(160))
    .max(15),
  quotasJson: z.object({
    leads: z.coerce.number().int().min(1).max(10000000),
    aiReplies: z.coerce.number().int().min(1).max(10000000),
    invoices: z.coerce.number().int().min(1).max(10000000),
    reminders: z.coerce.number().int().min(1).max(10000000)
  }),
  isPopular: z.boolean(),
  isActive: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(10000)
});
