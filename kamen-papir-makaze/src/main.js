import { KruzicClient } from "@kruzic/game-sdk/client";

const sdk = new KruzicClient({ gameId: "kamen-papir-makaze" });
const $ = (id) => document.getElementById(id);

let room = null;
let myPick = null;

/** `open` je poziv koji vraća sobu: create, join ili findMatch. */
async function enter(open) {
  $("menu").inert = true;
  $("message").textContent = "";
  try {
    await room?.leave();
    room = await open();
    myPick = null;
    room.onStateChange(draw);
    room.onPlayersChange(draw);
    room.onClose((reason) => {
      room = null;
      if (reason !== "left") $("message").textContent = "Veza sa sobom je prekinuta.";
      draw();
    });
  } catch (error) {
    $("message").textContent = `Soba nije otvorena: ${error.message}`;
  }
  $("menu").inert = false;
  draw();
}

// Stanje menja samo server. Igra šalje izbor i crta ono što server javi.
function draw() {
  const game = room?.state;
  const picking = game?.phase === "pick";
  $("menu").hidden = Boolean(room);
  $("table").hidden = !room;
  $("picks").hidden = !picking || myPick !== null;
  sdk.setGameplayActive(picking);
  if (!room) return;
  const opponent = room.players.find((p) => p.id !== room.myId);
  $("status").textContent = !game
    ? `Čekamo drugog igrača. Kod sobe: ${room.code}`
    : picking
      ? myPick === null ? "Izaberite" : `Vaš izbor: ${myPick}. Čekamo protivnika.`
      : result(game, opponent);
}

function result({ winner, picks }, opponent) {
  const outcome = winner === null ? "Nerešeno" : winner === room.myId ? "Pobeda" : "Poraz";
  const theirs = opponent && picks[opponent.id];
  return theirs ? `${outcome}. Izbor protivnika: ${theirs}.` : `${outcome}.`;
}

for (const button of document.querySelectorAll("[data-pick]"))
  button.onclick = () => {
    myPick = button.dataset.pick;
    room.send("pick", myPick);
    draw();
  };
$("create").onclick = () => enter(() => sdk.rooms.create({ maxPlayers: 2 }));
$("match").onclick = () => enter(() => sdk.rooms.findMatch({ maxPlayers: 2 }));
$("leave").onclick = () => room.leave();

async function start() {
  const [rooms, signedIn] = await Promise.all([sdk.supports("rooms"), sdk.isSignedIn()]);
  $("menu").hidden = !rooms || !signedIn;
  if (!rooms) $("message").textContent = "Ažurirajte aplikaciju da biste igrali sa drugima.";
  else if (!signedIn) $("message").textContent = "Prijavite se na Kružić da biste igrali sa drugima.";
  // Poziv koji je pokrenuo igru stiže čim počnemo da slušamo
  sdk.onJoin((code) => enter(() => sdk.rooms.join(code)));
  sdk.ready();
}
start();
