// Design Phone Directory: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const slab = (scene, t) => `<a href="../../data_structures/slab_generations/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 12, MAX_CALLS = 14, END = -1, TAKEN = -2;
  const minus = (v) => String(v).replace("-", "−");
  const list = (v) => v.join(", ");
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const CW = 52, CX = (i, n) => (W - n * CW) / 2 + 2 + i * CW;
  const reply = (v) => (v === null ? "" : typeof v === "boolean" ? String(v) : minus(v));
  /** Pozivi na vrhu, odgovori ispod njih. */
  const strip = (f, { calls }) => {
    const n = calls.length, at = f.done ? n : f.at ?? -1;
    return [label("cl", 12, 18, "pozivi, a ispod su odgovori"),
      ...calls.map(({ op, x }, i) => mark.cell("c" + i, CX(i, n), 26, CW - 4, 28, op === "get" ? "get" : `${op === "check" ? "chk" : "rel"} ${x}`, { size: 11, state: i === at ? "active" : i < at ? "seen" : "ghost" })),
      ...calls.map((_, i) => mark.cell("o" + i, CX(i, n), 58, CW - 4, 24, i < f.out.length ? reply(f.out[i]) || "–" : "", { size: 12, state: i >= f.out.length ? "ghost" : f.out[i] === -1 ? "compare" : i === at ? "found" : "idle" }))];
  };
  const NW = 58, X = (i, n) => (W - n * NW) / 2 + 3 + i * NW, mid = (i, n) => X(i, n) + (NW - 6) / 2;
  /** Red polja, po jedno za svaki broj; ispod je sam broj. */
  const row = (key, y, n, value, look) => range(n).map((i) => mark.cell(key + i, X(i, n), y, NW - 6, 34, value(i), { size: 13, sub: String(i), state: look(i) }));

  // ---------- zajednički tok ----------
  /**
   * Svako rešenje je { start, act }: `start(n)` pravi stanje, a `act(state, op, x)` ga menja i vraća { v, line, hl, say, look }.
   * `view(state)` daje sliku stanja za kadar.
   */
  function play(input, { first, start, act, view, last }) {
    const s = start(input.n), out = [], told = {}, f = [{ out: [], view: view(s, {}), line: "…", ...first(input.n) }];
    input.calls.forEach(({ op, x }, i) => {
      const r = act(s, op, x, told);
      out.push(r.v ?? null);
      f.push({ at: i, out: [...out], line: r.line, hl: r.hl, say: r.say, view: view(s, r.look ?? {}) });
    });
    f.push({ done: true, out, answer: out, line: "kraj", view: view(s, {}), ...last(s, input) });
    return f;
  }
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Izdaj slobodan, primi vraćen", height: 220,
    lead: "Imenik ima unapred zadat broj telefonskih brojeva: 0, 1, 2 i tako redom. Izdaje <b>bilo koji slobodan</b>, kaže da li je određeni slobodan, i prima vraćene nazad.",
    frames: (input) => play(input, {
      start: (n) => ({ n, free: range(n).map(() => true) }),
      first: (n) => ({ say: `Na početku su slobodni svi, od 0 do ${n - 1}. Zadatak ne kaže koji treba izdati, pa rešenja ne moraju da daju iste brojeve. Ovde se izdaje najmanji.` }),
      act(s, op, x, told) {
        const left = () => s.free.filter(Boolean).length;
        if (op === "get") {
          const v = s.free.indexOf(true);
          if (v < 0) return { v, line: "slobodnih nema", say: `Svi su izdati, pa je odgovor <b>−1</b>.${never(told, "none", " To nije greška: sledeći put može opet da uspe, ako neko u međuvremenu vrati broj.")}` };
          s.free[v] = false;
          return { v, look: { [v]: "found" }, line: `izdat je ${v}`, say: `Izdaje se ${v}. ${left() ? `Još ${plural(left(), "je slobodan", "su slobodna", "je slobodno")} ${left()}.` : "To je bio poslednji slobodan."}` };
        }
        if (op === "check") return { v: s.free[x], look: { [x]: "active" }, line: `${x} je ${s.free[x] ? "slobodan" : "izdat"}`, say: `Pita se za ${x}: ${s.free[x] ? "slobodan je" : "izdat je"}. Ovaj poziv ništa ne menja.` };
        const twice = s.free[x];
        s.free[x] = true;
        return { look: { [x]: twice ? "compare" : "found" }, line: twice ? `${x} je već slobodan` : `${x} je vraćen`, say: twice ? `Vraća se ${x}, a on je <b>već slobodan</b>. Ništa ne sme da se promeni.${never(told, "twice", " Ko ga ovde upiše još jednom među slobodne, kasnije će isti broj izdati dvojici.")}` : `Broj ${x} je vraćen, i odmah sme ponovo da se izda.` };
      },
      view: (s, look) => ({ free: [...s.free], look }),
      last: (s) => ({ say: `${s.free.includes(true) ? `Na kraju ${plural(s.free.filter(Boolean).length, "je slobodan", "su slobodna", "je slobodno")} ${numbers(s.free.filter(Boolean).length)} od ${s.n}.` : "Na kraju su svi brojevi izdati."} Provera i vraćanje su laki. Pitanje je kako da se <b>bez traženja</b> nađe neki slobodan.` }),
    }),
    draw: (f, input) => [...strip(f, input), center("l", 116, f.line), label("n", 12, 144, "imenik: bledi brojevi su izdati"),
      ...range(input.n).map((i) => mark.cell("n" + i, X(i, input.n), 156, NW - 6, 40, i, { size: 17, state: f.view.look[i] ?? (f.view.free[i] ? "idle" : "dim") }))],
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa ${code("PhoneDirectory")} dobija broj telefonskih brojeva i ima tri funkcije. ${code("get()")} izdaje slobodan broj ili vraća −1, ${code("check(x)")} kaže da li je x slobodan, a ${code("release(x)")} vraća x među slobodne.</p>
        <pre>new(3)
get()      -> 0      sme i 1 ili 2
get()      -> 1
check(2)   -> true
get()      -> 2
check(2)   -> false
release(2)
check(2)   -> true</pre>
        <p>Brojeva je najviše 10.000, a poziva najviše 20.000.</p>`],
      ["Gde se to sreće", `<p>Isti zadatak rešava svaki program koji deli ograničene brojeve: portove, sedišta, mesta u nizu, oznake veza. Operativni sistem tako izdaje brojeve otvorenih fajlova, i to uvek najmanji slobodan.</p>`],
      ["Zamka: dvaput vraćen broj", `<p>Ništa ne sprečava korisnika da isti broj vrati dvaput, ili da vrati broj koji nikad nije ni uzeo. Posle toga je broj slobodan <b>jednom</b>, a ne dvaput. Rešenje koje samo dopiše broj u spisak slobodnih kasnije ga izda dvojici ljudi. Greška se vidi tek mnogo poziva posle uzroka.</p>`],
      ["Zašto su odgovori različiti", `<p>„Bilo koji slobodan“ znači da postoji više tačnih odgovora. Zato se ni testovi ni ova stranica ne pitaju da li su brojevi isti, nego da li je svaki izdat broj u tom trenutku bio slobodan, i da li −1 dolazi samo kad slobodnih nema.</p>`],
      ["Šta je teško", `<p>${code("check")} traži odgovor po broju, a ${code("get")} traži broj po odgovoru. Prvo je lako sa nizom oznaka. Za drugo treba nešto što odmah kaže gde je jedan slobodan, a da se to održava i pri vraćanju.</p>`],
    ],
  };

  // ---------- 1. pregled oznaka ----------
  const scan = {
    id: "oznake", tab: "1. Niz oznaka", name: "Pregled niza oznaka", file: "scan_flags", technique: ["Direct addressing"], title: "Traži redom prvog slobodnog", height: 220,
    time: "O(n)", space: "O(n)",
    lead: "Za svaki broj se pamti samo da li je slobodan. Kad treba izdati broj, ide se od nule do prvog slobodnog.",
    pro: "Najkraće, bez ijedne zamke: dvaput vraćen broj ne pravi nikakvu štetu", con: "Kad je imenik skoro pun, svako izdavanje prolazi kroz skoro sve izdate",
    why: [["Prednost", "Tri funkcije od po jednog reda, i uvek izdaje najmanji slobodan broj."], ["Mana", "Najsporije je baš kad je imenik najviše u upotrebi."]],
    frames(input) {
      let sum = 0;
      return play(input, {
        start: (n) => ({ n, free: range(n).map(() => true) }),
        first: () => ({ hl: ["free: vec![true; max_numbers as usize],"], say: `Niz oznaka, po jedna za svaki broj. Na početku su sve ${code("true")}.` }),
        act(s, op, x, told) {
          if (op === "get") {
            const at = s.free.indexOf(true), v = at, steps = at < 0 ? s.n : at + 1, look = Object.fromEntries(range(steps).map((i) => [i, "compare"]));
            sum += steps;
            if (at >= 0) { s.free[at] = false; look[at] = "found"; }
            return { v, look, line: `pregledano: ${steps}, ukupno ${sum}`, hl: at < 0 ? ["return -1;"] : ["self.free.iter().position(|&free| free)", "self.free[number] = false;"], say: at < 0 ? `Pregledano je svih ${s.n} i nijedan nije slobodan: −1. Baš ovakav odgovor košta najviše.` : steps === 1 ? `Prvi u nizu je slobodan, pa je izdat 0 posle jednog pogleda.` : `${plural(steps - 1, "Preskočen je", "Preskočena su", "Preskočeno je")} ${steps - 1} ${plural(steps - 1, "izdat", "izdata", "izdatih")}, pa je tek onda nađen slobodan ${at}.${never(told, "slow", " Što je više izdatih na početku, to je put duži.")}` };
          }
          if (op === "check") return { v: s.free[x], look: { [x]: "active" }, line: `free[${x}] = ${s.free[x]}`, hl: ["pub fn check(&self, number: i32) -> bool {"], say: `Oznaka na mestu ${x} je odgovor. Broj je sam svoj indeks, pa nema traženja.` };
          const twice = s.free[x];
          s.free[x] = true;
          return { look: { [x]: twice ? "compare" : "found" }, line: `free[${x}] = true`, hl: ["self.free[number as usize] = true;"], say: twice ? `${x} je već slobodan, i upisuje se isto što već piše. Dvostruko vraćanje se ovde rešava samo od sebe.` : `Broj ${x} se vraća jednim upisom.` };
        },
        view: (s, look) => ({ free: [...s.free], look }),
        last: (s, { calls }) => { const g = calls.filter((c) => c.op === "get").length; return { hl: ["let Some(number) = "], say: g ? `${plural(g, "Izdavanje je bilo", "Izdavanja su bila", "Izdavanja je bilo")} ${g}, a pregledano je ${sum} ${plural(sum, "mesto", "mesta", "mesta")}. Sa 10.000 brojeva u skoro punom imeniku jedno izdavanje bi pregledalo hiljade mesta.` : `Nijedan broj nije tražen, pa nije bilo ni pregledanja.` }; },
      });
    },
    draw: (f, input) => [...strip(f, input), center("l", 116, f.line), label("n", 12, 144, "free: da li je broj slobodan"), ...row("n", 156, input.n, (i) => String(f.view.free[i]), (i) => f.view.look[i] ?? (f.view.free[i] ? "idle" : "dim"))],
    article: [
      ["Ideja", `<p>Brojevi idu redom od nule, pa mogu sami da budu indeksi: ${concept("direktno-adresiranje", "direktno adresiranje")}. Oznaka na mestu x je sve što treba za proveru i vraćanje broja x.</p>`],
      ["Zašto je tačno", `<p>Oznaka je jedini podatak, pa ne postoji ništa sa čim bi mogla da se ne slaže. Izdaje se samo broj sa oznakom ${code("true")}, a istog trenutka dobija ${code("false")}.</p>`],
      ["Složenost", `<p><b>Vreme:</b> ${code("check")} i ${code("release")} su O(1), a ${code("get")} je O(n). Ako su svih 20.000 poziva izdavanja, prva polovina prolazi preko sve više izdatih, a druga preko svih 10.000: ukupno oko 150 miliona pogleda. <b>Memorija:</b> jedan bajt po broju.</p>`],
      ["Pokazivač na poslednje mesto", `<p>Može da se pamti gde je prošlo traženje stalo i da se odatle nastavi u krug. To pomaže dok ima mnogo slobodnih. U skoro punom imeniku slobodno mesto je bilo gde, pa je put opet dug.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("position", "position")} vraća mesto prvog slobodnog ili ${code("None")}, i sam prestaje kad ga nađe.</li><li>${concept("let-else", "let else")} odmah završava kad slobodnih nema, pa ostatak funkcije radi sa običnim brojem.</li></ul>`],
    ],
  };

  // ---------- 2. red i oznake ----------
  const queue = {
    id: "red", tab: "2. Red i oznake", name: "Red slobodnih i oznake", file: "queue_and_flags", technique: ["Direct addressing"], title: "Slobodni čekaju u redu", height: 300,
    time: "O(1)", space: "O(n)",
    lead: "Slobodni brojevi stoje u redu, pa se izdaje onaj sa početka. Vraćen ide na kraj. Uz red stoje i oznake: za proveru, i da isti broj ne bi ušao dvaput.",
    pro: "Vraćen broj čeka najduže pre nego što se opet izda", con: "Isti podatak na dva mesta: svaka izmena mora da dirne i red i oznake",
    why: [["Prednost", "Sva tri poziva su O(1), a delovi su gotove strukture."], ["Mana", "Pet bajtova po broju umesto četiri, i dve strukture koje moraju da se slažu."]],
    frames: (input) => play(input, {
      start: (n) => ({ n, q: range(n), free: range(n).map(() => true) }),
      first: () => ({ hl: ["waiting: (0..max_numbers).collect(),"], say: `U redu su svi brojevi, a sve oznake su ${code("true")}. Broj je u redu tačno onda kad mu je oznaka ${code("true")}, i to mora da važi posle svakog poziva.` }),
      act(s, op, x, told) {
        if (op === "get") {
          if (!s.q.length) return { v: -1, line: "red je prazan", hl: ["return -1;"], say: `Red je prazan, dakle slobodnih nema: −1. Ne mora ništa da se pregleda.` };
          const v = s.q.shift(); s.free[v] = false;
          return { v, look: { flag: v }, line: `izdat je ${v}`, hl: ["self.waiting.pop_front()", "self.free[number as usize] = false;"], say: `Sa početka reda izlazi ${v}, i oznaka mu se gasi.${never(told, "get", " Nema traženja: početak reda je uvek slobodan.")}${s.q.length ? "" : " Red je sada prazan."}` };
        }
        if (op === "check") return { v: s.free[x], look: { flag: x }, line: `free[${x}] = ${s.free[x]}`, hl: ["pub fn check(&self, number: i32) -> bool {"], say: `Odgovor daje oznaka. Bez nje bi za ovaj poziv morao da se pregleda ceo red.` };
        if (s.free[x]) return { look: { flag: x, bad: x }, line: `${x} je već u redu`, hl: ["if !*free {"], say: `Oznaka kaže da je ${x} već slobodan, pa se <b>ne dopisuje</b>.${never(told, "twice", ` Da nema ove provere, ${x} bi bio u redu na dva mesta i kasnije bi ga dobila dva korisnika.`)}` };
        s.free[x] = true; s.q.push(x);
        return { look: { flag: x, fresh: x }, line: `${x} ide na kraj`, hl: ["self.waiting.push_back(number);"], say: `${x} je bio izdat, pa mu se oznaka pali, a on staje na kraj reda.${never(told, "back", " Biće izdat tek posle svih koji već čekaju.")}` };
      },
      view: (s, look) => ({ q: [...s.q], free: [...s.free], look }),
      last: (s) => ({ hl: ["waiting: VecDeque<i32>,"], say: `${s.q.length ? `U redu ${plural(s.q.length, "je ostao", "su ostala", "je ostalo")} ${numbers(s.q.length)}: ${list(s.q)}.` : "Red je na kraju prazan."} Svaki poziv je bio jedan ili dva upisa, bez obzira na veličinu imenika.` }),
    }),
    draw(f, input) {
      const { q, free, look } = f.view, n = input.n;
      return [...strip(f, input), center("l", 116, f.line), label("q", 12, 144, "waiting: levo je sledeći koji se izdaje"), ...(q.length ? [] : [label("qe", X(0, n), 178, "prazno", { size: 13 })]),
        ...q.map((v, k) => mark.cell("q" + v, X(k, n), 156, NW - 6, 34, v, { size: 16, state: v === look.bad ? "compare" : v === look.fresh ? "found" : "idle" })),
        label("n", 12, 222, "free: da li je broj slobodan"), ...row("n", 234, n, (i) => String(free[i]), (i) => (i === look.flag ? "active" : free[i] ? "idle" : "dim"))];
    },
    article: [
      ["Ideja", `<p>Umesto da se slobodan traži, slobodni se drže na okupu. ${concept("vecdeque", "VecDeque")} daje prvog i prima poslednjeg u O(1). Ali na pitanje „da li je x slobodan“ red ne ume da odgovori bez prolaska kroz sve. Zato uz njega stoje oznake iz prethodnog rešenja.</p>`],
      ["Zašto je tačno", `<p>Posle svakog poziva važi: broj je u redu <b>tačno jednom</b> ako mu je oznaka ${code("true")}, a inače nijednom. Izdavanje skida broj i gasi oznaku. Vraćanje dodaje broj samo ako je oznaka bila ugašena. Zato nijedan izdat broj ne može da bude u redu.</p>`],
      ["Zašto red, a ne stek", `<p>Radi i sa običnim ${code("Vec")} i ${code("pop")}. Tada se prvo ponovo izdaje poslednji vraćen. Red je zanimljiv baš zato što radi suprotno: vraćen broj najduže miruje. Kod telefonskih brojeva i portova to je korisno, jer još neko vreme mogu da stižu pozivi za starog korisnika.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu; pravljenje imenika je O(n). <b>Memorija, O(n):</b> četiri bajta za broj u redu i jedan za oznaku, za 10.000 brojeva 50.000 bajtova. Red nikad ne raste preko početne veličine, jer u njemu nema ponavljanja.</p>`],
      ["Heš skup umesto oznaka", `<p>Često se umesto oznaka koristi ${concept("hashset", "HashSet")} izdatih brojeva. Brojevi su ovde mali i uzastopni, pa je običan niz i brži i manji. Skup ima smisla kad su brojevi retki, na primer oznake od deset cifara.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("let free = &mut self.free[...]")} pozajmljuje jednu oznaku, pa se isto mesto pročita i upiše bez dva računanja indeksa. Istovremeno sme ${code("self.waiting.push_back")}, jer je to drugo polje.</li><li>${code("(0..max_numbers).collect()")} pravi red iz opsega, bez petlje.</li></ul>`],
    ],
  };

  // ---------- 3. spisak u nizu ----------
  const chainOf = (s) => { const c = []; for (let i = s.head; i !== END; i = s.next[i]) c.push(i); return c; };
  const linked = {
    id: "spisak", tab: "3. Spisak u nizu", name: "Spisak slobodnih u samom nizu", file: "linked_slots", best: true, technique: ["Direct addressing", "Free list"], title: "Slobodno mesto pamti sledeće slobodno", height: 330,
    time: "O(1)", space: "O(n)",
    lead: "Izdatom broju ne treba nikakav podatak osim da je izdat, a slobodnom treba samo sledeći slobodan. To staje <b>na isto mesto</b>: jedan niz je i oznaka i spisak.",
    pro: "Jedan niz, sva tri poziva O(1), i najbrže u merenju", con: "Dvostruko vraćanje bez provere napravi krug u lancu, i isti brojevi se izdaju bez kraja",
    why: [["Zašto ovo", "Po pozivu jedno čitanje i jedan ili dva upisa, sve na istom mestu u memoriji."], ["Ključ", "Slobodan broj svoje mesto u nizu ne koristi ni za šta, pa ga pozajmljuje spisku."]],
    frames: (input) => play(input, {
      start: (n) => ({ n, head: 0, next: range(n).map((i) => (i + 1 < n ? i + 1 : END)) }),
      first: (n) => ({ hl: ["let mut next: Vec<i32> = (1..=max_numbers).collect();", "*last = END;"], say: `Na mestu svakog broja piše koji je slobodan <b>posle njega</b>${n > 1 ? `: uz 0 piše 1${n > 2 ? ", uz 1 piše 2" : ""}, a uz poslednji −1, što je kraj` : ". Broj je samo jedan, pa uz njega odmah piše −1, kraj"}. Promenljiva ${code("head")} pokazuje na prvi. Lukovi su samo crtež istih tih brojeva.` }),
      act(s, op, x, told) {
        if (op === "get") {
          const v = s.head;
          if (v === END) return { v, line: "head = −1", hl: ["if number != END {"], say: `${code("head")} je −1, dakle spisak je prazan. Taj isti −1 je i odgovor koji zadatak traži, pa se samo vrati.` };
          s.head = s.next[v]; s.next[v] = TAKEN;
          return { v, look: { at: v }, line: `izdat je ${v}, head = ${minus(s.head)}`, hl: ["self.head = std::mem::replace(slot, TAKEN);"], say: `Izdaje se prvi u lancu, ${v}. Uz njega je pisalo ${minus(s.head)}, i to je nov početak.${never(told, "get", ` Mesto odmah dobija oznaku „izdat“ (u kodu ${code("TAKEN")}), jer mu sledeći više ne treba.`)}${s.head === END ? " Lanac je sada prazan." : ""}` };
        }
        if (op === "check") { const free = s.next[x] !== TAKEN; return { v: free, look: { at: x }, line: free ? `next[${x}] = ${minus(s.next[x])}` : `next[${x}] = TAKEN`, hl: ["self.next[number as usize] != TAKEN"], say: free ? `Uz ${x} piše ${minus(s.next[x])}. To nije oznaka „izdat“, pa je broj slobodan${s.next[x] === END ? ": −1 znači da je poslednji u lancu, a ne da je izdat" : ""}.` : `Uz ${x} stoji oznaka „izdat“, pa nije slobodan. Lanac se ne prolazi.` }; }
        if (s.next[x] !== TAKEN) return { look: { bad: x }, line: `${x} je već u lancu`, hl: ["if *slot == TAKEN {"], say: `${x} nije izdat, nego je već u lancu, pa se ne radi ništa.${never(told, "twice", ` Da se upis ipak ponovi, uz ${x} bi pisalo ${s.head}, a ${code("head")} bi bio ${x}: ${s.head === x ? "broj bi pokazivao na samog sebe" : `od ${s.head} se lancem opet stiže do ${x}`}. <b>Krug</b>, iz kog bi se isti brojevi izdavali zauvek.`)}` };
        const old = s.head;
        s.next[x] = old; s.head = x;
        return { look: { fresh: x }, line: `next[${x}] = ${minus(old)}, head = ${x}`, hl: ["*slot = self.head;", "self.head = number;"], say: `${x} staje na <b>početak</b> lanca: uz njega se upiše dosadašnji početak, ${minus(old)}, a ${code("head")} postaje ${x}.${never(told, "front", " Početak je jedino mesto do kog se stiže odmah; za kraj bi lanac morao da se prođe.")}` };
      },
      view: (s, look) => ({ next: [...s.next], head: s.head, chain: chainOf(s), look }),
      last: (s) => { const c = chainOf(s); return { hl: ["next: Vec<i32>,", "head: i32,"], say: `${c.length ? `U lancu ${plural(c.length, "je ostao", "su ostala", "je ostalo")} ${numbers(c.length)}: ${list(c)}.` : "Lanac je na kraju prazan."} Uz jedan niz i jedan broj nije trebalo ništa više: ni red, ni posebne oznake.` }; },
    }),
    draw(f, input) {
      const { next, head, chain, look } = f.view, n = input.n, Y = 214;
      const text = chain.length ? `head → ${chain.join(" → ")} → kraj` : "head → kraj";
      return [...strip(f, input), center("l", 112, f.line), label("t", W / 2, 136, text, { anchor: "middle", size: 13 }),
        ...chain.slice(0, -1).map((i) => mark.arc("a" + i, mid(i, n), mid(next[i], n), Y - 2, { state: i === look.fresh ? "active" : "idle" })),
        ...row("n", Y, n, (i) => (next[i] === TAKEN ? "izdat" : minus(next[i])), (i) => (i === look.at || i === look.fresh ? "found" : i === look.bad ? "compare" : next[i] === TAKEN ? "dim" : "idle")),
        ...(head === END ? [label("he", W / 2, 296, "head = −1: slobodnih nema", { anchor: "middle" })] : [mark.pointer("h", mid(head, n), 276, "head")])];
    },
    article: [
      ["Ideja", `
        <p>Red iz prethodnog rešenja drži spisak slobodnih, a oznake stoje pored. Ali za jedan broj nikad ne trebaju oba podatka odjednom. Izdat broj nije ni u kakvom spisku. Slobodan broj ne mora posebno da se označi, jer ga odaje to što je u spisku.</p>
        <p>Zato je dovoljan jedan niz. Na mestu slobodnog piše sledeći slobodan, kao kod ${concept("povezana-lista", "povezane liste")}, a na mestu izdatog piše ${code("TAKEN")}. To je ${concept("spisak-slobodnih", "spisak slobodnih")}, i isto rade programi koji dele memoriju.</p>`],
      ["Zašto je tačno", `<p>Posle svakog poziva važi: lanac od ${code("head")} prolazi kroz sve slobodne brojeve, svaki tačno jednom, a na svim ostalim mestima piše ${code("TAKEN")}. Izdavanje skida prvu kariku i označi je. Vraćanje označenu kariku stavlja na početak. Pošto se dodaje samo broj koji nije bio u lancu, lanac nikad ne prođe dvaput kroz isto mesto.</p>`],
      ["Zamka: krug u lancu", `
        <p>Neka je lanac 0 → 2 → 4, i neka se 2 vrati još jednom, bez provere. Uz 2 se upiše početak, 0, a ${code("head")} postane 2:</p>
        <pre>2 → 0 → 2 → 0 → 2 → ...</pre>
        <p>Broj 4 je izgubljen, a 2 i 0 se izdaju naizmenično, bez kraja. Kod programa koji dele memoriju ista greška se zove „double free“, i dva dela programa dobiju isto mesto.</p>`],
      ["Dve posebne vrednosti", `<p>${code("END")} i ${code("TAKEN")} moraju da se razlikuju. Ako obe budu −1, poslednji slobodan broj izgleda kao izdat, i ${code("check")} za njega pogreši. ${code("END")} je −1 namerno: kad je lanac prazan, ${code("head")} je već traženi odgovor.</p>`],
      ["Koji broj se izdaje", `<p>Poslednji vraćen se izdaje prvi. Za brzinu je to dobro, jer je njegovo mesto najverovatnije još u procesorskom kešu. Za korisnika telefonskog broja nije: broj koji je neko upravo vratio odmah dobija neko drugi. Ako to smeta, bolji je red iz prethodnog rešenja. Lanac može da se dopunjuje i na kraju, uz još jednu promenljivu za poslednjeg.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu, u najgorem slučaju, a ne samo u proseku. Pravljenje je O(n). <b>Memorija, O(n):</b> četiri bajta po broju, za 10.000 brojeva 40.000 bajtova i ništa se ne zauzima kasnije.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("mem-replace", "mem::replace")} u jednom potezu pročita sledećeg i na njegovo mesto upiše oznaku.</li><li>Pokazivači su ovde obični brojevi mesta, pa nema ${code("Box")} ni pozajmica koje bi trajale. Čitkiji oblik bi bio ${concept("enum", "enum")} sa ${code("Free(next)")} i ${code("Taken")}, ali zauzima osam bajtova umesto četiri.</li></ul>`],
    ],
  };

  // ---------- 4. bitovi u spratovima ----------
  const GROUP = 4;
  const bits = {
    id: "bitovi", tab: "4. Bitovi", name: "Bitovi u spratovima", file: "bit_tree", technique: ["Bitmask", "Direct addressing"], title: "Bit iznad grupe kaže ima li u njoj slobodnih", height: 320,
    time: "O(log n)", space: "O(n)",
    lead: "Svaki broj je jedan bit. Iznad svake grupe stoji još jedan bit: <b>ima li dole ijednog slobodnog</b>. Tako se do slobodnog silazi odozgo, bez pregledanja praznih grupa. U kodu su grupe po 64, a na slici po 4.",
    pro: "Osam puta manje memorije od niza oznaka, uvek izdaje najmanji slobodan", con: "Više koraka po pozivu, i dva smera u kojima spratovi moraju da se usklade",
    why: [["Prednost", "Najmanje memorije, a dvostruko vraćanje ne pravi štetu: upaljen bit se samo ponovo upali."], ["Mana", "Kad je dozvoljen bilo koji slobodan broj, red najmanjih se plaća bez potrebe."]],
    frames: (input) => play(input, {
      start(n) { const s = { n, low: range(n).map(() => 1) }; return s; },
      first: (n) => ({ hl: ["let mut words = vec![u64::MAX; count.div_ceil(64)];"], say: `Jedinica znači slobodan. ${n > GROUP ? `Donji sprat ima ${n} ${plural(n, "bit", "bita", "bitova")}, a gornji po jedan za svaku grupu od ${GROUP}.` : `Sa najviše ${GROUP} ${plural(GROUP, "broj", "broja", "brojeva")} dovoljan je jedan sprat.`} U kodu grupa ima 64 bita, jer procesor jednu takvu reč obradi odjednom. Za 10.000 brojeva su dovoljna tri sprata.` }),
      act(s, op, x, told) {
        const two = s.n > GROUP, has = (g) => s.low.slice(g * GROUP, g * GROUP + GROUP).includes(1);
        if (op === "get") {
          const v = s.low.indexOf(1);
          if (v < 0) return { v, line: "ceo vrh je nula", hl: ["if word == 0 {"], say: `Na vrhu nema nijedne jedinice, pa slobodnih nema: −1. Donji sprat se i ne gleda.` };
          const g = Math.floor(v / GROUP);
          s.low[v] = 0;
          const empty = two && !has(g);
          return { v, look: { bit: v, group: two ? g : null, changed: empty }, line: `${two ? `grupa ${g}, ` : ""}bit ${v}`, hl: ["at = at * 64 + word.trailing_zeros() as usize;", "words[i / 64] &= !(1 << (i % 64));"], say: `${two ? `Gore je prva jedinica nad grupom ${g}, a u njoj je prvi slobodan ${v}.` : `Prva jedinica je na mestu ${v}.`} Bit se gasi.${empty ? ` <b>Grupa je time ostala prazna</b>, pa se gasi i bit iznad nje.` : two ? never(told, "stay", " U grupi ima još slobodnih, pa bit iznad ostaje upaljen i penjanje tu prestaje.") : ""}` };
        }
        if (op === "check") return { v: s.low[x] === 1, look: { bit: x }, line: `bit ${x} je ${s.low[x]}`, hl: ["self.levels[0][number as usize / 64] >> (number % 64) & 1 == 1"], say: `Čita se jedan bit iz donjeg sprata: ${s.low[x]}, dakle ${s.low[x] ? "slobodan" : "izdat"}. Gornji spratovi za ovo ne trebaju.` };
        const g = Math.floor(x / GROUP), twice = s.low[x] === 1, was = has(g);
        s.low[x] = 1;
        return { look: { bit: x, bad: twice, group: two && !was ? g : null, changed: two && !was }, line: twice ? `bit ${x} je već 1` : `bit ${x} se pali`, hl: ["words[i / 64] = before | 1 << (i % 64);"], say: twice ? `Bit ${x} je već upaljen. Paljenje ga ostavlja istog, a pošto grupa nije bila prazna, gore se i ne ide.` : `Pali se bit ${x}. ${two ? was ? "Grupa je i pre toga imala slobodnih, pa vrh već zna za nju." : `Grupa ${g} je bila prazna, pa se pali i bit iznad nje.` : ""}`.trim() };
      },
      view: (s, look) => ({ low: [...s.low], high: s.n > GROUP ? range(Math.ceil(s.n / GROUP)).map((g) => +s.low.slice(g * GROUP, g * GROUP + GROUP).includes(1)) : null, look }),
      last: (s) => { const c = s.low.filter(Boolean).length; return { hl: ["levels: Vec<Vec<u64>>,"], say: `${c ? `Na kraju ${plural(c, "je upaljen", "su upaljena", "je upaljeno")} ${c} ${plural(c, "bit", "bita", "bitova")}.` : "Na kraju su svi bitovi ugašeni."} Izdavanje je uvek išlo pravo do najmanjeg slobodnog, a pregledano je najviše po jedno mesto na svakom spratu.` }; },
    }),
    draw(f, input) {
      const { low, high, look } = f.view, n = input.n, BW = 50, gap = 16, groups = Math.ceil(n / GROUP), full = n * BW + (groups - 1) * gap, x = (i) => (W - full) / 2 + i * BW + Math.floor(i / GROUP) * gap + 2;
      return [...strip(f, input), center("l", 116, f.line), ...(high ? [label("hl", 12, 146, "gore: ima li u grupi slobodnih"),
        ...high.map((v, g) => { const last = Math.min(n, (g + 1) * GROUP) - 1; return mark.cell("g" + g, x(g * GROUP), 158, x(last) - x(g * GROUP) + BW - 4, 32, v, { size: 16, state: g === look.group ? (look.changed ? "compare" : "active") : v ? "idle" : "dim" }); })] : []),
        label("ll", 12, 222, "dole: jedan bit po broju, 1 je slobodan"),
        ...low.map((v, i) => mark.cell("b" + i, x(i), 234, BW - 4, 34, v, { size: 16, sub: String(i), state: i === look.bit ? (look.bad ? "compare" : "found") : v ? "idle" : "dim" }))];
    },
    article: [
      ["Ideja", `<p>Niz oznaka troši ceo bajt na jedan odgovor „da ili ne“. U jednoj reči od 64 bita staje 64 takvih odgovora, a ${concept("trailing-zeros-i-count-ones", "trailing_zeros")} za jedan korak kaže gde je prva jedinica. Sa 10.000 brojeva to je i dalje 157 reči. Zato se isti postupak ponovi: po jedan bit za svaku reč, pa opet po jedan za svaku od tih.</p>`],
      ["Zašto je tačno", `<p>Bit na višem spratu je upaljen tačno onda kad u njegovoj reči ispod ima bar jedna jedinica. Zato silazak nikad ne uđe u praznu grupu. Na svakom spratu se bira najniža jedinica, pa je nađeni broj najmanji slobodan.</p>`],
      ["Kad se penje, a kad staje", `<p>Posle gašenja bita vrh se menja samo ako je reč ostala prazna. Posle paljenja samo ako je pre toga <b>bila</b> prazna. U svim ostalim slučajevima sprat iznad već govori istinu, pa se petlja prekida. Zato je većina poziva završena na donjem spratu.</p>`],
      ["Složenost", `<p><b>Vreme, O(log n)</b>, ali sa osnovom 64: za 10.000 brojeva tri sprata, za milijardu pet. <b>Memorija, O(n) bitova:</b> za 10.000 brojeva 157 + 3 + 1 = 161 reč, oko 1,3 KB, prema 40 KB za spisak u nizu.</p>`],
      ["Kada baš ovo", `<p>Kad mora da se izda <b>najmanji</b> slobodan broj, a brojeva je mnogo, ili kad je memorija važna: slobodni blokovi na disku, brojevi otvorenih fajlova, brojevi poslova koji ne smeju da rastu. Zadatak ${problem("0041", "first_missing_positive", "zadatak", "First Missing Positive")} traži najmanji slobodan samo jednom, za ceo niz odjednom.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("self.levels.iter().rev()")} silazi, a ${code("&mut self.levels")} se penje. Broj mesta se usput množi ili deli sa 64.</li><li>U poslednjoj reči se pale samo bitovi do ${code("count")}. Bez toga bi se izdavali brojevi kojih nema.</li><li>${code("before | 1 << (i % 64)")} je tačno bez zagrada, jer ${concept("pomeranje-bitova", "pomeranje")} ima prednost nad ${code("|")}.</li></ul>`],
    ],
  };

  const OPS = { get: "get", check: "check", release: "release", rel: "release", chk: "check" };
  const ex = "get, get, get, get, release 2, release 0, release 2, check 2, get, get, get, get, get";
  LC.start({
    strict: true,
    number: 379, title: "Design Phone Directory", difficulty: "Srednje", url: "https://leetcode.com/problems/design-phone-directory/",
    meta: {
      date: "2026-12-30",
      card: "slobodan-broj",
      summary: "Izdaj bilo koji slobodan broj, proveri da li je broj slobodan i primi vraćen.",
      topics: ["Array", "Linked list", "Queue"],
      techniques: ["Bitmask", "Direct addressing", "Free list"],
      structures: ["Bitmask", "Linked list", "Vec", "VecDeque"],
      rust: ["Bit shifts", "impl and methods", "let else", "mem::replace", "position", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "n", label: "brojeva", size: 4 }, { id: "calls", label: "pozivi", size: 64 }],
      presets: [
        { label: "Dvaput vraćen broj", values: { n: "6", calls: ex } },
        { label: "LeetCode primer", values: { n: "3", calls: "get, get, check 2, get, check 2, release 2, check 2" } },
        { label: "Samo jedan broj", values: { n: "1", calls: "check 0, get, get, release 0, release 0, get, get" } },
        { label: "Vraćanje raznim redom", values: { n: "9", calls: "get, get, get, get, get, get, release 4, release 1, release 3, get, get, get, get, get" } },
        { label: "Vraćen pre nego što je izdat", values: { n: "4", calls: "release 3, release 0, get, get, get, get, get, check 3" } },
      ],
      parse(q) {
        const n = Number(q.n);
        if (!Number.isInteger(n) || n < 1 || n > MAX_N) throw new Error(`brojeva: za prikaz od 1 do ${MAX_N}.`);
        const parts = q.calls.toLowerCase().split(/[,;]+/).map((t) => t.trim()).filter(Boolean);
        if (!parts.length || parts.length > MAX_CALLS) throw new Error(`pozivi: od 1 do ${MAX_CALLS}, razdvojeni zarezom.`);
        const calls = parts.map((t) => {
          const m = /^([a-z]+)(?:\s+(\d+))?$/.exec(t), op = m && Object.hasOwn(OPS, m[1]) ? OPS[m[1]] : null;
          if (!op || (op === "get") !== (m[2] == null)) throw new Error(`pozivi: „${LC.esc(t)}“ nije get, check broj ni release broj.`);
          if (op === "get") return { op };
          if (+m[2] >= n) throw new Error(`pozivi: broj ${m[2]} ne postoji, najveći je ${n - 1}.`);
          return { op, x: +m[2] };
        });
        return { n, calls };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), n = 1 + r(MAX_N), get = [3, 5, 7][r(3)];
        return { n, calls: Array.from({ length: 1 + r(MAX_CALLS) }, () => { const k = r(10); return k < get ? { op: "get" } : { op: k === 9 ? "check" : "release", x: r(n) }; }) };
      },
      /** Nezavisno od scena: izdat broj je do tada bio slobodan, a −1 dolazi samo kad slobodnih nema. */
      valid({ n, calls }, got) {
        const taken = new Set();
        return got.length === calls.length && calls.every(({ op, x }, i) => {
          const v = got[i];
          if (op === "check") return v === !taken.has(x);
          if (op === "release") { taken.delete(x); return v === null; }
          if (v === -1) return taken.size === n;
          const good = Number.isInteger(v) && v >= 0 && v < n && !taken.has(v);
          taken.add(v);
          return good;
        });
      },
    },
    scenes: [task, scan, queue, linked, bits],
    compare: {
      nLabel: "brojeva u imeniku",
      layouts: [["full", "skoro sve je izdato"], ["half", "izdata je polovina"], ["whole", "od pravljenja do odbacivanja"]],
      benchNote: "Vreme je <b>po pozivu</b>. U prva dva rasporeda se vrati slučajan izdat broj, pa se odmah traži nov. U trećem se imenik napravi, izdaju se svi brojevi, vrate se slučajnim redom i imenik se odbaci. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu.",
      verdictTitle: "Izabrano: spisak slobodnih u samom nizu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 20 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { scan_flags: "niz oznaka", queue_and_flags: "red i oznake", bit_tree: "bitovi" }, kinds = { full: "skoro sve izdato", half: "izdata polovina", whole: "ceo život" };
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((r) => Object.keys(names).filter((v) => r[v] < r.linked_slots * 0.95).map((v) => `${names[v]}, ${kinds[k]}, n = ${num(r.n)} (${t(r[v])} prema ${t(r.linked_slots)})`)));
        const b = at("full", 10000), h = at("half", 10000), s = at("full", 10);
        return `<p>Sva tri poziva su O(1) i u najgorem slučaju, a podatak o broju stoji na jednom jedinom mestu. U skoro punom imeniku od 10.000 brojeva poziv traje ${t(b.linked_slots)}.</p>
        <ul><li><b>Zašto ne niz oznaka:</b> tu izdavanje traži redom, pa poziv traje ${t(b.scan_flags)}, ${x(b.scan_flags, b.linked_slots)} puta duže. Sa deset brojeva je ${t(s.scan_flags)} prema ${t(s.linked_slots)}.</li>
        <li><b>Zašto ne red i oznake:</b> iste je složenosti, ali svaka izmena dira dve strukture: ${t(b.queue_and_flags)} prema ${t(b.linked_slots)}, i 50.000 umesto 40.000 bajtova.</li>
        <li><b>Zašto ne bitovi:</b> troše samo 1,3 KB, ali silazak i penjanje kroz spratove koštaju: ${t(b.bit_tree)} kad je sve izdato i ${t(h.bit_tree)} kad je izdata polovina.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}. U memoriji gubi od niza oznaka (četiri puta) i od bitova (oko trideset puta).</li></ul>
        <p>Izbor važi zato što zadatak prima <b>bilo koji</b> slobodan broj. Čim je važno koji, bira se po tome: najmanji daju bitovi, a najduže slobodan daje red.</p>`;
      },
      article: [
        ["Koji slobodan broj se dobije", `
          <table><thead><tr><th>rešenje</th><th>izdaje</th><th>kada to treba</th></tr></thead><tbody>
          <tr><td>niz oznaka</td><td>najmanji</td><td>brojevi treba da ostanu mali</td></tr>
          <tr><td>red i oznake</td><td>onaj koji je najduže slobodan</td><td>stari korisnik još može da se javi</td></tr>
          <tr><td>spisak u nizu</td><td>poslednji vraćen</td><td>važna je samo brzina</td></tr>
          <tr><td>bitovi</td><td>najmanji</td><td>brojevi treba da ostanu mali, a ima ih mnogo</td></tr></tbody></table>
          <p>Za isti spisak poziva zato izlaze različiti brojevi, i svi su tačni.</p>`],
        ["Ko čuva od dvostrukog vraćanja", `<p>Niz oznaka i bitovi čuvaju <b>stanje</b> svakog broja, pa ponovljen upis ništa ne menja. Red i lanac čuvaju <b>spisak</b>, a u spisak isto može da se upiše dvaput. Njima je provera neophodna, i zato moraju da znaju stanje: red ga čita iz oznaka sa strane, a lanac sa istog mesta.</p>`],
        ["Šta provera ne hvata", `<p>Ako jedan korisnik vrati broj, drugi ga dobije, pa ga prvi vrati još jednom, imenik to ne može da primeti: broj jeste izdat, samo ne njemu. Zato se uz broj izdaje i redni broj izdavanja, i pri vraćanju se porede oba. To je ${slab("slab", "slab sa generacijama")}: isti lanac kao ovde, uz brojač na svakom mestu. Šta se desi bez brojača pokazuje ${slab("goli-broj", "scena sa golim brojem")}.</p>`],
        ["Kad broj mesta nije poznat unapred", `<p>Imenik ovde ima stalnu veličinu. Ako sme da raste, lanac se pravi samo od <b>vraćenih</b> brojeva, a kad je prazan, izdaje se sledeći koji nikad nije bio u upotrebi. Tada ni pravljenje nije O(n): čuva se samo koliko ih je do sada izdato. Tako radi i pomenuti slab.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Heš skup slobodnih brojeva.</b> Uzimanje „bilo kog“ člana skupa prolazi kroz tabelu od početka, pa u skoro praznom skupu postaje O(n). Isto se vidi u zadatku ${problem("0380", "insert_delete_getrandom_o1", "hes_skup", "Insert Delete GetRandom O(1)")}.</li>
          <li><b>Hip ili uređen skup slobodnih.</b> Daju najmanji slobodan u O(log n), ali sa osnovom 2 umesto 64 i sa mnogo više memorije od bitova.</li>
          <li><b>Stek slobodnih i oznake.</b> Isto kao red i oznake, samo što se izdaje poslednji vraćen. Spisak u nizu radi baš to, bez druge strukture.</li></ul>`],
      ],
    },
  });
})();
