// Pravila igre: obične funkcije, bez SDK-a i bez stranice, pa se lako testiraju.

export const COLUMNS = 7;
export const ROWS = 6;

/**
 * Nova partija. `players` su ID-jevi dva igrača, a prvi igra onaj na mestu `first`.
 * `cells` ide red po red odozgo: null, 0 ili 1.
 */
export const newGame = (players, first, match) => ({
  match, // oznaka partije: revanš u istoj sobi je druga partija
  players,
  first,
  turn: first,
  cells: Array(COLUMNS * ROWS).fill(null),
  winner: null, // 0, 1 ili "draw"
});

const LINES = [];
for (let r = 0; r < ROWS; r++)
  for (let c = 0; c < COLUMNS; c++)
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const endColumn = c + 3 * dc;
      if (r + 3 * dr < ROWS && endColumn >= 0 && endColumn < COLUMNS)
        LINES.push([0, 1, 2, 3].map((n) => (r + n * dr) * COLUMNS + c + n * dc));
    }

/** Stanje posle poteza igrača `playerId` u kolonu `column`, ili null ako potez nije dozvoljen. */
export function play(game, playerId, column) {
  if (!game || game.winner !== null || game.players[game.turn] !== playerId) return null;
  if (!Number.isInteger(column) || column < 0 || column >= COLUMNS) return null;
  let row = ROWS - 1;
  while (row >= 0 && game.cells[row * COLUMNS + column] !== null) row--;
  if (row < 0) return null;

  const cells = [...game.cells];
  cells[row * COLUMNS + column] = game.turn;
  const won = LINES.some((line) => line.every((i) => cells[i] === game.turn));
  const winner = won ? game.turn : cells.includes(null) ? null : "draw";
  return { ...game, cells, winner, turn: 1 - game.turn };
}
