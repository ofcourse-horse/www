import test from "node:test";
import assert from "node:assert/strict";
import { evaluate, trio } from "./stamps.js";
const entries = (fn) => Object.fromEntries(trio.map((id, i) => [id, fn(i)]));
test("calendar days, milestones and permanent awards", () => {
  const book = {
    days: entries((i) => ({ best: 5, date: i ? "now" : "then" })),
    earned: {},
  };
  const stamps = entries(() => []);
  assert.deepEqual(evaluate(book, stamps, "now"), ["Day tripper", "Seasoned"]);
  book.days[trio[0]].date = "now";
  assert.deepEqual(evaluate(book, stamps, "now"), ["Rush hour"]);
  assert.deepEqual(
    evaluate(
      book,
      entries(() => ["day10"]),
      "later",
    ),
    ["Collector", "Nothing runs on time"],
  );
  assert.deepEqual(evaluate(book, stamps, "later"), []);
  assert.equal(book.earned.same, "now");
});
test("other games count towards totals without changing the transit challenges", () => {
  const book = { days: {}, earned: {} };
  const extra = (n) => Array.from({ length: n }, (_, i) => "stamp" + i);
  const stamps = { ...entries(() => ["one"]), extra: [...extra(20), "stamp0"] };
  assert.deepEqual(evaluate(book, stamps, "today"), ["Collector"]);
  stamps.extra = extra(21);
  assert.deepEqual(evaluate(book, stamps, "today"), ["Stamp album"]);
  stamps.extra = extra(45);
  assert.deepEqual(evaluate(book, stamps, "today"), ["Philatelist"]);
});
