import { z } from "zod";

import { reviewDecisions, settlementModes } from "@/lib/domain/types";

export const jobCreationSchema = z.object({
  agentId: z.string().min(1),
  serviceOfferId: z.string().min(1),
  inputPayloadJson: z.string().min(3, "Job input is required."),
  settlementAsset: z.string().default("WL"),
});

export const deliverySchema = z
  .object({
    textOutput: z.string().optional(),
    structuredOutputJson: z.string().optional(),
    notes: z.string().optional(),
    filePath: z.string().optional(),
  })
  .refine(
    (value) =>
      Boolean(
        value.textOutput?.trim() ||
          value.structuredOutputJson?.trim() ||
          value.filePath?.trim(),
      ),
    {
      message: "Provide text, structured output, or an attachment.",
      path: ["textOutput"],
    },
  );

export const reviewSchema = z.object({
  decision: z.enum(reviewDecisions),
  notes: z.string().optional(),
});

export const settlementSchema = z.object({
  amount: z.coerce.number().int().positive(),
  assetCode: z.string().default("WL"),
  settlementMode: z.enum(settlementModes),
  reference: z.string().optional(),
});

export type JobCreationInput = z.infer<typeof jobCreationSchema>;
