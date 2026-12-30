// Number Complement: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const digits = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const digitsAcc = (n) => `${n} ${plural(n, "cifru", "cifre", "cifara")}`;
  const zeros = (n) => `${n} ${plural(n, "vodeća nula", "vodeće nule", "vodećih nula")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX = 2 ** 31 - 1;

  // ---------- račun ----------
  const bin = (v) => (v >>> 0).toString(2).padStart(32, "0");
  const bit = (v, k) => Number(bin(v)[31 - k]);
  /** Broj cifara zapisa; i nula ima jednu. */
  const len = (v) => v.toString(2).length;
  /** Nezavisno od scena: zapis kao tekst, znak po znak. */
  const flipped = (v) => parseInt([...v.toString(2)].map((c) => (c === "0" ? "1" : "0")).join(""), 2);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** x polja za mesto p; mesto 31 je krajnje levo. Između četvorki je mali razmak. */
  const X = (p) => 20 + (31 - p) * 22 + Math.floor((31 - p) / 4) * 2;
  const places = (y) => [31, 24, 23, 16, 15, 8, 7, 0].map((p) => mark.text("pl" + p, X(p) + 10, y, p, { anchor: "middle", cls: "label", size: 11 }));
  /** Red od 32 bita; `look` daje stanje, a `v` može da bude i funkcija mesta (null je prazno polje). */
  const row = (key, y, v, look) => range(32).map((p) => { const b = typeof v === "function" ? v(p) : bit(v, p); return mark.cell(key + p, X(p), y, 20, 28, b ?? "", { size: 15, state: b == null ? "ghost" : look(p) }); });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Okreni cifre zapisa, a ne i nule ispred njega", height: 330,
    lead: "Dat je prirodan broj. U njegovom binarnom zapisu svaka jedinica postane nula, a svaka nula jedinica. Koji broj se dobije? Zapis počinje <b>najvišom jedinicom</b>: nule ispred nje mu ne pripadaju.",
    frames({ num }) {
      const n = len(num), r = flipped(num), f = [];
      f.push({ say: `Broj ${fmt(num)} u promenljivoj od 32 bita. Njegov zapis ima ${digitsAcc(n)}, a ispred ${plural(32 - n, "je", "su", "je")} ${zeros(32 - n)}, samo da se popuni širina.` });
      f.push({ res: true, say: `Svaka cifra zapisa se okrene: ${num.toString(2)} postaje ${r.toString(2).padStart(n, "0")}, a to je broj ${fmt(r)}. ${r.toString(2).length < n ? "Rezultat može da počne nulama, i one se onda ne pišu." : ""}` });
      f.push({ res: true, not: true, say: `Zamka: operator ${code("!")} u Rustu (${code("~")} u drugim jezicima) okreće <b>sva</b> 32 bita. Vodeće nule postanu jedinice, i sa njima i znak, pa se umesto ${fmt(r)} dobije −${fmt(num + 1)}.` });
      f.push({ res: true, mask: true, say: `Ključno zapažanje: na svakom mestu zapisa broj i rezultat imaju jednu nulu i jednu jedinicu. Zajedno zato daju same jedinice, tačno ${n}. Takav broj se zove <b>maska</b>, i ovde je ${fmt(num + r)}. Ko zna masku, zna i rezultat: ${fmt(num + r)} − ${fmt(num)} = ${fmt(r)}.` });
      f.push({ res: true, mask: true, done: true, answer: r, say: `Odgovor je <b>${fmt(r)}</b>. Ostaje pitanje kako se nađe dužina zapisa, i po tome se rešenja razlikuju.${num === 0 ? " Nula nije dozvoljena u ovom zadatku, ali jeste u zadatku 1009. Njen zapis je jedna cifra, 0, pa je odgovor 1." : ""}` });
      return f;
    },
    draw(f, { num }) {
      const n = len(num), r = flipped(num), m = [label("a", 20, 24, `num = ${fmt(num)}`), ...places(46), ...row("x", 54, num, (p) => (p < n ? "active" : "dim"))];
      if (f.res) m.push(label("b", 20, 112, "okrenute cifre"), ...row("r", 122, (p) => (p < n ? bit(r, p) : null), () => "found"));
      if (f.not) m.push(label("c", 20, 180, `!num = −${fmt(num + 1)}`), ...row("n", 190, ~num, (p) => (p < n ? "seen" : "compare")));
      if (f.mask) m.push(label("c", 20, 180, `zbir, maska = ${fmt(num + r)}`), ...row("m", 190, num + r, (p) => (p < n ? "seen" : "dim")));
      m.push(center("d", 290, f.done ? `odgovor: ${fmt(r)}` : `zapis: ${digits(n)}`, 20));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za 5 je odgovor 2: 101 postaje 010. Za 1 je odgovor 0. Broj je od 1 do 2<sup>31</sup> − 1. Isti zadatak postoji i pod brojem 1009, Complement of Base 10 Integer, i tamo je dozvoljena i nula.</p>`],
      ["Zašto običan ! nije dovoljan", `
        <p>Računar ne pamti dužinu zapisa. Broj 5 je u memoriji 29 nula, pa 101. Operator ${code("!")} okrene sve, i za broj x uvek vrati −x − 1. Od 5 se dobije −6.</p>
        <p>U rezultatu je ono što je potrebno, na poslednja tri mesta, ali iznad stoje jedinice koje treba skloniti. Zato je ispravno i ${code("!num & maska")}. Maska je u svakom slučaju potrebna.</p>`],
      ["Od maske do rezultata", `
        <p>Maska M ima jedinice na svim mestima zapisa. Tri računa daju isto: ${code("num ^ M")}, ${code("!num & M")} i ${code("M - num")}. Oduzimanje je tačno zato što nigde nema pozajmljivanja: od jedinice se oduzima nula ili jedinica. U rešenjima je ${concept("xor", "XOR")}, jer najdirektnije kaže „okreni baš ove bitove“.</p>`],
      ["Šta se dešava sa vodećim jedinicama", `
        <p>Posle okretanja prva cifra je uvek nula. Rezultat zato ima kraći zapis od broja, i uvek je manji od njega. Jedini izuzetak je nula iz zadatka 1009. Zbog toga dvostruka primena ne vraća početni broj: 5 postaje 2, a 2 postaje 1.</p>`],
      ["Dva kraja opsega", `
        <ul><li><b>31 cifra.</b> Maska je tada 2<sup>31</sup> − 1, što je najveći ${code("i32")}. Ako se računa kao ${code("(1 << 31) - 1")} u tipu ${code("i32")}, međurezultat ne staje.</li>
        <li><b>Nula.</b> Nema najvišu jedinicu, pa „nađi najvišu jedinicu“ nema šta da nađe. Rešenja na ovoj stranici rade i za nju, i daju 1.</li></ul>`],
    ],
  };

  // ---------- 1. bit po bit ----------
  const loop = {
    id: "bit_po_bit", tab: "1. Bit po bit", name: "Bit po bit", file: "bit_by_bit", technique: ["Digit by digit"], title: "Okreni poslednju cifru, upiši je na njeno mesto", height: 310,
    time: "O(w)", space: "O(1)",
    lead: "Uzme se poslednja cifra ostatka, okrene se, i upiše u rezultat na isto mesto. Ostatak se pomeri udesno. Kad u njemu nema više jedinica, zapis je gotov, i vodeće nule nisu ni dotaknute.",
    pro: "Maska ne treba: petlja sama stane na kraju zapisa; za broj od jedne cifre je i najbrže", con: "Krugova je koliko i cifara, najviše 31",
    why: [["Prednost", "Isti oblik radi u svakoj osnovi, na primer dopuna do devetke u dekadnom zapisu."], ["Mana", "Radi cifru po cifru ono što procesor ume nad celim brojem odjednom."]],
    frames({ num }) {
      const n = len(num), r = flipped(num), f = [], told = {};
      f.push({ t: 0, was: 0, hl: ["let mut result = 0;"], say: `Ostatak je ceo broj ${fmt(num)}, a rezultat je prazan. Petlja uvek gleda samo poslednju cifru ostatka.` });
      let was = 0;
      for (const t of [...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20, 24, 28].filter((v) => v < n), n]) {
        const step = t - was, d = bit(num, t - 1);
        const first = told[d] ? "" : d ? " Jedinica daje nulu, pa se u rezultatu ništa ne menja." : " Nula daje jedinicu, i ona se pomeri na svoje mesto.";
        told[d] = true;
        f.push({ t, was, hl: ["result |= (1 - (rest & 1)) << place;", "rest >>= 1;"], say: step > 1 ? `Još ${step} ${plural(step, "krug", "kruga", "krugova")}, na isti način. Rezultat je sada ${fmt(r % 2 ** t)}.` : `Mesto ${t - 1}: cifra je ${d}, upisuje se ${1 - d}.${first}` });
        was = t;
      }
      f.push({ t: n, was: n, done: true, answer: r, hl: ["if rest == 0 {"], say: `Ostatak je 0, pa petlja staje posle ${n} ${plural(n, "kruga", "kruga", "krugova")}. Vodeće nule nisu ni pogledane. Odgovor je <b>${fmt(r)}</b>.` });
      return f;
    },
    draw(f, { num }) {
      const n = len(num), r = flipped(num);
      const m = [label("a", 20, 24, "ostatak od num"), ...places(46), label("k", W - 20, 24, `krugova: ${f.t}`, { anchor: "end" }), label("b", 20, 132, "result")];
      for (let p = 0; p < 32; p++) {
        const k = p + f.t;
        m.push(k < 32 ? mark.cell("x" + k, X(p), 54, 20, 28, bit(num, k), { size: 15, state: f.done ? "dim" : k >= n ? "dim" : p === 0 ? "active" : "idle" }) : mark.cell("g" + p, X(p), 54, 20, 28, 0, { size: 15, state: "ghost" }));
      }
      m.push(...row("r", 142, (p) => (p < f.t ? bit(r, p) : null), (p) => (f.done ? "found" : p >= f.was ? "active" : "seen")));
      m.push(center("d", 260, f.done ? `odgovor: ${fmt(r)}` : `result = ${fmt(r % 2 ** f.t)}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${code("rest & 1")} je poslednja cifra, a ${code("1 - cifra")} je okrenuta. Pomeranje za ${code("place")} je vraća na mesto sa kog je uzeta. To je obrada ${concept("cifra-po-cifra", "cifru po cifru")} u osnovi 2.</p>`],
      ["Zašto je tačno", `
        <p>Posle k krugova rezultat ima okrenutih poslednjih k cifara, a ${code("rest")} je broj bez njih. Kad je ${code("rest")} nula, u njemu nema više nijedne jedinice, dakle prošla je i najviša. Sve preostalo su vodeće nule, i one ne pripadaju zapisu.</p>`],
      ["Zašto je uslov na kraju", `
        <p>Petlja ${code("while rest != 0")} bi bila tačna za svaki broj iz ovog zadatka. Za nulu ne bi napravila nijedan krug i vratila bi 0, a u zadatku 1009 je odgovor 1. Sa proverom na kraju se bar jedna cifra uvek obradi.</p>`],
      ["Mesto, a ne redosled", `
        <p>Cifre stižu od poslednje ka prvoj. Kad bi se rezultat gradio dopisivanjem zdesna, kao u ${problem("0190", "reverse_bits", "bit_po_bit", "zadatku 190")}, dobio bi se obrnut zapis. Zato svaka cifra ide direktno na svoje mesto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(w)</b>, gde je w broj cifara, najviše 31. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Najveće mesto je 30, pa ${code("1 << 30")} još staje u ${code("i32")}. ${concept("pomeranje-bitova", "Pomeranje")} ne može da dotakne znak.</li>
        <li>${code("loop")} sa ${code("return")} unutra je uobičajen način da se napiše petlja sa uslovom na kraju; Rust nema ${code("do while")}.</li></ul>`],
    ],
  };

  // ---------- 2. razlivanje ----------
  const STEPS = [1, 2, 4, 8, 16];
  const smear = {
    id: "razlivanje", tab: "2. Razlivanje", name: "Maska pomeranjima", file: "smeared_mask", technique: ["Doubling", "XOR"], title: "Najviša jedinica popuni sva mesta desno od sebe", height: 350,
    time: "O(log w)", space: "O(1)",
    lead: "Broj se spoji sa samim sobom pomerenim za 1, pa za 2, 4, 8 i 16. Posle svakog koraka je popunjeno <b>dvostruko više</b> mesta ispod najviše jedinice. Posle pet koraka je maska gotova, za svaki broj od 32 bita.",
    pro: "Bez petlje i bez posebne naredbe, pa radi isto na svakom procesoru i u svakom jeziku", con: "Deset operacija, i svaka čeka prethodnu; za 64 bita treba još jedan korak, i lako se zaboravi",
    why: [["Prednost", "Vreme ne zavisi od broja."], ["Mana", "Sve to zamenjuje jedna naredba koju procesor već ima."]],
    frames({ num }) {
      const n = len(num), r = flipped(num), f = [];
      const first = (k) => (k < 5 ? `Prva ${k} mesta su bila popunjena` : `Prvih ${k} mesta je bilo popunjeno`);
      let mask = num | 1, idle = false;
      f.push({ mask, top: true, hl: ["let mut mask = num | 1;"], say: `Kreće se od samog broja. ${num ? `Na najvišem mestu zapisa, a to je ${n - 1}, sigurno stoji jedinica.${n > 1 ? " Ispod nje može da bude bilo šta." : ""} ` : ""}${num & 1 ? "Dodavanje poslednje jedinice ovde ne menja ništa: ona već postoji." : num ? "Poslednje mesto se odmah popuni, jer u masci svakako mora da bude jedinica." : "Kod nule se ovako dobije i jedina cifra koju treba okrenuti."}` });
      for (const s of STEPS) {
        const shifted = mask >> s, next = mask | shifted, full = Math.min(n, 2 * s);
        f.push({ mask: next, shifted, s, before: mask, hl: [`mask |= mask >> ${s};`], say: s === 1 ? `Red pomeren za 1, pa ILI sa starim. ${n > 1 ? "Najviša jedinica je sada i na susednom mestu: prva dva su sigurno popunjena." : "Zapis ima samo jednu cifru, pa nema šta da se popuni."}` : next === mask ? `Pomeranje za ${s} ne donosi ništa novo${full === n ? ": maska je već puna" : ""}.${idle ? "" : " Korak se svejedno radi, jer se ne zna koliko je broj dug."}` : `Pomeranje za ${s}. ${full < n ? `${first(s)}, pa njihova kopija popuni još toliko: sada ih je sigurno ${full}.` : `${first(s)}, a kopija pokrije ostatak zapisa.`}` });
        idle ||= next === mask;
        mask = next;
      }
      f.push({ mask, xor: true, done: true, answer: r, hl: ["num ^ mask"], say: `Maska je ${fmt(mask)}. ${concept("xor", "XOR")} okrene svaki bit na kome je u masci jedinica, a vodeće nule ostanu nule. Odgovor je <b>${fmt(r)}</b>.` });
      return f;
    },
    draw(f, { num }) {
      const n = len(num), m = [];
      if (f.xor) m.push(label("a", 20, 24, "num"), ...places(46), ...row("x", 54, num, (p) => (p < n ? "idle" : "dim")), label("b", 20, 112, "mask"), ...row("m", 122, f.mask, (p) => (p < n ? "seen" : "dim")), label("c", 20, 180, "num ^ mask"), ...row("r", 190, flipped(num), (p) => (p < n ? "found" : "dim")));
      else {
        const before = f.before ?? f.mask;
        m.push(label("a", 20, 24, f.s ? "mask, pre koraka" : "mask = num | 1"), ...places(46), ...row("x", 54, before, (p) => (f.top && p === n - 1 ? "active" : bit(before, p) ? "seen" : p < n ? "idle" : "dim")));
        if (f.s) m.push(label("b", 20, 112, `mask >> ${f.s}`), ...row("s", 122, f.shifted, (p) => (bit(f.shifted, p) ? "compare" : p < n ? "idle" : "dim")), label("c", 20, 180, "zajedno"), ...row("m", 190, f.mask, (p) => (bit(f.mask, p) && !bit(before, p) ? "active" : bit(f.mask, p) ? "seen" : p < n ? "idle" : "dim")));
      }
      m.push(center("d", 300, f.done ? `odgovor: ${fmt(f.answer)}` : `mask = ${fmt(f.mask)}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Maska ima iste vodeće nule kao broj, a ispod najviše jedinice su same jedinice. Umesto da se traži <b>gde</b> je najviša jedinica, pusti se da se ona sama proširi nadole.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: posle koraka sa pomeranjem za s, najviših 2s mesta zapisa su jedinice, ili su popunjena sva ako ih je manje. Pre prvog koraka je popunjeno jedno. Ako ih je popunjeno s, kopija pomerena za s popuni tačno sledećih s. Zato 1, 2, 4, 8 i 16 daju redom 2, 4, 8, 16 i 32 mesta. To je ${concept("udvostrucavanje", "udvostručavanje")}.</p>
        <p>Iznad najviše jedinice se ništa ne pojavi, jer pomeranje udesno nikad ne upisuje jedinice levo.</p>`],
      ["Zašto ne pomeranje samo za jedan", `
        <p>Moglo bi i ${code("mask |= mask >> 1")}, trideset puta. Tada se popunjeno područje širi za po jedno mesto. Ovako se širi za koliko je već popunjeno, pa je dovoljno pet koraka.</p>`],
      ["Redosled koraka", `
        <p>Radi i obrnut redosled, od 16 do 1, ali je dokaz drugačiji: tada se jedinica prvo raznese na velike razmake, pa se praznine popune. Izostavljen korak je greška koju mali primeri ne pokažu: bez pomeranja za 16 je sve tačno dok zapis nema više od 16 cifara.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log w)</b>: broj koraka je logaritam širine tipa, pet za 32 bita i šest za 64. Od samog broja ne zavisi. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Tip ${code("i32")} je ovde bezbedan samo zato što broj nije negativan. Kod negativnog bi pomeranje udesno dopisivalo jedinice.</li>
        <li>Isti postupak, uz ${code("+ 1")} na kraju, daje sledeći stepen dvojke. Rust za to ima gotovu metodu ${code("next_power_of_two")}.</li></ul>`],
    ],
  };

  // ---------- 3. vodeće nule ----------
  const highest = {
    id: "vodece_nule", tab: "3. Vodeće nule", name: "Maska iz vodećih nula", file: "highest_bit", best: true, technique: ["XOR"], title: "Prebroj vodeće nule, i toliko ih stavi u masku", height: 350,
    time: "O(1)", space: "O(1)",
    lead: "Metoda <b>leading_zeros</b> kaže koliko nula stoji ispred zapisa. Kad se broj od 32 jedinice pomeri udesno za toliko, ostanu jedinice tačno na mestima zapisa. To je maska, i preostaje jedan XOR.",
    pro: "Nekoliko naredbi, bez petlje, i isto vreme za svaki broj", con: "Nula mora posebno da se predvidi, inače je pomeranje za 32 greška",
    why: [["Zašto je izabrano", "Najmanje posla, i vreme ne zavisi od broja."], ["Kada gubi", "Kad svi brojevi imaju jednu cifru, bit po bit napravi samo jedan krug, i brži je."]],
    frames({ num }) {
      const n = len(num), r = flipped(num), e = 32 - n, f = [];
      f.push({ stage: 0, hl: ["pub fn find_complement"], say: `Broj ${fmt(num)}. Treba maska: jedinice na svim mestima zapisa, i nigde više.` });
      f.push({ stage: 1, hl: ["let empty = (num | 1).leading_zeros();"], say: `Ispred zapisa ${plural(e, "je", "su", "je")} ${zeros(e)}. Procesor ih prebroji jednom naredbom, bez obilaska.${num ? "" : " Broj je 0, i ima 32 nule. Sa dodatom jedinicom ih je 31, pa se nula računa kao zapis od jedne cifre."}` });
      f.push({ stage: 2, hl: ["let mask = u32::MAX"], say: "Druga strana računa: broj od 32 jedinice. Kao broj bez znaka to je najveća vrednost, 4.294.967.295." });
      f.push({ stage: 3, hl: ["u32::MAX >> empty;"], say: `Pomeri se udesno za ${e}. Sleva ${plural(e, "uđe", "uđu", "uđe")} ${e} ${plural(e, "nula", "nule", "nula")}, a zdesna isto toliko jedinica ispadne. ${plural(n, "Ostala je", "Ostale su", "Ostalo je")} ${n}: baš koliko zapis ima cifara.` });
      f.push({ stage: 4, done: true, answer: r, hl: ["num ^ mask as i32"], say: `XOR okrene bitove ispod jedinica u masci, a ostale ne dira. Odgovor je <b>${fmt(r)}</b>, bez ijedne petlje.` });
      return f;
    },
    draw(f, { num }) {
      const n = len(num), mask = num + flipped(num), s = f.stage;
      const m = [label("a", 20, 24, "num"), ...places(46), ...row("x", 54, num, (p) => (p >= n ? (s === 1 ? "compare" : "dim") : s === 0 ? "active" : "idle"))];
      if (s >= 1) m.push(label("k", W - 20, 24, `empty = ${32 - n}`, { anchor: "end" }));
      if (s >= 2) m.push(label("b", 20, 112, s === 2 ? "u32::MAX" : `mask = u32::MAX >> ${32 - n}`), ...row("m", 122, s === 2 ? -1 : mask, (p) => (s === 2 ? "active" : p >= n ? (s === 3 ? "compare" : "dim") : "seen")));
      if (s >= 4) m.push(label("c", 20, 180, "num ^ mask"), ...row("r", 190, flipped(num), (p) => (p < n ? "found" : "dim")));
      m.push(center("d", 300, f.done ? `odgovor: ${fmt(f.answer)}` : s === 0 ? "koliko je zapis dug?" : s === 1 ? `cifara: 32 − ${32 - n} = ${n}` : s === 2 ? "same jedinice" : `mask = ${fmt(mask)}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Dužina zapisa je 32 manje broj vodećih nula, a to je jedino što nedostaje. Metoda je opisana na stranici ${concept("leading-zeros-i-ilog2", "leading_zeros and ilog2")}.</p>`],
      ["Zašto je tačno", `
        <p>Neka je ispred zapisa e nula. Broj od 32 jedinice, pomeren udesno za e, ima e nula pa 32 − e jedinica. To su ista mesta na kojima je i zapis. XOR sa jedinicom okreće, a sa nulom čuva: vodeće nule ostaju nule, a svaka cifra zapisa se promeni.</p>`],
      ["Zamka: nula", `
        <p>Nula nema nijednu jedinicu, pa je ${code("0_u32.leading_zeros()")} jednako 32. Pomeranje broja od 32 bita za 32 mesta u Rustu nije dozvoljeno: u razvojnoj verziji prekida program, a u konačnoj se pomeri za 0, pa bi maska bila puna i rezultat −1.</p>
        <p>Zato stoji ${code("num | 1")}. Za svaki drugi broj to ne menja ništa: ako broj ima najvišu jedinicu iznad poslednjeg mesta, vodeće nule ostaju iste, a broj 1 već ima poslednju jedinicu.</p>`],
      ["Zamka: 31 cifra", `
        <p>Česta varijanta je ${code("(1 << dužina) - 1")}. Za zapis od 31 cifre to je ${code("1 << 31")}, što je u ${code("i32")} najmanji negativan broj, i oduzimanje jedinice se preliva. U Javi i na mnogim mašinama se slučajno dobije tačan rezultat, a u Rustu razvojna verzija prekine program. Pomeranje broja bez znaka udesno taj problem nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b> i <b>memorija, O(1)</b>. Broj naredbi je isti za svaki ulaz.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("as")} vezuje jače od ${code("^")}, pa je ${code("num ^ mask as i32")} isto što i ${code("num ^ (mask as i32)")}. Pretvaranje ne menja bitove, a maska ima najviše 31 jedinicu, pa znak ostaje nula.</li>
        <li>Maska mora da bude ${code("u32")} u trenutku pomeranja. Kod ${code("i32")} bi ${code("-1 >> empty")} ostalo −1, jer se sleva dopisuje znak.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 476, title: "Number Complement", difficulty: "Lako", url: "https://leetcode.com/problems/number-complement/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: ceo posao su maska i jedan XOR, a u programima se širina polja obično zna unapred, pa se ne traži iz broja",
      summary: "Broj koji se dobije kad se u binarnom zapisu svaka cifra okrene, bez vodećih nula.",
      topics: ["Binary representation", "Bit manipulation"],
      techniques: ["Digit by digit", "Doubling", "XOR"],
      structures: ["Binary representation"],
      rust: ["Bit shifts", "leading_zeros and ilog2"],
    },
    input: {
      fields: [{ id: "num", label: "num", size: 34 }],
      presets: [
        { label: "Sedam cifara", values: { num: "74" } },
        { label: "LeetCode 1", values: { num: "5" } },
        { label: "LeetCode 2", values: { num: "1" } },
        { label: "Same jedinice", values: { num: "255" } },
        { label: "Stepen dvojke", values: { num: "65536" } },
        { label: "31 cifra", values: { num: "1431655765" } },
        { label: "Najveći broj", values: { num: "2147483647" } },
        { label: "Nula, iz zadatka 1009", values: { num: "0" } },
      ],
      parse(q) {
        const t = q.num.replace(/[\s_.]/g, "").toLowerCase();
        if (!/^(0b[01]{1,31}|\d{1,10})$/.test(t) || Number(t) > MAX) throw new Error("num: ceo broj od 0 do 2147483647, ili binarno sa 0b na početku.");
        return { num: Number(t) };
      },
      random: (rnd) => ({ num: Math.floor(rnd() * 2 ** Math.floor(rnd() * 32)) }),
      valid: ({ num }, ans) => ans === flipped(num),
    },
    scenes: [task, loop, smear, highest],
    compare: {
      nLabel: "cifara",
      race: [1, 8, 16, 31],
      layouts: [["exact", "svi imaju tačno n cifara"], ["mixed", "od 1 do n cifara, izmešano"]],
      benchNote: "Ovde je n broj cifara u binarnom zapisu, a vreme je za jedan broj. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi broj, čeka rezultat prethodnog i ide preko pokazivača na funkciju, pa je u vremenu i cena samog poziva. Sat se čita oko celog kruga od 50.000 brojeva.",
      verdictTitle: "Izabrano: maska iz vodećih nula",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), ns = (v) => `${num(Math.round(v * 10) / 10)} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const e1 = at("exact", 1), e31 = at("exact", 31), m31 = at("mixed", 31), names = { bit_by_bit: "bit po bit", smeared_mask: "maska pomeranjima" }, kinds = { exact: "tačno toliko cifara", mixed: "do toliko cifara, izmešano" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((k) => { const worse = bench[l].filter((r) => r[k] < r.highest_bit * 0.95); return worse.length ? [`${names[k]}, ${kinds[l]}: za ${worse.map((r) => `${r.n} (${ns(r[k])} prema ${ns(r.highest_bit)})`).join(", ")}`] : []; }));
        return `<p>Najbolja složenost, i isto vreme za svaki broj: ${ns(e1.highest_bit)} za jednu cifru, ${ns(e31.highest_bit)} za 31, zajedno sa cenom poziva.</p>
        <ul><li><b>Zašto ne bit po bit:</b> vreme raste sa dužinom zapisa. Za 31 cifru je ${ns(e31.bit_by_bit)}, ${x(e31.bit_by_bit, e31.highest_bit)} puta više. Za brojeve od 1 do 31 cifre, izmešane, u proseku je ${ns(m31.bit_by_bit)}.</li>
        <li><b>Zašto ne razlivanje:</b> i njegovo vreme je stalno, ${ns(e31.smeared_mask)}, ali je to ${x(e31.smeared_mask, e31.highest_bit)} puta više. Pet pomeranja i pet spajanja čekaju jedno drugo.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? `${loses.join("; ")}.` : "nigde."}</li></ul>`;
      },
      article: [
        ["Tri puta do iste maske", `
          <table><thead><tr><th>rešenje</th><th>kako zna gde je kraj zapisa</th><th>koraka za 5</th><th>koraka za 2<sup>31</sup> − 1</th></tr></thead><tbody>
          <tr><td>bit po bit</td><td>ostatak postane nula</td><td>3 kruga</td><td>31 krug</td></tr>
          <tr><td>maska pomeranjima</td><td>ne mora da zna</td><td>5 pomeranja</td><td>5 pomeranja</td></tr>
          <tr><td>maska iz vodećih nula</td><td>pita procesor</td><td>1 pomeranje</td><td>1 pomeranje</td></tr></tbody></table>`],
        ["Gde se ovo sreće", `
          <ul><li><b>Suprotan skup prava.</b> Kad je skup zapisan kao ${concept("bitmaska", "bitmaska")}, sve što <b>nije</b> u njemu je ${code("!prava & sva")}. Maska ${code("sva")} je tu poznata unapred, i ne sme da se računa iz samog broja: ko nema najviše pravo, imao bi kraću masku.</li>
          <li><b>Sledeći stepen dvojke.</b> Isto traženje najviše jedinice, na primer za veličinu tabele.</li></ul>`],
        ["Srodni zadaci", `
          <p>Bitovi jednog broja se menjaju i u ${problem("0190", "reverse_bits", "zadatak", "zadatku 190")}, gde se zapis okreće naopako. U ${problem("0191", "number_of_1_bits", "zadatak", "zadatku 191")} se jedinice broje, a u ${problem("0461", "hamming_distance", "zadatak", "zadatku 461")} XOR traži razlike.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Maska koja raste.</b> Kreni od 1 i dopisuj jedinice dok maska ne dostigne broj: ${code("while mask < num { mask = mask * 2 + 1 }")}. Tačno je, a krugova je kao u prvom rešenju.</li>
          <li><b>Preko teksta.</b> ${code('format!("{num:b}")')}, zamena znakova, pa čitanje nazad. Zauzima memoriju za nešto što staje u registar; u testovima služi kao nezavisan uzor.</li>
          <li><b>${code("ilog2")} umesto ${code("leading_zeros")}.</b> Isti podatak, položaj najviše jedinice, samo drugačije izražen.</li></ul>`],
      ],
    },
  });
})();
