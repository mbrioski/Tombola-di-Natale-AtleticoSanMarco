import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { announcementText } from "./announcer.js";
import { numbers } from "./game.js";

test("every number has a Smorfia entry and an Italian-only announcement", () => {
  const entries = JSON.parse(
    readFileSync(new URL("./smorfia.json", import.meta.url)),
  );
  assert.deepEqual(Object.keys(entries).map(Number), numbers);
  assert.deepEqual(entries[4], ["’O puorco", "Il maiale"]);
  for (const number of numbers) {
    const [phrase, translation] = entries[number];
    assert.ok(phrase.trim());
    assert.equal(typeof translation, "string");
    assert.equal(announcementText(number), `${number}! ${translation || phrase}`);
  }
  assert.equal(announcementText(4), "4! Il maiale");
  assert.equal(announcementText(1), "1! L’Italia");
});
