// Keep the founding trio fixed when new games join the catalog.
export const trio = [
  "everything-is-delayed",
  "nobody-has-exact-change",
  "bridge-is-up",
];
export const challenges = [
  ["tour", "Day tripper", "Finish a day at the train station, toll plaza and drawbridges"],
  ["same", "Rush hour", "Finish a day at the train station, toll plaza and drawbridges on the same calendar day"],
  ["each", "Collector", "Earn a stamp at the train station, toll plaza and drawbridges"],
  ["d5", "Seasoned", "Reach day 5 at the train station, toll plaza and drawbridges"],
  ["d10", "Nothing runs on time", "Reach day 10 at the train station, toll plaza and drawbridges"],
  ["s25", "Stamp album", "Collect 25 stamps across the arcade"],
  ["s50", "Philatelist", "Collect 50 stamps across the arcade"],
];

export function evaluate(book, stamps, today) {
  const days = trio.map((id) =>
    Math.max(
      book.days[id]?.best || 0,
      ...stamps[id].map((s) =>
        /^day(5|10|15|20)$/.test(s) ? Number(s.slice(3)) : 0,
      ),
    ),
  );
  const total = Object.values(stamps).reduce(
    (n, list) => n + new Set(list).size,
    0,
  );
  const tests = {
    tour: () => days.every((d) => d >= 2),
    same: () => trio.every((id) => book.days[id]?.date === today),
    each: () => trio.every((id) => stamps[id].length > 0),
    d5: () => days.every((d) => d >= 5),
    d10: () => days.every((d) => d >= 10),
    // The original totals count previously earned arcade stamps too.
    s25: () => total + Object.keys(book.earned).length >= 25,
    s50: () => total + Object.keys(book.earned).length >= 50,
  };
  const awards = [];
  for (const [id, title] of challenges) {
    if (!book.earned[id] && tests[id]()) {
      book.earned[id] = today;
      awards.push(title);
    }
  }
  return awards;
}

export function collected(game) {
  try {
    const saved = JSON.parse(
      localStorage.getItem("horse:v1:" + game.id + ":stamps"),
    );
    return game.stamps
      .filter((s) => Array.isArray(saved) && saved.includes(s.id))
      .map((s) => s.id);
  } catch {
    return [];
  }
}

export function updateBook(games, gameId, completedDay) {
  const key = "horse:v1:arcade-book";
  const today = new Date().toLocaleDateString("en-CA");
  const book = JSON.parse(localStorage.getItem(key)) || {
    days: {},
    earned: {},
  };
  if (trio.includes(gameId) && completedDay) {
    book.days[gameId] = {
      best: Math.max(book.days[gameId]?.best || 0, completedDay + 1),
      date: today,
    };
  }
  const stamps = Object.fromEntries(games.map((g) => [g.id, collected(g)]));
  for (const id of trio) stamps[id] ??= [];
  const awards = evaluate(book, stamps, today);
  if (completedDay || awards.length)
    localStorage.setItem(key, JSON.stringify(book));
  return { awards, earned: book.earned };
}
