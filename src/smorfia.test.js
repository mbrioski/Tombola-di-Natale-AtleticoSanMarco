import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { numbers } from "./game.js";

test("every number has a Smorfia entry and a recorded announcement", () => {
  const entries = JSON.parse(
    readFileSync(new URL("./smorfia.json", import.meta.url)),
  );
  assert.deepEqual(Object.keys(entries).map(Number), numbers);
  assert.deepEqual(entries[4], ["’O puorco", "Il maiale"]);
  for (const number of numbers) {
    const [phrase, translation] = entries[number];
    assert.ok(phrase.trim());
    assert.equal(typeof translation, "string");
    const clip = readFileSync(
      new URL(`./assets/smorfia/${number}.mp3`, import.meta.url),
    );
    assert.ok(clip.length > 4096, `Missing or truncated audio for ${number}`);
  }
});
