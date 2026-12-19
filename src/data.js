const S = ["Doručak", "Užina", "Ručak", "Večera"];
const UZ = ["doručak", "užinu", "ručak", "večeru"], POSLE = ["pre doručka", "posle doručka", "posle užine", "posle ručka", "posle večere"];
// jelo: n ime, t minuta, g [kolicina, jedinica, namirnica], s koraci, p napomena, x = dodatna jela
const D = {
  flakes: { i: 0, n: "Cornflakes + whey", t: 2, g: [[130, "g", "cornflakes bez šećera"], [1, "mer.", "whey"]], s: ["Sipaj cornflakes i whey u činiju.", "Dodaj vodu, toplu ili hladnu. Promešaj."], p: "Najbolje uz užinu." },
  jaja: { i: 0, n: "Jaja", t: 8, g: [[2, "", "cela jaja"], [3, "", "belanca"], [90, "g", "hleba (3 parčeta)"]], s: ["Umuti jaja i belanca, posoli.", "Ispeci u tiganju.", "Hleb u toster, povrće sa strane."], p: "Povrće koliko hoćeš." },
  griz: { i: 0, n: "Griz + whey", t: 6, g: [[130, "g", "griza"], [1, "mer.", "whey"]], s: ["Skuvaj griz u vodi, stalno mešaj.", "Whey razmuti u malo vode.", "Skloni griz sa ringle, pa umešaj whey."], p: "Najbolje uz užinu." },
  sendvic: { i: 0, n: "Sendvič", t: 4, g: [[90, "g", "hleba (3 parčeta)"], [150, "g", "pilećih prsa u omotu"], [3, "kaš.", "grčkog jogurta"], [1, "", "paradajz"]], s: ["Namaži hleb jogurtom.", "Složi prsa i paradajz."] },
  vocka: { i: 1, n: "Voćka + orašasti", t: 0, g: [[1, "", "voćka (jabuka, kruška, banana)"], [80, "g", "orašastih"]], s: ["Uzmi kesicu i voćku. To je to."], p: "Kikiriki se ne računa." },
  bobice: { i: 1, n: "Bobičasto + orašasti", t: 0, g: [[200, "g", "bobičastog voća"], [80, "g", "orašastih"]], s: ["Uzmi kesicu i voće. To je to."], p: "Kikiriki se ne računa." },
  pirinac: { i: 2, n: "Piletina + pirinač", t: 20, g: [[250, "g", "piletine"], [100, "g", "pirinča"], [0, "", "šampinjoni i povrće po želji"]], s: ["Piletina i povrće u air fryer: 180°, oko 15 min.", "Skuvaj pirinač. Ako je iz zamrzivača, mikrotalasna 3 min.", "Preseci najdeblji deo mesa. Ako je roze, vrati."], p: "Salata koliko hoćeš." },
  riba: { i: 2, n: "Riba + krompir", t: 35, g: [[300, "g", "oslića ili pastrmke"], [300, "g", "krompira"]], s: ["Krompir na kockice, air fryer: 200°, oko 20 min.", "Skloni krompir. Riba: 180°, oko 12 min.", "Gotova je kad se lako kida viljuškom."], p: "Losos, brancin ili orada: 200 g po porciji." },
  bolonjez: { i: 2, n: "Bolonjez", t: 25, g: [[100, "g", "paste"], [200, "g", "mlevene junetine"], [200, "ml", "pasiranog paradajza"]], s: ["Meso prodinstaj na malo vode.", "Dodaj paradajz, bosiljak, beli luk i so. Krčkaj 15 min.", "Zgusni kašikom brašna razmućenom u vodi.", "Skuvaj pastu i prelij."], p: "Sos iz zamrzivača: samo ugrej dok se pasta kuva." },
  tortilja: { i: 2, n: "Tortilja", t: 18, g: [[2, "", "tortilje od 60 g"], [200, "g", "belog mesa"], [150, "g", "grčkog jogurta"], [1, "kašič.", "senfa"], [0, "", "ajsberg"]], s: ["Meso u air fryer: 180°, oko 15 min.", "Jogurt, senf i so promešaj.", "Izlomi ajsberg, sve u tortilje."] },
  grasak: { x: 1, i: 2, n: "Grašak sa mesom", t: 35, g: [[250, "g", "graška"], [150, "g", "piletine"], [0.5, "", "glavice luka"], [1, "", "manja šargarepa"], [1, "", "manji celer"], [150, "ml", "soka od paradajza"], [1, "kašič.", "maslinovog ulja"]], s: ["Prodinstaj piletinu, luk i šargarepu.", "Dodaj sve ostalo i začine.", "Krčkaj dok ne omekša."] },
  musaka: { x: 1, i: 2, n: "Musaka", t: 50, g: [[150, "g", "mlevene junetine"], [0.5, "", "glavice luka"], [1, "", "šargarepa"], [100, "ml", "jogurta"], [1, "", "jaje"], [0, "", "tikvice ili bareni karfiol"]], s: ["Prodinstaj luk, šargarepu i meso.", "Činiju premaži uljem. Red povrća, meso, red povrća.", "Prelij umućenim jogurtom i jajetom.", "Zapeci u rerni."], p: "Može i mlevena ćuretina, 200 g po porciji." },
  batak: { x: 1, i: 2, n: "Batak + krompir", t: 50, g: [[1, "", "batak sa karabatakom"], [200, "g", "krompira"], [1, "kašič.", "maslinovog ulja za kupus"]], s: ["Začini batak i krompir.", "Ispeci u rerni, bez ulja.", "Kupus, kašičica ulja i sirće sa strane."] },
  file: { i: 3, n: "File + povrće", t: 18, g: [[200, "g", "pilećeg filea"], [0, "", "tikvice, brokoli ili karfiol, koliko hoćeš"]], s: ["Povrće i file u air fryer: 180°, oko 15 min.", "Preseci najdeblji deo mesa. Ako je roze, vrati."] },
  sir: { i: 3, n: "Mladi sir", t: 3, g: [[250, "g", "mladog sira"], [50, "g", "pilećih prsa"], [30, "g", "hleba (1 parče)"]], s: ["Sve na tanjir."], p: "Salata koliko hoćeš." },
  puding: { i: 3, n: "Proteinski puding", t: 0, g: [[2, "", "proteinska pudinga"], [30, "g", "hleba (1 parče)"]], s: ["Otvori i jedi."] },
};
const SHOP = [
  ["Velika", [
    ["Lidl: meso i riba", ["Pileći file|2,6 kg", "Juneće mleveno|800 g", "Oslić, smrznut|2 kg", "Pileća prsa u omotu|500 g"]],
    ["Lidl: frižider", ["Mladi sir|500 g", "Grčki jogurt|450 g", "Proteinski puding|8 kom", "Jaja|20 kom"]],
    ["Lidl: voće i povrće", ["Jabuke|2,5 kg", "Krompir|1,5 kg", "Kupus|2 kg", "Brokoli|1 kg", "Tikvice|1 kg", "Paradajz|1 kg", "Krastavac|1 kg", "Šampinjoni|400 g", "Ajsberg|1 kom"]],
    ["Lidl: police", ["Indijski orah|400 g", "Badem|400 g", "Orah|400 g", "Pirinač|1 kg", "Pasta|500 g", "Pasirani paradajz|1 l", "Tortilje|6 kom", "Integralni hleb|2 kom", "Senf|1 kom", "Bosiljak|1 kom", "Beli luk u granulama|1 kom", "Kese za zamrzivač|1 pak"]],
    ["Idea ili Roda", ["Cornflakes bez šećera|500 g", "Griz|400 g"]],
    ["Online", ["Whey|1 kg"]],
  ]],
  ["Dopuna", [
    ["Lidl", ["Pileća prsa u omotu|500 g", "Mladi sir|500 g", "Grčki jogurt|450 g", "Brokoli|1 kg", "Šampinjoni|400 g", "Tikvice|1 kg", "Paradajz|1 kg", "Krastavac|1 kg", "Ajsberg|1 kom", "Voće|1 kg"]],
  ]],
];
