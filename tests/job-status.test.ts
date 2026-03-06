import assert from "node:assert/strict";
import test from "node:test";

import {
  applyJobTransition,
  assertValidJobTransition,
  getAllowedJobTransitions,
  parseStatusHistory,
} from "@/lib/domain/job-status";

test("job status helper allows the documented forward transitions", () => {
  assert.deepEqual(getAllowedJobTransitions("REQUESTED"), [
    "ACCEPTED",
    "REJECTED",
    "REFUNDED",
  ]);
  assert.doesNotThrow(() => assertValidJobTransition("REQUESTED", "ACCEPTED"));
});

test("job status helper rejects invalid transitions", () => {
  assert.throws(() => assertValidJobTransition("REQUESTED", "SETTLED"));
});

test("applyJobTransition appends history entries", () => {
  const result = applyJobTransition("REQUESTED", "ACCEPTED", "[]", "provider_1", "Accepted");
  const history = parseStatusHistory(result.statusHistoryJson);

  assert.equal(result.status, "ACCEPTED");
  assert.equal(history.length, 1);
  assert.equal(history[0]?.status, "ACCEPTED");
  assert.equal(history[0]?.actor, "provider_1");
});
