// Run: node scripts/check-logic.mts   Rules of the dice game, the toy script, the data and the roads.
import assert from "node:assert/strict";
import { best, bust, score } from "../src/game/dice.ts";
import { ScriptError, parse, run } from "../src/game/script.ts";
const cases: [number[], number][] = [[[1], 100], [[5], 50], [[2], 0], [[1, 1, 1], 1000], [[2, 2, 2], 200], [[6, 6, 6, 6], 1200], [[3, 3, 3, 3, 3], 1200], [[1, 2, 3, 4, 5], 500], [[2, 3, 4, 5, 6], 750], [[1, 2, 3, 4, 5, 6], 1500], [[1, 2, 3, 4, 5, 5], 550], [[1, 5, 2], 0], [[], 0], [[1, 1, 1, 5], 1050]];
for (const [d, s] of cases) assert.equal(score(d), s, d.join());
assert.ok(bust([2, 3, 4, 6])); assert.ok(!bust([2, 3, 4, 5])); assert.deepEqual(best([1, 2, 2]).pick, [0]);
const prog = (b: string) => `on event_message\n${b}\nend`;
assert.deepEqual(run(parse(prog('if message is "hi"\nsend "yo {message}"\nelse\nbow\nend')), "HI"), [{ do: "say", text: "yo HI" }]);
assert.deepEqual(run(parse(prog('if message is "hi"\nsend "yo"\nelse\nbow\nend')), "no"), [{ do: "bow" }]);
assert.equal(run(parse(prog("loop 99 times\nloop 99 times\njump\nend\nend")), "").length, 40);
for (const bad of ["", "bow", "on event_message\nbow", prog("dance"), prog("send hi"), prog("summon taxman"), prog("loop 2 times"), prog("bow\nend\nbow"), prog("loop 2 times\n".repeat(9))]) assert.throws(() => parse(bad), ScriptError, bad);
console.log("logic ok");

// The council chamber must seat any number of conferences, inside the room and with chairs big enough to press.
const { benches, chair, seating } = await import("../src/game/council.ts");
for (let n = 0; n <= 24; n++) {
  const seats = seating(benches(n)), w = chair(seats);
  assert.ok(seats.length >= n + 4, `${n} conferences, ${seats.length} seats`); assert.ok(w > 5, `chairs only ${w.toFixed(1)}% wide with ${n} conferences`);
  for (const a of seats) assert.ok(a.x > w / 2 && a.x < 100 - w / 2 && a.y > w * 0.95 && a.y < 100, `a seat leaves the room with ${n} conferences`);
}
console.log("council ok");
