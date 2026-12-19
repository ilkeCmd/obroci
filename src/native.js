await (async () => {
// Obroci: lokalna aplikacija za Scriptable. Sve ostaje na telefonu.
__CORE__
const HTML = __HTML__;
const fm = FileManager.local(), FILE = fm.joinPath(fm.documentsDirectory(), "obroci.json");
// druga kopija u iCloud-u, prezivi brisanje app-a i novi telefon
let ic = null, COPY = null;
try { ic = FileManager.iCloud(); COPY = ic.joinPath(ic.documentsDirectory(), "obroci-podaci.json"); } catch (e) { ic = null; }
const read = (f, p) => { try { const x = JSON.parse(f.readString(p)); return x && Array.isArray(x.m) ? x : null; } catch (e) { return null; } };
async function load() {
  const a = fm.fileExists(FILE) ? read(fm, FILE) : null;
  if (a || !ic || !ic.fileExists(COPY)) return a;
  try { await ic.downloadFileFromiCloud(COPY); } catch (e) {}
  const b = read(ic, COPY);
  if (!b) ic = null; // kopija postoji, a ne mogu da je procitam: ne diraj je
  return b;
}
function store(s) {
  const j = JSON.stringify(s);
  fm.writeString(FILE, j);
  if (ic && (s.wake || s.hist.length)) try { ic.writeString(COPY, j); } catch (e) { console.error(e); }
}
const base = URLScheme.forRunningScript(), url = (o) => base + (base.includes("?") ? "&" : "?") + Object.entries(o).map(([k, v]) => k + "=" + v).join("&");

// app moze da bude otvorena dva puta (ikonica + notifikacija): noviji upis uvek pobedjuje, stari ekran se osvezi
let known = 0;
async function sync(msg) {
  const cur = fm.fileExists(FILE) ? read(fm, FILE) : null;
  if (cur && (cur.rev || 0) !== known) {
    known = cur.rev || 0;
    await w.evaluateJavaScript("window.__app.set(" + JSON.stringify(cur).replace(/</g, "\\u003c") + ");0");
    return;
  }
  if (msg.ping) return;
  msg.state.rev = ++known;
  store(msg.state);
  // uvek obrisi sve svoje, pa zakazi ispocetka
  const mine = (l) => l.map((n) => n.identifier).filter((x) => x.startsWith("obroci-"));
  const p = mine(await Notification.allPending()), d = mine(await Notification.allDelivered());
  if (p.length) await Notification.removePending(p);
  if (d.length) await Notification.removeDelivered(d);
  const list = msg.notifs.slice();
  if (msg.test) list.push({ id: "test", t: Date.now() + 10000, title: "●●○○", body: "Radi.", sound: true });
  for (const x of list) {
    const n = new Notification();
    n.identifier = "obroci-" + x.id + "-" + Date.now();
    n.threadIdentifier = "obroci";
    n.title = x.title;
    if (x.body) n.body = x.body;
    if (x.sound) n.sound = "default";
    const k = { w: msg.state.wake, i: x.slot };
    n.openURL = x.slot == null ? base : url({ a: "open", ...k });
    if (x.extra) n.addAction("Jeo sam van plana", url({ a: "extra", w: msg.state.wake }));
    if (x.slot != null) { n.addAction("Pojeo", url({ a: "eat", ...k })); n.addAction("Podseti me za 30 min", url({ a: "later", ...k })); }
    n.setTriggerDate(new Date(x.t));
    await n.schedule();
  }
}

function widget(s) {
  const w = new ListWidget(), now = Date.now(), add = (t, size, c, bold) => { const x = w.addText(t); x.font = bold ? Font.boldSystemFont(size) : Font.systemFont(size); x.textColor = new Color(c); x.minimumScaleFactor = 0.6; return x; };
  w.backgroundColor = new Color("#000000"); w.url = base;
  s = Object.assign(fresh(), s || {});
  const on = awake(s, now), p = on ? plan(s, now)[0] : null;
  add(on ? dots(done(s)) : "○○○○", 17, "#f4f2ee"); w.addSpacer();
  add(!on ? "Budan sam" : p ? S[p.i] : "Gotovo", 22, "#f4f2ee", true);
  if (p) add(p.due ? "sada" : "oko " + new Date(p.t).toLocaleTimeString("sr-Latn", { hour: "2-digit", minute: "2-digit", hour12: false }), 14, "#a3a09a");
  const st = streak(s).now; if (st) add(dana(st) + " zaredom", 13, "#a3a09a");
  w.refreshAfterDate = new Date(now + 15 * 60000);
  return w;
}

const state = await load();
if (config.runsInWidget) { Script.setWidget(widget(state)); Script.complete(); return; }
known = (fm.fileExists(FILE) && state && state.rev) || 0;
const act = args.queryParameters && args.queryParameters.a ? args.queryParameters : null;
const w = new WebView();
await w.loadHTML(HTML.replace("__BOOT__", () => JSON.stringify({ state, act, cloud: !!ic }).replace(/</g, "\\u003c")));
// ako ekran nije ziv, stani pre nego sto ista prikazes: pokretac tada vraca staru verziju
if (!(await w.evaluateJavaScript("!!window.__app"))) throw new Error("Ekran se nije ucitao");
if (typeof spreman === "function") spreman();
let closed = false;
const end = w.present(true).then(() => { closed = true; return null; });
while (!closed) {
  const r = await Promise.race([end, w.evaluateJavaScript("window.__next(completion)", true)]);
  if (r) await sync(JSON.parse(r));
}
const last = await w.evaluateJavaScript("JSON.stringify(window.__app.get())");
if (last) await sync(JSON.parse(last));
Script.complete();

})();
