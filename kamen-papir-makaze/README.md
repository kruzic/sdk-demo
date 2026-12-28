# Kamen, papir, makaze

Igra za dvoje u kojoj pravila vodi server Kružića, pa niko ne vidi tuđi izbor pre vremena.

```bash
npm install
npm run dev
npm test
```

Sobe rade samo na Kružiću, pa lokalno vidite početni ekran, a pravila proverava `npm test`. Partiju probajte iz test verzije, sa dva naloga.

- `public/server/room.js`: pravila. Vite ih kopira u `dist/server/room.js`, pored `index.html`.
- `src/main.js`: igra. Šalje izbor i crta stanje.
- `src/room.test.js`: test pravila, pomoću `testRoom`.

Uputstvo: [Pravila na serveru](https://support.kruzic.rs/developeri/sdk/pravila-na-serveru/)

## Na Kružiću

```bash
npx @kruzic/cli login
npx @kruzic/cli create "Moja partija" --online
npm run build && npx @kruzic/cli deploy
```

Zatim na kontrolnoj tabli, na stranici **SDK i ključevi**, uključite **Sobe za više igrača**.
