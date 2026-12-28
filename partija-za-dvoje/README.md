# Partija za dvoje

Četiri u nizu za dva igrača, bez servera.

```bash
npm install
npm run dev
npm test
```

Sobe rade samo na Kružiću, pa lokalno vidite početni ekran. Partiju probajte iz test verzije, sa dva naloga.

## Šta pokazuje

| Mogućnost | Gde u kodu | Uputstvo |
|---|---|---|
| Soba, ulazak po kodu i preko poziva | `enter`, `onJoin` | [Sobe](https://support.kruzic.rs/developeri/sdk/sobe/), [Pozivi](https://support.kruzic.rs/developeri/sdk/pozivi/) |
| Domaćin proverava poteze i jedini menja stanje | `move`, `startGame` | [Sobe](https://support.kruzic.rs/developeri/sdk/sobe/) |
| Prekid veze i izlazak: partija se crta iz zajedničkog stanja | `draw`, `seatPlayers` | [Sobe](https://support.kruzic.rs/developeri/sdk/sobe/) |
| Revanš u istoj sobi | `startGame(true)` | |
| Nepoznati protivnici i ocena veštine | `findMatch`, `report` | [Nepoznati protivnici](https://support.kruzic.rs/developeri/sdk/protivnici/) |
| Runda u toku, da je Kružić ne prekrije | `setGameplayActive` | [Pauza i runda](https://support.kruzic.rs/developeri/sdk/pauza-i-runda/) |

Pravila igre su u `src/rules.js`, odvojena od SDK-a i stranice, a testovi u `src/rules.test.js`.

## Na Kružiću

```bash
npx @kruzic/cli login
npx @kruzic/cli create "Moja partija" --online
npm run build && npx @kruzic/cli deploy
```

Zatim na kontrolnoj tabli, na stranici **SDK i ključevi**, uključite **Sobe za više igrača**.
