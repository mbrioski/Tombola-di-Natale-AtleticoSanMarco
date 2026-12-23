import test from "node:test";
import assert from "node:assert/strict";
import { generate, results, sizes, validCards, prizes } from "./cards.js";
import { numbers, restore } from "./game.js";

for (const size of sizes)
  test(size + " cartelle distinte in serie complete", () => {
    const cards = generate(size);
    assert.equal(cards.length, size);
    assert.ok(validCards(cards));
    assert.equal(
      new Set(cards.map((c) => c.rows.flat().filter(Boolean).sort().join()))
        .size,
      size,
    );
    for (let i = 0; i < size; i += 6)
      assert.deepEqual(
        cards
          .slice(i, i + 6)
          .flatMap((c) => c.rows.flat())
          .filter(Boolean)
          .sort((a, b) => a - b),
        numbers,
      );
    for (const card of cards)
      for (let i = 0; i < 9; i++) {
        const col = card.rows.map((row) => row[i]).filter(Boolean);
        assert.ok(col.length);
        assert.deepEqual(
          col,
          [...col].sort((a, b) => a - b),
        );
        assert.ok(col.every((n) => Math.min(8, Math.floor(n / 10)) === i));
      }
    cards[0].owner = "Maria Test";
    const setup = { deck: [], count: 0, cards };
    assert.deepEqual(restore(JSON.stringify(setup)), setup);
  });
test("premi sulla stessa riga, ex aequo e nessuna riassegnazione", () => {
  const card = {
    rows: [numbers.slice(0, 5), numbers.slice(5, 10), numbers.slice(10, 15)],
  };
  const cards = [card, card, { rows: [numbers.slice(15, 20)] }];
  assert.deepEqual(results(cards, [1, 6, 11]), []);
  const awards = results(cards, numbers);
  assert.deepEqual(
    awards.map((a) => a.name),
    prizes,
  );
  assert.deepEqual(
    awards.map((a) => a.turn),
    [2, 3, 4, 5, 15],
  );
  for (const a of awards) assert.deepEqual(a.winners, [0, 1]);
});

test("senza cartelle digitali non ci sono premi nemmeno al 90° numero", () => {
  const saved = JSON.stringify({ deck: numbers, count: 90, cards: [] });
  const game = restore(saved);
  assert.deepEqual(results(game.cards, game.deck), []);
});
