// Pravila igre: obične funkcije, bez SDK-a i bez stranice, pa se lako testiraju.

// \uFE0E: znak kao tekst, ne kao emodži (iPhone)
export const SYMBOLS = ["▲", "■", "★", "♥\uFE0E", "♣\uFE0E", "☾"];
export const LENGTH = 4;
export const TRIES = 6;

/** Današnji datum u Srbiji, npr. "2026-12-28". Svi igrači dobijaju novu zagonetku u isto vreme. */
export const today = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Belgrade" }).format(now);

/** Datum pre ili posle `days` dana. */
export const shift = (day, days) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** Šifra za taj dan, ista kod svih igrača: niz od četiri broja od 0 do 5. */
export function codeFor(day) {
  let seed = 2166136261;
  for (const char of day) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  return Array.from({ length: LENGTH }, () => {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x6d2b79f5;
    return ((seed ^ (seed >>> 13)) >>> 0) % SYMBOLS.length;
  });
}

/** Koliko znakova je na pravom mestu (`exact`) i koliko ih je u šifri na drugom (`near`). */
export function check(guess, code) {
  const exact = guess.filter((symbol, i) => symbol === code[i]).length;
  const shared = SYMBOLS.reduce(
    (sum, _, s) => sum + Math.min(guess.filter((x) => x === s).length, code.filter((x) => x === s).length),
    0,
  );
  return { exact, near: shared - exact };
}

/** "playing", "won" ili "lost". */
export function status(guesses, code) {
  const last = guesses.at(-1);
  if (last && check(last, code).exact === LENGTH) return "won";
  return guesses.length >= TRIES ? "lost" : "playing";
}

/** Niz dana posle današnje igre. `streak` je sačuvano `{ day, count }` ili null. */
export function nextStreak(streak, day, won) {
  if (streak?.day === day) return streak; // današnja igra je već uračunata
  if (!won) return { day, count: 0 };
  return { day, count: streak?.day === shift(day, -1) ? streak.count + 1 : 1 };
}

/** Koliko niz vredi danas: prekinut je ako je igrač preskočio dan. */
export const streakToday = (streak, day) =>
  streak && streak.day >= shift(day, -1) ? streak.count : 0;

/** Tekst za deljenje, bez otkrivanja šifre. */
export function shareText(guesses, code, day) {
  const won = status(guesses, code) === "won";
  const rows = guesses.map((guess) => {
    const { exact, near } = check(guess, code);
    return "●".repeat(exact) + "○".repeat(near) + "·".repeat(LENGTH - exact - near);
  });
  return [`Dnevna zagonetka ${day}: ${won ? guesses.length : "X"}/${TRIES}`, ...rows].join("\n");
}
