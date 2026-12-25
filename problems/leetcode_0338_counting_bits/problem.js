// Counting Bits: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const ones = (n) => `${n} ${plural(n, "jedinica", "jedinice", "jedinica")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 15, LIMIT = 100000;

  // ---------- račun ----------
  const bin = (v, w = 1) => v.toString(2).padStart(w, "0");
  /** Nezavisno od scena: jedinice u tekstu. */
  const count = (v) => bin(v).split("1").length - 1;
  const all = (n) => range(n + 1).map(count);
  const width = (n) => Math.max(1, bin(n).length);
  const list = (n) => `[${all(n).join(", ")}]`;

  // ---------- crtanje ----------
  const CW = 44, Y = 92, X = (i, n) => 380 + (i - (n + 1) / 2) * CW + 2, mid = (i, n) => X(i, n) + 20;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, 380, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  /** Red odgovora: f.have je koliko je mesta upisano, f.look boje. Ispod su broj i njegov zapis. */
  const row = (f, n) => range(n + 1).flatMap((i) => [
    mark.cell("a" + i, X(i, n), Y, 40, 36, i < f.have ? count(i) : "", { size: 17, state: f.look?.[i] ?? (i < f.have ? "seen" : "ghost") }),
    mark.text("i" + i, mid(i, n), Y + 54, i, { anchor: "middle", size: 13 }),
    label("b" + i, mid(i, n), Y + 72, bin(i, width(n)), { anchor: "middle", size: 11 }),
  ]);
  /** Zapis broja velikim poljima, od x nadesno; state(k) je boja za mesto k, od 0 zdesna. */
  const digits = (key, x, y, v, w, state) => [...bin(v, w)].map((c, j) => mark.cell(key + (w - 1 - j), x + j * 36, y, 32, 34, c, { size: 17, state: state(w - 1 - j) }));
  const painted = (is, state, base = {}) => { const out = { ...base }; for (const i of is) out[i] = state; return out; };
  const finish = (n, more) => ({ have: n + 1, done: true, answer: all(n), look: painted(range(n + 1), "found"), ...more });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedinice u svim brojevima do n", height: 250,
    lead: "Za svaki broj od 0 do n treba reći koliko jedinica ima u njegovom binarnom zapisu. Vraća se niz od <b>n + 1</b> brojeva. Pitanje za kraj: može li u O(n), bez gotove funkcije za brojanje jedinica?",
    frames({ n }) {
      const f = [], top = 2 ** (width(n) - 1), jump = range(n + 1).slice(1).find((i) => count(i) < count(i - 1) - 1) ?? range(n + 1).slice(1).find((i) => count(i) < count(i - 1));
      f.push({ have: 0, say: `Ispod svakog mesta je broj i njegov zapis. Mesta ima ${n + 1}, jer se računa i nula. Zapisi su dopunjeni nulama sleva, samo da bi se lakše poredili.` });
      if (n) f.push({ have: 1, look: { 0: "found" }, note: "nula nema nijednu jedinicu", say: "Jedini odgovor koji se zna bez ikakvog računa je onaj za nulu. Dobra rešenja sve ostale izvode iz njega." });
      if (jump) f.push({ have: jump + 1, look: { [jump - 1]: "compare", [jump]: "active" }, note: `${jump - 1} ima ${count(jump - 1)}, a ${jump} samo ${count(jump)}`, say: `Zamka: veći broj ne znači više jedinica. Od ${jump - 1} do ${jump} ih je manje, jer je dodavanje jedinice pretvorilo jedinice sa kraja u nule.` });
      if (n >= 2) {
        const k = n + 1 - top;
        f.push({ have: n + 1, look: painted(range(k), "compare", painted(range(k).map((i) => top + i), "active")), note: `${top} + i ima jednu jedinicu više nego i`, say: `Ključno zapažanje: brojevi od ${top} naviše su isti oni od nule naviše, samo sa jedinicom na vrhu. Odgovori su zato isti, uvećani za jedan. Umesto da se svaki broj broji ispočetka, čita se <b>manji broj koji je već rešen</b>.` });
      }
      f.push(finish(n, { note: "", say: `Odgovor je <b>${list(n)}</b>. ${n >= 2 ? "Za svaki broj postoji više manjih od kojih može da se krene, i po tome se rešenja razlikuju." : ""}` }));
      return f;
    },
    draw: (f, { n }) => [label("t", 380, 60, "koliko jedinica", { anchor: "middle" }), ...row(f, n), center("n", 222, f.note ?? "")],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>n = 2  ->  [0, 1, 1]             0, 1, 10
n = 5  ->  [0, 1, 1, 2, 1, 2]    0, 1, 10, 11, 100, 101</pre>
        <p>Isto pitanje za samo jedan broj je zadatak ${problem("0191", "number_of_1_bits", "", "Number of 1 Bits")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>n je od 0 do 10<sup>5</sup>. Za n = 0 je odgovor ${"<code>[0]</code>"}, a ne prazan niz.</li>
        <li>Dodatno pitanje: lako se smisli O(n log n), a traži se O(n) u jednom prolazu, bez gotove funkcije kao što je <code>__builtin_popcount</code> u jeziku C++. U Rustu je to <code>count_ones</code>.</li></ul>`],
      ["Ključno zapažanje", `
        <p>Pošto se traže <b>svi</b> brojevi, kad na red dođe i, svi manji su već rešeni. Dovoljno je naći manji broj čiji se zapis od zapisa broja i razlikuje na poznat način. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}: svaki odgovor iz jednog ranijeg.</p>
        <table><thead><tr><th>manji broj</th><th>razlika u zapisu</th><th>odgovor</th></tr></thead><tbody>
        <tr><td>i − 1</td><td>nestale su jedinice sa kraja, a dodata je jedna</td><td>odgovor(i − 1) + 1 − broj nula na kraju broja i</td></tr>
        <tr><td>i / 2</td><td>nema poslednje cifre</td><td>odgovor(i / 2) + poslednja cifra</td></tr>
        <tr><td>i bez najviše jedinice</td><td>nema prve cifre</td><td>odgovor + 1</td></tr>
        <tr><td>i bez najniže jedinice</td><td>nema jedne jedinice</td><td>odgovor + 1</td></tr></tbody></table>`],
      ["Zamke", `
        <ul><li><b>Dužina.</b> Odgovor ima n + 1 mesto, jer su i 0 i n uključeni.</li>
        <li><b>Veličina broja.</b> 7 ima tri jedinice, a 8 jednu. Niz ne raste.</li>
        <li><b>Nula.</b> Pravila iznad važe od i = 1. Ko ih primeni na nulu, čita iz nje samu ili oduzima ispod nule.</li></ul>`],
    ],
  };

  // ---------- 1. svaki broj posebno ----------
  const each = {
    id: "svaki_broj", tab: "1. Svaki broj posebno", name: "Svaki broj posebno", file: "each_number", technique: ["Brute force", "Clearing the lowest set bit"], title: "Briši jedinice dok ih ima, za svaki broj iznova", height: 300,
    time: "O(n log n)", space: "O(1)",
    lead: "Svaki broj se rešava kao da je jedini. Najniža jedinica se briše dok ne ostane nula, i koliko brisanja, toliko jedinica.",
    pro: "Ne zavisi od ostalih brojeva, pa radi i kad ne trebaju svi redom", con: "Ne koristi nijedan od već nađenih odgovora, i jedino nije linearno",
    why: [["Prednost", "Za sasvim malo n nema čime da se uspori, i tada je među najbržima."], ["Mana", "Prosečan broj ima oko polovine jedinica, pa posao po broju raste sa dužinom zapisa."]],
    frames({ n }) {
      const f = [], detail = range(n + 1).find((i) => count(i) > 1);
      const steps = (i) => { const out = [i]; while (out.at(-1)) out.push(out.at(-1) & (out.at(-1) - 1)); return out; };
      let total = 0;
      f.push({ have: 0, total, hl: ["(0..=n as u32).map(ones).collect()"], say: `Brojevi od 0 do ${n} se uzimaju redom. Za svaki se poziva ista mala funkcija, koja ne zna ništa o prethodnima.` });
      for (let i = 0; i <= n; i++) {
        const s = steps(i);
        if (i === detail) for (let k = 1; k < s.length - 1; k++) f.push({ have: i, at: i, steps: s.slice(0, k + 1), look: { [i]: "active" }, total: total + k, hl: ["rest &= rest - 1;"], say: `Broj ${i} je ${bin(i)}. Presek sa brojem za jedan manjim gasi najnižu jedinicu: ostaje ${bin(s[k], width(i))}. Ostatak nije nula, pa se nastavlja.` });
        total += s.length - 1;
        f.push({ have: i + 1, at: i, steps: s, look: { [i]: "active" }, total, hl: i ? ["rest &= rest - 1;", "count += 1;"] : ["while rest != 0 {"], say: i === 0 ? "Nula odmah ne ispunjava uslov petlje, pa je odgovor 0." : `${i} = ${bin(i)}: ${s.length - 1} ${plural(s.length - 1, "brisanje", "brisanja", "brisanja")}, pa je odgovor ${count(i)}.${i > 1 && count(i) > 1 && i !== detail && i === n ? ` Isti početak zapisa je već brojan kod broja ${i >> 1}.` : ""}` });
      }
      f.push(finish(n, { total, hl: ["(0..=n as u32).map(ones).collect()"], say: `Odgovor je <b>${list(n)}</b>, uz ukupno ${total} ${plural(total, "brisanje", "brisanja", "brisanja")}. To je zbir svih odgovora. Za n = 100.000 ih je 815.030.` }));
      return f;
    },
    draw(f, { n }) {
      const w = width(n), m = [label("t", 380, 60, "answer", { anchor: "middle" }), ...row(f, n)];
      if (f.steps) {
        const s = f.steps, gap = 30, one = w * 24, left = 380 - (s.length * one + (s.length - 1) * gap) / 2;
        s.forEach((v, k) => {
          const x = left + k * (one + gap), low = v ? Math.log2(v & -v) : -1;
          [...bin(v, w)].forEach((c, j) => m.push(mark.cell(`s${k}_${j}`, x + j * 24, 200, 22, 30, c, { size: 15, state: v === 0 ? "dim" : w - 1 - j === low ? "compare" : c === "1" ? "active" : "idle" })));
          if (k) m.push(mark.link("l" + k, x - gap + 3, 215, x - 5, 215, { arrow: true }));
        });
      }
      m.push(label("c", 380, 272, `brisanja do sada: ${f.total}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p><code>rest &amp; (rest - 1)</code> je broj bez svoje najniže jedinice. Objašnjenje sa slikom je na stranici ${concept("brisanje-najnizeg-bita", "Brisanje najnižeg bita")}, a ceo postupak za jedan broj u ${problem("0191", "number_of_1_bits", "brisanje", "zadatku 191")}. Ovde se samo ponovi n + 1 put.</p>`],
      ["Zašto je tačno", `
        <p>Svaki krug ugasi tačno jednu jedinicu i poveća brojač za jedan. Petlja stane kad jedinica nema, pa je brojač njihov broj. Za nulu se telo petlje ne izvrši nijednom.</p>`],
      ["Koliko posla", `
        <p>Broj krugova za sve brojeve zajedno je zbir svih odgovora. Do 100.000 je to 815.030, dakle oko osam po broju, jer brojevi do 2<sup>17</sup> imaju u proseku nešto manje od polovine jedinica.</p>
        <p>Za ukupno vreme to nije sve. Broj krugova se menja od broja do broja, pa procesor često pogrešno predvidi kraj petlje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n):</b> zapis broja n ima oko log₂ n cifara, a toliko najviše može biti i jedinica. <b>Memorija, O(1)</b> pored niza koji se vraća.</p>`],
      ["Kada je dovoljno", `
        <p>Kad treba nekoliko nepovezanih brojeva, a ne svi do n. Tada nema ranijih odgovora na koje bi se oslonilo. U stvarnom programu bi umesto petlje stajalo <code>${concept("trailing-zeros-i-count-ones", "count_ones")}</code>.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>0..=n</code> uključuje i n. Sa <code>0..n</code> bi nedostajao poslednji odgovor.</li>
        <li>Broj se pretvara u <code>u32</code>, jer se kod tipa bez znaka vidi da je reč o zapisu, a ne o vrednosti. Oduzimanje je bezbedno, pošto uslov petlje isključuje nulu.</li>
        <li><code>map(ones)</code> prima ime funkcije direktno, bez zatvorenja oko nje.</li></ul>`],
    ],
  };

  // ---------- 2. od prethodnog ----------
  const neighbour = {
    id: "prethodni", tab: "2. Od prethodnog", name: "Od prethodnog broja", file: "neighbour", technique: ["Carry propagation"], title: "Koliko se promeni kad se doda jedan", height: 340,
    time: "O(n)", space: "O(1)",
    lead: "Dodavanje jedinice pretvori sve jedinice sa kraja u nule, a prvu nulu u jedinicu. Koliko ih je nestalo vidi se iz novog broja: to su nule na njegovom kraju.",
    pro: "Pamti samo poslednji odgovor, pa radi i kad se brojevi samo ispisuju i niz ne postoji", con: "Svaki korak čeka prethodni, i broj nula na kraju mora da se izračuna",
    why: [["Prednost", "Jedino linearno rešenje koje ne čita niz."], ["Mana", "Od n = 100 naviše u merenju sporije od čitanja već upisanog odgovora."]],
    frames({ n }) {
      const f = [];
      let told = false;
      f.push({ have: 1, look: { 0: "active" }, hl: ["answer.push(0);"], say: "Nula nema jedinica. Odatle se ide redom, i pamti se samo jedan broj: koliko ih ima tekući." });
      for (let i = 1; i <= n; i++) {
        const z = Math.log2(i & -i);
        f.push({ have: i + 1, at: i, z, look: { [i - 1]: "compare", [i]: "active" }, hl: ["ones += 1 - i.trailing_zeros() as i32;", "answer.push(ones);"], say: z === 0 ? (i === 1 ? "Od 0 do 1: poslednja nula je postala jedinica. Ništa nije nestalo, pa je jedna više." : `Broj ${i} se završava jedinicom, dakle dodata je na mesto nule. ${count(i - 1)} + 1 = ${count(i)}.`) : `${i - 1} se završava sa ${ones(z).replace("jedinica", z === 1 ? "jedinicom" : "jedinica")}${told ? "" : ". Dodavanje ih je pretvorilo u nule, a prenos je upisao jednu novu"}. ${told ? `Na kraju broja ${i} ${plural(z, "je", "su", "je")} zato ${z} ${plural(z, "nula", "nule", "nula")}: ` : `Zato je na kraju broja ${i} baš toliko nula, i račun je `}${count(i - 1)} + 1 − ${z} = ${count(i)}.` });
        if (z) told = true;
      }
      f.push(finish(n, { hl: ["for i in 1..=n {"], say: `Odgovor je <b>${list(n)}</b>. Za svaki broj po jedan korak, a iz niza se ništa nije čitalo.` }));
      return f;
    },
    draw(f, { n }) {
      const m = [label("t", 380, 60, "answer", { anchor: "middle" }), ...row(f, n)];
      if (f.at) {
        const w = width(n), i = f.at, x = 380 - w * 18 + 2;
        m.push(label("p", x - 20, 212, `prethodni, ${i - 1}`, { anchor: "end" }), ...digits("p", x, 190, i - 1, w, (k) => (k < f.z ? "compare" : "idle")));
        m.push(label("q", x - 20, 256, `sada ${i}`, { anchor: "end" }), ...digits("q", x, 234, i, w, (k) => (k === f.z ? "active" : k < f.z ? "dim" : "idle")));
        m.push(center("n", 306, `${count(i - 1)} + 1 − ${f.z} = ${count(i)}`));
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Tako radi brojač kilometara: kad se doda jedan, točkići na kraju koji su na najvećoj cifri padnu na nulu, a prvi koji nije poraste za jedan. U binarnom zapisu je najveća cifra 1. To je običan ${concept("prenos-cifre", "prenos cifre")}.</p>
        <pre>  0111   (7)
+    1
  1000   (8): nestale su tri jedinice, a stigla je jedna</pre>`],
      ["Zašto je tačno", `
        <p>Neka se i − 1 završava sa z jedinica, a ispred njih stoji nula. Posle dodavanja je na mestu te nule jedinica, a iza nje z nula. Sve levo je isto. Broj jedinica se zato promeni za 1 − z, a z je baš broj nula na kraju broja i, dakle <code>${concept("trailing-zeros-i-count-ones", "trailing_zeros")}</code>.</p>`],
      ["Koliko se cifara promeni", `
        <p>Kod svakog drugog broja je z = 0, kod svakog četvrtog je 1, i tako dalje. Prosečan zbir promena je zato manji od dve cifre po broju. Čak i kad bi se nule na kraju brojale petljom, ukupno vreme bi ostalo O(n).</p>`],
      ["Da li je ovo gotova funkcija", `
        <p>Dodatno pitanje zabranjuje funkciju koja broji jedinice, a <code>trailing_zeros</code> broji samo nule sa kraja. Ko i nju smatra prečicom, može da je zameni petljom iz prethodnog odeljka. Naredna dva rešenja ne koriste nijednu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <b>Memorija, O(1)</b> pored odgovora: jedan broj. To je ujedno i najmanje što se može; rešenja koja slede čitaju ranije odgovore, pa ceo niz mora da postoji.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>trailing_zeros</code> vraća <code>u32</code>, a razlika sme da bude negativna. Zato se pretvara u <code>i32</code> pre oduzimanja; u <code>u32</code> bi 1 − 3 prekinulo program u razvojnoj verziji.</li>
        <li>Za nulu metod vraća 32, a ne 0. Petlja zato kreće od 1.</li>
        <li><code>${concept("with-capacity", "with_capacity")}</code> odmah uzme mesto za svih n + 1 brojeva, pa niz ne raste usput.</li></ul>`],
    ],
  };

  // ---------- 3. od polovine ----------
  const half = {
    id: "polovina", tab: "3. Od polovine", name: "Od polovine", file: "half", technique: ["Digit by digit", "Dynamic programming"], title: "Bez poslednje cifre, pa ona posebno", height: 340,
    time: "O(n)", space: "O(1)",
    lead: "Broj bez poslednje binarne cifre je njegova polovina. Ona je manja, pa je njen odgovor već u nizu. Ostaje da se doda poslednja cifra, 0 ili 1.",
    pro: "Jedan red računa, bez ijednog trika; najlakše se izvede na papiru", con: "Čita i piše u isti niz mesto po mesto, pa ne može više mesta odjednom",
    why: [["Prednost", "Najkraće linearno rešenje, i najlakše da se objasni."], ["Mana", "Za veliko n gubi od udvostručavanja, iako ima isti broj sabiranja."]],
    frames({ n }) {
      const f = [];
      f.push({ have: 1, look: { 0: "active" }, hl: ["let mut answer = vec![0; n as usize + 1];"], say: "Niz se napravi pun nula, i time je mesto 0 već tačno. Ostala čekaju svoj red." });
      for (let i = 1; i <= n; i++) {
        const h = i >> 1, d = i & 1;
        f.push({ have: i + 1, at: i, look: { [h]: "compare", [i]: "active" }, hl: ["answer[i] = answer[i / 2] + (i % 2) as i32;"], say: i === 1 ? "Broj 1 bez poslednje cifre je 0. Tamo piše 0, a obrisana cifra je bila 1, pa je odgovor 1." : i === 2 ? "Broj 2 je 10. Bez poslednje cifre ostaje 1, i tamo već piše 1. Obrisana cifra je 0, pa se ništa ne dodaje." : i === 3 ? "I broj 3 čita isto mesto, 1, jer je 11 bez poslednje cifre isto 1. Ovog puta je obrisana jedinica: 1 + 1 = 2." : `${bin(i)} bez poslednje cifre je ${bin(h)}, dakle ${h}. Tamo piše ${count(h)}, ${d ? `a cifra je 1: odgovor je ${count(i)}` : "a cifra je 0, pa ostaje isto"}.` });
      }
      f.push(finish(n, { hl: ["for i in 1..answer.len() {"], say: `Odgovor je <b>${list(n)}</b>. ${n > 2 ? "Svako mesto je pročitano najviše dvaput: jednom za paran, jednom za neparan broj." : "Za svaki broj jedno čitanje i jedno sabiranje."}` }));
      return f;
    },
    draw(f, { n }) {
      const m = [label("t", 60, 40, "answer"), ...row(f, n)];
      if (f.at) {
        const w = width(n), i = f.at, x = 380 - w * 18 + 2;
        m.push(mark.arc("arc", mid(i >> 1, n), mid(i, n), Y - 3, { state: "active" }));
        m.push(label("p", x - 20, 212, `broj ${i}`, { anchor: "end" }), ...digits("p", x, 190, i, w, (k) => (k === 0 ? "active" : "compare")));
        m.push(label("q", x - 20, 256, `polovina, ${i >> 1}`, { anchor: "end" }), ...digits("p", x + 36, 234, i, w, () => "compare").slice(0, w - 1).map((c) => ({ ...c, key: "h" + c.key })));
        m.push(center("n", 306, `${count(i >> 1)} + ${i & 1} = ${count(i)}`));
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Kao kod zbira dekadnih cifara: zbir cifara broja 5273 je zbir cifara broja 527, i još 3. Vidi ${concept("cifra-po-cifra", "Cifra po cifra")}. U binarnom zapisu je zbir cifara isto što i broj jedinica, a odsecanje poslednje cifre je deljenje sa 2.</p>
        <pre>odgovor(i) = odgovor(i / 2) + i % 2</pre>`],
      ["Zašto je tačno", `
        <p>Jedinice broja i su jedinice svih cifara osim poslednje, i još poslednja ako je 1. Prvi deo je baš broj i / 2. Za i od 1 naviše je i / 2 strogo manji od i, pa je njegov odgovor upisan ranije.</p>`],
      ["Zašto ne može od nule", `
        <p>Za i = 0 je i / 2 opet 0, pa bi mesto čitalo samo sebe. Vrednost je slučajno ispravna, jer je niz pun nula, ali to je početni uslov, a ne posledica pravila. Zato petlja kreće od 1.</p>`],
      ["Zašto je sporije nego što izgleda", `
        <p>Jedno čitanje i jedno sabiranje po broju je malo. Ali mesto koje se čita upisano je ranije u istoj petlji, i prevodilac mora da poštuje taj redosled. Provereno je u mašinskom kodu (rustc 1.91.1): ova petlja obrađuje broj po broj, a udvostručavanje više brojeva jednom naredbom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> n koraka, svaki sa jednim čitanjem i jednim upisom. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>i / 2</code> i <code>i % 2</code> su ovde namerno umesto <code>i &gt;&gt; 1</code> i <code>i &amp; 1</code>. Za tip bez znaka, kao <code>usize</code>, prevodilac od oba oblika pravi iste naredbe.</li>
        <li><code>vec![0; n as usize + 1]</code>: prvo pretvaranje, pa sabiranje, jer <code>as</code> ide pre plusa.</li></ul>`],
    ],
  };

  // ---------- 4. udvostručavanje ----------
  const doubling = {
    id: "udvostrucavanje", tab: "4. Udvostručavanje", name: "Udvostručavanje", file: "doubling", best: true, technique: ["Doubling", "Dynamic programming"], title: "Prepiši gotov početak iza njega, uvećan za jedan", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Brojevi od 4 do 7 su brojevi od 0 do 3 sa jedinicom na vrhu. Zato se gotov deo niza prepiše odmah iza sebe, a svaki broj uveća za jedan. Posle svakog kruga je gotovo dvaput više.",
    pro: "Deo koji se čita i deo u koji se piše su odvojeni, pa prevodilac sabira više mesta odjednom", con: "Za desetak brojeva se priprema komada ne isplati",
    why: [["Zašto je izabrano", "Linearno je kao i dva prethodna, a na velikom n najbrže u merenju, i brže od gotove <code>count_ones</code>."], ["Ključ", "Komad iz kog se čita je ceo gotov pre nego što krene upis."]],
    frames({ n }) {
      const f = [], len = n + 1;
      let done = 1, rounds = 0;
      f.push({ have: 1, look: { 0: "active" }, hl: ["let mut done = 1;"], note: "done = 1", say: "Gotovo je samo mesto 0. To je početni komad, dužine 1." });
      while (done < len) {
        const take = Math.min(done, len - done), cut = take < done;
        const ready = painted(range(done), "seen", {}), from = range(take);
        f.push({ have: done, look: painted(from, "compare", ready), split: done, hl: ["let (ready, rest) = answer.split_at_mut(done);"], note: `gotovo je ${done}, iza njih ${plural(len - done, "čeka", "čekaju", "čeka")} ${len - done}`, say: cut ? `Komad ima ${done} ${plural(done, "mesto", "mesta", "mesta")}, a do kraja ih je ostalo samo ${take}. Zato se iz njega čita samo ${take === 1 ? "prvo" : `prvih ${take}`}; <code>zip</code> stane čim ponestane mesta sa desne strane.` : rounds === 0 ? `Niz se preseče posle mesta ${done - 1}. Levo je gotov deo, iz kog se samo čita. Desno je ostatak, u koji se piše.` : `Rez je sada posle mesta ${done - 1}. Prepisuje se ceo gotov deo, dužine ${done}.` });
        f.push({ have: done + take, look: painted(from, "compare", painted(from.map((i) => done + i), "active", ready)), arcs: from.map((i) => [i, done + i]), split: done, hl: ["*new = *old + 1;"], note: `mesto ${done} + i dobija odgovor(i) + 1`, say: take === 1 ? `Broj ${done} je 0 sa jedinicom na vrhu, pa je odgovor 0 + 1.` : `Brojevi od ${done} do ${done + take - 1} su brojevi od 0 do ${take - 1} sa jedinicom na mestu ${Math.log2(done)}. ${rounds === 1 ? "Svaki odgovor se prepiše i uveća za jedan." : `Od ${from.map(count).join(", ")} nastaje ${from.map((i) => count(i) + 1).join(", ")}.`}` });
        done *= 2; rounds++;
      }
      f.push(finish(n, { hl: ["while done < answer.len() {"], note: "", say: `Odgovor je <b>${list(n)}</b>, posle ${rounds} ${plural(rounds, "kruga", "kruga", "krugova")}. Svaki odgovor je izračunat jednim sabiranjem. Za n = 100.000 je krugova samo 17.` }));
      return f;
    },
    draw(f, { n }) {
      const m = [label("t", 60, 24, "answer"), ...row(f, n), center("n", 230, f.note ?? "")];
      for (const [a, b] of f.arcs ?? []) m.push(mark.arc("r" + a, mid(a, n), mid(b, n), Y - 3, { state: "active" }));
      if (f.split) m.push(mark.link("cut", X(f.split, n) - 2, Y - 8, X(f.split, n) - 2, Y + 80, { state: "compare" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Svaki broj od 2<sup>k</sup> do 2<sup>k+1</sup> − 1 ima prvu jedinicu na mestu k. Bez nje ostaje broj manji od 2<sup>k</sup>, i svaki takav se dobije tačno jednom. Zato je drugi deo niza kopija prvog, uvećana za jedan. To je ${concept("udvostrucavanje", "udvostručavanje")}, primenjeno na ceo niz umesto na broj.</p>
        <pre>[0]
[0 | 1]
[0 1 | 1 2]
[0 1 1 2 | 1 2 2 3]</pre>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga je tačnih prvih <code>done</code> mesta, a <code>done</code> je stepen dvojke. Krug popuni sledećih <code>done</code>, ili manje ako se niz završi. Zbir <code>done + i</code> za i manje od <code>done</code> nema prenosa, pa je u zapisu samo jedna jedinica više. Uslov zato važi i za sledeći krug.</p>`],
      ["Poslednji komad", `
        <p>Niz se retko završi baš na stepenu dvojke. Za n = 13 poslednji komad ima mesta samo za šest brojeva, a gotovih je osam. <code>${concept("zip", "zip")}</code> stane čim jedna strana nema više članova, pa ne treba ni uslov ni poseban slučaj.</p>`],
      ["Zašto je brzo", `
        <p>Sabiranja je koliko i kod polovine, po jedno za svaki broj. Razlika je u tome ko koga čeka. Ovde se čita deo koji se u tom krugu ne menja, a <code>split_at_mut</code> to i prevodiocu garantuje. On zato učita više susednih brojeva, svima doda jedan i upiše ih zajedno. U mašinskom kodu (rustc 1.91.1) su naredbe koje menjaju po četiri 32-bitna broja odjednom, i to bez ikakvih posebnih opcija.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> komadi su 1 + 2 + 4 + …, a zbir im je n. Krugova je oko log₂ n, ali posao u njima nije jednak: poslednji nosi oko polovine. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Bez <code>${concept("split-at-mut", "split_at_mut")}</code> bi istovremeno čitanje i pisanje u isti niz tražilo indekse, jer dve veze ka istom nizu, od kojih jedna menja, nisu dozvoljene.</li>
        <li><code>rest</code> stoji prvi u <code>zip</code>, a <code>ready</code> drugi. Redosled ovde ne menja rezultat: kraće određuje dužinu.</li>
        <li><code>*new = *old + 1</code>: obe promenljive su veze, pa zvezdica stoji sa obe strane.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 338, title: "Counting Bits", difficulty: "Lako", url: "https://leetcode.com/problems/counting-bits/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: u programu se za svaki broj zove gotova count_ones, a tabela svih brojeva redom gotovo nikad ne treba",
      summary: "Za svaki broj od 0 do n koliko jedinica ima u binarnom zapisu, u O(n).",
      topics: ["Array", "Binary representation", "Bit manipulation", "Dynamic programming"],
      techniques: ["Brute force", "Carry propagation", "Clearing the lowest set bit", "Digit by digit", "Doubling", "Dynamic programming"],
      structures: ["Vec"],
      rust: ["split_at_mut", "trailing_zeros and count_ones", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [
        { label: "Poslednji komad nije ceo", values: { n: "13" } },
        { label: "LeetCode 1", values: { n: "2" } },
        { label: "LeetCode 2", values: { n: "5" } },
        { label: "Taman do stepena dvojke", values: { n: "7" } },
        { label: "Najduži za prikaz", values: { n: "15" } },
        { label: "Samo nula", values: { n: "0" } },
      ],
      parse(v) {
        const t = v.n.trim();
        if (!/^\d+$/.test(t) || +t > LIMIT) throw new Error("n: ceo broj od 0 do 100.000.");
        if (+t > MAX_N) throw new Error(`n: za prikaz treba najviše ${MAX_N}.`);
        return { n: +t };
      },
      random: (rnd) => ({ n: Math.floor(rnd() * (MAX_N + 1)) }),
      /** Nezavisno od scena: deljenje sa dva, dok ne ostane nula. */
      valid: ({ n }, ans) => ans.length === n + 1 && ans.every((v, i) => { let k = 0; for (let x = i; x; x = Math.floor(x / 2)) k += x % 2; return v === k; }),
    },
    scenes: [task, each, neighbour, half, doubling],
    compare: {
      nLabel: "n",
      race: [10, 100, 1000, 10000, 100000],
      layouts: [["all", "svi brojevi do n"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija malo drugačije n, od sedam osmina n do n. U vreme ulazi i zauzimanje i oslobađanje niza koji se vraća.",
      verdictTitle: "Izabrano: udvostručavanje",
      verdict(bench, num) {
        const at = (n) => bench.all.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { each_number: "svaki broj posebno", neighbour: "od prethodnog", half: "od polovine" }, a = at(100000), b = at(1000), c = at(10000);
        const loses = bench.all.flatMap((r) => Object.keys(names).filter((k) => r[k] < r.doubling * 0.97).map((k) => `${names[k]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.doubling)}`));
        const lib = bench.all.filter((r) => r.library < r.doubling * 0.97);
        return `<p>Najveći dozvoljen ulaz, n = 100.000, reši za ${t(a.doubling)}. Za n = 1.000 mu treba ${t(b.doubling)}.</p>
        <ul><li><b>Zašto ne svaki broj posebno:</b> jedino nije linearno, i za n = 100.000 traje ${t(a.each_number)}, ${x(a.each_number, a.doubling)} puta više.</li>
        <li><b>Zašto ne od prethodnog:</b> linearno je, ali svaki broj čeka prethodni. Za n = 100.000 traje ${x(a.neighbour, a.doubling)} puta duže.</li>
        <li><b>Zašto ne od polovine:</b> isti broj sabiranja, ali jedno po jedno: ${x(c.half, c.doubling)} puta duže za n = 10.000 i ${x(a.half, a.doubling)} puta za n = 100.000. Ako nekoliko mikrosekundi nije važno, ono je najjednostavnije linearno rešenje.</li>
        <li><b>Gotova metoda:</b> <code>count_ones</code> za svaki broj traje ${t(b.library)} za n = 1.000 i ${t(a.library)} za n = 100.000, prema ${t(b.doubling)} i ${t(a.doubling)}.${lib.length ? ` Za malo n je ona brža: ${lib.map((r) => `n = ${num(r.n)}, ${t(r.library)} prema ${t(r.doubling)}`).join("; ")}.` : ""}</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${loses.length ? `${loses.join("; ")}. Razlika je u nanosekundama: prvi komadi imaju 1, 2 i 4 mesta, i priprema svakog košta više od samog prepisivanja.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Od čega kreće svaki broj", `
          <table><thead><tr><th>rešenje</th><th>za broj 13 = 1101 polazi od</th><th>i dodaje</th></tr></thead><tbody>
          <tr><td>svaki broj posebno</td><td>ničega</td><td>1 + 1 + 1</td></tr>
          <tr><td>od prethodnog</td><td>12 = 1100, gde je 2</td><td>1 − 0</td></tr>
          <tr><td>od polovine</td><td>6 = 110, gde je 2</td><td>poslednju cifru, 1</td></tr>
          <tr><td>udvostručavanje</td><td>5 = 101, gde je 2</td><td>prvu cifru, uvek 1</td></tr></tbody></table>
          <p>Kod poslednjeg je dodatak uvek isti, i to za ceo komad. Zato ne mora ni da se računa.</p>`],
        ["Isti broj operacija, različito vreme", `
          <p>Tri rešenja su O(n), a vremena im se jasno razlikuju. Presuđuje da li korak mora da čeka prethodni. „Od prethodnog“ čeka uvek. „Od polovine“ čita daleko iza sebe, pa procesor uspe da preklopi susedne korake, ali naredbe ostaju pojedinačne. Udvostručavanje čita samo ono što je gotovo pre početka kruga, pa jedna naredba obradi više brojeva.</p>`],
        ["Zašto je brže i od gotove metode", `
          <p><code>count_ones</code> za svaki broj izvrši petnaestak prostih operacija, jer se program podrazumevano prevodi za procesore koji nemaju posebnu naredbu za to (vidi ${problem("0191", "number_of_1_bits", "zbirovi", "zadatak 191")}). Ovde je za isti posao dovoljno jedno sabiranje, jer se koristi to što trebaju <b>svi</b> brojevi redom.</p>
          <p>U stvarnom programu je gotova metoda ipak prvi izbor: za jedan broj, ili za brojeve koji ne idu redom, ranijih odgovora nema.</p>`],
        ["Šta je pokušano za malo n", `
          <p>Da bi se prvi, sitni komadi izbegli, isprobana su još dva oblika: prvih 16 mesta pravilom sa polovinom, i prvih 16 iz gotovog spiska. Prvi nije doneo ništa merljivo. Drugi je bio brži za n do stotinak, ali traži ispisanu tabelu i skraćivanje niza na kraju. Pošto je reč o nekoliko desetina nanosekundi po pozivu, ostao je kraći kod.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Bez najniže jedinice:</b> <code>answer[i] = answer[i &amp; (i - 1)] + 1</code>. Varijanta rešenja od polovine, sa drugim manjim brojem. U probnom merenju je bila sporija od njega.</li>
          <li><b>Od jednog dva:</b> čim se zna odgovor za i, upišu se mesta 2i i 2i + 1. Isto pravilo kao polovina, čitano u drugom smeru, i takođe sporije.</li>
          <li><b>Pamćenje najvećeg stepena dvojke:</b> <code>answer[i] = answer[i - top] + 1</code>, gde se <code>top</code> menja usput. Ista veza kao udvostručavanje, ali mesto po mesto, sa uslovom u petlji.</li>
          <li><b>Samo <code>count_ones</code>.</b> Dodatno pitanje ga zabranjuje. Izmereno je, i navedeno u zaključku.</li></ul>`],
      ],
    },
  });
})();
