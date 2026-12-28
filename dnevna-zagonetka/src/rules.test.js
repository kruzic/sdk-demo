import assert from "node:assert/strict";
import { test } from "node:test";
import { check, codeFor, nextStreak, shareText, shift, status, streakToday, SYMBOLS, today } from "./rules.js";

test("dan se menja u ponoć po našem vremenu", () => {
  assert.equal(today(new Date("2026-12-28T22:59:00Z")), "2026-12-28");
  assert.equal(today(new Date("2026-12-28T23:01:00Z")), "2026-12-29");
  assert.equal(shift("2026-12-31", 1), "2027-01-01");
});

test("šifra je ista za isti dan, a dani se razlikuju", () => {
  assert.deepEqual(codeFor("2026-12-28"), codeFor("2026-12-28"));
  const codes = Array.from({ length: 365 }, (_, i) => codeFor(shift("2026-01-01", i)));
  assert.ok(new Set(codes.map(String)).size > 250);
  for (const symbol of SYMBOLS.keys()) {
    const share = codes.flat().filter((x) => x === symbol).length / (365 * 4);
    assert.ok(share > 0.12 && share < 0.21, `${symbol}: ${share}`);
  }
});

test("pravo mesto i drugo mesto, i kada se znak ponavlja", () => {
  assert.deepEqual(check([0, 1, 2, 3], [0, 1, 2, 3]), { exact: 4, near: 0 });
  assert.deepEqual(check([0, 0, 1, 1], [0, 1, 2, 2]), { exact: 1, near: 1 });
  assert.deepEqual(check([5, 5, 5, 5], [0, 1, 2, 3]), { exact: 0, near: 0 });
});

test("igra se završava pogotkom ili posle šest pokušaja", () => {
  const code = [0, 1, 2, 3];
  const miss = [4, 4, 4, 4];
  assert.equal(status([], code), "playing");
  assert.equal(status([miss, code], code), "won");
  assert.equal(status(Array(6).fill(miss), code), "lost");
});

test("niz raste iz dana u dan i prekida se preskočenim danom", () => {
  const first = nextStreak(null, "2026-12-27", true);
  const second = nextStreak(first, "2026-12-28", true);
  assert.equal(second.count, 2);
  assert.equal(nextStreak(second, "2026-12-28", true).count, 2);
  assert.equal(nextStreak(second, "2026-12-30", true).count, 1);
  assert.equal(nextStreak(second, "2026-12-29", false).count, 0);
  assert.equal(streakToday(second, "2026-12-29"), 2);
  assert.equal(streakToday(second, "2026-12-30"), 0);
});

test("deljenje ne otkriva šifru", () => {
  const code = [0, 1, 2, 3];
  assert.equal(shareText([[1, 0, 4, 4], code], code, "2026-12-28"), "Dnevna zagonetka 2026-12-28: 2/6\n○○··\n●●●●");
});
