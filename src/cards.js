export const sizes = [24, 36, 48, 72];
export const prizes = ["Ambo", "Terno", "Quaterna", "Cinquina", "Tombola"];

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

// Prioritize recipients with the most free slots and break ties randomly.
function distribute(columns, destinations, capacity, minimum) {
  const slots = Array.from({ length: destinations }, () => ({
    space: capacity,
    cols: [],
  }));
  const order = shuffle(columns.map((values, index) => ({ values, index })));
  order.sort((a, b) => b.values.length - a.values.length);
  for (const { values, index } of order) {
    const ranked = shuffle([...slots]).sort((a, b) => b.space - a.space);
    const extra = values.length - minimum * destinations;
    ranked.forEach((slot, i) => {
      const count = minimum + Number(i < extra);
      slot.cols[index] = values.splice(0, count);
      slot.space -= count;
    });
  }
  return slots.map((s) => s.cols);
}

function series() {
  const columns = Array.from({ length: 9 }, () => []);
  for (let n = 1; n <= 90; n++)
    columns[Math.min(8, Math.floor(n / 10))].push(n);
  return distribute(columns.map(shuffle), 6, 15, 1).map((cols) => {
    const rows = distribute(cols, 3, 5, 0);
    // Once the positions are set, sort each column from top to bottom.
    for (let i = 0; i < 9; i++) {
      const values = rows.flatMap((row) => row[i]).sort((a, b) => a - b);
      for (const row of rows) row[i] = row[i].length ? values.shift() : null;
    }
    return { rows, owner: "" };
  });
}
export function generate(size) {
  if (!sizes.includes(size))
    throw new RangeError("Numero di cartelle non valido");
  const cards = [];
  const seen = new Set();
  while (cards.length < size) {
    const batch = series();
    const ids = batch.map((card) =>
      card.rows
        .flat()
        .filter(Boolean)
        .sort((a, b) => a - b)
        .join(","),
    );
    if (ids.some((id) => seen.has(id))) continue;
    ids.forEach((id) => seen.add(id));
    cards.push(...batch);
  }
  return cards;
}

export function validCards(cards) {
  return (
    Array.isArray(cards) &&
    (!cards.length || sizes.includes(cards.length)) &&
    cards.every(
      (card) =>
        typeof card.owner === "string" &&
        Array.isArray(card.rows) &&
        card.rows.length === 3 &&
        card.rows.every(
          (row) =>
            Array.isArray(row) &&
            row.length === 9 &&
            row.filter(Boolean).length === 5 &&
            row.every(
              (n) => n === null || (Number.isInteger(n) && n >= 1 && n <= 90),
            ),
        ) &&
        new Set(card.rows.flat().filter(Boolean)).size === 15,
    )
  );
}

// The second through fifth matches in each row determine when it qualifies for each row prize.
export function results(cards, drawn) {
  if (!cards.length) return [];
  const times = new Map(drawn.map((n, i) => [n, i + 1]));
  const awards = prizes.map((name) => ({ name, turn: Infinity, winners: [] }));
  function record(index, turn, id) {
    const award = awards[index];
    if (!Number.isFinite(turn) || turn > award.turn) return;
    if (turn < award.turn) {
      award.turn = turn;
      award.winners = [];
    }
    award.winners.push(id);
  }
  cards.forEach(({ rows }, id) => {
    let completed = 0;
    for (const row of rows) {
      const turns = row
        .filter(Boolean)
        .map((n) => times.get(n) ?? Infinity)
        .sort((a, b) => a - b);
      for (let i = 1; i <= 4; i++) record(i - 1, turns[i], id);
      completed = Math.max(completed, turns[4]);
    }
    record(4, completed, id);
  });
  return awards.filter((a) => a.winners.length);
}
