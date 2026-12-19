// Obroci, pokretač. Nalepi jednom i ne diraj. Kod app-a sam stiže sa GitHub-a.
const IZVOR = "https://raw.githubusercontent.com/ilkeCmd/obroci/main/Obroci.js";
const fm = FileManager.local(), put = (n) => fm.joinPath(fm.documentsDirectory(), n);
const SAD = put("obroci-app.js"), PRE = put("obroci-app-pre.js"), LOS = put("obroci-app-los.js");
const citaj = (f) => (fm.fileExists(f) ? fm.readString(f) : null);
const AF = Object.getPrototypeOf(async function () {}).constructor;
const G = { args, config, Script, FileManager, URLScheme, Notification, WebView, ListWidget, Color, Font };
const spremi = (kod) => new AF(...Object.keys(G), "spreman", kod);

// ceo fajl, prava app, ispravna sintaksa
function valja(kod) {
  if (!kod || !kod.startsWith("// Obroci v") || !kod.trimEnd().endsWith("// kraj")) return false;
  try { spremi(kod); return true; } catch (e) { return false; }
}
async function povuci() {
  try {
    const r = new Request(IZVOR + "?t=" + Date.now());
    r.timeoutInterval = 4;
    const kod = await r.loadString();
    return r.response.statusCode === 200 && valja(kod) ? kod : null;
  } catch (e) { return null; }
}

let kod = citaj(SAD);
if (!config.runsInWidget || !kod) {
  const nov = await povuci();
  if (nov && nov !== kod && nov !== citaj(LOS)) {
    if (kod) fm.writeString(PRE, kod);
    fm.writeString(SAD, nov);
    kod = nov;
  }
}
if (!kod) {
  const a = new Alert();
  a.title = "Treba ti internet";
  a.message = "Samo za prvo pokretanje. Posle radi i bez njega.";
  a.addAction("OK");
  await a.present();
} else {
  let krenula = false;
  const pokreni = (k) => spremi(k)(...Object.values(G), () => { krenula = true; });
  try { await pokreni(kod); } catch (e) {
    console.error(e);
    const pre = citaj(PRE);
    if (krenula || !pre || pre === kod) throw e;
    // nova verzija nije ni krenula: vrati prethodnu i zapamti losu
    fm.writeString(LOS, kod);
    fm.writeString(SAD, pre);
    await pokreni(pre);
  }
}
