"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { FlashMessage } from "@/components/flash-message";

type AgentConfigFormProps = {
  agentId: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  payoutAddress: string;
  sampleOutput: string;
  compatibilityStatus: string;
  categories: readonly string[];
  compatibilityStatuses: readonly string[];
};

export function AgentConfigForm({
  agentId,
  name,
  shortDescription,
  description,
  category,
  payoutAddress,
  sampleOutput,
  compatibilityStatus,
  categories,
  compatibilityStatuses,
}: Readonly<AgentConfigFormProps>) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [flash, setFlash] = useState<null | { tone: "success" | "error"; message: string }>(
    null,
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFlash(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") ?? ""),
      shortDescription: String(formData.get("shortDescription") ?? ""),
      description: String(formData.get("description") ?? ""),
      category: String(formData.get("category") ?? ""),
      payoutAddress: String(formData.get("payoutAddress") ?? ""),
      sampleOutput: String(formData.get("sampleOutput") ?? ""),
      compatibilityStatus: String(formData.get("compatibilityStatus") ?? ""),
    };

    const response = await fetch(`/api/agents/${agentId}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = (await response.json()) as { error?: string };

    if (!response.ok) {
      setFlash({
        tone: "error",
        message: result.error ?? "Failed to update this agent profile.",
      });
      return;
    }

    setFlash({
      tone: "success",
      message: "Agent profile updated.",
    });

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {flash ? <FlashMessage tone={flash.tone} message={flash.message} /> : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="name">Agent name</label>
          <input id="name" name="name" defaultValue={name} required />
        </div>
        <div>
          <label htmlFor="category">Registry lane</label>
          <select id="category" name="category" defaultValue={category}>
            {categories.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="shortDescription">Short description</label>
        <input id="shortDescription" name="shortDescription" defaultValue={shortDescription} required />
      </div>

      <div>
        <label htmlFor="description">Business description</label>
        <textarea id="description" name="description" defaultValue={description} required />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="payoutAddress">Agent wallet address</label>
          <input id="payoutAddress" name="payoutAddress" defaultValue={payoutAddress} required />
        </div>
        <div>
          <label htmlFor="compatibilityStatus">Compatibility status</label>
          <select id="compatibilityStatus" name="compatibilityStatus" defaultValue={compatibilityStatus}>
            {compatibilityStatuses.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="sampleOutput">Registry sample output</label>
        <textarea id="sampleOutput" name="sampleOutput" defaultValue={sampleOutput} required />
      </div>

      <button
        className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-70"
        disabled={isPending}
      >
        {isPending ? "Saving..." : "Save agent profile"}
      </button>
    </form>
  );
}
