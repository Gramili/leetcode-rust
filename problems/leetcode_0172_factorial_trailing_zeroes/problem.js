// Factorial Trailing Zeroes: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const zeros = (n) => `${n} ${plural(n, "nula", "nule", "nula")}`;
  const fives = (n) => `${n} ${plural(n, "petica", "petice", "petica")}`;
  const MAX = 130;

  // ---------- račun ----------
  /** Koliko se puta prost broj p nalazi u m. */
  const power = (m, p) => { let k = 0; while (m % p === 0) { m /= p; k++; } return k; };
  const total = (n, p) => { let s = 0; for (let m = p; m <= n; m += p) s += power(m, p); return s; };
  const factorial = (n) => { let x = 1n; for (let i = 2n; i <= BigInt(n); i++) x *= i; return x; };
  const tail = (x) => /0*$/.exec(String(x))[0].length;

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  // Umnošci broja 5 kao kolone; iznad svakog stoji onoliko petica koliko ih ima u njemu. Prvo rešenje po
  // kolonama, drugo po slojevima: ista slika, drugačiji redosled brojanja.
  const BASE = 200, CHIP = 30;
  const columns = (n) => Math.floor(n / 5);
  const colStep = (n) => Math.min(58, 620 / Math.max(1, columns(n)));
  const colX = (i, n) => 100 + i * colStep(n);
  const towers = (n, numberState, chipState) => {
    const step = colStep(n), w = step - Math.min(6, step * 0.16), m = [];
    for (let i = 0; i < columns(n); i++) {
      const v = (i + 1) * 5;
      m.push(mark.cell("m" + v, colX(i, n), BASE, w, 34, v, { size: step < 30 ? 10 : step < 40 ? 13 : 16, state: numberState(v) }));
      for (let k = 1; k <= power(v, 5); k++) m.push(mark.cell(`f${v}_${k}`, colX(i, n), BASE - 6 - k * CHIP, w, CHIP - 5, "5", { size: step < 30 ? 12 : 15, state: chipState(v, k) }));
    }
    return m;
  };
  const noColumns = (n) => (columns(n) ? [] : [center("none", BASE + 10, `među činiocima broja ${n}! nema umnožaka broja 5`, 15)]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko nula ima na kraju n!", height: 340,
    lead: "n! je proizvod 1 · 2 · 3 · ... · n. Treba reći koliko nula ima na kraju njegovog zapisa. Sam proizvod niko ne traži, i to je cela poenta.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Dat je broj n od 0 do 10.000. Treba vratiti sa koliko nula se završava ${concept("faktorijel", "faktorijel")} n!. Za n = 5 je 5! = 120, pa je odgovor 1. Broje se samo nule <b>na kraju</b>: 7! = 5.040 ima dve nule, ali jednu na kraju.</p>`],
      ["Odakle nula na kraju", `
        <p>Nula na kraju znači da je broj deljiv sa 10. Dve nule znače da je deljiv sa 10 · 10, i tako dalje. Pitanje je dakle: koliko puta n! može da se podeli sa 10.</p>
        <p>Desetica nije prost broj: 10 = 2 · 5. Zato svaka nula potroši po jednu dvojku i jednu peticu iz činilaca broja n!, i nula ima onoliko koliko može da se složi takvih parova.</p>`],
      ["Zašto se broje samo petice", `
        <p>Parova ima koliko i onih kojih je manje. Svaki drugi broj je paran, a tek svaki peti je deljiv sa 5. Isto važi i dalje: svaki četvrti daje još jednu dvojku, a tek svaki dvadeset peti još jednu peticu. Na svakom sloju je dvojki bar koliko i petica, pa petica uvek ponestane prvo. Dvojke se zato ni ne broje.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Odgovor <code>n / 5</code>.</b> Tačan je do n = 24, pa prolazi male primere. Od 25 nadalje promašuje, jer 25 = 5 · 5 nosi dve petice, a 125 tri.</li>
        <li><b>Računanje n! u običnom broju.</b> 20! je poslednji koji staje u <code>u64</code>, a 34! poslednji u <code>u128</code>. Za n = 10.000 proizvod ima 35.660 cifara.</li>
        <li><b>n = 0.</b> Po dogovoru je 0! = 1, pa nema nula. Nijedno rešenje tu ne traži poseban slučaj.</li></ul>`],
      ["Šta se poredi", `
        <p>Prvo rešenje stvarno izračuna ceo proizvod, pa pogleda kraj. Druga dva broje petice, i to dva puta istu sliku: jednom broj po broj, jednom sloj po sloj.</p>`],
    ],
    frames({ n }) {
      const f = [], v2 = total(n, 2), v5 = total(n, 5), multiples = columns(n), product = factorial(n);
      if (n < 2) {
        f.push({ say: `${n}! je po ${n ? "definiciji proizvod samo jednog činioca, 1" : "dogovoru 1, jer proizvod bez činilaca ništa ne menja"}.` });
        f.push({ note: `${n}! = 1`, answer: 0, say: `Broj 1 se ne završava nulom, pa je odgovor 0.` });
        return f;
      }
      f.push({ say: `${n}! je proizvod brojeva od 1 do ${n}. Ima ${String(product).length} ${plural(String(product).length, "cifru", "cifre", "cifara")}, a za n = 10.000 bi imao 35.660. Zato nule treba prebrojati <b>bez</b> računanja proizvoda.` });
      f.push({ note: "… 0 na kraju = · 10 = · 2 · 5", say: `Svaka nula na kraju znači jedno množenje sa 10. A 10 je 2 · 5, pa za svaku nulu među činiocima treba naći jednu dvojku i jednu peticu.` });
      f.push({ twos: true, note: `dvojki: ${v2}`, say: `Dvojke daje svaki drugi broj, a 4, 8, 16... kriju i po nekoliko. Ukupno ih je ${v2}.` });
      f.push({ twos: true, fives: multiples, note: multiples ? `dvojki: ${v2}, umnožaka broja 5: ${multiples}` : `dvojki: ${v2}, petica: 0`, say: multiples
        ? `Petice daje tek svaki peti broj, i njih je ${multiples}. Petica je manje, pa one odlučuju: dvojki će uvek biti dovoljno.`
        : `Nijedan od ovih brojeva ne krije peticu: prvi koji je donosi je 5. Bez petice nema ni desetice, ma koliko bilo dvojki.` });
      if (n >= 25) f.push({ fives: v5, double: true, note: `25 = 5 · 5, pa petica ima ${v5}, a ne ${multiples}`, say: `Zamka: ${code("n / 5")} daje ${multiples}, a to je broj <b>umnožaka</b>, ne petica. Broj 25 je 5 · 5 i donosi dve${n >= 50 ? ", kao i svaki njegov umnožak" : ""}${n >= 125 ? ", a 125 tri" : ""}. Petica je zato ${v5}.` });
      if (v5) f.push({ fives: v5, pairs: true, note: `${v5} ${plural(v5, "par", "para", "parova")} 2 · 5, pa ${zeros(v5)}`, say: `Svaka petica nađe svoju dvojku i napravi jednu desetku. ${v2 > v5 ? `Još ${v2 - v5} ${plural(v2 - v5, "dvojka ostaje", "dvojke ostaju", "dvojki ostaje")} bez para i ne utiče na kraj zapisa.` : ""}` });
      const show = n <= 34;
      f.push({ fives: v5, pairs: v5 > 0, check: true, answer: v5, note: show ? `${n}! = ${product}` : `${n}! se završava sa: …${String(product).slice(-v5 - 4, -v5)} i još ${zeros(v5)}`, say: `Provera: ${show ? `${n}! zaista ${v5 ? `na kraju ima ${zeros(v5)}` : "ne završava nulom"}` : `pravi proizvod na kraju ima ${zeros(tail(product))}`}. Odgovor je ${v5}${v5 ? ", broj petica među činiocima" : ""}.` });
      return f;
    },
    draw(f, { n }) {
      const m = [label("a", 24, 30, `činioci broja ${n}!`)];
      if (n < 2) { m.push(mark.cell("n1", W / 2 - 24, 60, 48, 40, "1", { size: 18, state: f.note ? "found" : "idle" })); if (f.note) m.push(center("note", 300, f.note)); return m; }
      const per = n <= 30 ? 15 : 26, step = n <= 30 ? 47 : 27.5, h = n <= 30 ? 34 : 24, left = (W - per * step) / 2;
      for (let v = 1; v <= n; v++) {
        const i = v - 1, state = f.double ? (v % 25 === 0 ? "compare" : v % 5 === 0 ? "active" : "idle") : f.fives != null && v % 5 === 0 ? (f.check ? "found" : "active") : f.twos && v % 2 === 0 ? "seen" : "idle";
        m.push(mark.cell("n" + v, left + (i % per) * step + 2, 44 + Math.floor(i / per) * (h + 6), step - 4, h, v, { size: n <= 30 ? 15 : 10, state }));
      }
      if (f.fives) {
        const w = Math.min(40, 600 / f.fives), x = (i) => 110 + i * w;
        m.push(label("l5", 24, 259, "petice"));
        for (let i = 0; i < f.fives; i++) m.push(mark.cell("p5" + i, x(i), 240, w - 3, 28, "5", { size: 13, state: f.double && i >= columns(n) ? "compare" : f.check ? "found" : "active" }));
        if (f.pairs) { m.push(label("l2", 24, 227, "dvojke")); for (let i = 0; i < f.fives; i++) m.push(mark.cell("p2" + i, x(i), 208, w - 3, 28, "2", { size: 13, state: f.check ? "found" : "seen" })); }
      }
      if (f.note) m.push(center("note", 312, f.note, 17));
      return m;
    },
  };

  // ---------- 1. veliki proizvod ----------
  const GROUP = 9;
  const product = {
    id: "proizvod", tab: "1. Ceo proizvod", name: "Ceo proizvod", file: "big_product", title: "Izračunaj n! cifru po cifru, pa pogledaj kraj", height: 320,
    time: "O(n² log n)", space: "O(n log n)",
    lead: "Broj se čuva kao vektor delova po devet cifara, i množi redom sa 2, 3, ..., n. Na kraju se prebroje nule.",
    pro: "Ništa ne treba dokazivati: gleda se pravi zapis broja", con: "Za n = 10.000 računa 35.660 cifara da bi pogledalo poslednjih 2.499",
    why: [["Prednost", "Služi kao merilo: ostala rešenja se u testovima porede sa njim."], ["Mana", "Skoro sav posao odlazi na cifre koje niko ne gleda."]],
    article: [
      ["Ideja", `
        <p>Najdoslovnije čitanje zadatka: izračunaj n! i prebroj nule. Pošto već 21! ne staje u 64 bita, broj mora da se čuva po delovima, i da se množi kao na papiru, sa prenosom. To je isti postupak kao u zadatku 43, ${concept("mnozenje-na-papiru", "množenje na papiru")}, samo što je drugi činilac ovde mali.</p>`],
      ["Zašto po devet cifara", `
        <p>U jednom elementu vektora može da stoji jedna dekadna cifra, ali to je rasipanje. Sa devet cifara po elementu ima devet puta manje delova, a deo puta činilac i dalje staje u <code>i64</code>: 10<sup>9</sup> · 10<sup>4</sup> je 10<sup>13</sup>.</p>
        <p>Osnova je stepen desetice, 10<sup>9</sup>, a ne stepen dvojke, baš zbog pitanja iz zadatka: nule na kraju dekadnog zapisa se tada vide direktno u delovima.</p>`],
      ["Zašto je tačno", `
        <p>Posle kruga sa činiocem k vektor sadrži tačno k!. Prenos iz jednog dela ide u sledeći, a poslednji prenos, ako ga ima, postaje nov deo. Činilac je manji od osnove, pa je i prenos manji od nje i uvek staje u jedan deo.</p>
        <p>Na kraju, deo koji je cela nula nosi devet nula, a u prvom delu koji nije nula one se broje deljenjem sa 10. Iznad njega više nema nula <i>na kraju</i>.</p>`],
      ["Složenost", `
        <p>n! ima oko n · log₁₀ n cifara, manje jedan deo koji raste sporije. Svako od n množenja prolazi kroz sve dotadašnje delove, pa je <b>vreme O(n² log n)</b>, a <b>memorija O(n log n)</b>. Za n = 10.000 vektor na kraju ima 3.963 dela.</p>`],
      ["Može li pametnije množenje", `
        <p>Nule mogu usput da se skidaju: čim se poslednji deo pretvori u nulu, izbaci se i dodaju se devet na brojač. To smanji vektor, ali ne i red veličine, jer proizvod bez završnih nula i dalje ima oko 33.000 cifara.</p>
        <p>Čuvanje samo poslednjih nekoliko cifara različitih od nule je opasnije: kasniji činilac može da donese više petica odjednom (625 donosi četiri), pa se mora unapred znati koliko cifara je dovoljno. A ko to zna da izračuna, već zna i da broji petice.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for part in &amp;mut parts</code> menja delove na mestu. Vektor se posle petlje slobodno produžava sa <code>push</code>, jer pozajmica tada više ne postoji.</li>
        <li><code>${concept("take-while", "take_while")}(...).count()</code> broji nule samo do prvog dela koji nije nula. <code>filter</code> bi brojao i one u sredini broja, što je druga stvar.</li>
        <li><code>parts[empty]</code> uvek postoji: n! nije nula, pa bar jedan deo nije nula.</li></ul>`],
    ],
    frames({ n }) {
      const f = [];
      let x = 1n;
      const length = () => Math.ceil(String(x).length / GROUP);
      f.push({ x: "1", k: 0, hl: ["let mut parts = vec![1_i64];"], say: `Kreće se od 1, što je i 0!. Svako polje je jedan deo vektora sa najviše devet cifara; najniži deo je desno.` });
      let shown = 1;
      for (let k = 2; k <= n; k++) {
        const before = tail(x), parts = length();
        x *= BigInt(k);
        const now = tail(x), stop = k % 5 === 0 || k === n || k % 5 === 4;
        if (!stop) continue;
        const from = shown + 1, group = from === k ? `${k}` : `${from}${k - from > 1 ? " do " : " i "}${k}`;
        shown = k;
        const grew = length() > parts && from === k;
        f.push({ x: String(x), k, gain: k % 5 === 0, hl: [grew ? "parts.push(carry);" : "let value = *part * factor + carry;"], say: k % 5 === 0
          ? `Puta ${k}. ${k % 25 === 0 ? `U ${k} ima ${fives(power(k, 5))}` : "Stigla je petica, a dvojki ima na pretek"}, pa broj nula raste za ${now - before} i sada je ${now}.${k === 5 ? ` Računar to ne zna: on samo množi sve delove i prenosi višak ulevo.` : ""}${grew ? " Prenos je prešao devet cifara, pa vektor dobija nov deo." : ""}`
          : `Množi se sa ${group}. ${k < 5 ? "Petice još nije bilo, pa nema ni nula." : `Broj je duži, ali bez nove petice nema nove nule: i dalje ih je ${now}.`}` });
      }
      const last = String(x), z = tail(x), empty = Math.floor(z / GROUP);
      f.push({ x: last, k: n, scan: empty, hl: ["let empty = parts.iter().take_while(|&&part| part == 0).count();"], say: `Proizvod je gotov: ${last.length} ${plural(last.length, "cifra", "cifre", "cifara")} u ${length()} ${plural(length(), "delu", "dela", "delova")}. Zdesna se prvo traže delovi koji su cela nula. ${empty ? `Takvih je ${empty}, po devet nula.` : "Ovde takvih nema."}` });
      f.push({ x: last, k: n, done: true, answer: z, hl: ["while part % 10 == 0 {"], say: `U prvom delu koji nije nula ostatak se broji deljenjem sa 10: još ${z - empty * GROUP}. Ukupno ${zeros(z)}. ${z ? `Izračunato je ${last.length} ${plural(last.length, "cifra", "cifre", "cifara")}, a zadatak je pitao samo za kraj.` : "Poslednja cifra nije nula, pa deljenje nije ni počelo."}` });
      return f;
    },
    draw(f, { n }) {
      const m = [label("a", 24, 30, f.k > 1 ? `${f.k}! po delovima od devet cifara` : "početna vrednost")], s = f.x, parts = [];
      for (let e = s.length; e > 0; e -= GROUP) parts.push(s.slice(Math.max(0, e - GROUP), e));
      const z = tail(BigInt(s)), CW = 116, shown = parts.slice(0, 6);
      shown.forEach((p, i) => {
        const full = /^0+$/.test(p), state = f.done ? (z > i * GROUP ? "found" : "seen") : f.scan != null ? (i < f.scan ? "compare" : i === f.scan ? "active" : "idle") : f.gain && i * GROUP < z ? "active" : "idle";
        m.push(mark.cell("p" + i, W - 34 - (i + 1) * (CW + 4), 70, CW, 46, p, { size: 16, state: full && state === "idle" ? "seen" : state, sub: `deo ${i}` }));
      });
      if (f.scan != null || f.done) m.push(label("sc", W - 34, 30, `delova koji su cela nula: ${Math.floor(z / GROUP)}`, { anchor: "end" }));
      if (parts.length > 6) m.push(label("more", 24, 146, `… i još ${parts.length - 6} ${plural(parts.length - 6, "deo", "dela", "delova")} levo`));
      m.push(center("z", 204, `nula na kraju: ${z}`, 20), label("d", W / 2, 236, `cifara ukupno: ${s.length}`, { anchor: "middle" }));
      const bw = 600, len = String(factorial(n)).length;
      m.push(mark.cell("bar", 80, 262, Math.max(8, bw * s.length / len), 18, "", { state: "seen" }));
      if (z) m.push(mark.cell("barz", 80, 286, Math.max(4, bw * z / len), 18, "", { state: f.done ? "found" : "active" }));
      return m;
    },
  };

  // ---------- 2. broj po broj ----------
  const each = {
    id: "broj_po_broj", tab: "2. Broj po broj", name: "Petice broj po broj", file: "each_multiple", title: "Iz svakog umnoška izvuci sve petice", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Brojevi koji nisu deljivi sa 5 ne donose ništa, pa se ide 5, 10, 15, ... Svaki se deli sa 5 dok može, i broje se deljenja.",
    pro: "Broje se samo petice, bez velikih brojeva; pravilo „25 vredi dva“ nastaje samo od sebe", con: "Prolazi kroz svih n/5 umnožaka, iako im je raspored unapred poznat",
    why: [["Prednost", "Sledi pravo iz zapažanja o paru 2 · 5, bez formule."], ["Mana", "Za n = 10.000 obiđe 2.000 umnožaka; izabrano rešenje napravi šest deljenja."]],
    article: [
      ["Ideja", `
        <p>Traži se broj petica među prostim činiocima broja n!. Pošto je n! proizvod, petice njegovih činilaca se sabiraju: koliko ih ima u 5, plus koliko u 10, plus koliko u 15... Proizvod se pri tome nigde ne računa.</p>
        <p>U prikazu je svaki umnožak jedna kolona, a iznad njega stoje njegove petice. Ovo rešenje ide <b>kolonu po kolonu</b>.</p>`],
      ["Zašto je tačno", `
        <p>Broj 5 je prost, pa petica u proizvodu ne može da nastane ni iz čega drugog osim iz petica u činiocima. Zato se u zbiru ne gubi i ne dodaje ništa. Za složen broj to ne bi važilo: 4 · 25 = 100 ima dve desetke, a ni 4 ni 25 nemaju nijednu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> umnožaka je n/5. Unutrašnja petlja izgleda kao da dodaje još jedan logaritam, ali ne dodaje: dva kruga napravi tek svaki peti umnožak, tri svaki dvadeset peti. Ukupno je krugova najviše n/4. Za n = 10.000 to je 2.499 krugova za 2.000 umnožaka.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b><code>if</code> umesto <code>while</code>.</b> Tada se iz svakog umnoška izvuče samo jedna petica i dobije se n/5, greška iz prvog taba.</li>
        <li><b>Deljenje brojača petlje.</b> Deli se kopija, <code>rest</code>. Kad bi se delio <code>multiple</code>, izgubila bi se vrednost koja treba za poruku ili sledeći račun.</li></ul>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad činioci nisu uzastopni brojevi. Proizvod bilo kakvog niza, na primer 15 · 40 · 250, nema formulu, i tada se zaista mora pogledati svaki broj. Jedino što se menja je da se broje i dvojke, jer više nije sigurno da su petice ređe. Odgovor je manji od ta dva broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(5..=n).${concept("step-by", "step_by")}(5)</code> daje 5, 10, 15... i staje na n. Za n manje od 5 opseg je prazan, pa se petlja ne izvrši nijednom.</li>
        <li>Drugi način je da spoljna petlja ide kroz sve brojeve, a unutrašnja odmah stane za one koji nisu deljivi. Rezultat je isti, uz pet puta više krugova spoljne petlje.</li></ul>`],
    ],
    frames({ n }) {
      const f = [];
      let got = 0;
      f.push({ at: 0, k: 0, got, hl: ["for multiple in (5..=n).step_by(5) {"], say: columns(n) ? `Umnožaka broja 5 do ${n} ima ${columns(n)}. Iznad svakog stoje petice koje krije; visinu kolone program još ne zna, saznaje je deljenjem.` : `Opseg od 5 do ${n} je prazan, pa petlja nema nijedan krug.` });
      for (let v = 5; v <= n; v += 5) {
        let rest = v;
        for (let k = 1; k <= power(v, 5); k++) {
          const was = rest;
          rest /= 5; got++;
          const more = rest % 5 === 0;
          f.push({ at: v, k, got, eq: `${was} / 5 = ${rest}`, hl: ["rest /= 5;", "zeros += 1;"], say: k === 1
            ? `${v} je deljiv sa 5: ${was} / 5 = ${rest}, jedna petica. ${more ? `Ali i ${rest} je deljivo sa 5, pa se nastavlja sa istim brojem.` : v === 5 ? `Ostatak ${rest} nije deljiv sa 5, pa je kolona gotova.` : `Ostaje ${rest}, bez petica.`}`
            : `${k}. krug unutrašnje petlje, isti broj: ${was} / 5 = ${rest}. Broj ${v} vredi ${k} ${plural(k, "peticu", "petice", "petica")}${more ? ", i još nije gotov" : `. Sa ${code("if")} umesto ${code("while")} ova bi se izgubila`}.` });
        }
      }
      const visits = columns(n);
      f.push({ at: n + 1, k: 0, got, done: true, answer: got, hl: ["pub fn trailing_zeroes"], say: visits ? `Obiđeno je ${visits} ${plural(visits, "broj", "broja", "brojeva")} i nađeno ${fives(got)}, pa na kraju ima ${zeros(got)}. Raspored kolona je potpuno pravilan, a ovo rešenje to ne koristi.` : `Nijedna petica, pa nijedna nula.` });
      return f;
    },
    draw(f, { n }) {
      const done = (v, k) => v < f.at || (v === f.at && k <= f.k);
      return [label("a", 24, 30, `petica do sada: ${f.got}`, { size: 16 }), ...noColumns(n),
        ...(columns(n) ? [label("ml", 24, BASE + 22, "umnožak")] : []),
        ...towers(n, (v) => (f.done ? "seen" : v === f.at ? "active" : v < f.at ? "seen" : "idle"), (v, k) => (f.done ? "found" : v === f.at && k === f.k ? "active" : done(v, k) ? "seen" : "ghost")),
        ...(f.eq ? [center("eq", 284, f.eq, 20)] : f.done ? [center("eq", 284, `odgovor: ${f.got}`, 20)] : [])];
    },
  };

  // ---------- 3. deljenje ----------
  const divide = {
    id: "deljenje", tab: "3. Deljenje sa 5", name: "Uzastopno deljenje sa 5", file: "divide_by_five", best: true, technique: ["Legendre's formula"], title: "n/5 + n/25 + n/125 + ..., sloj po sloj", height: 320,
    time: "O(log n)", space: "O(1)",
    lead: "Umesto da se pita koliko petica ima svaki broj, pita se koliko brojeva ima bar jednu, koliko bar dve, koliko bar tri. Svaki od tih odgovora je jedno deljenje.",
    pro: "Šest deljenja za najveći ulaz, bez ijednog velikog broja", con: "Važi samo za proizvod uzastopnih brojeva od 1",
    why: [["Zašto je izabrano", "Jedino je logaritamsko, i u merenju je najbrže na svim veličinama."], ["Zamka", "Jedno deljenje nije dovoljno: <code>n / 5</code> broji umnoške, a ne petice."]],
    article: [
      ["Ideja", `
        <p>Slika je ista kao kod prethodnog rešenja, ali se broji <b>vodoravno</b>. U donjem sloju stoji po jedna petica iznad svakog umnoška broja 5, i njih je n/5. U drugom sloju je po jedna iznad svakog umnoška broja 25, i njih je n/25. Treći sloj je n/125, i tako dok sloj ne ostane prazan.</p>
        <p>To je ${concept("legendrova-formula", "Ležandrova formula")}, i važi za svaki prost broj, ne samo za 5.</p>`],
      ["Zašto je tačno", `
        <p>Broj koji krije tačno tri petice deljiv je sa 5, sa 25 i sa 125, a sa 625 nije. Zato je izbrojan tačno u tri sloja, po jednom u svakom. Isto važi za svaki drugi broj: u onoliko je slojeva koliko ima petica. Zbir slojeva je zato ukupan broj petica, bez dvostrukog brojanja.</p>
        <p>Umnožaka broja d među brojevima od 1 do n ima tačno ⌊n/d⌋, jer su to d, 2d, 3d, ... dok ne pređu n.</p>`],
      ["Zašto sme da se deli već podeljeno", `
        <p>Petlja ne računa n/25 iz početnog n, nego deli prethodni rezultat: ⌊⌊n/5⌋/5⌋. To je isti broj, iako je usput odbačen ostatak. Slikom: drugi sloj stoji iznad svake pete kolone, pa je dovoljno prebrojati svaku petu od ⌊n/5⌋ kolona.</p>
        <p>Dobitak je što se ništa ne množi. Oblik <code>power *= 5</code>, pa <code>n / power</code>, radi isto, ali za n blizu <code>i32::MAX</code> <code>power</code> prelije: 5<sup>14</sup> je oko 6 milijardi. Do 10.000 to ne smeta, ali deljenje tu brigu uopšte nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n):</b> svaki krug smanji n pet puta. Za n = 10.000 to su redom 2.000, 400, 80, 16, 3 i 0: šest krugova, zbir 2.499. I za najveći <code>i32</code> je dovoljno četrnaest krugova.</p>
        <p><b>Memorija, O(1):</b> dva broja.</p>`],
      ["Zamke", `
        <ul><li><b>Stati posle prvog deljenja.</b> Tačno je do n = 24.</li>
        <li><b>Deliti u razlomcima.</b> n/5 + n/25 + ... bez zaokruživanja naniže teži broju n/4, i to je samo gornja granica. Za 25 daje 6,25, a tačno je 6.</li>
        <li><b>Primeniti na složen broj.</b> Broj nula u osnovi 12 se ne dobija deljenjem sa 12, jer 12 = 2 · 2 · 3. Broje se dvojke i trojke posebno, pa se uzme manji od dva količnika.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>mut n: i32</code> u potpisu znači da funkcija menja svoju kopiju. Pozivaocu se broj ne menja, jer je <code>i32</code> kopiran pri pozivu.</li>
        <li>Deljenje sa stalnim brojem prevodilac po pravilu pretvara u množenje i pomeranje, pa je brže od deljenja nepoznatim brojem.</li>
        <li>Isto rekurzivno: <code>if n == 0 { 0 } else { n / 5 + f(n / 5) }</code>.</li></ul>`],
    ],
    frames({ n }) {
      const f = [], layers = [];
      let x = n, d = 1, got = 0;
      f.push({ layer: 0, x, got, layers: [], hl: ["let mut zeros = 0;"], say: columns(n) ? `Ista slika: iznad svakog umnoška stoje petice koje krije. Ovog puta se ne ide kolonu po kolonu, nego sloj po sloj.` : `Do ${n} nema umnožaka broja 5, pa nema ni slojeva za brojanje.` });
      while (x > 0) {
        const was = x, k = layers.length + 1;
        x = Math.floor(x / 5); d *= 5;
        if (x) f.push({ layer: k, x, got, layers: [...layers], eq: `${was} / 5 = ${x}${was % 5 ? `, ostatak ${was % 5} se odbacuje` : ""}`, hl: ["n /= 5;"], say: k === 1
          ? `Svaki peti broj ima bar jednu peticu, pa je donji sloj dug ${n} / 5 = ${x}. Nijedan umnožak nije posećen: dovoljno je jedno deljenje.`
          : `Sloj ${k} čine brojevi deljivi sa ${d}. To je svaka peta kolona prethodnog sloja, pa se deli prethodni rezultat: ${was} / 5 = ${x}.` });
        got += x; layers.push(x);
        f.push(x
          ? { layer: k, x, got, layers: [...layers], added: true, hl: ["zeros += n;"], eq: `zeros = ${layers.join(" + ")}${layers.length > 1 ? ` = ${got}` : ""}`, say: k === 1 ? `Dodaje se ${x}. Ko ovde stane, dobije ${code("n / 5")}${n >= 25 ? `, a to za ${n} nije dovoljno` : `, što je za n manje od 25 i tačan odgovor`}.` : `Dodaje se ${x} iz ${k === 2 ? "drugog" : "trećeg"} sloja. Tako je ${k === 2 ? "25 izbrojan dvaput, baš koliko petica i ima" : "125 izbrojan tri puta"}.` }
          : { layer: k, x: 0, got, layers: [...layers], empty: true, hl: ["while n > 0 {"], eq: `${was} / 5 = 0`, say: `${was} / 5 = 0: nema nijednog broja deljivog sa ${d}. Sloj je prazan, svi iznad njega takođe, pa petlja staje.` });
      }
      f.push({ layer: 9, x: 0, got, layers, done: true, answer: got, eq: layers.filter(Boolean).length > 1 ? `${layers.filter(Boolean).join(" + ")} = ${got}` : `odgovor: ${got}`, hl: ["pub fn trailing_zeroes"], say: columns(n) ? `Odgovor je ${got}, posle ${layers.length} deljenja. Prethodno rešenje je za isti broj obišlo ${columns(n)} ${plural(columns(n), "umnožak", "umnoška", "umnožaka")}.` : `Odgovor je 0.` });
      return f;
    },
    draw(f, { n }) {
      const m = [label("a", 24, 30, `zeros = ${f.got}`, { size: 16 }), ...noColumns(n), ...towers(n,
        (v) => (!f.done && f.layer && !f.empty && v % 5 ** f.layer === 0 ? "active" : "idle"),
        (_, k) => (f.done ? "found" : k < f.layer || (k === f.layer && f.added) ? "seen" : k === f.layer ? "active" : "ghost"))];
      for (let k = 1; k <= 3 && 5 ** k <= n; k++) m.push(label("s" + k, 24, BASE - 6 - k * CHIP + 18, `sloj ${k}`, { size: 13 }));
      if (columns(n)) m.push(label("ml", 24, BASE + 22, "umnožak"));
      if (f.eq) m.push(center("eq", 284, f.eq, 20));
      return m;
    },
  };

  LC.start({
    strict: true,
    number: 172, title: "Factorial Trailing Zeroes", difficulty: "Srednje", url: "https://leetcode.com/problems/factorial-trailing-zeroes/",
    meta: {
      date: "2026-12-19",
      card: "samo vežba: teorija brojeva u tri reda, ne sreće se van matematike",
      summary: "Koliko nula ima na kraju broja n!, bez računanja samog n!.",
      topics: ["Factorial", "Math"],
      techniques: ["Brute force", "Legendre's formula", "Long multiplication", "Carry propagation"],
      structures: ["Vec"],
      rust: ["step_by", "take_while"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [
        { label: "25 = 5 · 5", values: { n: "25" } },
        { label: "LeetCode 1", values: { n: "3" } },
        { label: "LeetCode 2", values: { n: "5" } },
        { label: "LeetCode 3", values: { n: "0" } },
        { label: "Neposredno pre 25", values: { n: "24" } },
        { label: "Tri sloja", values: { n: "125" } },
      ],
      parse(v) {
        const s = v.n.trim();
        if (!/^\d+$/.test(s)) throw new Error("n: treba ceo broj, 0 ili veći.");
        const n = Number(s);
        if (n > MAX) throw new Error(`Za prikaz n može da bude najviše ${MAX}.`);
        return { n };
      },
      random: (rnd) => ({ n: Math.floor(rnd() * (MAX + 1)) }),
      valid: ({ n }, ans) => ans === tail(factorial(n)),
    },
    scenes: [task, product, each, divide],
    compare: {
      nLabel: "gornja granica za n",
      race: [10, 100, 1000],
      layouts: [["random", "slučajan broj između n/2 i n"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi broj između n/2 i n, da procesor ne nauči grananja napamet. Zadatak dozvoljava n do 10.000.",
      verdictTitle: "Izabrano: uzastopno deljenje sa 5",
      verdict(bench, num) {
        const rows = bench.random, at = (n) => rows.find((r) => r.n === n), r1 = (v) => num(Math.round(v * 10) / 10);
        const t = (v) => (v < 1000 ? `${r1(v)} ns` : v < 1e6 ? `${r1(v / 1000)} µs` : `${r1(v / 1e6)} ms`), big = at(10000), small = at(10);
        const lost = rows.filter((r) => Math.min(r.big_product, r.each_multiple) < r.divide_by_five);
        return `<p>Broj petica u n! se dobija sa nekoliko deljenja, O(log n). Za n do 10.000 to je ${t(big.divide_by_five)}.</p>
        <ul><li><b>Zašto ne broj po broj:</b> tačno je, ali O(n). Za n do 10.000 traje ${t(big.each_multiple)}, ${num(Math.round(big.each_multiple / big.divide_by_five))} puta duže.</li>
        <li><b>Zašto ne ceo proizvod:</b> za n do 10.000 traje ${t(big.big_product)}. Već za n do 10, gde sve staje u jedan deo vektora, traje ${t(small.big_product)} prema ${t(small.divide_by_five)}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `za n = ${lost.map((r) => num(r.n)).join(", ")}.` : "nigde u ovom merenju, ni za najmanje n."}</li></ul>`;
      },
      article: [
        ["Dva puta ista slika", `
          <p>Drugo i treće rešenje broje iste petice. Jedno ide kolonu po kolonu, drugo sloj po sloj. Razlika je u tome što su slojevi pravilni, pa se dužina sloja <b>izračuna</b>, a ne prebroji. Kolona ima n/5, a slojeva samo onoliko koliko puta n može da se podeli sa 5.</p>
          <table><thead><tr><th>n</th><th>umnožaka broja 5</th><th>slojeva koji nisu prazni</th><th>nula na kraju</th></tr></thead><tbody>
          <tr><td>25</td><td>5</td><td>2</td><td>6</td></tr>
          <tr><td>125</td><td>25</td><td>3</td><td>31</td></tr>
          <tr><td>1.000</td><td>200</td><td>4</td><td>249</td></tr>
          <tr><td>10.000</td><td>2.000</td><td>5</td><td>2.499</td></tr></tbody></table>
          <p>Zamena reda sabiranja, „po kolonama ili po redovima“, često pretvara petlju u formulu. Vredi je probati kad god se broji nešto što ima pravilan raspored.</p>`],
        ["Zašto kriva izabranog nije glatka", `
          <p>Izabrano napravi od dva do šest krugova, pa se meri nekoliko nanosekundi. Na takvoj skali vreme zavisi i od toga može li procesor da pogodi kraj petlje. Kad svi brojevi između n/2 i n imaju isti broj krugova, kraj je predvidljiv; kad neki imaju krug više, nije. Zato manje n ume da traje duže od većeg.</p>`],
        ["Obrnuto pitanje", `
          <p>Koji je najmanji n čiji faktorijel ima bar k nula? Broj nula nikad ne opada dok n raste, pa se n nađe ${concept("binarna-pretraga", "binarnom pretragom")}, a izabrano rešenje služi kao provera u svakom koraku. Neki brojevi nula se ne pojave nikad: 24! ima 4, a 25! odmah 6, pa faktorijela sa tačno pet nula nema.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Deljenje sve većim stepenom petice</b> (<code>n / 5 + n / 25 + ...</code> iz početnog n). Isti slojevi i isti broj deljenja, ali stepen može da se prelije za veliko n.</li>
          <li><b>Rekurzija</b> <code>n / 5 + f(n / 5)</code>. Ista petlja, drugačije zapisana.</li>
          <li><b>Brojanje i dvojki, pa manji od dva zbira.</b> Tačno, ali dupli posao, jer je dvojki dokazano bar koliko i petica.</li>
          <li><b>Tabela svih odgovora do 10.000.</b> Jedno čitanje po pitanju, ali zauzima memoriju da bi uštedela nekoliko nanosekundi.</li></ul>`],
      ],
    },
  });
})();
