function mount(root, boot, send) {
  let s = Object.assign(fresh(), boot.state || {}), view = "home", open = null, rec = null, mult = 1, tab = 0, day = null, back = 0, edit = false, ask = false, more = false, toast = null, tt;
  const now = () => Date.now();
  const hm = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const q = (x) => { if (!x) return ""; const w = Math.floor(x), h = x % 1 ? "½" : ""; return (w || "") + h; };
  const save = () => { s.seen = now(); send({ state: s, notifs: notifs(s, now()) }); };
  const say = (t, undo, at) => { toast = { t, undo, at }; clearTimeout(tt); tt = setTimeout(() => { toast = null; draw(); }, 6000); };
  const snap = () => JSON.stringify(s);

  function eat(i, extra) {
    const b = snap(), t = now();
    for (const k of extra == null ? [i] : [i, extra]) { s.m[k].at = t; if (!s.m[k].d) s.m[k].d = k === 1 ? "vocka" : null; }
    s.snz = null; open = null; view = "home"; more = false;
    say((extra == null ? S[i] : S[i] + " + " + UZ[extra]) + " " + dots(done(s)), b, i); save();
  }

  function later(i) {
    const b = snap(); s.snz = { i, t: now() + SNOOZE * M }; s.m[i].z = (s.m[i].z || 0) + 1;
    open = null; view = "home"; say("Podsećam u " + hm(s.snz.t) + ".", b, i); save();
  }

  const A = {
    later(i) { later(+i); },
    prog(v) { back = +v || 0; day = null; toast = null; view = "prog"; if (back) { s.wk = monday(now()); save(); } },
    nav(v) { back += +v; day = null; },
    extra() {
      if (now() - (s.x[s.x.length - 1] || 0) < M) return say("Već je upisano.");
      const b = snap(); s.x.push(now());
      say("Upisano. Plan ostaje isti.", b); save();
    },
    addx(k) { all(s)[k].x ? all(s)[k].x.push(all(s)[k].now ? now() : 0) : (s.hist[k].x = [0]); save(); },
    unx(v) { const [k, j] = v.split("-").map(Number); const b = snap(); all(s)[k].x.splice(j, 1); say("Obrisano.", b); save(); },
    fix(v) {
      const [k, i] = v.split("-").map(Number), d = all(s)[k], x = d.m[i];
      if (x.at) x.at = null; else { x.at = d.now ? now() : d.wake + OFF[i] * H; x.e = 1; }
      save();
    },
    wake() {
      if (s.wake && left(s).length && now() - s.wake < NEWDAY * H && done(s)) { ask = true; toast = null; return; }
      A.fresh();
    },
    fresh() { const b = done(s) ? snap() : null; newDay(s, now()); if (b) say("Novi dan.", b); ask = false; open = null; view = "home"; save(); },
    resume() { s.asleep = 0; ask = false; save(); },
    sleep() { const b = snap(); s.asleep = now(); s.snz = null; edit = false; open = null; say("Alarmi su ugašeni.", b); save(); },
    edit() { edit = !edit; },
    back(v) { s.wake -= v * M; save(); },
    open(i) { open = +i; more = false; },
    more() { more = true; },
    pick(d) { s.m[D[d].i].d = d; open = D[d].i; rec = d; mult = 1; view = "rec"; toast = null; save(); },
    rec(d) { rec = d; mult = 1; toast = null; view = "rec"; },
    change(i) { s.m[i].d = null; open = +i; view = "home"; save(); },
    mult(v) { mult = +v; },
    eat(i) { eat(+i); },
    both(i) { eat(+i, left(s).find((k) => k > +i)); },
    undo(i) { s.m[i].at = null; open = +i; save(); },
    back2() { s = JSON.parse(toast.undo); open = toast.at ?? null; toast = null; save(); },
    home() { view = "home"; },
    shop() { toast = null; view = "shop"; },
    tab(v) { tab = +v; },
    tick(k) { s.shop[k] ? delete s.shop[k] : (s.shop[k] = 1); save(); },
    clear() { for (const k of Object.keys(s.shop)) if (k[0] == tab) delete s.shop[k]; save(); },
    day(v) { day = day === +v ? null : +v; },
    test() { s.tested = true; say("Zaključaj telefon. Stiže za 10 sekundi."); send({ state: s, notifs: notifs(s, now()), test: true }); },
  };
  const cur = () => (open != null ? open : left(s)[0]);
  const btn = (a, v, t, c = "") => `<button class="${c}" data-a="${a}" data-v="${v}">${t}</button>`;
  const strel = `<svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 1 1 7l6 6"/></svg>`;
  const kvac = `<svg width="10" height="8" viewBox="0 0 10 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 4l3 3 5-6"/></svg>`;
  const nazad = `<button class="link bk" data-a="home">${strel}Nazad</button>`;
  // prekidac sa metalnom perlom koja klizi sa starog mesta na novo
  const seg = (a, list, on) => `<div class="seg" style="--n:${list.length}"><u style="transform:translateX(${(perla ?? on) * 100}%)" data-to="${on}"></u>${list.map(([v, l], k) => `<button data-a="${a}" data-v="${v}" aria-pressed="${k === on}">${l}</button>`).join("")}</div>`;

  const wakeView = () => ask
    ? `<main class="night"><span class="nb" data-b="0"></span><div class="u"><h1>Isti dan?</h1><p>Pojeo si ${done(s)} od 4.</p>${btn("resume", "", "Nastavi gde sam stao", "big")}${btn("fresh", "", "Novi dan", "ghost")}</div></main>`
    : `<main class="night"><button class="sun" data-a="wake"><span class="nb" data-b="0"></span><b class="u">Budan sam</b></button></main>`;

  // red kapi: svaka je obrok, pojedena se vrati u veliku
  function kapi(p) {
    const c = cur();
    return `<nav class="kapi">${[0, 1, 2, 3].map((i) => {
      const m = s.m[i], x = p.find((z) => z.i === i), pl = left(s).filter((k) => k < i).pop();
      const t = m.at ? kvac + hm(m.at) : x.late ? (pl != null ? "uz " + UZ[pl] : "kad stigneš") : x.due ? "sada" : hm(x.t);
      return `<button data-a="open" data-v="${i}" aria-pressed="${c === i}"><span class="kk">${m.at ? "" : `<span data-b="${i + 1}"></span>`}</span><b>${S[i]}</b><i>${t}</i></button>`;
    }).join("")}</nav>`;
  }

  function slot(i, p) {
    const m = s.m[i], d = m.d && D[m.d], info = p.find((x) => x.i === i);
    if (m.at) return `<div class="jelo"><h2>${d ? d.n : "Pojedeno"}</h2><p>${d ? "Pojedeno u " : "U "}${hm(m.at)}.</p>${btn("undo", i, "Nisam još jeo", "ghost")}</div>`;
    const n1 = p.find((x) => x.i > i), nxt = n1 && ((i === 0 && n1.i === 1) || n1.late) ? n1.i : null, pl = left(s).filter((k) => k < i).pop();
    const snooze = left(s)[0] === i && !info.late && info.t - now() < 20 * M ? btn("later", i, "Podseti me za 30 min", "ghost") : "";
    const kad = info.late ? (pl != null ? `Kasno je, jedi uz ${UZ[pl]}.` : "Kasno je, jedi kad stigneš.") : s.snz && s.snz.i === i && !info.due ? `Odloženo do ${hm(info.t)}.` : "";
    if (!d) {
      const all = Object.keys(D).filter((k) => D[k].i === i), f = fish(s, now()), x = all.filter((k) => D[k].x).length;
      const row = (k) => btn("pick", k, `<b>${D[k].n}</b><i>${k === "riba" ? `${Math.min(f, 2)} od 2 ove nedelje` : D[k].t ? D[k].t + " min" : "bez kuvanja"}</i>`, "opt");
      return `<p class="sta">${kad || `Šta jedeš za ${UZ[i]}?`}</p>${all.filter((k) => !D[k].x || more).map(row).join("")}${!more && x ? btn("more", "", `Još ${x} jela`, "link jos") : ""}${snooze}`;
    }
    return `<div class="jelo"><h2>${d.n}</h2><p>${d.g.map((g) => [q(g[0]), g[1], g[2]].filter(Boolean).join(" ")).join(", ")}</p>${kad ? `<p class="kad">${kad}</p>` : ""}
      <div class="two">${btn("rec", m.d, "Recept", "pill")}${btn("change", i, "Drugo jelo", "link")}</div></div>
      ${btn("eat", i, "Pojeo", "big")}${nxt != null ? btn("both", i, `Pojeo, i ${UZ[nxt]} uz to`, "ghost") : ""}${snooze}`;
  }

  const NM = ["ned", "pon", "uto", "sre", "čet", "pet", "sub"];
  const dm = (x) => { const d = new Date(x); return d.getDate() + "." + (d.getMonth() + 1) + "."; };
  const os = (d) => d.m.map((z) => `<span class="o ${z.at ? "f" : ""}"></span>`).join("");

  function strip() {
    const ds = all(s).slice(-7), st = streak(s);
    return `<button class="strip" data-a="prog" data-v="0"><span class="week">${ds.map((d, k) => `<span>${os(d)}<i>${d.now ? "danas" : NM[new Date(d.wake).getDay()]}</i></span>`).join("")}</span>
      <span class="go"><b>${st.now ? dana(st.now) + " zaredom" : "Napredak"}</b><i>${st.now ? "Napredak" : "Pogledaj"}</i></span></button>`;
  }

  function progView() {
    const w = week(s, now(), back), st = streak(s), pv = week(s, now(), back + 1), worst = Math.min(...w.per), name = back ? (back === 1 ? "prošle nedelje" : "te nedelje") : "ove nedelje";
    const x = day != null && all(s)[day];
    return `<header>${nazad}<span class="rng">${dm(w.from)} – ${dm(addDays(w.from, 6))}</span></header><main class="prog">
    <div class="hd"><div class="hero u"><b class="kol">${w.full}<i> / ${w.days}</i></b></div><span class="ug" style="--r:${w.days ? 0.62 + 0.38 * (w.full / w.days) : 0.62}" data-b="0"></span></div>
    <p class="pod">${w.days ? "punih dana " + name + (pv.days && w.days ? `. Pre toga ${pv.full}\u00a0/\u00a0${pv.days}.` : ".") : "Prvi dan ulazi u zbir kad se završi."}</p>
    <div class="st"><p><b>${dana(st.now)}</b>zaredom</p><p><b>${dana(st.best)}</b>rekord</p><p><b>${w.fish} / 2</b>riba</p><p><b>${w.van}×</b>van plana</p></div>
    <div class="days">${w.rows.map((r) => r.d ? `<button data-a="day" data-v="${r.d.k}" aria-expanded="${day === r.d.k}"><b>${NM[new Date(r.date).getDay()]} ${dm(r.date)}</b><span>${os(r.d)}</span><i>${r.d.now && cnt(r.d) < 4 ? "traje" : cnt(r.d) === 4 ? "pun" : cnt(r.d) + " od 4"}${ex(r.d).length ? `, ${ex(r.d).length}× van` : ""}</i></button>
      ${x && day === r.d.k ? `<div class="dd">${x.m.map((z, i) => `<button data-a="fix" data-v="${day}-${i}" aria-pressed="${!!z.at}"><span class="o ${z.at ? "f" : ""}"></span><b>${S[i]}</b><i>${z.at ? [z.d && D[z.d].n, z.e ? "naknadno" : hm(z.at)].filter(Boolean).join(", ") : "nije"}${z.z ? `, odloženo ${z.z}×` : ""}</i></button>`).join("")}${ex(x).map((t, j) => `<button data-a="unx" data-v="${day}-${j}"><span class="pl">×</span><b>Van plana</b><i>${t ? hm(t) : "naknadno"}, obriši</i></button>`).join("")}<button data-a="addx" data-v="${day}"><span class="pl">+</span><b class="dim">Dodaj van plana</b></button><p>Zaboravio da označiš? Klikni obrok.</p></div>` : ""}`
      : `<div class="none"><b>${NM[new Date(r.date).getDay()]} ${dm(r.date)}</b><i>nije upisano</i></div>`).join("")}</div>
    ${w.days ? `<h2>Po obrocima</h2>${w.per.map((n, i) => `<div class="bar"><b>${S[i]}</b><span><u style="width:${(n / w.days) * 100}%"></u></span><i>${n} / ${w.days}</i></div>`).join("")}
      <p class="say">${w.eaten === w.days * 4 ? "Nijedan obrok nisi preskočio." : `Najviše ti beži ${w.per.map((n, i) => (n === worst ? S[i].toLowerCase() : 0)).filter(Boolean).join(" i ")}.`}</p>` : ""}
    ${w.van ? `<p class="say">Van plana si jeo ${w.van}×${w.top != null ? `, najčešće ${POSLE[w.top]}` : ""}.${w.days ? ` Bez toga: ${w.clean} od ${w.days} dana.` : ""}</p>` : ""}
    <div class="nav">${w.more ? `<button class="link bk" data-a="nav" data-v="1">${strel}Ranije</button>` : "<span></span>"}${back ? `<button class="link bk fw" data-a="nav" data-v="-1">Kasnije${strel}</button>` : ""}</div>
    ${boot.cloud == null ? "" : `<p class="cl">${boot.cloud ? "Podaci su na telefonu i na tvom iCloud-u." : "Podaci su samo na telefonu. Uključi iCloud Drive za Scriptable da imaš i kopiju."}</p>`}<p class="cl">Verzija ${VERZIJA}</p></main>`;
  }

  // prvi put u novoj nedelji: kako je prosla prethodna
  function recap() {
    const w = week(s, now(), 1);
    if (!s.wk || s.wk >= monday(now()) || !w.days) return "";
    return `<button class="recap" data-a="prog" data-v="1"><b>Prošla nedelja: ${w.full} od ${w.days} punih dana</b><i>${w.eaten} od ${w.days * 4} obroka. Pogledaj</i></button>`;
  }

  function homeView() {
    const p = plan(s, now()), l = left(s), n = 4 - l.length, i = cur();
    return `<header>${btn("edit", "", "Ustao " + hm(s.wake) + " <u>promeni</u>", "link")}${btn("shop", "", "Nabavka", "link")}</header>
    ${edit ? `<div class="chips"><span>Ustao sam ranije:</span>${[15, 30, 60].map((v) => btn("back", v, "−" + v + " min")).join("")}</div>` : ""}
    ${recap()}<main class="home n${n}"><div class="gl"><span data-b="0"></span></div>
    ${l.length ? "" : `<div class="all u"><h1>Gotovo za danas.</h1><p>Ako si gladan: kupus, ajsberg, zelena salata, tikvice, brokoli i karfiol su neograničeni.</p></div>`}
    ${kapi(p)}${i == null ? "" : `<div class="slot u">${slot(i, p)}</div>`}<button class="van" data-a="extra"><span class="pl">+</span><b>Jeo sam van plana</b><i>${s.x.length ? s.x.length + "× danas" : ""}</i></button>${strip()}${s.tested ? "" : btn("test", "", "Prvi put? Probaj notifikaciju", "link")}</main>
    <footer>${l.length ? btn("sleep", "", "Idem da spavam", "tih") : btn("fresh", "", "Budan sam, novi dan", "ghost")}</footer>`;
  }

  // "90 g hleba (3 parceta)" za 3 dana je 9 parceta
  const nam = (t) => t.replace(/\((\d+) parče(ta)?\)/, (_, x) => `(${x * mult} ${x * mult > 1 ? "parčeta" : "parče"})`);
  function recView() {
    const d = D[rec], m = s.m[d.i], x = plan(s, now()).find((z) => z.i === d.i), jedan = d.s.length === 1;
    return `<header>${nazad}${m.at ? "" : btn("change", d.i, "Drugo jelo", "link")}</header><main class="rec">
    <div class="hd"><div class="u"><h1>${d.n}</h1><p>${S[d.i]} ${m.at ? "u " + hm(m.at) : x.due || x.late ? "sada" : "oko " + hm(x.t)}, ${d.t ? d.t + " min" : "bez kuvanja"}</p></div><span class="ug" data-b="0"></span></div>
    <div class="u u2"><ul>${d.g.map((g) => `<li><b class="kol">${g[0] ? q(g[0] * mult) + (g[1] ? " " + g[1] : "") : "+"}</b><span>${nam(g[2])}</span></li>`).join("")}</ul>
    ${d.t ? `<div class="za"><span>Meri sirovo.<br>Kuvam za dana:</span>${seg("mult", [[1, 1], [2, 2], [3, 3]], mult - 1)}</div>` : ""}
    <ol class="${jedan ? "jedan" : ""}">${d.s.map((x) => `<li><span>${x.replace(/(\d) min/g, "$1\u00a0min")}</span></li>`).join("")}</ol>${d.p ? `<p>${d.p}</p>` : ""}</div></main>
    <footer>${m.at ? "" : btn("eat", d.i, "Pojeo", "big")}</footer>`;
  }

  function shopView() {
    const it = SHOP[tab][1].flatMap(([, l], a) => l.map((x, b) => `${tab}-${a}-${b}`)), n = it.filter((k) => s.shop[k]).length;
    return `<header>${nazad}${n ? btn("clear", "", "Poništi", "link") : ""}</header><main class="shop"><div class="hd"><div class="u"><h1>Nabavka</h1><p>${n === it.length ? "Sve je u korpi." : `${n} od ${it.length} u korpi`}</p></div><span class="ug" style="--r:${0.62 + 0.38 * (n / it.length)}" data-b="0"></span></div>
    ${seg("tab", SHOP.map((t, k) => [k, t[0]]), tab)}
    <div class="u u2">${SHOP[tab][1].map(([g, l], a) => `<h2>${g}</h2>${l.map((x, b) => { const [n, c] = x.split("|"), k = `${tab}-${a}-${b}`; return `<button class="it" data-a="tick" data-v="${k}" aria-pressed="${!!s.shop[k]}"><span class="o ${s.shop[k] ? "f" : ""}"></span><b>${n}</b><i>${c}</i></button>`; }).join("")}`).join("")}</div></main>`;
  }

  const lay = () => met && met.place(was === "night" || was === "home" ? was : "page");
  let was = "", wasDay = null, key = "", perla = null, kolk = 1;
  function draw() {
    const v = ask || !awake(s, now()) ? "night" : view;
    const top = was === v ? sc.scrollTop : 0, i = cur();
    // ulazna animacija samo kad se ekran stvarno promeni, ne na svakih 30 s
    const nk = [v, ask, v === "rec" ? rec : v === "home" ? i + "." + (i != null && s.m[i].d) + (i != null && !!s.m[i].at) + more : v === "shop" ? tab : back].join("|");
    host.className = "v" + (nk !== key ? " ud" + (key.startsWith("night") && v === "home" ? " jutro" : "") : "") + (v === "rec" && mult !== kolk ? " kolu" : "");
    host.innerHTML = (v === "shop" ? shopView() : v === "prog" ? progView() : v === "night" ? wakeView() : v === "rec" ? recView() : homeView()) + (toast ? `<div class="toast" role="status"><span>${toast.t}</span>${toast.undo ? btn("back2", "", "Vrati", "") : ""}</div>` : "");
    sc.scrollTop = top; was = v; key = nk; kolk = mult;
    const u = host.querySelector(".seg u"); if (u && perla != null) { u.getBoundingClientRect(); u.style.transform = `translateX(${u.dataset.to * 100}%)`; }
    perla = null;
    lay();
    if (day != null && day !== wasDay) host.querySelector(".dd")?.scrollIntoView({ block: "center" });
    wasDay = day;
  }
  // koliko jako metal odgovori na koji klik
  const HIT = { wake: 1, fresh: 1, resume: 0.8, eat: 0.8, both: 1, pick: 0.8, rec: 0.6, extra: 0.9, undo: 0.4, back2: 0.4, change: 0.4, home: 0.3, sleep: 0.3, mult: 0.35, tab: 0.3, tick: 0.25 };
  root.innerHTML = `<div class="sc"><canvas aria-hidden="true"></canvas><div class="v"></div></div>`;
  const sc = root.firstChild, host = sc.lastChild; let met = null;
  // metal je samo ukras: ako ne moze, app radi i bez njega
  try { met = metal(root, sc.firstChild, sc, host); met.redo = lay; } catch (e) { root.classList.add("nogl"); }
  root.classList.add("ob");
  root.addEventListener("touchstart", () => {}, { passive: true }); // bez ovoga iPhone ne prikazuje pritisak
  root.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b) return; const n0 = done(s), a = b.dataset.a; perla = a === "mult" ? mult - 1 : a === "tab" ? +tab : null; A[a](b.dataset.v); draw(); if (met) { met.hit(HIT[a] || 0.12); if (n0 < 4 && done(s) === 4) met.burst(); } });
  const act = boot.act;
  if (act && s.wake && String(act.w) === String(s.wake) && awake(s, now())) {
    const i = +act.i;
    if (act.a === "extra") A.extra(); else if (act.a === "eat" && !s.m[i].at) eat(i); else if (act.a === "later" && !s.m[i].at) later(i); else open = i;
  }
  if (!s.wk) s.wk = monday(now());
  // duga pauza: verovatno je spavao, a nije kliknuo
  function check() {
    const gap = now() - (s.seen || now());
    if (gap > 30 * M) { view = "home"; open = null; toast = null; }
    if (awake(s, now()) && gap > IDLE * H && left(s).length) ask = true;
  }
  if (!act) check();
  draw(); if (!ask) save();
  const iv = setInterval(() => { if (!document.hidden && view !== "rec" && view !== "prog") draw(); }, 30e3);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { send({ ping: true }); check(); draw(); } });
  return { set(x) { s = Object.assign(fresh(), x); view = "home"; open = null; ask = false; toast = null; draw(); }, get: () => ({ state: s, notifs: notifs(s, now()) }), stop: () => { clearInterval(iv); if (met) met.stop(); } };
}
