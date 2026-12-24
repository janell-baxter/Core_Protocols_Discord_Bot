import test from "node:test";
import assert from "node:assert/strict";

import { formatCheckinValues, getInteractionUserId } from "./app.js";

test("getInteractionUserId supports guild and direct interactions", () => {
  assert.equal(getInteractionUserId({ member: { user: { id: "guild-user" } } }), "guild-user");
  assert.equal(getInteractionUserId({ user: { id: "direct-user" } }), "direct-user");
  assert.equal(getInteractionUserId({}), null);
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
