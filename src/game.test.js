import { test } from "node:test";
import assert from "node:assert/strict";
import { start, draw, restore, numbers } from "./game.js";

test("esaurisce tutti i numeri e si ferma al 90°", () => {
  let game = start();
  const seen = [];
  for (let i = 1; i <= 90; i++) {
    assert.equal(game.count, i);
    seen.push(game.deck[game.count - 1]);
    game = draw(game);
  }
  assert.deepEqual(
    seen.sort((a, b) => a - b),
    numbers,
  );
  assert.equal(game.count, 90);
});
test("cambia il primo numero anche se il mescolamento si ripete", () => {
  const fixed = () => 0.5;
  const previous = start(null, fixed);
  const next = start(previous, fixed);
  assert.notEqual(previous.deck[0], next.deck[0]);
  assert.equal(new Set(next.deck).size, 90);
});
test("riprende con lo stesso ordine e scarta dati corrotti", () => {
  const game = draw(start());
  assert.deepEqual(draw(restore(JSON.stringify(game))), draw(game));
  assert.equal(restore("{"), null);
  assert.equal(restore(JSON.stringify({ ...game, count: 91 })), null);
  assert.equal(
    restore(JSON.stringify({ ...game, deck: Array(90).fill(1) })),
    null,
  );
});
