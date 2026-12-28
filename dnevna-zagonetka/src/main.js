import { KruzicClient } from "@kruzic/game-sdk/client";
import { check, codeFor, LENGTH, nextStreak, shareText, status, streakToday, SYMBOLS, today, TRIES } from "./rules.js";

const sdk = new KruzicClient({ gameId: "dnevna-zagonetka" });
const $ = (id) => document.getElementById(id);

const day = today();
const code = codeFor(day);
let guesses = []; // današnji pokušaji
let current = []; // red koji igrač upravo sastavlja
let streak = null; // { day, count }

// ---- Napredak -------------------------------------------------------------

/** Kada učitavanje ne uspe, igra ne počinje iznova: tako ne može da pregazi sačuvan napredak. */
async function load() {
  $("play").inert = true;
  try {
    const [game, savedStreak] = await Promise.all([sdk.getData("game"), sdk.getData("streak")]);
    guesses = game?.day === day ? game.guesses : [];
    streak = savedStreak;
  } catch {
    $("message").textContent = "Napredak nije učitan. Proverite vezu i otvorite igru ponovo.";
    return;
  }
  current = [];
  $("message").textContent = "";
  $("play").inert = false;
  draw();
}

const save = (key, value) =>
  sdk.setData(key, value).catch(() => {
    $("message").textContent = "Napredak nije sačuvan. Proverite vezu.";
  });

// ---- Igra -----------------------------------------------------------------

async function submit() {
  if (current.length < LENGTH) return;
  if (guesses.length === 0) sdk.setGameplayActive(true); // runda je počela: Kružić je ne prekriva
  guesses = [...guesses, current];
  current = [];
  draw();
  await save("game", { day, guesses });

  const now = status(guesses, code);
  if (now === "playing") return;
  streak = nextStreak(streak, day, now === "won");
  draw();
  await save("streak", streak);
  await sdk.cancelReminder("daily"); // današnja zagonetka je rešena
  if (await sdk.supports("friend-results")) {
    await sdk
      .submitResult({ field: "result", round: day, value: now === "won" ? guesses.length : null })
      .catch(() => {}); // rezultat za prijatelje nije podešen na kontrolnoj tabli
  }
  sdk.setGameplayActive(false); // tek pošto je sve sačuvano
}

function draw() {
  const now = status(guesses, code);
  $("board").replaceChildren(
    ...Array.from({ length: TRIES }, (_, i) => {
      const row = document.createElement("li");
      const symbols = guesses[i] ?? (i === guesses.length ? current : []);
      for (let c = 0; c < LENGTH; c++) row.append(Object.assign(document.createElement("span"), { textContent: SYMBOLS[symbols[c]] ?? "" }));
      const marks = document.createElement("b");
      if (guesses[i]) {
        const { exact, near } = check(guesses[i], code);
        marks.textContent = "●".repeat(exact) + "○".repeat(near) || "–";
        marks.ariaLabel = `Na pravom mestu: ${exact}, na drugom: ${near}`;
      }
      row.append(marks);
      return row;
    }),
  );
  $("guess").disabled = current.length < LENGTH;
  $("undo").disabled = current.length === 0;
  $("play").hidden = now !== "playing";
  $("end").hidden = now === "playing";
  if (now === "playing") return;
  $("result").textContent = now === "won" ? `Rešeno iz ${guesses.length}. pokušaja` : `Šifra je ${code.map((s) => SYMBOLS[s]).join(" ")}`;
  $("streak").textContent = `Dana zaredom: ${streakToday(streak, day)}`;
  showEndButtons();
}

/** Dugme se vidi samo kada ga igrač može iskoristiti. */
async function showEndButtons() {
  const [signedIn, signIn, reminders, friends] = await Promise.all([
    sdk.isSignedIn(),
    sdk.supports("sign-in"),
    sdk.supports("reminders"),
    sdk.supports("friend-results"),
  ]);
  $("signin").hidden = signedIn || !signIn;
  $("remind").hidden = !signedIn || !reminders;
  $("friends").hidden = !signedIn || !friends;
}

// ---- Dugmad ---------------------------------------------------------------

SYMBOLS.forEach((symbol, i) => {
  const key = Object.assign(document.createElement("button"), { textContent: symbol });
  key.onclick = () => {
    if (current.length < LENGTH) current.push(i);
    draw();
  };
  $("keys").append(key);
});
$("undo").onclick = () => {
  current.pop();
  draw();
};
$("guess").onclick = submit;

$("share").onclick = async () => {
  const text = shareText(guesses, code, day);
  if (!(await sdk.share(text))) $("message").textContent = text;
};
$("friends").onclick = () =>
  sdk.openFriendResults({ field: "result", round: day }).catch(() => {
    $("message").textContent = "Rezultati nisu učitani. Pokušajte ponovo.";
  });
$("signin").onclick = () => sdk.requestSignIn(`Niz: ${streakToday(streak, day)}`);
$("remind").onclick = async () => {
  const at = new Date();
  at.setDate(at.getDate() + 1);
  at.setHours(8, 0, 0, 0);
  const set = await sdk
    .scheduleReminder({ key: "daily", title: "Nova zagonetka", body: `Niz koji čuvate: ${streakToday(streak, day)}`, at })
    .catch(() => false);
  $("remind").disabled = set;
  $("message").textContent = set ? "Podsetnik je zakazan." : "Podsetnik nije zakazan.";
};

// ---- Početak --------------------------------------------------------------

const applyTheme = (theme) => (document.documentElement.style.colorScheme = theme);
sdk.onThemeChange(applyTheme);
sdk.onUserChange(load); // prijava ili drugi nalog: u memoriji su podaci prethodnog igrača
async function start() {
  applyTheme(await sdk.getTheme());
  await load();
  sdk.ready();
}
start();
