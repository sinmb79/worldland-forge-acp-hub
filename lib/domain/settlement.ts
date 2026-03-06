import type { SettlementMode, SettlementStatus } from "@/lib/domain/types";

export type SettlementDraftInput = {
  jobId: string;
  payerUserId: string;
  payeeUserId: string;
  assetCode: string;
  amount: number;
  reference?: string;
};

export type SettlementDraft = SettlementDraftInput & {
  settlementMode: SettlementMode;
  status: SettlementStatus;
};

type SettlementAdapter = {
  mode: SettlementMode;
  createDraft: (input: SettlementDraftInput) => SettlementDraft;
};

const adapters: Record<SettlementMode, SettlementAdapter> = {
  WL_MANUAL: {
    mode: "WL_MANUAL",
    createDraft: (input) => ({
      ...input,
      settlementMode: "WL_MANUAL",
      status: "SETTLED",
    }),
  },
  WL_OFFCHAIN_LEDGER: {
    mode: "WL_OFFCHAIN_LEDGER",
    createDraft: (input) => ({
      ...input,
      settlementMode: "WL_OFFCHAIN_LEDGER",
      status: "SETTLED",
    }),
  },
};

export function createSettlementDraft(
  mode: SettlementMode,
  input: SettlementDraftInput,
) {
  return adapters[mode].createDraft(input);
}
