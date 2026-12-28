# Dnevna zagonetka

Svakog dana nova šifra od četiri znaka, ista za sve igrače.

```bash
npm install
npm run dev
npm test
```

## Šta pokazuje

| Mogućnost | Gde u kodu | Uputstvo |
|---|---|---|
| Napredak i niz dana, i bez pregaženog napretka kada učitavanje ne uspe | `load`, `submit` | [Čuvanje napretka](https://support.kruzic.rs/developeri/sdk/podaci/) |
| Podsetnik za sutra | `$("remind").onclick` | [Podsetnici](https://support.kruzic.rs/developeri/sdk/podsetnici/) |
| Rezultati prijatelja za isti dan | `submit`, `$("friends").onclick` | [Rezultati prijatelja](https://support.kruzic.rs/developeri/sdk/rezultati-prijatelja/) |
| Ponuda gostu da se prijavi i promena naloga | `$("signin").onclick`, `onUserChange` | [Prijava i nalog](https://support.kruzic.rs/developeri/sdk/nalog/) |
| Deljenje rezultata | `$("share").onclick` | [Deljenje](https://support.kruzic.rs/developeri/sdk/deljenje/) |

Pravila igre su u `src/rules.js`, odvojena od SDK-a i stranice, a testovi u `src/rules.test.js`.

## Na Kružiću

```bash
npx @kruzic/cli login
npx @kruzic/cli create "Moja zagonetka" --offline
npm run build && npx @kruzic/cli deploy
```

Za rezultate prijatelja dodajte polja. Čim postoji jedno, igra može da čuva samo ključeve sa spiska, pa dodajte sva tri:

```bash
npx @kruzic/cli sdk schema add result number --name "Rezultat" --format "{value}/6" --result asc
npx @kruzic/cli sdk schema add game json --name "Današnja igra"
npx @kruzic/cli sdk schema add streak json --name "Niz dana"
```
