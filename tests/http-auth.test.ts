import assert from "node:assert/strict";
import test from "node:test";

import { NextResponse } from "next/server";

import {
  clearDemoSessionOnResponse,
  demoSessionCookie,
  setDemoSessionOnResponse,
} from "@/lib/auth";
import { jsonOrRedirect, redirectWithParams } from "@/lib/http";

test("jsonOrRedirect keeps JSON responses on the caller status code", async () => {
  const request = new Request("http://localhost/api/jobs", {
    headers: {
      accept: "application/json",
    },
  });

  const response = jsonOrRedirect(request, { ok: true }, "/jobs/job_1", { status: 201 });

  assert.equal(response.status, 201);
  assert.equal(response.headers.get("location"), null);
  assert.deepEqual(await response.json(), { ok: true });
});

test("jsonOrRedirect uses 303 for browser redirects even when JSON status is 201", () => {
  const request = new Request("http://127.0.0.1:3000/api/jobs", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
    },
  });

  const response = jsonOrRedirect(request, { id: "job_1" }, "/jobs/job_1", { status: 201 });

  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "/jobs/job_1");
});

test("redirectWithParams always returns a relative location", () => {
  const request = new Request("http://127.0.0.1:3000/sign-in", {
    method: "POST",
  });

  const response = redirectWithParams(request, "/sign-in", {
    redirectTo: "/jobs/job_1",
    error: "Missing session",
  });

  assert.equal(response.status, 303);
  assert.equal(
    response.headers.get("location"),
    "/sign-in?redirectTo=%2Fjobs%2Fjob_1&error=Missing+session",
  );
});

test("demo session helpers set and clear the session cookie on the response", () => {
  const response = new NextResponse(null, { status: 303 });

  setDemoSessionOnResponse(response, "user_123");
  assert.equal(response.cookies.get(demoSessionCookie)?.value, "user_123");

  clearDemoSessionOnResponse(response);
  const clearedCookie = response.cookies.get(demoSessionCookie);

  assert.equal(clearedCookie?.value, "");
  assert.equal(clearedCookie?.path, "/");
  assert.equal(clearedCookie?.expires?.toISOString(), new Date(0).toISOString());
});
