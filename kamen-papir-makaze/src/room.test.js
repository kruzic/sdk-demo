import assert from "node:assert/strict";
import { test } from "node:test";
import { testRoom } from "@kruzic/game-sdk/rules";
import rules from "../public/server/room.js";

async function start() {
  const room = testRoom(rules);
  await room.join("ana");
  await room.join("bora");
  return room;
}

test("izbor je tajan dok oba igrača ne izaberu", async () => {
  const room = await start();
  await room.message("ana", "pick", "kamen");
  assert.deepEqual(room.state, { phase: "pick" });
  await room.message("bora", "pick", "makaze");
  assert.equal(room.state.winner, "ana");
  assert.equal(room.finished[0].winner, "ana");
});

test("isti izbor je nerešeno, a nepoznat se ne računa", async () => {
  const room = await start();
  await room.message("ana", "pick", "bomba");
  assert.deepEqual(room.memory.picks, {});
  await room.message("ana", "pick", "papir");
  await room.message("bora", "pick", "papir");
  assert.equal(room.finished[0].winner, null);
});

test("gubi ko ne izabere na vreme i ko izađe", async () => {
  const late = await start();
  await late.message("bora", "pick", "papir");
  await late.wait(15_000);
  assert.equal(late.finished[0].winner, "bora");

  const left = await start();
  await left.leave("bora");
  assert.equal(left.finished[0].winner, "ana");
});
