import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createWriteStream, type WriteStream } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { setTimeout as delay } from "node:timers/promises";

import { PrismaClient } from "@prisma/client";
import { chromium, type Locator, type Page } from "playwright";

const prisma = new PrismaClient();

const baseUrl = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000";
const projectRoot = process.cwd();
const outputDir = path.join(projectRoot, "output", "playwright");
const devServerLogPath = path.join(outputDir, "e2e-dev-server.log");

type ManagedServer = {
  child: ChildProcess | null;
  startedByScript: boolean;
  logStream?: WriteStream;
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function npmCommand() {
  return "npm";
}

function getSpawnEnv() {
  return { ...process.env } as NodeJS.ProcessEnv;
}

function spawnProcess(command: string, args: string[], options?: Parameters<typeof spawn>[2]) {
  if (process.platform === "win32") {
    return spawn("cmd.exe", ["/c", command, ...args], {
      ...options,
      env: options?.env ?? getSpawnEnv(),
    });
  }

  return spawn(command, args, {
    ...options,
    env: options?.env ?? getSpawnEnv(),
  });
}

async function runCommand(command: string, args: string[], label: string) {
  await new Promise<void>((resolve, reject) => {
    const child = spawnProcess(command, args, {
      cwd: projectRoot,
      stdio: "inherit",
    });

    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`${label} failed with exit code ${code ?? "unknown"}.`));
    });
  });
}

async function seedDatabase() {
  console.log("Seeding database...");
  await runCommand(npmCommand(), ["run", "db:seed"], "db:seed");
}

async function isServerReady() {
  try {
    const response = await fetch(`${baseUrl}/sign-in`, {
      redirect: "manual",
    });

    return response.status < 500;
  } catch {
    return false;
  }
}

async function waitForServer() {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (await isServerReady()) {
      return;
    }

    await delay(500);
  }

  throw new Error(`Timed out waiting for dev server at ${baseUrl}.`);
}

async function ensureServer(): Promise<ManagedServer> {
  if (await isServerReady()) {
    console.log(`Using existing server at ${baseUrl}`);
    return {
      child: null,
      startedByScript: false,
    };
  }

  console.log(`Starting dev server at ${baseUrl}`);
  const logStream = createWriteStream(devServerLogPath, { flags: "w" });
  const child = spawnProcess(
    npmCommand(),
    ["run", "dev", "--", "--hostname", "127.0.0.1", "--port", "3000"],
    {
      cwd: projectRoot,
      detached: process.platform !== "win32",
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  child.stdout?.pipe(logStream);
  child.stderr?.pipe(logStream);

  await waitForServer();

  return {
    child,
    startedByScript: true,
    logStream,
  };
}

async function waitForChildExit(child: ChildProcess, timeoutMs: number) {
  if (child.exitCode !== null) {
    return true;
  }

  return new Promise<boolean>((resolve) => {
    const timeout = setTimeout(() => {
      cleanup();
      resolve(false);
    }, timeoutMs);

    const onExit = () => {
      cleanup();
      resolve(true);
    };

    const cleanup = () => {
      clearTimeout(timeout);
      child.off("exit", onExit);
    };

    child.once("exit", onExit);
  });
}

async function closeServerLog(server: ManagedServer) {
  server.child?.stdout?.destroy();
  server.child?.stderr?.destroy();

  if (!server.logStream) {
    return;
  }

  await new Promise<void>((resolve) => {
    server.logStream?.end(() => resolve());
  });
}

async function stopServer(server: ManagedServer) {
  if (!server.startedByScript || !server.child?.pid) {
    return;
  }

  console.log("Stopping dev server...");

  if (process.platform === "win32") {
    await new Promise<void>((resolve) => {
      const killer = spawnProcess("taskkill", ["/pid", String(server.child?.pid), "/t", "/f"], {
        cwd: projectRoot,
        stdio: "ignore",
      });

      killer.once("exit", () => resolve());
      killer.once("error", () => resolve());
    });

    await waitForChildExit(server.child, 5_000);
    await closeServerLog(server);
    return;
  }

  try {
    process.kill(-server.child.pid, "SIGTERM");
  } catch {
    server.child.kill("SIGTERM");
  }

  const stoppedGracefully = await waitForChildExit(server.child, 5_000);

  if (!stoppedGracefully) {
    try {
      process.kill(-server.child.pid, "SIGKILL");
    } catch {
      server.child.kill("SIGKILL");
    }

    await waitForChildExit(server.child, 5_000);
  }

  await closeServerLog(server);
}

async function waitForVisible(locator: Locator) {
  await locator.waitFor({ state: "visible", timeout: 20_000 });
}

async function saveScreenshot(page: Page, filename: string) {
  await page.screenshot({
    path: path.join(outputDir, filename),
    fullPage: true,
  });
}

async function signInAs(page: Page, userName: string, redirectPath: string) {
  const signInUrl = `${baseUrl}/sign-in?redirect=${encodeURIComponent(redirectPath)}`;

  await page.goto(signInUrl);
  await waitForVisible(page.getByRole("heading", { name: "Choose a seeded local profile" }));

  await Promise.all([
    page.waitForURL(new RegExp(`${escapeRegExp(baseUrl)}${escapeRegExp(redirectPath)}(?:\\?.*)?$`), {
      timeout: 20_000,
    }),
    page.getByRole("button", { name: `Continue as ${userName}` }).click(),
  ]);
}

async function runBuyerFlow(page: Page, runToken: string) {
  console.log("Buyer flow: create job");
  await signInAs(page, "Demo Buyer", "/agents/webhook-formatter");
  await waitForVisible(page.getByRole("heading", { name: "Webhook Formatter" }));

  const buyerInput = JSON.stringify(
    {
      raw_report: `Weekly pipeline update for ${runToken}.`,
      audience: "client",
      priority: "high",
    },
    null,
    2,
  );

  await page.getByLabel("Request payload").fill(buyerInput);

  await Promise.all([
    page.waitForURL(new RegExp(`${escapeRegExp(baseUrl)}/jobs/[^?]+\\?success=Job\\+created$`), {
      timeout: 20_000,
    }),
    page.getByRole("button", { name: "Create request" }).click(),
  ]);

  await waitForVisible(page.getByText("Job created", { exact: true }));
  await waitForVisible(page.getByText(runToken));
  await saveScreenshot(page, "e2e-buyer-created.png");

  const jobId = new URL(page.url()).pathname.split("/").filter(Boolean).at(-1);
  assert.ok(jobId, "Failed to capture job id after buyer flow.");

  return jobId;
}

async function runProviderFlow(page: Page, jobId: string, runToken: string) {
  console.log(`Provider flow: accept and deliver job ${jobId}`);
  await signInAs(page, "Demo Provider", `/jobs/${jobId}`);
  await waitForVisible(page.getByRole("heading", { name: "Webhook Formatter - Client report formatter" }));
  await waitForVisible(page.getByText(runToken));

  await Promise.all([
    page.waitForURL(new RegExp(`${escapeRegExp(baseUrl)}/jobs/${escapeRegExp(jobId)}\\?success=Job\\+accepted$`), {
      timeout: 20_000,
    }),
    page.getByRole("button", { name: "Accept job" }).click(),
  ]);

  await waitForVisible(page.getByText("Job accepted", { exact: true }));
  await waitForVisible(page.getByLabel("Text output"));

  await page.getByLabel("Text output").fill(
    `Formatted client-ready report completed for ${runToken}.`,
  );
  await page.getByLabel("Structured output JSON").fill(
    JSON.stringify(
      {
        summary: `Formatted report generated for ${runToken}.`,
        sections: ["headline", "highlights", "risks", "next_steps"],
      },
      null,
      2,
    ),
  );
  await page.getByLabel("Notes").fill("Smoke test delivery submitted by the provider flow.");

  await Promise.all([
    page.waitForURL(
      new RegExp(`${escapeRegExp(baseUrl)}/jobs/${escapeRegExp(jobId)}\\?success=Delivery\\+submitted$`),
      { timeout: 20_000 },
    ),
    page.getByRole("button", { name: "Deliver result" }).click(),
  ]);

  await waitForVisible(page.getByText("Delivery submitted", { exact: true }));
  await waitForVisible(page.getByText(/^DELIVERED$/));
  await saveScreenshot(page, "e2e-provider-delivered.png");
}

async function runAdminFlow(page: Page, jobId: string, runToken: string) {
  console.log(`Admin flow: review and settle job ${jobId}`);
  await signInAs(page, "Demo Admin", `/jobs/${jobId}`);
  await waitForVisible(page.getByRole("heading", { name: "Webhook Formatter - Client report formatter" }));

  const reviewNotes = `Approved during automated browser validation for ${runToken}.`;
  const settlementReference = `e2e-settlement-${runToken}`;

  await page.getByLabel("Decision").selectOption("APPROVE");
  await page.getByLabel("Notes").fill(reviewNotes);

  await Promise.all([
    page.waitForURL(new RegExp(`${escapeRegExp(baseUrl)}/jobs/${escapeRegExp(jobId)}\\?success=Review\\+saved$`), {
      timeout: 20_000,
    }),
    page.getByRole("button", { name: "Save review" }).click(),
  ]);

  await waitForVisible(page.getByText("Review saved", { exact: true }));
  await waitForVisible(page.getByLabel("Reference"));
  await page.getByLabel("Reference").fill(settlementReference);

  await Promise.all([
    page.waitForURL(new RegExp(`${escapeRegExp(baseUrl)}/admin\\?settled=1$`), {
      timeout: 20_000,
    }),
    page.getByRole("button", { name: "Record settlement" }).click(),
  ]);

  await waitForVisible(page.getByText("Settlement recorded."));
  await saveScreenshot(page, "e2e-admin-settled.png");

  return {
    reviewNotes,
    settlementReference,
  };
}

async function verifyInDatabase(jobId: string, reviewNotes: string, settlementReference: string) {
  console.log(`Verifying database state for ${jobId}`);
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: {
      id: true,
      status: true,
      reviewStatus: true,
      settlementStatus: true,
      deliveries: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          textOutput: true,
          structuredOutputJson: true,
          notes: true,
        },
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          decision: true,
          notes: true,
        },
      },
      settlements: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          amount: true,
          assetCode: true,
          settlementMode: true,
          status: true,
          reference: true,
        },
      },
    },
  });

  assert.ok(job, `Job ${jobId} was not found after the browser flow.`);
  assert.equal(job.status, "SETTLED");
  assert.equal(job.reviewStatus, "APPROVED");
  assert.equal(job.settlementStatus, "SETTLED");
  assert.equal(job.deliveries[0]?.notes, "Smoke test delivery submitted by the provider flow.");
  assert.equal(job.reviews[0]?.decision, "APPROVE");
  assert.equal(job.reviews[0]?.notes, reviewNotes);
  assert.equal(job.settlements[0]?.status, "SETTLED");
  assert.equal(job.settlements[0]?.reference, settlementReference);

  return job;
}

async function main() {
  await mkdir(outputDir, { recursive: true });

  const runToken = `smoke-${Date.now()}`;
  let server: ManagedServer | null = null;

  try {
    await seedDatabase();
    server = await ensureServer();

    const browser = await chromium.launch({
      headless: process.env.E2E_HEADED !== "1",
    });

    try {
      const buyerContext = await browser.newContext({ baseURL: baseUrl, viewport: { width: 1440, height: 1100 } });
      const providerContext = await browser.newContext({ baseURL: baseUrl, viewport: { width: 1440, height: 1100 } });
      const adminContext = await browser.newContext({ baseURL: baseUrl, viewport: { width: 1440, height: 1100 } });

      try {
        const jobId = await runBuyerFlow(await buyerContext.newPage(), runToken);
        await runProviderFlow(await providerContext.newPage(), jobId, runToken);
        const adminResult = await runAdminFlow(await adminContext.newPage(), jobId, runToken);
        const job = await verifyInDatabase(jobId, adminResult.reviewNotes, adminResult.settlementReference);

        await writeFile(
          path.join(outputDir, "e2e-report.json"),
          JSON.stringify(
            {
              baseUrl,
              runToken,
              jobId,
              job,
            },
            null,
            2,
          ),
        );

        console.log(`E2E smoke passed for job ${jobId}`);
      } finally {
        await Promise.all([buyerContext.close(), providerContext.close(), adminContext.close()]);
      }
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes("Executable doesn't exist")
      ) {
        throw new Error(`${error.message}\nRun \`npm run e2e:install\` and retry.`);
      }

      throw error;
    } finally {
      await browser.close();
    }
  } finally {
    await prisma.$disconnect();

    if (server) {
      await stopServer(server);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
