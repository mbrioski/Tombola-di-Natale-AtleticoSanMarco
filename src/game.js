import { validCards } from "./cards.js";
export const numbers = Array.from({ length: 90 }, (_, i) => i + 1);
export const key = "tombola.natale.v1";

export function start(previous, random = Math.random) {
  const deck = [...numbers];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (deck[0] === previous?.deck?.[0]) {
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
    const { deck, count, cards, pending } = JSON.parse(raw);
    if (cards !== undefined && !validCards(cards)) return null;
    if (count === 0 && cards && Array.isArray(deck) && deck.length === 0)
      return { deck, count, cards };

    if (
      Number.isInteger(count) &&
      count >= (cards ? 0 : 1) &&
      count <= 90 &&
      Array.isArray(deck) &&
      deck.length === 90 &&
      numbers.every((n) => deck.includes(n))
    ) {
      return {
        deck,
        count,
        ...(cards ? { cards } : {}),
        ...(pending === true ? { pending: true } : {}),
      };
    }
  } catch {
    // No valid saved game was found.
  }
  return null;
}
