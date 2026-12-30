// UTF-8 Validation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 8;

  // ---------- račun ----------
  const low = (data) => data.map((x) => x & 255);
  const bin = (b) => b.toString(2).padStart(8, "0");
  /** Broj vodećih jedinica u osam bita. */
  const ones = (b) => { const k = bin(b).indexOf("0"); return k < 0 ? 8 : k; };
  const isTail = (b) => ones(b) === 1;
  const lenOf = (b) => ({ 0: 1, 2: 2, 3: 3, 4: 4 })[ones(b)] ?? 0;
  /** Znakovi redom, do prve greške: { from, len, why }, gde je why null kad je znak ceo. */
  const groups = (bytes) => {
    const out = [];
    for (let i = 0; i < bytes.length;) {
      const len = lenOf(bytes[i]);
      if (!len) { out.push({ from: i, len: 1, why: isTail(bytes[i]) ? "alone" : "five", bad: i }); return out; }
      const bad = range(len).slice(1).map((k) => i + k).find((j) => j >= bytes.length || !isTail(bytes[j]));
      if (bad != null && bad < bytes.length) { out.push({ from: i, len, why: "broken", bad }); return out; }
      if (bad != null) { out.push({ from: i, len, why: "cut", bad }); return out; }
      out.push({ from: i, len, why: null }); i += len;
    }
    return out;
  };
  const whole = (bytes) => groups(bytes).every((g) => !g.why);
  /** Bitovi koji nose sam znak, i broj koji grade. */
  const payload = (part) => part.map((b, i) => bin(b).slice(i ? 2 : part.length === 1 ? 1 : part.length + 1));
  const point = (part) => parseInt(payload(part).join(""), 2);
  const uni = (p) => `U+${p.toString(16).toUpperCase().padStart(4, "0")}`;
  /** Zašto pravi UTF-8 ne bi primio broj ovog zapisa; null kad bi. */
  const refused = (part) => { const p = point(part); return part.length > 1 && p < [0, 0, 0x80, 0x800, 0x10000][part.length] ? "predugačak zapis" : p >= 0xD800 && p <= 0xDFFF ? "surogat" : p > 0x10FFFF ? "preko U+10FFFF" : null; };
  const glyph = (part) => { const p = point(part); return refused(part) || p < 33 || (p >= 127 && p < 161) ? "" : String.fromCodePoint(p); };
  const NAMES = ["ceo znak", "nastavak", "početak, 2 bajta", "početak, 3 bajta", "početak, 4 bajta"];
  const kind = (b) => NAMES[ones(b)] ?? "ne postoji";

  // ---------- crtanje ----------
  const STEP = 90, CW = 84;
  const X = (i, n) => (W - n * STEP) / 2 + 3 + i * STEP, mid = (i, n) => X(i, n) + CW / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const middle = (key, y, t, o = {}) => label(key, W / 2, y, t, { anchor: "middle", ...o });
  const row = (data, y, look) => data.flatMap((x, i) => [label("d" + i, mid(i, data.length), y - 9, x, { anchor: "middle" }), mark.cell("b" + i, X(i, data.length), y, CW, 40, bin(x & 255), { size: 15, state: look(i) })]);
  const verdict = (f, y) => (f.answer == null ? [] : [mark.text("v", W / 2, y, f.answer ? "odgovor: da" : "odgovor: ne", { anchor: "middle", cls: "strong", size: 18 })]);
  const high = (data) => data.some((x) => x > 255);
  const inGroup = (g, i) => g && i >= g.from && i < g.from + g.len;

  // ---------- 0. zadatak ----------
  const SHAPES = [["1 bajt", ["0xxxxxxx"]], ["2 bajta", ["110xxxxx", "10xxxxxx"]], ["3 bajta", ["1110xxxx", "10xxxxxx", "10xxxxxx"]], ["4 bajta", ["11110xxx", "10xxxxxx", "10xxxxxx", "10xxxxxx"]]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Početak bajta kaže šta je on", height: 330,
    lead: "Dat je niz brojeva, i od svakog važi samo najnižih osam bita, jedan bajt. Da li ti bajtovi, uzeti redom, imaju oblik zapisa ${UTF8}: znak po znak, svaki od jednog do četiri bajta?".replace("${UTF8}", concept("utf-8", "UTF-8")),
    frames({ data }) {
      const bytes = low(data), gs = groups(bytes), f = [];
      f.push({ shapes: true, say: "Dozvoljena su četiri oblika. Prvi bajt vodećim jedinicama kaže koliko bajtova znak ima, a kad je sam, počinje nulom. Svaki sledeći bajt istog znaka je <b>nastavak</b> i počinje sa 10. Na mestima x sme da stoji bilo šta." });
      f.push({ upto: 0, say: `Ulaz ima ${data.length} ${plural(data.length, "broj", "broja", "brojeva")}, a u poljima je njihovih najnižih osam bita.${high(data) ? " Neki su veći od 255: bitovi iznad osmog se ne gledaju." : ""} Granice između znakova nigde nisu zapisane posebno.` });
      gs.forEach((g, k) => {
        const part = bytes.slice(g.from, g.from + g.len);
        if (!g.why) f.push({ g, done: gs.slice(0, k), say: g.len === 1 ? `Bajt ${data[g.from]} počinje nulom, pa je ceo znak${glyph(part) ? ` (${code(glyph(part))})` : ""}.` : `Bajt ${data[g.from]} počinje sa ${g.len} jedinice, pa znak ima ${g.len} bajta. Iza njega ${g.len === 2 ? "stoji jedan nastavak" : `stoje ${g.len - 1} nastavka`}. Kad se oznake uklone, ostaju bitovi broja ${uni(point(part))}${glyph(part) ? `, a to je ${code(glyph(part))}` : ""}.${refused(part) ? ` Oblik je ispravan i ovaj zadatak ga prima, ali prava provera ne bi: ${refused(part)}.` : ""}` });
        else f.push({ g, done: gs.slice(0, k), say: { alone: `Bajt ${data[g.bad]} počinje sa 10, dakle nastavak je, a nijedan znak pre njega ga ne traži. Usamljen nastavak nije dozvoljen.`, five: `Bajt ${data[g.bad]} ima ${ones(bytes[g.from])} vodećih jedinica. Najduži znak ima četiri bajta, pa takav početak ne postoji.`, broken: `Bajt ${data[g.from]} najavljuje znak od ${g.len} bajta, ali ${data[g.bad]} ne počinje sa 10. Znak je prekinut drugim bajtom.`, cut: `Bajt ${data[g.from]} najavljuje znak od ${g.len} bajta, a niz se završava ranije. Svaki postojeći bajt je na svom mestu, ali <b>znak nije ceo</b>.` }[g.why] });
      });
      const ok = gs.every((g) => !g.why);
      f.push({ done: gs.filter((g) => !g.why), fail: gs.find((g) => g.why), answer: ok, say: ok ? `Svaki bajt pripada tačno jednom celom znaku, a znakova je ${gs.length}. Odgovor je <b>da</b>.` : "Dovoljna je jedna greška da ceo niz ne valja. Odgovor je <b>ne</b>." });
      return f;
    },
    draw(f, { data }) {
      if (f.shapes) return SHAPES.flatMap(([name, parts], r) => [label("sh" + r, 110, 62 + r * 62, name), ...parts.map((p, i) => mark.cell(`sh${r}${i}`, 200 + i * 116, 36 + r * 62, 108, 40, p, { size: 17, state: i ? "compare" : r ? "active" : "seen" }))]);
      const n = data.length, bytes = low(data), g = f.g;
      const m = row(data, 60, (i) => (inGroup(g, i) ? (g.why ? (i === g.bad || g.why === "cut" ? "compare" : "active") : i === g.from ? "active" : "found") : f.fail && inGroup(f.fail, i) ? "compare" : f.done?.some((d) => inGroup(d, i)) ? "seen" : "idle"));
      f.done?.concat(g && !g.why ? [g] : []).forEach((d) => {
        const part = bytes.slice(d.from, d.from + d.len), c = (X(d.from, n) + X(d.from + d.len - 1, n) + CW) / 2, w = d.len * STEP - 6;
        m.push(mark.cell("g" + d.from, c - w / 2, 126, w, 40, glyph(part) || "·", { size: 20, state: d === g ? "found" : "seen" }), label("u" + d.from, c, 184, uni(point(part)), { anchor: "middle", size: 12 }));
      });
      if (g && !g.why) m.push(middle("p1", 226, "bitovi bez oznaka"), middle("p2", 254, payload(bytes.slice(g.from, g.from + g.len)).join(" "), { size: 17 }));
      if (g?.why) m.push(middle("p1", 226, { alone: "nastavak bez početka", five: "nepostojeći početak", broken: "prekinut znak", cut: "znak nije dovršen do kraja niza" }[g.why]));
      return [...m, ...verdict(f, 300)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>UTF-8 je način da se tekst zapiše bajtovima. Obična engleska slova zauzimaju jedan bajt, naša ${code("š")} i ${code("ć")} dva, znak evra tri, a emodži četiri. Bajtovi stoje jedan za drugim, bez razdvajača. Da bi se znalo gde koji znak počinje, sam početak bajta nosi oznaku.</p>
        <pre>[197, 130, 1]  ->  true    11000101 10000010 | 00000001
[235, 140, 4]  ->  false   11101011 10001100 00000100  (treći nije nastavak)</pre>`],
      ["Četiri oblika", `
        <table><thead><tr><th>vodećih jedinica</th><th>uloga bajta</th><th>dekadno</th></tr></thead><tbody>
        <tr><td>0</td><td>ceo znak</td><td>0–127</td></tr><tr><td>1</td><td>nastavak</td><td>128–191</td></tr>
        <tr><td>2</td><td>početak znaka od 2 bajta</td><td>192–223</td></tr><tr><td>3</td><td>početak znaka od 3 bajta</td><td>224–239</td></tr>
        <tr><td>4</td><td>početak znaka od 4 bajta</td><td>240–247</td></tr><tr><td>5 i više</td><td>ne postoji</td><td>248–255</td></tr></tbody></table>
        <p>Jedna vodeća jedinica <b>ne</b> znači „jedan bajt“. To je oznaka nastavka, i najčešća je zabuna u ovom zadatku.</p>`],
      ["Šta zadatak ne traži, a prava provera traži", `
        <p>Ovde se proverava samo <b>oblik</b>. Pravi UTF-8 je stroži, i odbija još tri stvari:</p>
        <ul><li><b>Predugačak zapis.</b> Kosa crta je bajt 47. Isti broj može da se razvuče na dva bajta, 192 i 175. Kad bi to važilo, isti tekst bi imao više zapisa, i provera „nema kose crte u putanji“ bi mogla da se zaobiđe.</li>
        <li><b>Surogate</b>, brojeve od U+D800 do U+DFFF. Oni postoje samo kao pomoć u zapisu UTF-16 i nisu znakovi.</li>
        <li><b>Brojeve iznad U+10FFFF</b>, jer tolikih znakova nema. Zato pravi UTF-8 nikad ne počinje bajtom većim od 244.</li></ul>
        <p>U programu zato ne treba pisati ništa od ovoga, nego pozvati <code>std::str::from_utf8</code>. Vidi ${concept("from-utf8", "String::from_utf8")}. Primer „Prava provera odbija“ gore prolazi ovde, a tamo ne.</p>`],
      ["Gde su zamke", `
        <ul><li><b>Usamljen nastavak:</b> bajt oblika 10xxxxxx na mestu gde treba da počne nov znak.</li>
        <li><b>Prekinut kraj:</b> niz se završi usred znaka. Nijedan bajt nije pogrešan, pa greška može da se vidi samo na kraju.</li>
        <li><b>Pet i više jedinica:</b> bajtovi od 248 do 255 ne znače ništa.</li>
        <li><b>Samo najnižih osam bita:</b> tekst zadatka to izričito kaže, iako ograničenje ionako daje brojeve do 255.</li></ul>`],
      ["Ograničenja", `<p>Brojeva ima od 1 do 20.000, svaki od 0 do 255.</p>`],
    ],
  };

  // ---------- 1. brojač ----------
  const counter = {
    id: "brojac", tab: "1. Brojač", name: "Brojač nastavaka", file: "counter", technique: ["Simulation"], title: "Koliko nastavaka još nedostaje", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Ide se bajt po bajt i pamti jedan broj: koliko nastavaka još mora da stigne. Dok je veći od nule, sme samo nastavak. Kad je nula, počinje nov znak.",
    pro: "Jedan broj pamćenja, i staje na prvoj grešci; na desetak bajtova običnog teksta među najbržima", con: "Do četiri grananja po bajtu, i pogađanje postaje skupo kad su znakovi raznih dužina",
    why: [["Prednost", "Radi i kad bajtovi stižu jedan po jedan: sve što se pamti je jedan mali broj."], ["Mana", "Procesor mora da pogodi granu. Kod mešanih dužina često promaši."]],
    frames({ data }) {
      const bytes = low(data), f = [{ i: -1, missing: 0, hl: ["let mut missing = 0;"], say: "Ništa ne nedostaje: prvi bajt mora da počne nov znak." }];
      let missing = 0, lone = false;
      const ALONE = "        } else {";
      const LINES = { 0: "} else if byte >> 7 == 0 {", 2: "missing = 1;", 3: "missing = 2;", 4: "missing = 3;" };
      for (const [i, b] of bytes.entries()) {
        const k = ones(b);
        if (missing > 0 && k !== 1) {
          f.push({ i, missing, answer: false, hl: ["if byte >> 6 != 0b10 {"], say: `Nedostaje još ${missing}, a ${data[i]} nije nastavak: počinje sa ${bin(b).slice(0, 2)}, ne sa 10. Odgovor je <b>ne</b>, i dalje se ne čita.` });
          return f;
        }
        if (missing > 0) { missing--; f.push({ i, missing, hl: ["missing -= 1;"], say: `${data[i]} je nastavak. ${missing ? `Nedostaje još ${missing}.` : "Znak je završen, brojač je opet 0."}` }); continue; }
        if (k === 1 || k > 4) {
          f.push({ i, missing, answer: false, hl: [ALONE], say: k === 1 ? `Brojač je 0, dakle očekuje se početak znaka, a ${data[i]} je nastavak. Odgovor je <b>ne</b>.` : `${data[i]} ima ${k} vodećih jedinica, a to nije nijedan od četiri oblika. Odgovor je <b>ne</b>.` });
          return f;
        }
        missing = k ? k - 1 : 0;
        f.push({ i, missing, hl: [LINES[k]], say: k ? `${data[i]} počinje sa ${k} jedinice: znak od ${k} bajta, pa ${plural(missing, "nedostaje", "nedostaju", "nedostaje")} ${missing} ${plural(missing, "nastavak", "nastavka", "nastavaka")}.` : lone ? `${data[i]}: ceo znak.` : `${data[i]} počinje nulom. To je ceo znak, i brojač ostaje 0.` });
        if (!k) lone = true;
      }
      f.push({ i: bytes.length, missing, answer: missing === 0, hl: ["    missing == 0"], say: missing ? `Niz je potrošen, a ${plural(missing, "nedostaje", "nedostaju", "nedostaje")} još ${missing}. Nijedan bajt nije bio pogrešan, ali poslednji znak nije ceo. Odgovor je <b>ne</b>.` : "Niz je potrošen i ništa ne nedostaje. Odgovor je <b>da</b>." });
      return f;
    },
    draw(f, { data }) {
      return [...row(data, 60, (i) => (i === f.i ? (f.answer === false ? "compare" : "active") : i < f.i ? "seen" : "idle")),
        middle("ml", 150, "nedostaje nastavaka (missing)"), mark.cell("m", W / 2 - 35, 162, 70, 50, f.missing, { size: 24, state: f.answer != null ? (f.answer ? "found" : "compare") : f.missing ? "active" : "idle" }), ...verdict(f, 260)];
    },
    article: [
      ["Ideja", `
        <p>Da bi se ocenio sledeći bajt, od svega pročitanog je važno samo jedno: koliko nastavaka tekući znak još traži. Dužina znaka, njegov početak i svi raniji znakovi više nisu potrebni.</p>`],
      ["Zašto je tačno", `
        <p>Brojač je na početku 0, i to je tačno. Početak znaka od k bajtova ga postavi na k − 1, a svaki nastavak ga smanji za jedan. Zato je nula baš na granicama između znakova. Greške su dve: nastavak kad je nula, i bilo šta drugo kad nije. Ako do kraja nema nijedne, a brojač je nula, niz je podeljen na cele znakove.</p>`],
      ["Zašto pomeranje, a ne maska", `
        <p><code>byte &gt;&gt; 5 == 0b110</code> ostavi samo tri najviša bita i uporedi ih. Isto radi i <code>byte &amp; 0b1110_0000 == 0b1100_0000</code>. Pomeranje je kraće za čitanje, jer se vidi baš oznaka iz tabele oblika. Vidi ${concept("pomeranje-bitova", "Bit shifts")}.</p>
        <p>Nula na kraju oznake je važna. Uslov <code>byte &gt;&gt; 6 == 0b11</code> bi prihvatio i 1110xxxx i 11111xxx.</p>`],
      ["Zamka: kraj niza", `
        <p>Poslednji red nije <code>true</code>, nego <code>missing == 0</code>. U početnom primeru su svih osam bajtova na svom mestu, a odgovor je „ne“, jer poslednji znak traži još jedan.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: svaki bajt jednom, a kod greške se staje. <b>Memorija, O(1)</b>: jedan broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>x as u8</code> odbaci sve osim najnižih osam bita, i kod negativnih brojeva. To je tačno ono što zadatak traži.</li>
        <li><code>for x in data</code> preuzima niz. Pozajmljivanje bi radilo isto, a niz se ionako više ne koristi.</li>
        <li>Prazna grana sa komentarom je namerna: za ceo znak nema posla.</li></ul>`],
    ],
  };

  // ---------- 2. cela grupa ----------
  const group = {
    id: "grupa", tab: "2. Cela grupa", name: "Cela grupa odjednom", file: "groups", technique: ["Length prefix"], title: "Prvi bajt kaže dužinu, pa se proveri ceo isečak", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Vodeće jedinice prvog bajta su dužina znaka. Toliko bajtova se uzme odjednom i proveri da su svi osim prvog nastavci. Zatim se skoči na sledeći znak.",
    pro: "Kod govori jezikom zadatka: znak po znak; prekinut kraj je običan None", con: "Na običnom tekstu sporije od brojača, a na raznim dužinama otprilike isto; potreban je ceo niz u memoriji",
    why: [["Prednost", "Isti oblik se koristi za svaki zapis koji nosi dužinu ispred sebe, i lako se proširi da znak odmah i pročita."], ["Mana", "Za svaki znak se pravi isečak i pokreće mala petlja, a dužina joj je svaki put drugačija."]],
    frames({ data }) {
      const bytes = low(data), gs = groups(bytes), f = [{ hl: ["let mut rest = data.as_slice();"], say: `Ostatak je ceo niz, ${data.length} ${plural(data.length, "bajt", "bajta", "bajtova")}. Prvi bajt ostatka je uvek početak znaka.` }];
      gs.forEach((g, k) => {
        const done = gs.slice(0, k), b = bytes[g.from], n = ones(b);
        if (g.why === "alone" || g.why === "five") {
          f.push({ g, done, n, answer: false, hl: ["_ => return false,"], say: n === 1 ? `${data[g.from]} ima jednu vodeću jedinicu. Tako izgleda nastavak, a na mestu početka ne sme da stoji. Odgovor je <b>ne</b>.` : `${data[g.from]} ima ${n} vodećih jedinica, a dozvoljeno je 0, 2, 3 ili 4. Odgovor je <b>ne</b>.` });
          return;
        }
        if (g.len === 1) { f.push({ g, done, n, hl: ["0 => 1,"], say: `${data[g.from]} nema vodećih jedinica, pa je dužina 1. Isečak ostalih bajtova je prazan i nema šta da se proveri.` }); return; }
        f.push({ g, done, n, lead: true, hl: ["ones @ 2..=4 => ones as usize,"], say: `${data[g.from]} ima ${n} vodeće jedinice: znak zauzima ${n} bajta.` });
        if (g.why === "cut") f.push({ g, done, n, answer: false, hl: ["let Some(tail) = rest.get(1..len) else {"], say: `U ostatku ih je samo ${bytes.length - g.from}. Metoda ${code("get")} tada vraća None umesto isečka, i odgovor je <b>ne</b>.` });
        else if (g.why) f.push({ g, done, n, answer: false, hl: ["if tail.iter().any(|x| x & 0b1100_0000 != 0b1000_0000) {"], say: `Među sledećih ${g.len - 1} je i ${data[g.bad]}, a dva najviša bita su mu ${bin(bytes[g.bad]).slice(0, 2)}. To nije nastavak, pa je odgovor <b>ne</b>.` });
        else f.push({ g, done, n, hl: ["rest = &rest[len..];"], say: `${g.len === 2 ? "Drugi bajt počinje" : `Ostala ${g.len - 1} počinju`} sa 10. Znak je ceo, i ostatak se skraćuje za ${g.len}.` });
      });
      if (whole(bytes)) f.push({ done: gs, answer: true, hl: ["    true"], say: `Ostatak je prazan, posle ${gs.length} ${plural(gs.length, "znaka", "znaka", "znakova")}. Odgovor je <b>da</b>.` });
      return f;
    },
    draw(f, { data }) {
      const g = f.g, n = data.length;
      const m = row(data, 60, (i) => (inGroup(g, i) ? (f.answer === false ? (i === g.bad || g.why === "cut" ? "compare" : "active") : i === g.from ? "active" : f.lead ? "idle" : "found") : f.done?.some((d) => inGroup(d, i)) ? "seen" : "idle"));
      if (g) {
        const last = Math.min(n, g.from + g.len) - 1, a = X(g.from, n), z = X(last, n) + CW;
        m.push(mark.link("br", a, 116, z, 116, { state: f.answer === false ? "compare" : "active" }));
        m.push(middle("t1", 160, `vodećih jedinica: ${f.n}`), middle("t2", 188, lenOf(data[g.from] & 255) ? `dužina znaka: ${g.len}${g.why === "cut" ? `, a ostalo je ${n - g.from}` : ""}` : "nema takvog početka"));
      }
      return [...m, ...verdict(f, 245)];
    },
    article: [
      ["Ideja", `
        <p>UTF-8 je zapis sa ${concept("prefiks-duzine", "dužinom ispred podatka")}, samo što dužina nije poseban broj, nego broj vodećih jedinica prvog bajta. Kad se ona pročita, zna se tačno gde sledeći znak počinje, pre nego što se ostali bajtovi pogledaju.</p>`],
      ["Dužina i nula jedinica", `
        <p>Broj jedinica je dužina samo za 2, 3 i 4. Nula jedinica znači dužinu 1, a jedna jedinica je nastavak. Zato <code>match</code> ima tri grane umesto direktnog pretvaranja, i nijedan slučaj ne ostaje neobrađen: kompajler to proverava.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga <code>rest</code> počinje baš na granici između dva znaka. Ako je prvi bajt ispravan početak i ako iza njega ima dovoljno nastavaka, granica se pomeri za ceo znak i to opet važi. Kad ostatak postane prazan, ceo niz je podeljen na znakove. Druge podele nema, jer dužinu određuje prvi bajt.</p>`],
      ["Prekinut kraj bez posebnog uslova", `
        <p><code>rest.get(1..len)</code> vraća <code>None</code> kad opseg izlazi iz isečka. Običan zapis <code>rest[1..len]</code> bi u tom slučaju prekinuo program. Posle uspešnog <code>get</code> je <code>rest[len..]</code> sigurno. Vidi ${concept("get", "get")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: svaki bajt pripada jednom znaku i gleda se jednom. <b>Memorija, O(1)</b>: isečci ništa ne kopiraju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>leading_ones</code> broji jedinice ispred prve nule; za <code>u8</code> daje od 0 do 8. Iznutra je to brojanje nula u obrnutom broju, dakle rođak metode sa stranice ${concept("leading-zeros-i-ilog2", "leading_zeros and ilog2")}.</li>
        <li><code>ones @ 2..=4</code> proveri opseg i istovremeno sačuva broj pod imenom.</li>
        <li>Pretvaranje <code>as u8</code> mora da bude <b>pre</b> brojanja. Nad <code>i32</code> bi vodećih jedinica bilo nula za svaki pozitivan broj.</li>
        <li>Za nastavke pretvaranje nije potrebno: maska <code>0b1100_0000</code> sama gleda samo dva bita.</li></ul>`],
    ],
  };

  // ---------- 3. mašina stanja ----------
  const BAD = 4, NEXT = [[0, 4, 4, 4, 4], [4, 0, 1, 2, 4], [1, 4, 4, 4, 4], [2, 4, 4, 4, 4], [3, 4, 4, 4, 4], [4, 4, 4, 4, 4]];
  const sname = (s) => (s === BAD ? "greška" : String(s));
  const ROWS = ["0xxxxxxx", "10xxxxxx", "110xxxxx", "1110xxxx", "11110xxx", "11111xxx"];
  const automaton = {
    id: "stanja", tab: "3. Mašina stanja", name: "Mašina stanja", file: "automaton", technique: ["Finite automaton", "Direct addressing"], title: "Umesto uslova, tabela prelaza", height: 420,
    time: "O(n)", space: "O(1)",
    lead: "Stanje je broj nastavaka koji nedostaju, uz peto stanje za grešku. Za svaku vrstu bajta i svako stanje u tabeli piše sledeće stanje. Petlja samo čita tabelu.",
    pro: "Nijedno grananje, pa vreme ne zavisi od sadržaja; pravila stoje na jednom mestu", con: "Svaki korak čeka prethodni, a kod greške se ne staje ranije",
    why: [["Prednost", "Kad pravila postanu složenija, menja se tabela, a ne petlja. Prave provere UTF-8 su često baš ovakve, sa više stanja."], ["Mana", "Na običnom engleskom tekstu brojač je brži, jer su mu grananja tu lako predvidiva."]],
    frames({ data }) {
      const bytes = low(data), f = [{ i: -1, state: 0, hl: ["let mut state = 0;"], say: "Kolone su stanja, a redovi vrste bajta. Početno stanje je 0: ne nedostaje nijedan nastavak." }];
      let state = 0, dead = false;
      for (const [i, b] of bytes.entries()) {
        const k = ones(b), was = state; state = NEXT[Math.min(k, 5)][was];
        f.push({ i, was, state, kind: Math.min(k, 5), hl: ["state = NEXT[kind][usize::from(state)];"], say: was === BAD ? `Red ${code(ROWS[Math.min(k, 5)])}, kolona „greška“: opet greška.${dead ? "" : " Iz nje nema izlaza, pa petlja ne mora da proverava da li je već propalo."}` : `${data[i]} ima ${k} ${plural(k, "vodeću jedinicu", "vodeće jedinice", "vodećih jedinica")}. Red ${code(ROWS[Math.min(k, 5)])}, kolona ${was}: piše <b>${sname(state)}</b>.${i === 0 ? " To je novo stanje." : state === BAD ? " Za taj par nema dozvoljenog nastavka." : ""}` });
        if (was === BAD) dead = true;
      }
      f.push({ i: bytes.length, state, answer: state === 0, hl: ["    state == 0"], say: state === 0 ? "Na kraju je stanje 0: svaki znak je ceo. Odgovor je <b>da</b>." : state === BAD ? "Na kraju je stanje „greška“. Odgovor je <b>ne</b>." : `Greške nije bilo, ali je na kraju stanje ${state}: poslednji znak čeka još ${state} ${plural(state, "nastavak", "nastavka", "nastavaka")}. Samo je stanje 0 završno, pa je odgovor <b>ne</b>.` });
      return f;
    },
    draw(f, { data }) {
      const TX = (s) => 240 + s * 84, TY = (r) => 176 + r * 30;
      const m = row(data, 34, (i) => (i === f.i ? "active" : i < f.i ? "seen" : "idle"));
      m.push(label("th", 60, 160, "vrsta bajta"), label("ts", 228, 126, "nedostaje nastavaka", { size: 12 }));
      range(5).forEach((s) => m.push(mark.cell("h" + s, TX(s), 134, 78, 32, sname(s), { round: true, size: 15, state: s === f.state ? (s === BAD ? "compare" : "active") : "idle" })));
      ROWS.forEach((name, r) => {
        m.push(label("r" + r, 60, TY(r) + 18, name));
        range(5).forEach((s) => m.push(mark.cell(`n${r}${s}`, TX(s), TY(r), 78, 26, sname(NEXT[r][s]), { size: 13, state: r === f.kind && s === f.was ? (NEXT[r][s] === BAD ? "compare" : "found") : NEXT[r][s] === BAD ? "dim" : "idle" })));
      });
      return [...m, ...verdict(f, 398)];
    },
    article: [
      ["Ideja", `
        <p>Brojač iz prvog rešenja ima samo četiri moguće vrednosti, a bajt samo devet vrsta, po broju vodećih jedinica. Svih 9 · 5 odgovora na „šta posle ovoga“ zato staje u malu tabelu. To je ${concept("konacni-automat", "konačni automat")}: uslovi su postali podaci.</p>`],
      ["Kako se čita tabela", `
        <p>Red za nastavak je jedini koji smanjuje broj: iz 3 u 2, iz 2 u 1, iz 1 u 0. Iz 0 vodi u grešku, jer je to usamljen nastavak. Svi ostali redovi imaju smisla samo iz stanja 0, a iz ostalih vode u grešku: počeo je nov znak dok stari nije gotov.</p>`],
      ["Zašto se ne staje kod greške", `
        <p>Kolona „greška“ u svakom redu opet vodi u grešku. Zato je dovoljno pogledati stanje jednom, na kraju. Provera u svakom krugu bi ubacila grananje, a bez njega svaki bajt košta isto. Cena je da se niz sa greškom na početku ipak pročita do kraja.</p>`],
      ["Zašto je tačno", `
        <p>Stanja od 0 do 3 su tačno vrednosti brojača iz <a href="#brojac">prvog rešenja</a>, a prelazi su njegove grane. Niz je ispravan kad se završi u stanju 0. Stanja 1, 2 i 3 na kraju znače da je znak prekinut.</p>`],
      ["Gde se gubi vreme", `
        <p>Sledeće čitanje tabele ne može da počne dok se prethodno ne završi, jer od njega zavisi kolona. Taj lanac, a ne broj operacija, određuje brzinu. Kad se svih pet prelaza jednog bajta spakuje u jedan 32-bitni broj, umesto čitanja iz memorije lanac čini samo jedno pomeranje bitova. Taj oblik je izmeren i naveden u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>, uvek ceo niz. <b>Memorija, O(1)</b>: tabela od 45 bajtova, ista za svaki ulaz.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela je ${concept("const", "const")} unutar funkcije, pa postoji od prevođenja i ne pravi se pri pozivu.</li>
        <li>Redova je devet, jer <code>leading_ones</code> vraća od 0 do 8. Na slici su poslednja četiri spojena u jedan, jer su ista.</li></ul>`],
    ],
  };

  // ---------- 4. lokalno pravilo ----------
  const wants = (p, i) => p[i + 2] >= 0xC0 || p[i + 1] >= 0xE0 || p[i] >= 0xF0; // p ima tri nule ispred
  const local = {
    id: "pravilo", tab: "4. Tri bajta unazad", name: "Tri bajta unazad", file: "local_rule", best: true, technique: ["Sliding window"], title: "Tri prethodna bajta znaju sve", height: 375,
    time: "O(n)", space: "O(1)",
    lead: "Da li bajt mora da bude nastavak zavisi samo od tri bajta pre njega. Zato se za svako mesto posebno uporedi „mora“ sa „jeste“. Mesta ne čekaju jedno drugo, pa procesor obradi više njih odjednom.",
    pro: "Bez brojača i bez grananja unutar bloka, pa se više bajtova proverava jednom instrukcijom; najbrže za duže nizove", con: "Na desetak bajtova običnog teksta je malo sporije od brojača, a pravilo traži dokaz",
    why: [["Zašto je izabrano", "Složenost je svuda ista, pa odlučuje merenje. Na ispravnom tekstu je ovo najbrže od rešenja sa stranice već od stotinak bajtova, i ne zavisi od toga kakav je tekst."], ["Mana", "Na nizu od nekoliko bajtova priprema bloka košta više od same provere."]],
    frames({ data }) {
      const bytes = low(data), n = bytes.length, p = [0, 0, 0, ...bytes], f = [];
      f.push({ upto: -1, hl: ["let mut bytes = [0_u8; 3 + BLOCK];"], say: `Ispred niza se dodaju tri nule, da bi i prvi bajt imao tri prethodna. U kodu se radi po blokovima od 64 bajta, a ovde ceo niz staje u jedan.` });
      let wrong = false, told = false;
      for (const i of range(n)) {
        const must = wants(p, i), is = isTail(bytes[i]), five = bytes[i] >= 0xF8, bad = must !== is || five, by = [1, 2, 3].find((d) => p[i + 3 - d] >= [0, 0xC0, 0xE0, 0xF0][d]);
        const who = `${data[i - by] ?? 0} stoji ${["", "jedno mesto", "dva mesta", "tri mesta"][by]} ranije i najavljuje znak od ${by && lenOf(p[i + 3 - by]) ? lenOf(p[i + 3 - by]) : "više"} bajta`;
        f.push({ upto: i, i, bad, by, hl: ["let mut expected = first[i] >= 0xC0;", "expected |= second[i] >= 0xE0;", "expected |= third[i] >= 0xF0;", "wrong |= (expected != continuation) | (now[i] >= 0xF8);"], say: `${i === 0 ? "Gledaju se tri mesta levo. " : ""}${must ? `${who}, pa ${data[i]} <b>mora</b> da bude nastavak` : `Nijedan od tri prethodna ne doseže do ovde, pa ${data[i]} <b>ne sme</b> da bude nastavak`}. ${five ? `Uz to ima ${ones(bytes[i])} vodećih jedinica, i to je greška.` : bad ? `A ${is ? "jeste" : "nije"}. Greška se upisuje, ali petlja ide dalje.` : must ? "I jeste." : "I nije."}${!bad && !told && i > 0 ? " Da li je mesto levo prošlo svoju proveru, za ovo nije važno." : ""}` });
        if (!bad && i > 0) told = true;
        wrong ||= bad;
      }
      if (wrong) { f.push({ upto: n - 1, end: true, wrong: true, answer: false, hl: ["if wrong {"], say: "Na kraju bloka se prvi put gleda da li je bilo greške. Bilo je, pa je odgovor <b>ne</b>." }); return f; }
      const open = p[n + 2] >= 0xC0 || p[n + 1] >= 0xE0 || p[n] >= 0xF0;
      f.push({ upto: n - 1, end: true, open, answer: !open, hl: ["bytes[2] < 0xC0 && bytes[1] < 0xE0 && bytes[0] < 0xF0"], say: open ? "Svako mesto se slaže. Ostaje pitanje da li poslednja tri bajta traže nešto i <b>posle</b> kraja. Traže, a tamo nema ničega. Odgovor je <b>ne</b>." : "Svako mesto se slaže, i poslednja tri bajta ne traže ništa posle kraja. Odgovor je <b>da</b>." });
      return f;
    },
    draw(f, { data }) {
      const bytes = low(data), n = data.length, all = n + 3, S = Math.min(66, 680 / all), w = S - 4, x = (j) => 60 + (680 - all * S) / 2 + j * S, p = [0, 0, 0, ...bytes], m = [];
      p.forEach((b, j) => {
        const i = j - 3, back = f.i == null ? 0 : f.i - i, reach = back >= 1 && back <= 3;
        m.push(label("d" + j, x(j) + w / 2, 70, i < 0 ? "–" : data[i], { anchor: "middle", size: 12 }));
        m.push(mark.cell("b" + j, x(j), 80, w, 40, bin(b), { size: 11, state: i === f.i ? "active" : reach ? (back === f.by ? "found" : "seen") : f.end && j >= n ? (f.open ? "compare" : "seen") : i < 0 ? "ghost" : "idle" }));
        if (i < 0) return;
        const must = i <= f.upto ? (wants(p, i) ? "da" : "ne") : "", is = i <= f.upto ? (isTail(b) ? "da" : "ne") : "", off = i <= f.upto && (must !== is || b >= 0xF8);
        m.push(mark.cell("m" + i, x(j), 170, w, 30, must, { size: 15, state: !must ? "ghost" : off ? "compare" : i === f.i ? "active" : "seen" }), mark.cell("i" + i, x(j), 236, w, 30, is, { size: 15, state: !is ? "ghost" : off ? "compare" : i === f.i ? "active" : "seen" }));
      });
      if (f.by) m.push(mark.arc("a", x(f.i + 3 - f.by) + w / 2, x(f.i + 3) + w / 2, 54, { state: "found", lift: 22 }));
      m.push(label("ml", x(3), 160, "mora da bude nastavak", { size: 13 }), label("il", x(3), 226, "jeste nastavak", { size: 13 }));
      if (f.upto >= 0) m.push(middle("w", 304, f.wrong || range(f.upto + 1).some((i) => wants(p, i) !== isTail(bytes[i]) || bytes[i] >= 0xF8) ? "wrong = true" : "wrong = false"));
      return [...m, ...verdict(f, 348)];
    },
    article: [
      ["Ideja", `
        <p>Brojač ide od bajta do bajta, pa svaki korak čeka prethodni. A šta je u njemu, zapravo ne zavisi od cele prošlosti. Najduži znak ima četiri bajta, pa početak koji doseže do nekog mesta može da bude samo jedno, dva ili tri mesta ranije:</p>
        <ul><li>jedno mesto ranije: početak od 2, 3 ili 4 bajta, dakle bar 1100 0000;</li>
        <li>dva mesta ranije: početak od 3 ili 4 bajta, bar 1110 0000;</li>
        <li>tri mesta ranije: početak od 4 bajta, bar 1111 0000.</li></ul>
        <p>Ako važi bilo koje od ta tri, bajt mora da bude nastavak. Ako ne važi nijedno, ne sme.</p>`],
      ["Zašto je to dovoljno", `
        <p>U ispravnom nizu pravilo očigledno važi na svakom mestu. Obrnuto: neka važi na svakom mestu, i neka je do nekog mesta niz podeljen na cele znakove. Poslednji znak pre tog mesta je tu završen, a raniji još pre, pa ništa ne doseže dovde. Po pravilu ovo nije nastavak. Pošto nema ni pet jedinica, to je početak znaka neke dužine k. On sledećih k − 1 mesta primorava da budu nastavci, i time je i taj znak ceo. Tako redom do kraja.</p>
        <p>Može se učiniti da dva početka mogu da se preklope, recimo 1110 pa 110. Ne mogu: drugi od njih stoji na mestu koje mora da bude nastavak, i greška se vidi baš tu.</p>`],
      ["Zašto je brzo", `
        <p>Ista četiri isečka, pomerena za po jedno mesto, porede se element po element. Nema promenljive koja nosi stanje iz kruga u krug, osim ${code("wrong")}, a njen redosled spajanja nije važan. Zato kompajler petlju prevede u instrukcije koje porede po 16 bajtova odjednom. Rečenica „ako je greška, izađi“ unutar petlje bi to sprečila, pa se pita tek posle bloka.</p>`],
      ["Čemu blokovi", `
        <p>Ulaz je niz <code>i32</code>, a poređenje je najbrže nad bajtovima. Prepisivanje celog niza bi tražilo O(n) memorije. Blok od 64 bajta staje na stack i koristi se ponovo, a greška se primeti najkasnije na kraju svog bloka. Tri poslednja bajta se pre toga prepišu na početak, da bi sledeći blok video ko doseže u njega.</p>`],
      ["Zamka: krajevi", `
        <p>Na početku su ispred niza tri nule. Nula je ceo znak i ne traži ništa. Na kraju mora da se pita i za mesta <b>posle</b> niza: da li tamo neko očekuje nastavak. Bez poslednjeg reda bi prekinut znak na kraju prošao kao ispravan.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>, uz najviše 64 bajta pročitana posle greške. <b>Memorija, O(1)</b>: 67 bajtova na stack-u.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>&amp;bytes[1..][..n]</code> je isečak od n bajtova koji počinje na mestu 1. Pošto su svi isečci dugi tačno n, kompajler zna da je <code>i</code> uvek u opsegu, i ne proverava ga u svakom krugu.</li>
        <li><code>|=</code> umesto <code>||</code> je namerno: obe strane se uvek računaju, pa nema grananja.</li>
        <li>${concept("copy-within", "copy_within")} prepisuje deo niza unutar njega samog, i ispravno radi i kad se delovi preklapaju, na primer za poslednji blok od jednog bajta.</li>
        <li>${concept("chunks", "chunks")} poslednji komad daje kraći, pa dužina ne mora da bude deljiva sa 64.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 393, title: "UTF-8 Validation", difficulty: "Srednje", url: "https://leetcode.com/problems/utf-8-validation/",
    meta: {
      date: "2026-12-30",
      card: "citanje-u-delovima",
      summary: "Da li niz bajtova ima oblik zapisa UTF-8, sa znakovima od jednog do četiri bajta.",
      topics: ["Array", "Bit manipulation", "UTF-8"],
      techniques: ["Direct addressing", "Finite automaton", "Length prefix", "Simulation", "Sliding window"],
      structures: ["Array", "Vec"],
      rust: ["any and all", "Bit shifts", "chunks", "const", "copy_within", "get", "leading_zeros and ilog2", "let else", "match", "Slice", "while let"],
    },
    input: {
      fields: [{ id: "data", label: "brojevi", size: 38 }],
      presets: [
        { label: "Prekinut poslednji znak", values: { data: "65, 197, 161, 226, 130, 172, 226, 130" } },
        { label: "LeetCode 1", values: { data: "197, 130, 1" } },
        { label: "LeetCode 2: treći nije nastavak", values: { data: "235, 140, 4" } },
        { label: "Usamljen nastavak", values: { data: "197, 161, 130, 66" } },
        { label: "Pet vodećih jedinica", values: { data: "65, 248, 136, 128, 128, 128" } },
        { label: "Ispravno: jedan, tri i četiri bajta", values: { data: "33, 226, 130, 172, 240, 159, 152, 128" } },
        { label: "Prava provera odbija, ova ne", values: { data: "46, 46, 192, 175, 237, 160, 128" } },
        { label: "Važi samo najnižih 8 bita", values: { data: "453, 417, 321" } },
      ],
      parse(q) {
        const items = q.data.split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`Za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^\d+$/.test(s) || +s > 999)) throw new Error("Brojevi su celi, od 0 do 255. Za probu mogu i do 999, a važi samo najnižih 8 bita.");
        return { data: items.map(Number) };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), n = 1 + pick(MAX_N), out = [];
        while (out.length < n) { const k = 1 + pick(4); out.push([0, 192, 224, 240][k - 1] + pick([128, 32, 16, 8][k - 1])); for (let i = 1; i < k; i++) out.push(128 + pick(64)); }
        const data = out.slice(0, n);
        // u trećini slučajeva se jedan bajt pokvari
        if (!pick(3)) data[pick(n)] = pick(256);
        return { data };
      },
      /** Nezavisno od scena: ceo binarni zapis mora da se podeli na četiri dozvoljena oblika. */
      valid: ({ data }, ans) => ans === /^(0.{7}|110.{5}10.{6}|1110.{4}(10.{6}){2}|11110.{3}(10.{6}){3})*$/.test(low(data).map(bin).join("")),
    },
    scenes: [task, counter, group, automaton, local],
    compare: {
      nLabel: "broj bajtova",
      layouts: [["text", "običan tekst"], ["ascii", "samo ASCII"], ["mixed", "razne dužine"], ["broken", "greška na početku"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge bajtove, a u vreme ulazi i oslobađanje ulaznog niza. „Običan tekst“ ima oko svakog dvadesetog znaka od dva bajta, kao tekst na srpskom. „Razne dužine“ su slučajni znakovi od jednog do četiri bajta. Kod „greške na početku“ je prvi bajt usamljen nastavak, pa brojač i grupa staju odmah, i skoro sve vreme je oslobađanje niza.",
      verdictTitle: "Izabrano: tri bajta unazad",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 20000, ME = "local_rule", a = at("text", N), s = at("ascii", N), m = at("mixed", N), b = at("broken", 10);
        const names = { counter: "brojač", groups: "cela grupa", automaton: "mašina stanja" }, kinds = { text: "običan tekst", ascii: "samo ASCII", mixed: "razne dužine", broken: "greška na početku" };
        const loses = Object.keys(kinds).map((k) => [k, bench[k].flatMap((q) => { const [o, v] = Object.keys(names).map((o) => [o, q[o]]).sort((p, r) => p[1] - r[1])[0]; return v < q[ME] * 0.95 ? [`n = ${num(q.n)}: ${names[o]}, ${t(v)} prema ${t(q[ME])}`] : []; })]).filter(([, v]) => v.length).map(([k, v]) => `<li>${kinds[k]}: ${v.join("; ")}</li>`);
        return `<p>Za ${num(N)} bajtova mu treba ${t(a[ME])} na običnom tekstu, ${t(s[ME])} na čistom ASCII i ${t(m[ME])} na znakovima raznih dužina. Vreme skoro ne zavisi od sadržaja.</p>
        <ul><li><b>Zašto ne brojač:</b> ${t(a.counter)}, ${x(a.counter, a[ME])} puta duže na običnom tekstu, a ${x(m.counter, m[ME])} puta na raznim dužinama, gde se grana teško pogađa. Za kod koji treba samo jednom napisati i razumeti, i dalje je najbolji.</li>
        <li><b>Zašto ne cela grupa:</b> ${t(a.groups)} na običnom tekstu i ${t(m.groups)} na raznim dužinama.</li>
        <li><b>Zašto ne mašina stanja:</b> ${t(a.automaton)}, svejedno kakav je tekst. Oblik sa prelazima spakovanim u jedan broj je mnogo brži, ${t(a.shift_table)}, ali i dalje ${x(a.shift_table, a[ME])} puta sporiji od izabranog. Na 10 bajtova traje ${t(at("text", 10).shift_table)} prema ${t(at("text", 10)[ME])}.</li>
        <li><b>Gde izabrano gubi</b> preko 5 %, prema najbržem od ostalih:${loses.length ? `<ul>${loses.join("")}</ul>` : " na merenim ulazima nigde."}</li>
        <li><b>Gotova provera</b>, <code>std::str::from_utf8</code>, zajedno sa prepisivanjem u bajtove: ${t(a.from_utf8)} na običnom tekstu, ${t(s.from_utf8)} na čistom ASCII i ${t(m.from_utf8)} na raznim dužinama. Ona proverava i ono što ovaj zadatak ne traži.</li></ul>`;
      },
      article: [
        ["Isto znanje, četiri oblika", `
          <table><thead><tr><th>rešenje</th><th>šta se pamti</th><th>staje kod greške</th><th>bajtovi mogu da stižu jedan po jedan</th></tr></thead><tbody>
          <tr><td>brojač</td><td>koliko nastavaka nedostaje</td><td>odmah</td><td>da</td></tr>
          <tr><td>cela grupa</td><td>gde počinje sledeći znak</td><td>odmah</td><td>ne, potreban je ceo znak</td></tr>
          <tr><td>mašina stanja</td><td>isto što i brojač, uz grešku</td><td>na kraju niza</td><td>da</td></tr>
          <tr><td>tri bajta unazad</td><td>poslednja tri bajta</td><td>na kraju bloka</td><td>da, u blokovima</td></tr></tbody></table>`],
        ["Šta uzeti u programu", `
          <p>Ništa od ovoga, nego <code>std::str::from_utf8</code>. Ona vraća gotov <code>&amp;str</code>, a kod greške kaže i <b>gde</b> je i da li je tekst samo prekinut ili stvarno neispravan. Uz to odbija predugačke zapise, surogate i brojeve iznad U+10FFFF, što rešenja ovog zadatka ne rade i ne smeju da rade.</p>
          <p>Primer: bajtovi 192 i 175 ovde daju „da“. Program koji bi na osnovu toga zaključio da je tekst ispravan, pa ga predao dalje, mogao bi da propusti skrivenu kosu crtu.</p>`],
        ["Znak presečen na granici komada", `
          <p>Kad tekst stiže iz mreže ili iz velike datoteke, komad može da se završi usred slova. Tada je „prekinut znak na kraju“ normalna pojava, a ne greška. Ostatak od najviše tri bajta se sačuva i stavi ispred sledećeg komada. Kako se to radi sa <code>from_utf8</code> piše na stranici pojma ${concept("utf-8", "UTF-8")}, a o čitanju u komadima uopšte na stranici ${concept("citanje-u-delovima", "Chunked reading")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prevođenje u tekst nula i jedinica</b>, pa poređenje početaka. Isti postupak kao cela grupa, uz osam znakova po bajtu. U testovima služi kao nezavisna provera.</li>
          <li><b>Regularni izraz</b> nad binarnim zapisom. Kratak je za pisanje, i proverava odgovore na ovoj stranici, ali je u Rustu za njega potreban spoljni paket.</li>
          <li><b>Osam ASCII bajtova odjednom</b>, pa brojač samo za ostale. Tako otprilike radi i biblioteka. Na engleskom tekstu je vrlo brzo, a čim se slova sa kvačicama umešaju, prednost se gubi: vidi se u merenju iznad.</li></ul>`],
      ],
    },
  });
})();
