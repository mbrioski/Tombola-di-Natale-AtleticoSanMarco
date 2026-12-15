export const numbers = Array.from({ length: 90 }, (_, i) => i + 1);
export const key = "tombola.natale.v1";

export function start(previous, random = Math.random) {
  const deck = [...numbers];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (deck[0] === previous?.deck[0]) {
    const j = 1 + Math.floor(random() * 89);
    [deck[0], deck[j]] = [deck[j], deck[0]];
  }
  return { deck, count: 1 };
}

export function draw(game) {
  return game.count < 90 ? { ...game, count: game.count + 1 } : game;
}

export function restore(raw) {
  try {
    const { deck, count } = JSON.parse(raw);
    if (
      Number.isInteger(count) &&
      count >= 1 &&
      count <= 90 &&
      Array.isArray(deck) &&
      deck.length === 90 &&
      numbers.every((n) => deck.includes(n))
    ) {
      return { deck, count };
    }
  } catch {
    // Nessuna partita valida.
  }
  return null;
}
