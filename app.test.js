import test from "node:test";
import assert from "node:assert/strict";

import {
  formatCheckinValues,
  getInteractionUserId,
  isValidCheckinValues,
} from "./app.js";

test("getInteractionUserId supports guild and direct interactions", () => {
  assert.equal(getInteractionUserId({ member: { user: { id: "123456789012345678" } } }), "123456789012345678");
  assert.equal(getInteractionUserId({ user: { id: "123456789012345678" } }), "123456789012345678");
  assert.equal(getInteractionUserId({}), null);
  assert.equal(getInteractionUserId({ user: { id: "guild-user" } }), null);
});

test("formatCheckinValues handles one, two, and multiple emotions", () => {
  assert.equal(formatCheckinValues([]), "");
  assert.equal(formatCheckinValues(["😄 glad"]), "😄 glad");
  assert.equal(formatCheckinValues(["😄 glad", "😨 afraid"]), "😄 glad and 😨 afraid");
  assert.equal(
    formatCheckinValues(["😡 mad", "😭 sad", "😄 glad"]),
    "😡 mad, 😭 sad, and 😄 glad",
  );
});

test("isValidCheckinValues rejects duplicates and unknown emotions", () => {
  assert.equal(isValidCheckinValues(["😡 mad", "😄 glad"]), true);
  assert.equal(isValidCheckinValues(["😡 mad", "😡 mad"]), false);
  assert.equal(isValidCheckinValues(["unknown"]), false);
  assert.equal(isValidCheckinValues(null), false);
});
