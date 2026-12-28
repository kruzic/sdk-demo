import assert from "node:assert/strict";
import { test } from "node:test";
import { newGame, play } from "./rules.js";

const run = (columns, game = newGame(["ana", "luka"], 0, "1")) =>
  columns.reduce((g, column) => play(g, g.players[g.turn], column), game);

test("žeton pada na dno kolone, a igrači se smenjuju", () => {
  const game = run([3, 3]);
  assert.equal(game.cells[5 * 7 + 3], 0);
  assert.equal(game.cells[4 * 7 + 3], 1);
  assert.equal(game.turn, 0);
});

test("četiri u nizu: vodoravno, uspravno i ukoso", () => {
  assert.equal(run([0, 0, 1, 1, 2, 2, 3]).winner, 0);
  assert.equal(run([0, 1, 0, 1, 0, 1, 0]).winner, 0);
  assert.equal(run([0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3]).winner, 0);
  assert.equal(run([6, 5, 5, 4, 4, 3, 4, 3, 3, 0, 3]).winner, 0);
});

test("niz se ne nastavlja u sledećem redu", () => {
  // 4, 5, 6 u donjem redu i 0 u redu iznad
  assert.equal(run([0, 4, 0, 5, 1, 6, 2]).winner, null);
});

test("nedozvoljeni potezi", () => {
  const game = newGame(["ana", "luka"], 0, "1");
  assert.equal(play(game, "luka", 0), null); // nije na potezu
  assert.equal(play(game, "ana", 7), null);
  assert.equal(play(game, "ana", "0"), null);
  assert.equal(play(run([0, 0, 0, 0, 0, 0]), "ana", 0), null); // puna kolona
  assert.equal(play(run([0, 0, 1, 1, 2, 2, 3]), "luka", 4), null); // partija je gotova
  assert.equal(play(null, "ana", 0), null);
});

test("puna tabla bez pobednika je nerešena", () => {
  const cells = "0011001 1100110 0011001 1100110 0011001 110011".replaceAll(" ", "").split("").map(Number);
  const game = { ...newGame(["ana", "luka"], 0, "1"), cells: [null, ...cells].slice(0, 42), turn: 1 };
  assert.equal(play(game, "luka", 0)?.winner, "draw");
});
