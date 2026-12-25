import assert from "node:assert/strict";
import { test } from "node:test";
import { lend, startsGame, takeBack } from "../portal/src/sound.ts";

class Fake { state = "suspended"; async resume() { this.state = "running"; } async close() { this.state = "closed"; } }

test("only the link into a game starts the sound", () => {
  assert.equal(startsGame("#/spil/askedybet/spil"), true);
  for (const h of ["#/spil/askedybet", "#/", "#/topliste", "https://x.dk/#/spil/a/spil", null, undefined]) assert.equal(startsGame(h), false, String(h));
});
test("the game gets one sound that is playing, and it stops when the player leaves", () => {
  const here = { AudioContext: Fake };
  lend(here); const a = here.arcadeAudio; assert.equal(a.state, "running");
  lend(here); assert.equal(here.arcadeAudio, a);
  takeBack(here); assert.equal(a.state, "closed"); assert.equal(here.arcadeAudio, undefined);
  lend(here); assert.notEqual(here.arcadeAudio, a);
});
test("a browser without sound is left alone", () => { lend({}); lend({ AudioContext: class { constructor() { throw new Error("no"); } } }); takeBack({}); });
