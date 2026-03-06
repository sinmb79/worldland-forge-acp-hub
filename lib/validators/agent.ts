import { z } from "zod";

import {
  agentCategories,
  agentOriginTypes,
  agentRuntimeTypes,
  compatibilityStatuses,
} from "@/lib/domain/types";

export const serviceOfferSchema = z.object({
  title: z.string().min(3, "Service title is required."),
  description: z.string().min(10, "Service description is required."),
  inputSchemaJson: z.string().min(2, "Input schema is required."),
  outputSchemaJson: z.string().min(2, "Output schema is required."),
  slaMinutes: z.coerce.number().int().positive("SLA must be a positive number."),
  priceAmount: z.coerce
    .number()
    .int()
    .nonnegative("Price must be zero or greater."),
  isActive: z.boolean().default(true),
});

const agentBaseSchema = z.object({
  originType: z.enum(agentOriginTypes),
  runtimeType: z.enum(agentRuntimeTypes),
  name: z.string().min(2, "Agent name is required."),
  shortDescription: z.string().min(10, "Short description is too short."),
  description: z.string().min(20, "Description is too short."),
  category: z.enum(agentCategories),
  tags: z.array(z.string()).default([]),
  payoutAddress: z.string().min(4, "Payout address is required."),
  settlementAsset: z.string().default("WL"),
  sampleInput: z.string().optional(),
  sampleOutput: z.string().min(10, "Sample output is required."),
  endpoint: z.string().min(4).optional(),
  compatibilityStatus: z.enum(compatibilityStatuses).default("UNVERIFIED"),
  serviceOffers: z.array(serviceOfferSchema).min(1, "At least one service is required."),
});

export const nativeAgentSchema = agentBaseSchema.extend({
  originType: z.enum(["NATIVE", "CONNECTED"]),
});

export const importedAgentSchema = agentBaseSchema.extend({
  originType: z.literal("IMPORTED"),
  sourceAgentId: z.string().min(2, "Source agent identifier is required."),
  sourceNetwork: z.string().min(2, "Source network is required."),
  endpoint: z.string().min(4, "Runtime connection details are required."),
});

export const agentDraftUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  shortDescription: z.string().min(10).optional(),
  description: z.string().min(20).optional(),
  category: z.enum(agentCategories).optional(),
  payoutAddress: z.string().min(4).optional(),
  sampleOutput: z.string().min(10).optional(),
  compatibilityStatus: z.enum(compatibilityStatuses).optional(),
});

export type NativeAgentInput = z.infer<typeof nativeAgentSchema>;
export type ImportedAgentInput = z.infer<typeof importedAgentSchema>;
export type ServiceOfferInput = z.infer<typeof serviceOfferSchema>;
