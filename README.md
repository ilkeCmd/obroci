# Obroci

Aplikacija za praćenje obroka na iPhone-u, preko Scriptable.

- `pokretac.js`: nalepi se jednom u Scriptable, sam povlači najnoviji `Obroci.js`
- `Obroci.js`: gotova aplikacija, pravi se iz `src/`
- Podaci korisnika nisu ovde, stoje samo na telefonu i u njegovom iCloud-u

Izmena: promeni `src/`, povećaj broj u `src/VERZIJA`, pa u `src/` pokreni `python3 build.py` i `node test.mjs`. Kad sve prođe, kopiraj `src/Obroci.js` u koren i pushuj na `main`.
