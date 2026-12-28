import { KruzicClient } from "@kruzic/game-sdk/client";
import { COLUMNS, newGame, play, ROWS } from "./rules.js";

const sdk = new KruzicClient({ gameId: "partija-za-dvoje" });
const $ = (id) => document.getElementById(id);

let room = null;
let entering = false;

// ---- Ulazak u sobu --------------------------------------------------------

/** `open` je poziv koji vraća sobu: create, join ili findMatch. */
async function enter(open) {
  if (entering) return;
  entering = true;
  $("menu").inert = true;
  $("message").textContent = "";
  try {
    await room?.leave();
    room = await open();
    listen(room);
  } catch (error) {
    $("message").textContent = `Soba nije otvorena: ${error.message}`;
    showMenu();
  }
  entering = false;
  $("menu").inert = false;
}

function listen(current) {
  $("menu").hidden = true;
  $("table").hidden = false;

  // Potezi stižu svima, a proverava ih i upisuje samo domaćin
  current.on("move", (column, from) => {
    if (current.me.isHost) move(from, column);
  });
  current.on("rematch", () => {
    if (current.me.isHost) startGame(true);
  });
  current.onStateChange(draw);
  current.onPlayersChange(seatPlayers);
  current.onClose((reason) => {
    room = null;
    sdk.setGameplayActive(false);
    showMenu();
    if (reason !== "left") $("message").textContent = "Veza sa sobom je prekinuta.";
  });
  seatPlayers();
}

/** Domaćin počinje partiju kada su dvoje tu, i ponovo kada se neko od njih promeni. */
function seatPlayers() {
  if (!room) return;
  const ids = room.players.map((p) => p.id);
  const samePlayers = room.state?.players.every((id) => ids.includes(id));
  if (room.me.isHost && ids.length === 2 && !samePlayers) startGame(false);
  draw();
}

// ---- Partija: samo kod domaćina -------------------------------------------

function startGame(rematch) {
  if (room.players.length < 2 || (rematch && room.state?.winner === null)) return;
  const first = rematch ? 1 - room.state.first : 0; // u revanšu počinje drugi igrač
  room.setPublic(false).catch(() => {}); // u partiju više ne ulaze nepoznati
  room.setState(newGame(room.players.map((p) => p.id), first, crypto.randomUUID()));
}

function move(playerId, column) {
  const next = play(room.state, playerId, column);
  if (next) room.setState(next);
}

// ---- Prikaz: kod oba igrača, iz zajedničkog stanja ------------------------

let reported = null; // partija čiji je ishod već poslat

function draw() {
  if (!room) return;
  const game = room.state;
  const opponent = room.players.find((p) => p.id !== room.myId);
  const mine = game ? game.players.indexOf(room.myId) : -1;
  const playing = Boolean(game && opponent && game.winner === null);
  const myTurn = playing && game.turn === mine;

  sdk.setGameplayActive(playing);
  $("invite").hidden = Boolean(opponent);
  $("again").hidden = !(game && opponent && game.winner !== null);
  $("turn").textContent = message(game, opponent, mine, myTurn);
  $("board").replaceChildren(
    ...Array.from({ length: COLUMNS }, (_, column) => {
      const button = document.createElement("button");
      button.ariaLabel = `Kolona ${column + 1}`;
      button.disabled = !myTurn || game.cells[column] !== null;
      button.onclick = () => (room.me.isHost ? move(room.myId, column) : room.send("move", column));
      for (let row = 0; row < ROWS; row++) {
        const disc = document.createElement("i");
        const owner = game?.cells[row * COLUMNS + column] ?? null;
        if (owner !== null) disc.className = `p${owner}`;
        button.append(disc);
      }
      return button;
    }),
  );
  if (game && opponent && game.winner !== null) report(game);
}

function message(game, opponent, mine, myTurn) {
  if (!opponent) return `Čekamo drugog igrača. Kod sobe: ${room.code}`;
  if (!opponent.connected) return `${opponent.username} se ponovo povezuje…`;
  if (!game) return "Partija počinje…";
  if (game.winner === "draw") return "Nerešeno";
  if (game.winner !== null) return game.winner === mine ? "Pobeda" : `${opponent.username} pobeđuje`;
  return myTurn ? "Vi ste na potezu" : `Na potezu: ${opponent.username}`;
}

/** Oba igrača javljaju ishod, pa Kružić zna koga sa kim da spoji sledeći put. */
async function report(game) {
  if (reported === game.match || game.winner === "draw") return;
  reported = game.match;
  if (await sdk.supports("ratings")) await room?.reportResult({ winner: game.players[game.winner], match: game.match });
}

// ---- Dugmad ---------------------------------------------------------------

function showMenu() {
  $("table").hidden = true;
  $("menu").hidden = false;
}

$("create").onclick = () => enter(() => sdk.rooms.create({ maxPlayers: 2 }));
$("match").onclick = () => enter(() => sdk.rooms.findMatch({ maxPlayers: 2 }));
$("join").onsubmit = (event) => {
  event.preventDefault();
  enter(() => sdk.rooms.join($("code").value.trim()));
};
$("invite").onclick = () => sdk.openInviteDialog();
$("again").onclick = () => (room.me.isHost ? startGame(true) : room.send("rematch"));
$("leave").onclick = () => room.leave();

// ---- Početak --------------------------------------------------------------

const applyTheme = (theme) => (document.documentElement.style.colorScheme = theme);

async function start() {
  sdk.onThemeChange(applyTheme);
  applyTheme(await sdk.getTheme());

  const [rooms, matchmaking, signedIn] = await Promise.all([
    sdk.supports("rooms"),
    sdk.supports("matchmaking"),
    sdk.isSignedIn(),
  ]);
  $("menu").hidden = !rooms || !signedIn;
  $("match").hidden = !matchmaking;
  if (!rooms) $("message").textContent = "Ažurirajte aplikaciju da biste igrali sa drugima.";
  else if (!signedIn) $("message").textContent = "Prijavite se na Kružić da biste igrali sa drugima.";

  // Poziv koji je pokrenuo igru stiže čim počnemo da slušamo
  sdk.onJoin((code) => enter(() => sdk.rooms.join(code)));
  sdk.ready();
}
start();
