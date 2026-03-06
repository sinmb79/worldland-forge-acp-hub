import { getBoolean, getInteger, getOptionalString, getRequiredString } from "@/lib/form-utils";
import { toTagList } from "@/lib/utils";

export function buildPrimaryServiceFromForm(formData: FormData) {
  return {
    title: getRequiredString(formData, "serviceTitle"),
    description: getRequiredString(formData, "serviceDescription"),
    inputSchemaJson: getRequiredString(formData, "serviceInputSchema"),
    outputSchemaJson: getRequiredString(formData, "serviceOutputSchema"),
    slaMinutes: getInteger(formData, "serviceSlaMinutes"),
    priceAmount: getInteger(formData, "servicePriceAmount"),
    isActive: true,
  };
}

export function buildImportedAgentFromForm(formData: FormData) {
  return {
    originType: "IMPORTED" as const,
    runtimeType: getRequiredString(formData, "runtimeType"),
    name: getRequiredString(formData, "name"),
    shortDescription: getRequiredString(formData, "shortDescription"),
    description: getRequiredString(formData, "description"),
    category: getRequiredString(formData, "category"),
    tags: toTagList(getOptionalString(formData, "tags")),
    payoutAddress: getRequiredString(formData, "payoutAddress"),
    settlementAsset: getRequiredString(formData, "settlementAsset") || "WL",
    sampleInput: getOptionalString(formData, "sampleInput"),
    sampleOutput: getRequiredString(formData, "sampleOutput"),
    endpoint: getRequiredString(formData, "endpoint"),
    compatibilityStatus: "UNVERIFIED" as const,
    sourceAgentId: getRequiredString(formData, "sourceAgentId"),
    sourceNetwork: getRequiredString(formData, "sourceNetwork"),
    serviceOffers: [buildPrimaryServiceFromForm(formData)],
  };
}

export function buildNativeAgentFromForm(formData: FormData) {
  return {
    originType: (getRequiredString(formData, "originType") || "NATIVE") as
      | "NATIVE"
      | "CONNECTED",
    runtimeType: getRequiredString(formData, "runtimeType"),
    name: getRequiredString(formData, "name"),
    shortDescription: getRequiredString(formData, "shortDescription"),
    description: getRequiredString(formData, "description"),
    category: getRequiredString(formData, "category"),
    tags: toTagList(getOptionalString(formData, "tags")),
    payoutAddress: getRequiredString(formData, "payoutAddress"),
    settlementAsset: getRequiredString(formData, "settlementAsset") || "WL",
    sampleInput: getOptionalString(formData, "sampleInput"),
    sampleOutput: getRequiredString(formData, "sampleOutput"),
    endpoint: getOptionalString(formData, "endpoint"),
    compatibilityStatus: "UNVERIFIED" as const,
    serviceOffers: [buildPrimaryServiceFromForm(formData)],
  };
}

export function buildServiceFromForm(formData: FormData) {
  return {
    agentId: getRequiredString(formData, "agentId"),
    title: getRequiredString(formData, "title"),
    description: getRequiredString(formData, "description"),
    inputSchemaJson: getRequiredString(formData, "inputSchemaJson"),
    outputSchemaJson: getRequiredString(formData, "outputSchemaJson"),
    slaMinutes: getInteger(formData, "slaMinutes"),
    priceAmount: getInteger(formData, "priceAmount"),
    isActive: getBoolean(formData, "isActive") || true,
  };
}

export function buildJobFromForm(formData: FormData) {
  return {
    agentId: getRequiredString(formData, "agentId"),
    serviceOfferId: getRequiredString(formData, "serviceOfferId"),
    inputPayloadJson: getRequiredString(formData, "inputPayloadJson"),
    settlementAsset: getRequiredString(formData, "settlementAsset") || "WL",
  };
}

export function buildReviewFromForm(formData: FormData) {
  return {
    decision: getRequiredString(formData, "decision"),
    notes: getOptionalString(formData, "notes"),
  };
}

export function buildSettlementFromForm(formData: FormData) {
  return {
    amount: getInteger(formData, "amount"),
    assetCode: getRequiredString(formData, "assetCode") || "WL",
    settlementMode: getRequiredString(formData, "settlementMode"),
    reference: getOptionalString(formData, "reference"),
  };
}
