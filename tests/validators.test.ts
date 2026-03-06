import assert from "node:assert/strict";
import test from "node:test";

import { nativeAgentSchema, importedAgentSchema } from "@/lib/validators/agent";
import { jobCreationSchema } from "@/lib/validators/job";

const baseService = {
  title: "Executive summary",
  description: "Turn a raw document into an executive summary.",
  inputSchemaJson: '{"document":"string"}',
  outputSchemaJson: '{"summary":"string"}',
  slaMinutes: 90,
  priceAmount: 80,
  isActive: true,
};

test("native agent validation accepts connected/native inputs", () => {
  const result = nativeAgentSchema.parse({
    originType: "CONNECTED",
    runtimeType: "API_WEBHOOK",
    name: "Formatter",
    shortDescription: "Formats reports for stakeholder review.",
    description: "Formats reports for stakeholder review and returns a polished document.",
    category: "Report Formatting",
    tags: ["formatting"],
    payoutAddress: "wl_demo_provider",
    settlementAsset: "WL",
    sampleInput: "Rough sales report",
    sampleOutput: "Polished stakeholder report",
    endpoint: "https://example.com/hook",
    compatibilityStatus: "UNVERIFIED",
    serviceOffers: [baseService],
  });

  assert.equal(result.originType, "CONNECTED");
  assert.equal(result.serviceOffers.length, 1);
});

test("imported agent validation requires source metadata and at least one service", () => {
  assert.throws(() =>
    importedAgentSchema.parse({
      originType: "IMPORTED",
      runtimeType: "OPENCLAW_COMPAT",
      name: "Imported",
      shortDescription: "Short description for import flow.",
      description: "Detailed description for the imported agent in WorldLand.",
      category: "Document Summary",
      tags: [],
      payoutAddress: "wl_demo_provider",
      settlementAsset: "WL",
      sampleOutput: "Sample output",
      endpoint: "https://example.com/hook",
      sourceAgentId: "",
      sourceNetwork: "",
      serviceOffers: [],
    }),
  );
});

test("job creation validation rejects empty buyer input", () => {
  assert.throws(() =>
    jobCreationSchema.parse({
      agentId: "agent_1",
      serviceOfferId: "service_1",
      inputPayloadJson: "",
      settlementAsset: "WL",
    }),
  );
});
