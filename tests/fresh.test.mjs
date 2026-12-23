import assert from "node:assert/strict";
import { test } from "node:test";
import { mark, whatToDo } from "../portal/src/fresh.ts";

const page = (n) => `<script type="module" crossorigin src="./portal-assets/index-${n}.js"></script>`;
const base = { mine: "a", live: "a", playing: false, tried: null, awayMs: 0 };

test("a new page or a new game version gives a new mark", () => {
  assert.equal(mark(page("A"), "{1}"), mark(page("A"), "{1}"));
  assert.notEqual(mark(page("A"), "{1}"), mark(page("B"), "{1}"));
  assert.notEqual(mark(page("A"), "{1}"), mark(page("A"), "{2}"));
});
test("nothing new: leave the page alone", () => assert.equal(whatToDo(base), "nothing"));
test("something new: load it", () => assert.equal(whatToDo({ ...base, live: "b" }), "reload"));
test("never pull a game away from someone who is playing", () => {
  assert.equal(whatToDo({ ...base, live: "b", playing: true }), "offer");
  assert.equal(whatToDo({ ...base, playing: true, awayMs: 9e9 }), "nothing");
});
test("tries each new version only once, so it can never go round in circles", () => assert.equal(whatToDo({ ...base, live: "b", tried: "b" }), "nothing"));
test("after a long time away the ratings and colleagues' games are fetched again", () => assert.equal(whatToDo({ ...base, awayMs: 31 * 60e3 }), "reload"));
