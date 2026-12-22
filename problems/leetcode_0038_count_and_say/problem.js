// Count and Say: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);

  // ---------- zajedničko ----------
  /** Grupe istih susednih cifara: [{digit, from, to}], to nije uključeno. */
  const runsOf = (s) => {
    const out = [];
    [...s].forEach((c, i) => { const last = out.at(-1); if (last?.digit === c) last.to = i + 1; else out.push({ digit: c, from: i, to: i + 1 }); });
    return out;
  };
  const say = (s) => runsOf(s).map((r) => `${r.to - r.from}${r.digit}`).join("");
  const terms = (n) => { const t = ["1"]; while (t.length < n) t.push(say(t.at(-1))); return t; };
  const WORDS = ["", "jedna", "dve", "tri"], DIGITS = { 1: ["jedinica", "jedinice", "jedinice"], 2: ["dvojka", "dvojke", "dvojke"], 3: ["trojka", "trojke", "trojke"] };
  /** „dve jedinice“ za grupu dužine 2 od cifre 1. */
  const spoken = (len, digit) => `${WORDS[len]} ${DIGITS[digit][len - 1]}`;
  const aloud = (s) => runsOf(s).map((r) => spoken(r.to - r.from, r.digit)).join(", ");

  const counter = (text) => mark.text("count", 24, 32, text, { cls: "label", size: 15 });
  const label = (key, x, y, text) => mark.text(key, x, y, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);

  // Lestvica: svaki član je jedan red, a cifre su kvadratići.
  const C = 34, CG = 4, X0 = 150, rowY = (r) => 52 + r * 42;
  const ladder = (list, state) => list.flatMap((t, r) => (t == null ? [] : [...t].map((c, i) => mark.cell(`t${r}_${i}`, X0 + i * (C + CG), rowY(r), C, C, c, { size: 18, state: state(r, i) }))));
  const ladderHeight = 400;
  /** Naizmenična stanja za grupe, da se vidi gde se jedna završava. */
  const byRun = (t) => { const s = []; runsOf(t).forEach((r, q) => { for (let i = r.from; i < r.to; i++) s[i] = q % 2 ? "compare" : "active"; }); return s; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: ladderHeight,
    lead: "Prvi član je <code>1</code>. Svaki sledeći se dobija kad se prethodni <b>pročita naglas</b>: koliko ima istih cifara zaredom, pa koja je cifra. Vrati n-ti član.",
    frames({ n }) {
      const t = terms(n), f = [{ list: ["1"], say: "Prvi član je zadat: jedna jedinica. Nema šta da se računa." }];
      for (let k = 1; k < n; k++) f.push({ list: t.slice(0, k + 1), k, say: `Prethodni član je ${code(t[k - 1])}. Naglas: „${aloud(t[k - 1])}“. Kad se to zapiše ciframa, dobija se ${code(t[k])}.${k === 1 ? " Boje u prethodnom redu pokazuju grupe istih cifara." : k === 2 ? " Dve iste cifre su jedna grupa, pa se kažu odjednom." : ""}` });
      f.push({ list: t, done: true, answer: t[n - 1], say: `Član broj ${n} je ${code(t[n - 1])}. Vraća se kao tekst, jer već jedanaesti član ima 26 cifara i ne staje ni u <code>u64</code>.` });
      return f;
    },
    draw(f) {
      const last = f.list.length - 1, groups = f.k ? byRun(f.list[f.k - 1]) : [];
      const m = [counter(`članova: ${f.list.length}`), ...f.list.map((t, r) => label("l" + r, 24, rowY(r) + 23, `${r + 1}. član`))];
      m.push(...ladder(f.list, (r, i) => (f.done ? (r === last ? "found" : "dim") : f.k && r === f.k - 1 ? groups[i] : r === last ? "found" : "seen")));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Uzmi tekst od cifara i podeli ga na grupe istih susednih cifara. Svaku grupu zameni sa dve cifre: prvo koliko ih je, pa koja je. Počni od <code>1</code> i ponovi to n − 1 put.</p>
        <pre>3 3 2 2 2 5 1     „dve trojke, tri dvojke, jedna petica, jedna jedinica“
└2 3┘└3 2 ┘└15┘└11┘  →  23321511</pre>
        <p>Isti postupak se zove i kodiranje dužinom niza (engleski <i>run-length encoding</i>). Opisan je na stranici <a href="../../concepts/grupisanje-uzastopnih.html">Grupisanje uzastopnih</a>.</p>`],
      ["Broji se samo zaredom", `
        <p>Član <code>1211</code> ima tri jedinice, ali nisu sve jedna do druge. Čita se „jedna jedinica, jedna dvojka, dve jedinice“, dakle <code>111221</code>. Ko prebroji sve jedinice zajedno, dobije potpuno drugi niz.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>n je od 1 do 30.</b> Trideseti član ima 4.462 cifre. To je malo, pa je svako razumno rešenje dovoljno brzo.</li>
        <li><b>Rezultat je tekst</b>, a ne broj.</li></ul>`],
      ["Zašto se pojavljuju samo 1, 2 i 3", `
        <p>Da bi u nekom članu stajale četiri iste cifre zaredom, na primer <code>1111</code>, među njima bi bila dva cela susedna para: „jedna jedinica, jedna jedinica“. A to bi značilo da su u prethodnom članu dve grupe jedinica stajale jedna do druge. Dve takve grupe su zapravo jedna, pa bi se reklo „dve jedinice“.</p>
        <p>Ako par počinje na sredini, kao <code>?1 11 1?</code>, opet se pojavljuju dve susedne grupe iste cifre. Zato nijedna grupa nije duža od tri, i <b>dužina uvek staje u jednu cifru</b>.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursive", title: "Definicija, prevedena u kod", height: ladderHeight,
    time: "O(1,3ⁿ)", space: "O(1,3ⁿ)",
    lead: "Da bi se dobio n-ti član, prvo se zatraži prethodni, pa se izgovori. Grupe nalazi gotova metoda <code>chunk_by</code>.",
    pro: "Čita se skoro kao tekst zadatka, i nema nijednog indeksa", con: "Za svaku grupu pravi poseban mali tekst",
    why: [["Prednost", "Najkraće rešenje, i najteže je pogrešiti u njemu."], ["Mana", "<code>format!</code> za svaku grupu traži novu memoriju, samo da bi u nju upisao dve cifre."]],
    frames({ n }) {
      const f = [], t = terms(n), list = Array(n).fill(null); let made = 0;
      const snap = (o) => f.push({ n, list: [...list], made, ...o });
      for (let k = n; k > 1; k--) snap({ at: k - 1, hl: ["term(n - 1)"], say: k === n ? `Traži se član ${k}. On je izgovoren član ${k - 1}, pa se prvo poziva funkcija za ${k - 1}. Poziv za ${k} čeka.` : `Ni član ${k} se ne zna, pa se traži ${k - 1}. ${n - k + 1} ${plural(n - k + 1, "poziv čeka", "poziva čekaju", "poziva čeka")}.` });
      list[0] = "1";
      snap({ at: 0, fresh: 0, hl: ['return String::from("1")'], say: "Prvi član je zadat, pa se ovde rekurzija zaustavlja i vraća <code>1</code>." });
      for (let k = 1; k < n; k++) {
        const runs = runsOf(t[k - 1]);
        snap({ at: k, split: k - 1, hl: [".chunk_by(|a, b| a == b)"], say: `Poziv za član ${k + 1} je dobio ${code(t[k - 1])}. ${runs.length === 1 ? "Sve cifre su iste, pa je to jedna grupa." : `Tekst se seče gde se susedne cifre razlikuju, i ${plural(runs.length, "nastaje", "nastaju", "nastaje")} ${runs.length} ${plural(runs.length, "grupa", "grupe", "grupa")}: ` + runs.map((r) => code(r.digit.repeat(r.to - r.from))).join(", ") + "."}` });
        list[k] = t[k]; made += runs.length;
        snap({ at: k, split: k - 1, fresh: k, hl: ['.map(|run| format!("{}{}", run.len(), char::from(run[0])))'], say: `Svaka grupa postaje dve cifre, svoja dužina i svoja vrednost: ${runs.map((r) => `${r.to - r.from}${r.digit}`).join(", ")}. Spojeno: ${code(t[k])}. Tako nastaje ${k + 1}. član.` });
      }
      snap({ done: true, answer: t[n - 1], hl: ["term(n)"], say: `Poslednji poziv vraća ${code(t[n - 1])}. Usput ${plural(made, "je napravljen", "su napravljena", "je napravljeno")} ${made} ${plural(made, "mali tekst", "mala teksta", "malih tekstova")}, po jedan za svaku grupu.` });
      return f;
    },
    draw(f) {
      const groups = f.split != null ? byRun(f.list[f.split]) : [];
      const m = [counter(`malih tekstova: ${f.made}`)];
      for (let r = 0; r < f.n; r++) {
        m.push(label("l" + r, 24, rowY(r) + 23, `term(${r + 1})`));
        if (f.list[r] == null) m.push(mark.cell("w" + r, X0, rowY(r), 92, C, r >= f.at ? "čeka" : "", { size: 15, state: r === f.at ? "active" : r > f.at ? "seen" : "ghost" }));
      }
      m.push(...ladder(f.list, (r, i) => (f.done ? (r === f.n - 1 ? "found" : "dim") : r === f.fresh ? "found" : r === f.split ? groups[i] : "dim")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zadatak već daje pravilo koje koristi samo sebe: član je izgovoren prethodni član. <a href="../../concepts/rekurzija.html">Rekurzija</a> to prepisuje. Osnovni slučaj je prvi član, a svi ostali pozivaju funkciju za jedan manje.</p>`],
      ["Kako radi chunk_by", `
        <p><a href="../../concepts/chunk-by.html">chunk_by</a> dobija pitanje za dva suseda: da li pripadaju istoj grupi? Gde je odgovor ne, tu seče. Rezultat su isečci polaznog teksta, bez prepisivanja.</p>
        <pre>1 1 1 2 2 1   →   [1 1 1]  [2 2]  [1]
                    31       22      11</pre>
        <p>Poslednja grupa se dobija sama. U petljama koje se pišu ručno se baš ona najčešće zaboravi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1,3ⁿ).</b> Svaki član je u proseku oko 30 % duži od prethodnog. Tačan broj je 1,303577…, i zove se Konvejeva konstanta, po matematičaru Džonu Konveju. Dužine rastu ovako:</p>
        <table><thead><tr><th>n</th><th>cifara</th></tr></thead><tbody><tr><td>5</td><td>6</td></tr><tr><td>10</td><td>20</td></tr><tr><td>20</td><td>302</td></tr><tr><td>30</td><td>4.462</td></tr></tbody></table>
        <p>Pošto svaki član raste za isti deo, zbir dužina svih članova je tek oko 4,3 puta veći od poslednjeg. Zato ponavljanje kroz sve članove ne menja složenost.</p>
        <p><b>Memorija, O(1,3ⁿ).</b> Istovremeno žive najviše prethodni i novi član, uz n malih poziva na steku.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>run[0]</code> uvek postoji, jer <code>chunk_by</code> ne vraća prazne grupe.</li>
        <li><code>run.len()</code> se u <code>format!</code> ispisuje kao broj, a <code>run[0]</code> je bajt, pa bi bez <code>char::from</code> ispisao 49 umesto 1.</li>
        <li><code>collect()</code> ume da spoji iterator tekstova u jedan <code>String</code>.</li>
        <li><code>term(n - 1)</code> vraća tekst kome niko nije dao ime. On živi do kraja celog izraza, dovoljno dugo da ga isečci koriste.</li></ul>`],
      ["Gde je višak posla", `
        <p>Za trideseti član se napravi skoro deset hiljada malih tekstova od po dve cifre. Svaki traži memoriju, i odmah je vraća. Sledeće rešenje iste dve cifre dopisuje pravo na kraj novog člana.</p>`],
    ],
  };

  // ---------- 2. dva niza ----------
  const CELL = 48, CGAP = 6, colX = (i) => 24 + i * (CELL + CGAP);
  const buffers = {
    id: "dva_niza", tab: "2. Dva niza", name: "Dva niza", file: "two_buffers", best: true, technique: ["Grouping consecutive runs"], title: "Jedan niz se čita, u drugi se piše", height: 330,
    time: "O(1,3ⁿ)", space: "O(1,3ⁿ)",
    lead: "Član po član, u petlji. Grupa se nalazi tako što se desna granica pomera dok traje ista cifra. Kad je novi član gotov, nizovi menjaju uloge, pa se memorija koristi ponovo.",
    pro: "Nova memorija se traži samo kad član prvi put preraste niz u koji se piše", con: "Granice grupe se vode ručno",
    why: [["Prednost", "Svaka grupa košta samo svoje čitanje i dva upisa."], ["Zamka", "Uslov <code>end &lt; term.len()</code> mora da stoji pre čitanja, inače poslednja grupa izlazi iz niza."]],
    frames({ n }) {
      const f = []; let term = "1", next = "";
      const snap = (o) => f.push({ term, next, ...o });
      snap({ k: 1, hl: ["term.push(b'1')"], say: "Prvi član je u nizu <code>term</code>. Niz <code>next</code> je prazan, i u njemu će nastajati sledeći član." });
      for (let k = 2; k <= n; k++) {
        next = "";
        for (const r of runsOf(term)) {
          const len = r.to - r.from; next += `${len}${r.digit}`;
          snap({ k, start: r.from, end: r.to, hl: k === 2 ? ["next.push(b'0' + (end - start) as u8)"] : ["while end < term.len() && term[end] == digit"], text: `${len} × ${r.digit}  →  ${len}${r.digit}`, say: `${k === 2 ? "Grupa počinje na mestu <code>start</code>, a <code>end</code> ide udesno dok je cifra ista. " : ""}${r.to === term.length ? "Grupa ide do kraja člana" : `Na mestu ${r.to} je druga cifra, pa se grupa tu završava`}: ${spoken(len, r.digit)}. U novi član se upisuje ${len}, pa ${r.digit}.` });
        }
        [term, next] = [next, term];
        snap({ k, swapped: true, hl: ["std::mem::swap(&mut term, &mut next)"], say: `${k}. član je gotov: ${code(term)}. Nizovi menjaju uloge${k < n ? ". Stari član će biti obrisan, ali njegova memorija ostaje za upisivanje sledećeg" : ""}.` });
      }
      snap({ done: true, answer: term, hl: ["String::from_utf8(term)"], say: `Tražen je član ${n}, pa je kraj. Niz bajtova se pretvara u tekst ${code(term)}, bez prepisivanja.` });
      return f;
    },
    draw(f) {
      const m = [counter(f.done ? "gotovo" : f.start != null ? `nastaje ${f.k}. član` : `${f.k}. član je gotov`), label("lt", 24, 70, "term"), label("ln", 24, 216, "next")];
      [...f.term].forEach((c, i) => m.push(mark.cell("a" + i, colX(i), 80, CELL, CELL, c, { sub: i, size: 21, state: f.done || f.swapped ? "found" : f.start == null ? "idle" : i >= f.start && i < f.end ? "active" : i < f.start ? "seen" : "idle" })));
      if (f.start != null) {
        m.push(mark.pointer("start", colX(f.start) + CELL / 2, 154, "start", { state: "active" }));
        if (f.end < f.term.length) m.push(mark.pointer("end", colX(f.end) + CELL / 2, 154, "end", { state: "compare" }));
      }
      if (f.swapped && f.next) m.push(label("old", 24, 318, "stari član"));
      [...f.next].forEach((c, i) => m.push(mark.cell("b" + i, colX(i), 226, CELL, CELL, c, { sub: i, size: 21, state: f.swapped || f.done ? "dim" : i >= f.next.length - 2 ? "found" : "seen" })));
      return f.start != null ? [...m, ...formula(312, f.text)] : m;
    },
    article: [
      ["Ideja", `
        <p>Za novi član je potreban samo prethodni. Zato su dovoljna dva niza: iz jednog se čita, u drugi se piše. Posle svakog člana zamene uloge.</p>`],
      ["Kako se nalazi grupa", `
        <p>Grupa počinje na mestu <code>start</code>. Granica <code>end</code> ide udesno dok postoji sledeća cifra i dok je ista. Kad stane, dužina je <code>end − start</code>, a nova grupa počinje tačno od <code>end</code>. Nijedno mesto se ne preskače i ne čita kao deo dve grupe. To je posebna vrsta <a href="../../concepts/dva-pokazivaca.html">dva pokazivača</a>.</p>
        <p>Poslednja grupa nema posebnu obradu. Spoljna petlja radi dok <code>start</code> ne stigne do kraja, a unutrašnja se sama zaustavi na kraju niza.</p>`],
      ["Zašto jedna cifra za dužinu", `
        <p><code>b'0' + dužina</code> daje tačnu cifru samo za dužine do 9. U ovom nizu su grupe najviše po tri, što je objašnjeno u sceni Zadatak. Za proizvoljan tekst bi to bila greška: deset istih cifara bi dalo znak <code>:</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1,3ⁿ).</b> Svaka cifra svakog člana se pročita jednom. Zbir dužina svih članova je srazmeran dužini poslednjeg.</p>
        <p><b>Memorija, O(1,3ⁿ).</b> Dva niza, od kojih je jedan rezultat.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/with-capacity.html">with_capacity</a> odmah zauzme mesto za 32 bajta. Bez toga bi niz kod prvih članova nekoliko puta tražio veći prostor, a tada je to najveći deo posla.</li>
        <li><code>next.clear()</code> postavlja dužinu na nulu, a zauzeta memorija ostaje. Sledeći upisi je koriste bez traženja nove.</li>
        <li><a href="../../concepts/mem-swap.html">std::mem::swap</a> menja samo adrese, dužine i kapacitete. Cifre se ne prepisuju.</li>
        <li>Radi se sa bajtovima, pa je pristup po mestu direktan. <code>String::from_utf8</code> na kraju samo proveri da je sadržaj ispravan tekst, i preuzme isti niz.</li></ul>`],
    ],
  };

  // ---------- 3. lanac brojača ----------
  const chain = {
    id: "lanac", tab: "3. Lanac brojača", name: "Lanac brojača", file: "chain", title: "Cifre teku kroz sve članove odjednom", height: 330,
    time: "O(1,3ⁿ)", space: "O(n)",
    lead: "Nijedan član se ne čuva ceo. Svaki ima jedan brojač, koji pamti samo cifru čija grupa traje i njenu dužinu. Kad se grupa završi, brojač je odmah izgovori sledećem.",
    pro: "Osim rezultata, pamti samo dva bajta po članu", con: "Svaka cifra prolazi kroz pozive funkcija, što je za duge članove sporije od petlje",
    why: [["Prednost", "Cifre rezultata mogu da se šalju dalje čim nastanu, bez čekanja na ceo prethodni član."], ["Zamka", "Na kraju svaki brojač drži još jednu nedovršenu grupu. One se zatvaraju redom, od prvog."]],
    frames({ n }) {
      const f = [], ch = Array.from({ length: n - 1 }, () => ["", 0]); let out = "";
      const snap = (o) => f.push({ n, ch: ch.map((c) => [...c]), out, ...o });
      snap({ hl: ["let mut chain = vec![(b'-', b'0'); n as usize - 1]"], say: n === 1 ? "Traži se prvi član, pa nema nijednog brojača. Početna cifra ide pravo u rezultat." : `Brojača ima ${n - 1}, za svaki član posle prvog po jedan. Svi su prazni. Sve počinje od jedne jedinice, koja je prvi član.` });
      const feed = (k, d) => {
        if (k === n - 1) { out += d; snap({ outNew: true, d, hl: ["out.push(char::from(digit))"], say: `Iza poslednjeg brojača je rezultat. Cifra ${d} se dopisuje: ${code(out)}.` }); return; }
        const [old, count] = ch[k];
        if (old === d) { ch[k][1]++; snap({ k, d, st: "active", hl: ["run.1 += 1"], say: `Brojač ${k + 1} dobija ${d}, istu cifru koju već broji. Sada ih ima ${ch[k][1]}, a grupa možda još traje, pa se dalje ne šalje ništa.` }); return; }
        ch[k] = [d, 1];
        if (!count) { snap({ k, d, st: "active", hl: ["std::mem::replace(run, (digit, b'1'))"], say: `Brojač ${k + 1} je bio prazan, pa cifra ${d} počinje njegovu prvu grupu.` }); return; }
        snap({ k, d, st: "compare", gone: [old, count], text: `izgovara ${count}${old}`, hl: ["feed(rest, count, out)"], say: `Brojač ${k + 1} dobija ${d}, a brojao je ${old}. Njegova grupa je gotova: ${spoken(count, old)}. Zato ${k === n - 2 ? "u rezultat" : `brojaču ${k + 2}`} šalje ${count}, pa ${old}, a sam počinje novu grupu.` });
        feed(k + 1, String(count)); feed(k + 1, old);
      };
      feed(0, "1");
      for (let i = 0; i < n - 1; i++) {
        const [d, c] = ch[i];
        snap({ k: i, st: "compare", closing: true, text: `izgovara ${c}${d}`, hl: ["let (digit, count) = chain[i]"], say: `${i === 0 ? "Ulaza više nema, ali brojači još drže nedovršene grupe. Zatvaraju se redom, od prvog. " : ""}Brojač ${i + 1} više neće dobiti ništa, pa izgovara poslednju grupu: ${spoken(c, d)}.` });
        ch[i] = ["", 0];
        feed(i + 1, String(c)); feed(i + 1, d);
      }
      snap({ done: true, answer: out, hl: ["for i in 0..chain.len()"], say: `Svi brojači su prazni, a u rezultatu je ${code(out)}. Nijedan prethodni član nikada nije bio zapisan ceo.` });
      return f;
    },
    draw(f) {
      const k = f.n - 1, step = 96, x = (i) => 30 + i * step, m = [counter(f.done ? "gotovo" : `brojača: ${k}`)];
      if (k) m.push(label("ld", 24, 62, "cifra, a ispod koliko ih je"));
      f.ch.forEach(([d, c], i) => {
        const st = f.done ? "dim" : i === f.k ? f.st : c ? "seen" : "ghost";
        m.push(mark.cell("d" + i, x(i), 78, 48, 48, d, { size: 21, state: st }), mark.cell("c" + i, x(i), 130, 48, 40, c || "", { sub: `brojač ${i + 1}`, size: 18, state: st }));
        if (i < k - 1) m.push(mark.link("a" + i, x(i) + 52, 102, x(i + 1) - 4, 102, { arrow: true, state: i === f.k && f.st === "compare" ? "compare" : "idle" }));
      });
      m.push(label("lo", 24, 240, "out"));
      [...f.out].forEach((c, i) => m.push(mark.cell("o" + i, colX(i), 250, CELL, CELL, c, { sub: i, size: 21, state: f.done || (f.outNew && i === f.out.length - 1) ? "found" : "seen" })));
      if (f.text) m.push(...formula(222, f.text));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Da bi se izgovorila jedna grupa, ne treba ceo prethodni član, nego samo cifra i njen broj. Zato svaki član može da ima po jedan brojač, a cifre da teku od jednog do drugog. Čim brojač završi grupu, dve cifre koje izgovori su ulaz za sledeći.</p>
        <p>Tako svih n članova nastaje <b>istovremeno</b>, svaki kasneći za prethodnim koliko traje jedna grupa.</p>`],
      ["Kako se zatvara kraj", `
        <p>Brojač zna da je grupa gotova tek kad stigne drugačija cifra. Posle poslednje cifre takva ne dolazi, pa se grupa mora zatvoriti ručno. Redosled je važan: zatvaranje prvog brojača šalje dve cifre drugom, i tek tada je drugi dobio sve što će ikada dobiti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1,3ⁿ).</b> Svaka cifra svakog člana je jedan poziv funkcije <code>feed</code>. To je isti broj koraka kao kod dva niza, ali je korak skuplji.</p>
        <p><b>Memorija, O(n).</b> Dva bajta po brojaču i najviše n poziva u dubinu, ne računajući rezultat. Za n = 30 to je 58 bajtova za brojače, umesto niza od nekoliko hiljada.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>split_first_mut</code> deli isečak na prvi element i ostatak, i oba daje za izmenu. Za prazan isečak vraća <code>None</code>, a to je baš znak da je cifra stigla do rezultata.</li>
        <li><code>std::mem::replace</code> upisuje novu vrednost i vraća staru, u jednom koraku.</li>
        <li>Početno stanje <code>(b'-', b'0')</code> je cifra koje nema među ulazima. Zato prva cifra uvek počinje novu grupu, a broj nula kaže da pre nje nije bilo ničega.</li>
        <li>Broj se vodi kao znak, <code>b'1'</code>, <code>b'2'</code>, <code>b'3'</code>, pa se šalje dalje bez pretvaranja.</li></ul>`],
      ["Kada se ovo isplati", `
        <p>Kad je rezultat predugačak da bi se čuvao, a treba samo da se pročita od početka do kraja, na primer da se upiše u fajl ili prebroji. Tada ni <code>out</code> ne mora da postoji. Ovde se rezultat ionako vraća ceo, pa je ušteda najviše polovina.</p>`],
    ],
  };

  LC.start({
    number: 38, title: "Count and Say", difficulty: "Srednje", url: "https://leetcode.com/problems/count-and-say/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: opis niza ciframa nema primenu",
      summary: "Svaki član niza opisuje prethodni: koliko istih cifara zaredom, pa koja cifra.",
      topics: ["Strings", "Recursion"],
      techniques: ["Grouping consecutive runs", "Simulation", "Recursion", "Two pointers"],
      structures: ["String", "Vec"],
      rust: ["chunk_by", "as_bytes", "mem::swap", "with_capacity", "let else"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [
        { label: "Grupe od tri i dve", values: { n: "6" } },
        { label: "LeetCode 1", values: { n: "4" } },
        { label: "LeetCode 2", values: { n: "1" } },
        { label: "Osmi član", values: { n: "8" } },
      ],
      parse(v) {
        const t = v.n.trim();
        if (!/^\d+$/.test(t) || +t < 1 || +t > 8) throw new Error("n: za prikaz treba ceo broj od 1 do 8.");
        return { n: +t };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 8) }),
      /** Nezavisno od scena: unazad, svaki par „koliko, šta“ se razmota do prvog člana.
       *  Dva susedna para ne smeju da imaju istu cifru, jer bi to bila jedna grupa. */
      valid({ n }, ans) {
        let t = ans;
        for (let k = n; k > 1; k--) {
          const pairs = t.match(/../g) ?? [];
          if (t.length % 2 || pairs.some((p, i) => i && pairs[i - 1][1] === p[1])) return false;
          t = pairs.map((p) => p[1].repeat(+p[0])).join("");
        }
        return t === "1";
      },
    },
    scenes: [task, recursive, buffers, chain],
    compare: {
      nLabel: "redni broj člana",
      layouts: [["all", "n-ti član"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje je u posebnom procesu, da raspored memorije jednog rešenja ne utiče na drugo. Ulaz je samo n, pa rasporeda nema više. Zadatak dozvoljava n do 30.",
      verdictTitle: "Izabrano: dva niza",
      verdict(bench, num) {
        const at = (n) => bench.all.find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), one = (v) => num(Math.round(v * 10) / 10), a = at(30), b = at(1);
        return `<p>Sva tri rešenja imaju istu složenost, jer svako mora da prođe kroz sve članove. Odlučuje koliko košta jedna grupa. Za n = 30, najveće dozvoljeno, dva niza traju ${us(a.two_buffers)} µs.</p>
        <ul><li><b>Zašto ne rekurzija:</b> za svaku grupu pravi mali tekst, pa traje ${us(a.recursive)} µs, dakle ${one(a.recursive / a.two_buffers)} puta duže. I to je manje od milisekunde, pa za ovaj zadatak sasvim dovoljno.</li>
        <li><b>Zašto ne lanac brojača:</b> traži najmanje memorije, ali za n = 30 traje ${us(a.chain)} µs, ${one(a.chain / a.two_buffers)} puta duže. Za n = 10 je odnos ${one(at(10).chain / at(10).two_buffers)} prema 1.</li>
        <li><b>Gde izabrano ne pobeđuje:</b> za n = 1 nema šta da se računa, i rekurzija samo vrati gotov tekst za ${one(b.recursive)} ns, prema ${one(b.two_buffers)} ns kod dva niza.</li></ul>`;
      },
      article: [
        ["Ista složenost, različita cena grupe", `
          <p>Sva rešenja pročitaju isti broj cifara i nađu iste grupe. Razlikuju se po tome šta urade kad grupu nađu:</p>
          <ul><li><b>Rekurzija</b> zauzme memoriju, upiše dve cifre, prepiše ih u novi član i oslobodi memoriju.</li>
          <li><b>Dva niza</b> dopišu dva bajta na kraj niza koji već postoji.</li>
          <li><b>Lanac</b> pozove funkciju dva puta, a ona možda još dva puta, i tako u dubinu.</li></ul>
          <p>Nije kriva sama rekurzija: ona se pozove svega 30 puta. Krivo je traženje memorije za svaku grupu. Kad bi se u njoj cifre dopisivale sa <code>push</code>, te cene ne bi bilo.</p>`],
        ["Kako čitati dijagram", `
          <p>Vodoravno je n, a ne dužina teksta. Između n = 20 i n = 30 se dužina poveća oko petnaest puta, pa toliko otprilike raste i vreme.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Ovaj zadatak:</b> dva niza, ili rekurzija kad je kratak kod važniji od brzine.</li>
          <li><b>Rezultat se ne čuva, nego odmah troši:</b> lanac brojača.</li>
          <li><b>Grupe treba samo obići:</b> <a href="../../concepts/chunk-by.html">chunk_by</a> u običnoj petlji. Čita se lakše od ručnih granica.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gotova tabela.</b> Zadatak ima samo 30 mogućih ulaza, pa svi odgovori mogu unapred da se upišu u program. Najbrže je, ali to nije rešenje, nego prepisan rezultat.</li>
          <li><b>Konvejevi elementi.</b> Posle nekoliko koraka se svaki član deli na delove koji dalje rastu nezavisno, a različitih ima samo 92. Iz toga se dužina n-tog člana računa i za ogromno n. Za sam tekst nema dobitka, a tabela od 92 reda je duža od svih rešenja zajedno.</li>
          <li><b>Regularni izraz.</b> Grupe se u nekim jezicima nalaze izrazom <code>(.)\\1*</code>. Standardna biblioteka Rusta nema regularne izraze.</li>
          <li><b>Petlja sa <code>chunk_by</code>.</b> Ista je ideja kao dva niza, samo grupe nalazi gotova metoda.</li></ul>`],
      ],
    },
  });
})();
