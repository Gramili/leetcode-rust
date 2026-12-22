// Add Digits: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const MAX = 2 ** 31 - 1;

  // ---------- račun ----------
  const digits = (n) => [...String(n)].map(Number);
  const total = (n) => digits(n).reduce((a, b) => a + b, 0);
  const sumText = (n) => `${digits(n).join(" + ")} = ${total(n)}`;
  /** Svi brojevi od početnog do jedne cifre. */
  const chain = (n) => { const all = [n]; while (all.at(-1) > 9) all.push(total(all.at(-1))); return all; };
  const rounds = (k) => `${k} ${plural(k, "krug", "kruga", "krugova")}`;

  // ---------- crtanje ----------
  const CW = 68;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const X = (i, n) => (W - n * CW) / 2 + i * CW;
  const fit = (t, w, top = 20) => Math.min(top, Math.floor(((w - 8) / (String(t).length * 0.6)) * 2) / 2);
  const row = (key, y, name, values, look) => [
    label(key + "l", X(0, values.length), y - 9, name, values.length < 4 ? { anchor: "end", x: X(0, values.length) - 10, y: y + 25 } : {}),
    ...values.map((v, i) => mark.cell(key + i, X(i, values.length), y, CW - 4, 38, v, { size: fit(v, CW - 4), state: look(i) }))];
  /** Lanac brojeva sa strelicama: od polaznog do poslednjeg do sada nađenog. */
  const track = (y, all, last) => {
    const w = 116, gap = 44, n = all.length, x = (i) => (W - n * w - (n - 1) * gap) / 2 + i * (w + gap), m = [];
    all.forEach((v, i) => {
      m.push(mark.cell("t" + i, x(i), y, w, 38, i <= last ? v : "", { size: 17, state: i > last ? "ghost" : v < 10 ? "found" : i === last ? "active" : "seen" }));
      if (i) m.push(mark.link("tl" + i, x(i - 1) + w + 4, y + 19, x(i) - 5, y + 19, { arrow: true, state: i <= last ? "seen" : "dim" }));
    });
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Devetke nestanu, a cifre ostanu", height: 330,
    lead: "Cifre broja se saberu. Ako zbir ima više cifara, saberu se i one, i tako dok ne ostane jedna. Koja?",
    frames({ num }) {
      const all = chain(num), last = all.at(-1), f = [], k = all.length - 1;
      f.push({ last: 0, say: `Polazni broj je ${code(num)}. ${num < 10 ? "On već ima jednu cifru, pa nema šta da se sabira." : `Ima ${digits(num).length} ${plural(digits(num).length, "cifru", "cifre", "cifara")}, a treba da ostane jedna.`}` });
      for (let i = 1; i <= k; i++) f.push({ last: i, say: `${i === 1 ? "Prvi krug" : i === 2 ? "Drugi krug" : "Treći krug"}: ${sumText(all[i - 1])}. ${all[i] < 10 ? "To je jedna cifra, i postupak se završava." : "Opet više od jedne cifre, pa se nastavlja."}` });
      if (num > 9) {
        const lost = num - total(num);
        f.push({ split: true, say: `Šta se u jednom krugu zapravo izgubi? Cifra na mestu hiljada vredi 1.000 puta više od same sebe, a 1.000 je 999 + 1. Zato se svaka cifra može podeliti na deo od samih devetki i na <b>samu cifru</b>. Sabiranje cifara odbaci prvi deo. Ovde je to ${fmt(lost)} = 9 · ${fmt(lost / 9)}.` });
        f.push({ split: true, rest: true, say: `Izgubljeni deo je uvek deljiv sa 9, pa se <b>ostatak pri deljenju sa 9 ne menja</b> ni u jednom krugu: ${all.map((v) => `${v} % 9 = ${v % 9}`).join(", ")}.` });
      }
      f.push({ last: k, done: true, answer: last, say: num === 0 ? "Odgovor je <b>0</b>. Nula je jedini broj kome je odgovor nula: zbir cifara svakog drugog je bar 1." : `Odgovor je <b>${last}</b>. ${last === 9 ? "Ostatak pri deljenju sa 9 je nula, a cifre sa tim ostatkom su samo 0 i 9. Nula ne može da nastane iz broja koji nije nula, dakle 9." : `Jedina cifra sa ostatkom ${last % 9} pri deljenju sa 9 je baš ${last}. Do nje može da se dođe i bez ijednog sabiranja cifara.`}` });
      return f;
    },
    draw(f, { num }) {
      const d = digits(num), n = d.length, place = (i) => 10 ** (n - 1 - i);
      if (f.split) {
        const m = [...row("v", 44, "koliko cifra vredi na svom mestu", d.map((v, i) => v * place(i)), () => "idle"),
          ...row("z", 124, "deo od devetki, deljiv sa 9", d.map((v, i) => v * (place(i) - 1)), () => "dim"),
          ...row("d", 204, "sama cifra", d, () => "active")];
        m.push(center("s", 280, sumText(num), 17));
        if (f.rest) m.push(center("r", 312, `${num} i ${total(num)} imaju isti ostatak pri deljenju sa 9`, 15));
        return m;
      }
      const all = chain(num), now = f.last === 0 ? num : all[f.last - 1], dd = digits(now);
      return [...row("d", 50, "cifre", dd, () => (f.done ? "seen" : f.last ? "compare" : "idle")),
        center("s", 126, f.last ? sumText(now) : now < 10 ? "jedna cifra" : "?", 17),
        label("tn", W / 2, 180, "brojevi po krugovima", { anchor: "middle" }), ...track(194, all, f.last),
        ...(f.done ? [center("a", 280, `odgovor: ${all.at(-1)}`, 20)] : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code(38)} je 3 + 8 = 11, pa 1 + 1 = 2. Odgovor je 2. Za ${code(0)} je odgovor 0, jer je to već jedna cifra. Broj koji ostane na kraju se zove ${concept("digitalni-koren", "digitalni koren")}.</p>`],
      ["Ključno zapažanje", `
        <p>Broj 352 je 3 · 100 + 5 · 10 + 2. Pošto je 100 = 99 + 1 i 10 = 9 + 1, isti broj je i</p>
        <pre>352 = (3 · 99 + 5 · 9) + (3 + 5 + 2)</pre>
        <p>U drugoj zagradi je zbir cifara, a prva je deljiva sa 9. Broj i zbir njegovih cifara se zato razlikuju za umnožak broja 9, dakle imaju isti ostatak. To važi u svakom krugu, pa i za poslednju cifru.</p>`],
      ["Od ostatka do cifre", `
        <p>Ostaci pri deljenju sa 9 su od 0 do 8, a cifara ima deset. Ostaci od 1 do 8 određuju cifru potpuno. Ostatak 0 imaju dve, 0 i 9. Nula se dobija samo od nule, jer broj veći od nule ima bar jednu cifru različitu od nule. Svaki drugi broj deljiv sa 9 zato daje 9.</p>`],
      ["Koliko krugova može da bude", `
        <p>Najviše tri. Od svih brojeva do 2.147.483.647 najveći zbir cifara ima 1.999.999.999, i to 82. Od brojeva do 82 najveći zbir ima 79, dakle 16. Od brojeva do 16 je to 9, a to je već jedna cifra.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Broj je od 0 do 2<sup>31</sup> − 1, dakle nikad negativan.</li>
        <li>Dodatno pitanje traži rešenje <b>bez petlje i bez rekurzije</b>, u O(1).</li></ul>`],
    ],
  };

  // ---------- 1. simulacija ----------
  const simulation = {
    id: "simulacija", tab: "1. Simulacija", name: "Simulacija", file: "simulation", technique: ["Digit by digit", "Simulation"], title: "Saberi cifre, pa opet", height: 300,
    time: "O(log n)", space: "O(1)",
    lead: "Dve petlje, jedna u drugoj. Unutrašnja skida cifru po cifru i sabira ih, a spoljašnja to ponavlja dok broj ima više od jedne cifre.",
    pro: "Doslovno ono što piše u zadatku; radi i kad pravilo nije baš zbir", con: "Za svaku cifru po jedno deljenje, i više krugova",
    why: [["Prednost", "Kad bi se sabirali kvadrati cifara, formula ne bi postojala, a ovaj oblik bi radio."], ["Mana", "Najsporije od tri rešenja čim broj ima više od jedne cifre."]],
    frames({ num }) {
      const f = [], all = chain(num);
      f.push({ last: 0, now: num, taken: 0, sum: null, hl: ["while num > 9 {"], say: num < 10 ? `Broj ${num} nije veći od 9, pa se u petlju i ne ulazi.` : `Broj ${code(num)} je veći od 9, dakle ima bar dve cifre. Kreće prvi krug.` });
      for (let i = 1; i < all.length; i++) {
        const now = all[i - 1], d = digits(now).reverse();
        let sum = 0;
        d.forEach((v, k) => {
          sum += v;
          const rest = Math.floor(now / 10 ** (k + 1));
          f.push({ last: i - 1, now, taken: k + 1, sum, hl: ["sum += num % 10;", "num /= 10;"], say: i === 1 && k === 0 ? `Ostatak pri deljenju sa 10 je poslednja cifra, ${v}. Celobrojno deljenje sa 10 je skine, i ostane ${rest}.` : k === d.length - 1 ? `Poslednja preostala cifra je ${v}, i zbir je ${sum}. Od broja je ostala nula, pa unutrašnja petlja staje.` : `Cifra ${v}, zbir je ${sum}. Ostaje ${rest}.` });
        });
        f.push({ last: i, now, taken: d.length, sum, hl: ["num = sum;"], say: all[i] > 9 ? `Zbir ${all[i]} postaje novi broj. I on je veći od 9, pa ide još jedan krug.` : `Zbir ${all[i]} postaje novi broj. Nije veći od 9, i spoljašnja petlja se završava.` });
      }
      const steps = all.slice(0, -1).reduce((s, v) => s + digits(v).length, 0), k = all.length - 1;
      f.push({ last: k, now: all.at(-1), taken: 0, sum: null, done: true, answer: all.at(-1), hl: ["pub fn add_digits"], say: k ? `Odgovor je <b>${all.at(-1)}</b>, posle ${rounds(k)} i ${steps} ${plural(steps, "skinute cifre", "skinute cifre", "skinutih cifara")}.` : `Odgovor je <b>${num}</b>, bez ijednog koraka.` });
      return f;
    },
    draw(f, { num }) {
      const all = chain(num), d = digits(f.now), n = d.length;
      return [...row("d", 44, "num, cifra po cifra", d, (i) => (f.done ? "found" : i === n - f.taken ? "active" : i > n - f.taken ? "ghost" : "idle")),
        center("s", 128, f.sum == null ? (f.done ? "gotovo" : "num > 9 ?") : `sum = ${f.sum}`),
        label("tn", W / 2, 186, "brojevi po krugovima", { anchor: "middle" }), ...track(200, all, f.last)];
    },
    article: [
      ["Ideja", `
        <p>${concept("cifra-po-cifra", "Cifra po cifra")}: <code>num % 10</code> je poslednja cifra, a <code>num / 10</code> je broj bez nje. Unutrašnja petlja sabere sve cifre, i njen zbir je ulaz za sledeći krug.</p>`],
      ["Zašto se završava", `
        <p>Zbir cifara broja većeg od 9 je uvek manji od njega: svaka cifra osim poslednje se uzima po manjoj vrednosti nego što je vredela na svom mestu. Broj zato u svakom krugu strogo opada, i mora da stigne do jedne cifre.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n):</b> prvi krug ima onoliko koraka koliko broj ima cifara, najviše deset. Sledeći imaju po dve cifre. Najviše je tako 10 + 2 + 2 = 14 deljenja. <b>Memorija, O(1).</b></p>`],
      ["Zamka: zaboravljen početni zbir", `
        <p><code>sum</code> mora da se vrati na nulu na početku svakog kruga, pa je zato napisan unutar spoljašnje petlje. Iznad nje bi se zbirovi krugova sabirali, i petlja nikad ne bi stala: posle svakog kruga bi bio samo veći.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let mut num = num;</code> pravi promenljivu kopiju parametra. Isto se postiže i sa <code>mut num: i32</code> u potpisu.</li>
        <li>Deljenje sa stalnih 10 prevodilac zameni množenjem i pomeranjem, pa cifra košta oko dve nanosekunde, a ne pravo deljenje.</li></ul>`],
    ],
  };

  // ---------- 2. jedan prolaz ----------
  const onePass = {
    id: "jedan_prolaz", tab: "2. Jedan prolaz", name: "Jedan prolaz", file: "one_pass", technique: ["Digit by digit", "Digital root"], title: "Baci devetku čim se pojavi", height: 300,
    time: "O(log n)", space: "O(1)",
    lead: "Zbir ne mora da naraste pa da se tek onda sabiraju njegove cifre. Čim pređe 9, oduzme mu se 9, i on je opet jedna cifra.",
    pro: "Svaka cifra se pročita jednom; radi i za broj koji ne staje ni u jedan tip", con: "Ipak po jedno deljenje za svaku cifru",
    why: [["Prednost", "Broj zadat kao tekst od hiljadu cifara, ili cifre koje stižu jedna po jedna, nisu nikakav problem."], ["Mana", "Kad broj već staje u i32, formula je kraća i brža."]],
    frames({ num }) {
      const f = [], d = digits(num).reverse();
      let root = 0, told = false, nine = false;
      f.push({ taken: 0, root, hl: ["let (mut rest, mut root) = (num, 0);"], say: `Dva broja: ${code("rest")} su cifre koje još nisu pročitane, a ${code("root")} je odgovor za one koje jesu. Na početku nije pročitano ništa.` });
      if (num) d.forEach((v, k) => {
        const raw = root + v, was = root;
        root = raw > 9 ? raw - 9 : raw;
        const base = { taken: k + 1, was, digit: v };
        if (raw > 9 && !told) {
          told = true;
          f.push({ ...base, root: raw, over: true, hl: ["root += rest % 10;"], say: `Cifra ${v}: ${was} + ${v} = ${raw}. To su dve cifre, a treba da ostane jedna.` });
          f.push({ ...base, root, raw, hl: ["root -= 9;"], say: `Broj između 10 i 18 ima cifre 1 i ${raw - 10}, a njihov zbir je ${raw - 9}, tačno za 9 manji od ${raw}. Oduzimanje devetke je zato isto što i sabiranje cifara.${v === 9 ? ` Cifra 9 ništa nije promenila.` : ""}` });
          if (v === 9) nine = true;
        } else f.push({ ...base, root, raw: raw > 9 ? raw : null, hl: raw > 9 ? ["root += rest % 10;", "root -= 9;"] : ["root += rest % 10;"], say: raw > 9 ? `Cifra ${v}: ${was} + ${v} = ${raw}, manje 9 je ${root}.${v === 9 && !nine ? (nine = true, " <b>Cifra 9 ne menja ništa</b>: koliko doda, toliko se odmah i oduzme.") : ""}` : k === 0 ? `Poslednja cifra je ${v}. Za broj od jedne cifre je odgovor ona sama.` : `Cifra ${v}: ${was} + ${v} = ${root}, i dalje jedna cifra.` });
      });
      f.push({ taken: num ? d.length : 0, root, done: true, answer: root, hl: ["pub fn add_digits"], say: num ? `Odgovor je <b>${root}</b>. ${plural(d.length, "Pročitana je", "Pročitane su", "Pročitano je")} ${d.length} ${plural(d.length, "cifra", "cifre", "cifara")}, svaka jednom, i drugog kruga nema.` : "Broj 0 nema šta da da petlji, pa odgovor ostaje <b>0</b>." });
      return f;
    },
    draw(f, { num }) {
      const d = digits(num), n = d.length;
      const how = f.done ? "odgovor" : f.digit == null ? "još ništa nije pročitano" : f.over ? `${f.was} + ${f.digit} = ${f.root}, više od 9` : f.raw ? `${f.was} + ${f.digit} − 9 = ${f.root}` : `${f.was} + ${f.digit} = ${f.root}`;
      return [...row("d", 44, "num, zdesna nalevo", d, (i) => (f.done ? "seen" : i === n - f.taken ? "active" : i > n - f.taken ? "ghost" : "idle")),
        label("rl", W / 2, 144, "root", { anchor: "middle" }), mark.cell("root", W / 2 - 50, 154, 100, 54, f.root, { size: 26, state: f.done ? "found" : f.over ? "compare" : "active" }), center("h", 250, how)];
    },
    article: [
      ["Ideja", `
        <p>Posle svake cifre <code>root</code> je digitalni koren dosad pročitanog dela broja. Nova cifra se doda, i ako zbir ima dve cifre, odmah se svede na jednu. Zbir prethodne vrednosti i cifre je najviše 9 + 9 = 18, pa je jedno oduzimanje dovoljno.</p>`],
      ["Zašto oduzimanje devetke", `
        <p>Broj 10 + c ima cifre 1 i c. Njihov zbir je 1 + c, dakle za 9 manji. Ne sabira se ništa novo: to je isti korak kao u simulaciji, samo napravljen odmah.</p>`],
      ["Red čitanja nije važan", `
        <p>Sabiranje može da ide bilo kojim redom. Ovde se cifre skidaju zdesna jer ih deljenje sa 10 tako daje. Kad broj stiže kao tekst, čita se sleva, i rezultat je isti. Zato ovo radi i za tok čiji kraj još nije stigao: u svakom trenutku se zna odgovor za ono što je pročitano.</p>`],
      ["Zamka: granica", `
        <p>Uslov je <code>root &gt; 9</code>, a ne <code>&gt;= 9</code>. Sa drugim bi 9 postalo 0, i za 18 ili 99 bi odgovor bio 0 umesto 9. To je ista razlika između ostatka i odgovora koju i formula mora da reši.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n):</b> jedan korak za svaku cifru. <b>Memorija, O(1).</b> Od simulacije je manji samo za dodatne krugove, a oni su kratki. Zato je kod dugačkih brojeva razlika mala, a kod dvocifrenih najveća: tu je drugi krug dugačak koliko i prvi.</p>`],
      ["Detalji u Rustu", `
        <p><code>let (mut rest, mut root) = (num, 0);</code> uvodi dve promenljive odjednom. Reč <code>mut</code> se piše uz svaku posebno.</p>`],
    ],
  };

  // ---------- 3. formula ----------
  const CX = W / 2, CY = 176, RR = 112;
  const formula = {
    id: "formula", tab: "3. Formula", name: "Formula", file: "formula", best: true, technique: ["Digital root"], title: "Krug od devet mesta", height: 380,
    time: "O(1)", space: "O(1)",
    lead: "Odgovori se redom ponavljaju: 1, 2, …, 9, pa opet 1. Treba samo naći mesto broja u tom krugu, a to je jedan ostatak pri deljenju.",
    pro: "Jedan izraz, isto vreme za svaki broj; najbrže u merenju", con: "Bez obrazloženja se ne vidi zašto radi",
    why: [["Zašto je izabrano", "Bez petlje, kako i traži dodatno pitanje, i najmanje vreme na svakoj dužini broja."], ["Kada ne", "Kad broj stiže kao dugačak tekst: tada je bolji jedan prolaz."]],
    frames({ num }) {
      const f = [], hl = ["1 + (num - 1) % 9"];
      f.push({ hl, say: "Dodaj broju 1, i njegov odgovor se pomeri na sledeće mesto: 1, 2, 3, i tako do 9, a posle 9 opet dolazi 1. Mesta čine krug. Nula je van njega, jer se u nju nikad ne vraća." });
      if (num === 0) {
        f.push({ hl, calc: "(0 − 1) % 9 = −1", say: "Broj 0 je korak pre jedinice. U Rustu ostatak zadržava znak broja koji se deli, pa je −1 % 9 jednako −1, a ne 8." });
        f.push({ hl, calc: "1 + (−1) = 0", done: true, answer: 0, say: "Jedan plus minus jedan je <b>0</b>. Tačno je i bez posebnog uslova za nulu." });
        return f;
      }
      const s = num - 1, q = Math.floor(s / 9), r = s % 9, root = r + 1;
      f.push({ hl, at: 0, calc: `num − 1 = ${s}`, say: `Broj 1 stoji na mestu 1. Do broja ${code(num)} ima ${fmt(s)} ${plural(s, "korak", "koraka", "koraka")} ukrug, i zato se prvo oduzima 1.` });
      f.push({ hl, at: 0, calc: `${s} = ${q} · 9 + ${r}`, say: q ? `Svakih devet koraka je pun krug i vraća na isto mesto. Punih krugova je ${fmt(q)}, i oni ništa ne menjaju. ${r ? `Ostaje još ${r} ${plural(r, "korak", "koraka", "koraka")}.` : "Ne ostaje ništa."}` : `To je manje od punog kruga, pa ostatak pri deljenju sa 9 ne menja ništa: ${r}.` });
      f.push({ hl, at: r, walked: r, calc: `${s} % 9 = ${r}`, say: r ? `Od mesta 1 za ${r} ${plural(r, "mesto", "mesta", "mesta")} dalje stiže se na ${root}.` : "Bez ijednog preostalog koraka se ostaje na mestu 1." });
      f.push({ hl, at: r, walked: r, done: true, calc: `1 + ${r} = ${root}`, answer: root, say: `Dodavanje jedinice pretvara broj koraka u broj mesta: odgovor je <b>${root}</b>.${root === 9 ? " Običan ostatak bi dao 0, jer je broj deljiv sa 9. Zato se oduzima pre deljenja, a dodaje posle." : ""}` });
      return f;
    },
    draw(f) {
      const m = [];
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 9;
        m.push(mark.cell("p" + (i + 1), CX + RR * Math.cos(a) - 24, CY + RR * Math.sin(a) - 19, 48, 38, i + 1, { size: 18, state: i === f.at ? (f.done ? "found" : "active") : f.walked != null && i < f.walked ? "seen" : "idle" }));
      }
      m.push(mark.cell("p0", 120, CY - 19, 48, 38, 0, { size: 18, state: f.answer === 0 ? "found" : "ghost" }), label("zl", 144, CY + 42, "samo za broj 0", { anchor: "middle", size: 13 }));
      m.push(label("in", CX, CY + 5, "posle 9 opet 1", { anchor: "middle" }));
      if (f.calc) m.push(center("c", 350, f.calc, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Broj i njegov odgovor imaju isti ostatak pri deljenju sa 9 (dokaz je u sceni „Zadatak“). Uzastopni brojevi zato daju odgovore koji se vrte ukrug, sa devet mesta. To je ${concept("modularna-aritmetika", "modularna aritmetika")}, samo što mesta nisu označena od 0 do 8, nego od 1 do 9.</p>`],
      ["Zašto minus jedan, pa plus jedan", `
        <p><code>num % 9</code> daje 0 za 9, 18 i 27, a treba 9. Ostali su tačni. Ako se pre deljenja oduzme 1, umnošci devetke padnu na 8, a posle dodavanja jedinice na 9. Brojevi 1, 10 i 19 padnu na 0, pa na 1. Svako mesto je pogođeno, bez ijednog uslova.</p>
        <p>Isti potez rešava svako brojanje ukrug koje počinje od jedinice, na primer dane u nedelji ili redni broj u smeni.</p>`],
      ["Šta je sa nulom", `
        <p>Za nulu se računa <code>1 + (-1) % 9</code>. Rust, kao i C i Java, ostatku daje znak deljenika, pa je to 1 + (−1) = 0. Baš onoliko koliko treba.</p>
        <p>To je sreća koja zavisi od jezika. U Pythonu je −1 % 9 jednako 8, i ista formula za nulu daje 9. Isto bi se dobilo i sa <code>rem_euclid</code>, koji nikad nije negativan; vidi ${concept("div-euclid", "div_euclid")}. A sa tipom bez znaka <code>0 - 1</code> prekida program.</p>`],
      ["Oblik sa uslovom", `
        <p>Isto se može napisati i ovako: ako je broj 0, vrati 0. Ako je deljiv sa 9, vrati 9. Inače vrati ostatak. To radi u svakom jeziku i za svaki tip, i lakše se čita bez objašnjenja.</p>`],
      ["Složenost", `
        <p><b>Vreme i memorija, O(1):</b> jedno oduzimanje, jedan ostatak, jedno sabiranje. Ni ostatak ne traži pravo deljenje, jer prevodilac deljenje sa stalnih 9 zameni množenjem.</p>`],
      ["Detalji u Rustu", `
        <p>Operator <code>%</code> ima prednost pred sabiranjem, pa <code>1 + (num - 1) % 9</code> znači 1 + ((num − 1) % 9). Zagrada oko <code>num - 1</code> je obavezna: bez nje bi se prvo računalo <code>1 % 9</code>.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 258, title: "Add Digits", difficulty: "Lako", url: "https://leetcode.com/problems/add-digits/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: digitalni koren se u programima ne traži; kontrolne cifre brojeva računa, knjiga i kartica imaju svoja pravila i gotove biblioteke",
      summary: "Sabiraj cifre broja dok ne ostane jedna; može i bez ijedne petlje.",
      topics: ["Math", "Modular arithmetic"],
      techniques: ["Digit by digit", "Digital root", "Simulation"],
      structures: ["Array"],
      rust: ["div_euclid"],
    },
    input: {
      fields: [{ id: "num", label: "broj", size: 14 }],
      presets: [
        { label: "Tri kruga", values: { num: "5978" } },
        { label: "LeetCode 1", values: { num: "38" } },
        { label: "LeetCode 2: nula", values: { num: "0" } },
        { label: "Zamka: deljiv sa 9", values: { num: "99" } },
        { label: "Najveći zbir cifara", values: { num: "1999999999" } },
        { label: "Najveći broj", values: { num: "2147483647" } },
      ],
      parse(q) {
        const t = q.num.trim();
        if (!/^\d{1,10}$/.test(t) || Number(t) > MAX) throw new Error("broj: ceo, od 0 do 2147483647.");
        return { num: Number(t) };
      },
      random(rnd) {
        const size = 1 + Math.floor(rnd() * 10);
        return { num: Math.min(MAX, Math.floor(rnd() * 10 ** size)) };
      },
      /** Nezavisno od scena: ostatak, uz dva posebna slučaja. */
      valid: ({ num }, ans) => ans === (num === 0 ? 0 : num % 9 === 0 ? 9 : num % 9),
    },
    scenes: [task, simulation, onePass, formula],
    compare: {
      nLabel: "broj cifara",
      race: [1, 3, 5, 10],
      layouts: [["mixed", "od 1 do n cifara, izmešano"], ["digits", "tačno n cifara"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki krug prolazi kroz 65.536 različitih brojeva. U vreme ulazi i sam poziv funkcije, oko jedne do dve nanosekunde, pa je razlika u samom računu i veća nego u tabeli.",
      verdictTitle: "Izabrano: formula",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), t = (v) => `${num(Math.round(v * 10) / 10)} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const m = at("mixed", 10), one = at("digits", 1), two = at("digits", 2), ten = at("digits", 10);
        const names = { simulation: "simulacija", one_pass: "jedan prolaz" }, kinds = { mixed: "izmešano", digits: "tačno toliko cifara" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.formula * 0.97).map((k) => `${names[k]}, ${kinds[l]}, ${r.n}: ${t(r[k])} prema ${t(r.formula)}`)));
        return `<p>Jedan izraz, ${t(m.formula)} za svaki broj, i jedino rešenje koje odgovara na dodatno pitanje „bez petlje“.</p>
        <ul><li><b>Zašto ne simulacija:</b> za brojeve od jedne do deset cifara, izmešano, traje ${t(m.simulation)}, ${x(m.simulation, m.formula)} puta duže.</li>
        <li><b>Zašto ne jedan prolaz:</b> na istim brojevima ${t(m.one_pass)}. Od simulacije najviše dobija kod dvocifrenih brojeva, ${t(two.one_pass)} prema ${t(two.simulation)}, a za deset cifara je ${t(ten.one_pass)} prema ${t(ten.simulation)}.</li>
        <li><b>Gde je razlika najmanja:</b> kod jedne cifre. Simulacija tada samo uporedi broj sa 9 i vrati ga: ${t(one.simulation)} prema ${t(one.formula)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj dužini."} Ne može se, međutim, upotrebiti kad broj ne staje u tip. Tada je na redu jedan prolaz kroz cifre.</li></ul>`;
      },
      article: [
        ["Tri rešenja, isto zapažanje", `
          <table><thead><tr><th>rešenje</th><th>kada se bacaju devetke</th><th>deljenja za deset cifara</th></tr></thead><tbody>
          <tr><td>simulacija</td><td>na kraju svakog kruga, sve odjednom</td><td>10 do 14 parova</td></tr>
          <tr><td>jedan prolaz</td><td>posle svake cifre</td><td>10 parova</td></tr>
          <tr><td>formula</td><td>odjednom, deljenjem</td><td>jedan ostatak</td></tr></tbody></table>
          <p>Par je ostatak i količnik pri deljenju sa 10.</p>`],
        ["Izbacivanje devetki", `
          <p>Pre računara se tako proveravalo množenje. Digitalni koren proizvoda mora da bude isti kao koren proizvoda dva korena. Za 38 · 47 = 1.786 je 2 · 2 = 4, a i 1 + 7 + 8 + 6 = 22 daje 4. Da je ispalo 1.796, koren bi bio 5, i greška bi se videla.</p>
          <p>Provera nije potpuna: zamena mesta dve cifre ne menja zbir, pa 1.768 prolazi. Zato kontrolne cifre u brojevima računa i knjiga koriste druge delioce ili različite težine po mestima. Više na stranici ${concept("digitalni-koren", "Digital root")}.</p>`],
        ["Druge osnove", `
          <p>Devet je ovde za jedan manje od deset. U osnovi b ulogu devetke igra b − 1: za heksadecimalne cifre je to 15, i odgovor je <code>1 + (num - 1) % 15</code>.</p>`],
        ["Kad formule nema", `
          <p>Dovoljna je mala izmena pravila, pa da ostatak više ne pomaže. Kad se sabiraju <b>kvadrati</b> cifara, kao u <a href="../leetcode_0202_happy_number/index.html">zadatku 202</a>, brojevi mogu i da se zavrte ukrug, i mora da se simulira.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija</b>, u kojoj funkcija zove samu sebe nad zbirom cifara. Ista simulacija, drugačije zapisana.</li>
          <li><b>Pretvaranje u tekst</b> i sabiranje znakova. Isti posao, uz zauzimanje memorije za svaki krug.</li>
          <li><b>Tri uslova umesto formule:</b> 0, deljiv sa 9, ostalo. Isti račun, i dobar izbor u jeziku gde ostatak negativnog broja nije negativan.</li></ul>`],
      ],
    },
  });
})();
