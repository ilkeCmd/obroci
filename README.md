# Obroci

Aplikacija za praćenje obroka na iPhone-u, preko Scriptable.

- `pokretac.js`: nalepi se jednom u Scriptable, sam povlači najnoviji `Obroci.js`
- `Obroci.js`: gotova aplikacija, pravi se iz `src/`
- Podaci korisnika nisu ovde, stoje samo na telefonu i u njegovom iCloud-u

Izmena: promeni `src/`, povećaj broj u `src/VERZIJA`, pa u `src/` pokreni `python3 build.py` i `node test.mjs`. Kad sve prođe, kopiraj `src/Obroci.js` u koren i pushuj na `main`.

Izgled: `src/metal.js` crta tečni metal (WebGL), a ako telefon to ne može, aplikacija radi i bez njega. Fontovi Unbounded i Onest su ugrađeni u fajl, pod licencom SIL Open Font License 1.1 (https://openfontlicense.org), autori The Unbounded Project Authors i The Onest Project Authors.
