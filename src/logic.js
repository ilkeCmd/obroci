const H = 3600e3, M = 60e3;
// Podesivo, u satima: obroci od budjenja, najmanji razmak, kad prestaju alarmi, kad je sigurno novi dan, posle koliko pauze pitam "isti dan?"
const OFF = [0.75, 4, 7, 11], GAP = 2.5, CUT = 15, NEWDAY = 18, IDLE = 6;
const fresh = () => ({ wake: null, asleep: 0, m: [0, 1, 2, 3].map(() => ({ d: null, at: null })), x: [], hist: [], shop: {}, tested: false, snz: null, wk: 0 });
const left = (s) => [0, 1, 2, 3].filter((i) => !s.m[i].at);
const done = (s) => 4 - left(s).length;
const awake = (s, now) => !!s.wake && !s.asleep && now - s.wake < NEWDAY * H;
const dots = (n) => "●".repeat(n) + "○".repeat(4 - n);

// red: sledeci obrok je prvi neoznacen; kasnjenje pomera sve posle njega
function plan(s, now) {
  const off = OFF.slice(), [a, b] = s.m;
  if (a.at && b.at && Math.abs(a.at - b.at) < 30 * M) off[2] = 5.5;
  let prev = Math.max(0, ...s.m.map((x) => x.at || 0));
  return left(s).map((i) => {
    let t = Math.max(s.wake + off[i] * H, prev ? prev + GAP * H : 0);
    if (s.snz && s.snz.i === i) t = Math.max(t, s.snz.t);
    prev = Math.max(t, now);
    return { i, t, due: t <= now, late: Math.max(t, now) > s.wake + CUT * H };
  });
}

// posle koliko minuta opet zvoni ako obrok nije oznacen
const PUSH = [30, 75], SNOOZE = 30;
const dana = (n) => n + (n % 10 === 1 && n % 100 !== 11 ? " dan" : " dana");

function notifs(s, now) {
  if (!awake(s, now)) return [];
  const p = plan(s, now).filter((x) => !x.late), out = [], n0 = done(s), end = s.wake + CUT * H;
  let from = Math.max(s.wake, ...s.m.map((x) => x.at || 0));
  p.forEach((x, k) => {
    const at = Math.max(x.t, now), dish = s.m[x.i].d, name = dish ? D[dish].n : "Izaberi jelo";
    if (at - from >= 2 * H) {
      const d = from + (at - from) * 0.6;
      if (d > now + 5 * M) out.push({ id: "t" + x.i, t: d, title: dots(n0), extra: true });
    }
    if (x.t > now) out.push({ id: "m" + x.i, t: x.t, title: S[x.i], body: name, sound: k === 0, slot: x.i });
    // gura samo za sledeci obrok, posle toga cuti
    if (k === 0) PUSH.forEach((m, j) => {
      const t = at + m * M, st = streak(s).now;
      const body = left(s).length === 1 ? (st ? `Još ovo i imaš ${dana(st + 1)} zaredom.` : "Još ovo i dan je pun.") : j ? "Poslednji put te podsećam. Pojedi ili odloži." : name;
      if (t <= end) out.push({ id: "n" + j + x.i, t, title: S[x.i] + " te čeka", body, sound: true, slot: x.i });
    });
    from = at;
  });
  return out.sort((a, b) => a.t - b.t);
}

// dan bez ijednog obroka se pamti samo ako je stvarno trajao
function newDay(s, now) {
  if (s.wake && (done(s) || s.x.length || now - s.wake > 8 * H)) s.hist = [...s.hist, { wake: s.wake, m: s.m, x: s.x }];
  s.wake = now; s.asleep = 0; s.snz = null; s.m = fresh().m; s.x = [];
}
const all = (s) => (s.wake ? [...s.hist, { wake: s.wake, m: s.m, x: s.x, now: true }] : s.hist);
// van plana: lista vremena, 0 = upisano naknadno. Ne kvari pun dan ni niz, da se isplati upisati iskreno.
const ex = (d) => d.x || [];
const after = (d, t) => d.m.reduce((b, z, i) => (z.at && z.at <= t && (b < 0 || z.at >= d.m[b].at) ? i : b), -1) + 1;
const cnt = (d) => d.m.filter((x) => x.at).length;
const fish = (s, now) => all(s).filter((d) => now - d.wake < 7 * 24 * H && d.m[2].at && d.m[2].d === "riba").length;

// niz punih dana; dan koji traje ne kvari niz, rupa duza od 44h ga prekida
function streak(s) {
  let n = 0, best = 0, prev = 0;
  for (const d of all(s)) {
    if (prev && d.wake - prev > 44 * H) n = 0;
    prev = d.wake;
    if (cnt(d) === 4) best = Math.max(best, ++n); else if (!d.now) n = 0;
  }
  return { now: n, best };
}
const monday = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };

// nedelja pon-ned; dan pripada datumu kad si ustao. Dan koji traje ulazi u zbir tek kad je pun.
function week(s, now, back) {
  const from = addDays(monday(now), -7 * back), list = all(s).map((d, k) => ({ ...d, k }));
  const rows = [], first = list.length ? list[0].wake : now;
  for (let j = 0; j < 7; j++) {
    const a = addDays(from, j), b = addDays(from, j + 1);
    if (a > now) break;
    const ds = list.filter((d) => d.wake >= a && d.wake < b);
    if (ds.length) ds.forEach((d) => rows.push({ date: a, d })); else if (b > first && b <= now) rows.push({ date: a, d: null });
  }
  const c = rows.filter((r) => r.d && (!r.d.now || cnt(r.d) === 4)).map((r) => r.d);
  const van = rows.filter((r) => r.d).flatMap((r) => ex(r.d).map((t) => (t ? after(r.d, t) : null))), wh = [0, 1, 2, 3, 4].map((i) => van.filter((v) => v === i).length);
  return { from, rows, van: van.length, clean: c.filter((d) => !ex(d).length).length, top: Math.max(...wh) ? wh.indexOf(Math.max(...wh)) : null, days: c.length, full: c.filter((d) => cnt(d) === 4).length, eaten: c.reduce((n, d) => n + cnt(d), 0),
    per: [0, 1, 2, 3].map((i) => c.filter((d) => d.m[i].at).length), fish: rows.filter((r) => r.d && r.d.m[2].at && r.d.m[2].d === "riba").length, more: list.some((d) => d.wake < from) };
}
