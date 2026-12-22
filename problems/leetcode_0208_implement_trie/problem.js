// Implement Trie (Prefix Tree): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const keys = (n) => `${n} ${plural(n, "ključ", "ključa", "ključeva")}`;
  const q = (t) => `„${t}“`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);

  // ---------- račun ----------
  const MAX = { ops: 8, word: 5, leaves: 6, nodes: 26 };
  /** Odgovori na pitanja, tačno po definiciji: spisak reči i prolaz kroz njega. */
  const answers = (ops) => { const words = [], out = []; for (const o of ops) { if (o.kind === "insert") words.push(o.text); else out.push(words.some((w) => (o.kind === "search" ? w === o.text : w.startsWith(o.text)))); } return out; };
  /** Svi čvorovi koji će ikad postojati, po redu nastanka; broj čvora je i njegovo mesto u nizu. Koren je 0. */
  function grow(ops) {
    const all = [{ id: 0, path: "", letter: "", parent: null, depth: 0 }], by = new Map([["", 0]]);
    for (const o of ops) if (o.kind === "insert") for (let i = 1; i <= o.text.length; i++) {
      const path = o.text.slice(0, i);
      if (!by.has(path)) { by.set(path, all.length); all.push({ id: all.length, path, letter: path.at(-1), parent: by.get(path.slice(0, -1)), depth: i }); }
    }
    return { all, by };
  }
  /** Mesta: svaki list ima svoju kolonu, a roditelj stoji iznad sredine svoje dece. Deca su po abecedi. */
  function places({ all }) {
    const kids = (id) => all.filter((n) => n.parent === id).sort((a, b) => (a.letter < b.letter ? -1 : 1)), at = new Map();
    const leaves = all.filter((n) => !all.some((m) => m.parent === n.id)).length, step = Math.min(72, 400 / leaves);
    let column = 0;
    const walk = (n) => { const ks = kids(n.id); ks.forEach(walk); at.set(n.id, { x: ks.length ? (at.get(ks[0].id).x + at.get(ks.at(-1).id).x) / 2 : 232 + (column++ - (leaves - 1) / 2) * step, y: 36 + n.depth * 50 }); };
    walk(all[0]);
    return at;
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Spisak naredbi desno. f.op je trenutna, f.got odgovori do sada; `ok` znači da je trenutna završena. */
  function list(f, ops) {
    let asked = 0;
    return [label("ol", 480, 26, "naredbe"), ...ops.flatMap((o, i) => {
      const ask = o.kind !== "insert", over = f.done || i < f.op || (i === f.op && f.ok), res = ask ? f.got?.[asked++] : null;
      return [mark.cell("o" + i, 480, 36 + i * 27, 170, 23, `${o.kind} ${o.text}`, { size: 13, state: i === f.op && !f.done ? "active" : over ? "seen" : "idle" }),
        ...(over ? [mark.text("r" + i, 662, 52 + i * 27, ask ? String(res) : "ubačeno", { size: 13, cls: ask ? "strong" : "label" })] : [])];
    })];
  }
  /** Stablo slova: prvih f.count čvorova. Prsten oko čvora znači „ovde se završava reč“. */
  function trie(f, t) {
    const at = places(t), out = [], shown = t.all.filter((n) => n.id < f.count);
    for (const n of shown) {
      const { x, y } = at.get(n.id), on = f.path?.includes(n.id);
      if (n.parent != null) {
        const p = at.get(n.parent), top = n.parent === 0 ? 14 : 20, sy = n.parent === 0 ? p.y + top : p.y, a = Math.atan2(y - sy, x - p.x);
        out.push(mark.link("e" + n.id, p.x + (n.parent ? 20 * Math.cos(a) : 0), sy + (n.parent ? 20 * Math.sin(a) : 0), x - 20 * Math.cos(a), y - 20 * Math.sin(a), { state: on ? "active" : "idle" }));
      }
      if (f.ends.includes(n.id)) out.push(mark.cell("w" + n.id, x - 19, y - 19, 38, 38, "", { round: true, state: "found" }));
      const state = n.id === f.at ? "active" : f.fresh?.includes(n.id) ? "active" : on ? "compare" : "idle";
      out.push(n.id ? mark.cell("n" + n.id, x - 14, y - 14, 28, 28, n.letter, { round: true, size: 15, state }) : mark.cell("n0", x - 27, y - 13, 54, 26, "koren", { round: true, size: 12, state }));
    }
    return out;
  }
  const legend = (y = 282) => label("lg", 480, y, "prsten: tu se završava reč", { size: 13 });

  // ---------- kadrovi za stabla ----------
  /**
   * Isti obilazak za tri stabla; razlikuju se tekst i donja slika. `v` daje rečenice i redove koda.
   * Prvo ubacivanje i prvo pitanje idu slovo po slovo, a posle toga po celinama.
   */
  function treeFrames(ops, v) {
    const t = grow(ops), f = [], got = [], ends = [];
    let count = 1, inserts = 0, asks = 0, traps = 0;
    const snap = (o) => f.push({ count, ends: [...ends], got: [...got], ...o });
    const ids = (text) => { const out = [0]; for (let i = 1; i <= text.length; i++) { const id = t.by.get(text.slice(0, i)); if (id == null || id >= count) break; out.push(id); } return out; };
    snap({ op: -1, at: 0, hl: v.hl.open, say: v.open });
    ops.forEach((o, op) => {
      const L = o.text.length;
      if (o.kind === "insert") {
        const have = ids(o.text).length - 1, first = !inserts++;
        if (first) for (let i = 1; i <= L; i++) { const id = t.by.get(o.text.slice(0, i)); count++; snap({ op, at: id - 0, look: t.all[id].parent, want: o.text[i - 1], path: ids(o.text.slice(0, i)), hl: v.hl.create, say: v.create(o.text, i, id) }); }
        else {
          if (have) snap({ op, at: ids(o.text).at(-1), look: have < L ? ids(o.text).at(-1) : t.all[ids(o.text).at(-1)].parent, want: have < L ? o.text[have] : o.text[L - 1], path: ids(o.text), hl: v.hl.hop, say: have === L ? `${q(o.text)}: ceo put već postoji, ostao je od duže ili iste reči. Nijedan čvor se ne stvara.` : `${q(o.text)}: početak ${q(o.text.slice(0, have))} već postoji, pa se njime samo prođe. ${v.gap(o.text[have], o.text.slice(0, have))}` });
          if (have < L) { const fresh = []; for (let i = have + 1; i <= L; i++) { fresh.push(t.by.get(o.text.slice(0, i))); count++; } snap({ op, at: fresh.at(-1), fresh, look: t.all[fresh[0]].parent, want: t.all[fresh[0]].letter, path: ids(o.text), hl: v.hl.create, say: `${have ? "" : `${q(o.text)} počinje slovom koje koren nema. `}Za ${fresh.length === 1 ? `slovo ${q(o.text.at(-1))} nastaje jedan nov čvor` : `${q(o.text.slice(have))} ${plural(fresh.length, "nastaje", "nastaju", "nastaje")} ${fresh.length} nov${plural(fresh.length, "", "a", "ih")} ${plural(fresh.length, "čvor", "čvora", "čvorova")}`}. ${v.many(fresh)}` }); }
        }
        const id = t.by.get(o.text), again = ends.includes(id), inner = t.all.some((n) => n.parent === id && n.id < count);
        if (!again) ends.push(id);
        snap({ op, ok: true, at: id, look: id, path: ids(o.text), hl: v.hl.mark, say: again ? `Oznaka kraja je tu od ranije. Reč je ubačena dvaput, a struktura je ostala ista.` : first ? `Reč je gotova, i poslednji čvor dobija oznaku kraja: prsten. Bez nje se kasnije ne bi videlo da li je ${q(o.text)} ubačena, ili je samo deo neke duže reči.` : inner ? `<b>Jedina promena je prsten</b> na čvoru usred puta. Reč ne mora da se završi na dnu stabla.` : `Prsten na kraju reči ${q(o.text)}.` });
        return;
      }
      const path = ids(o.text), hit = path.length - 1 === L, last = path.at(-1), word = hit && ends.includes(last), ans = o.kind === "search" ? word : hit, first = !asks++;
      if (first) for (let i = 1; i < path.length; i++) snap({ op, at: path[i], look: path[i - 1], want: o.text[i - 1], path: path.slice(0, i + 1), hl: v.hl.step, say: v.step(o.text, i) });
      got.push(ans);
      const verdict = !hit ? `Posle ${path.length === 1 ? "korena" : q(o.text.slice(0, path.length - 1))} nema deteta za ${q(o.text[path.length - 1])}. Put se prekida, pa je odgovor <b>false</b>${path.length < L ? ", a ostala slova se i ne gledaju" : ""}. ${v.miss}`
        : o.kind === "startsWith" ? `Put za ${q(o.text)} postoji. Čvorovi nastaju samo kad se ubacuje reč, pa kroz ovaj sigurno prolazi bar jedna: <b>true</b>. ${word ? "Prsten se i ne gleda." : "Što nema prsten, ovde nije važno."}`
          : word ? `Put za ${q(o.text)} postoji, i na njegovom kraju je prsten: <b>true</b>.`
            : `${traps++ ? "Put postoji, ali bez prstena" : `Put za ${q(o.text)} postoji, ali <b>na kraju nema prstena</b>`}. Neka reč tako počinje, a baš ta nije ubačena: <b>false</b>.`;
      snap({ op, ok: true, at: last, look: last, want: hit ? null : o.text[path.length - 1], path, hl: !hit ? v.hl.miss : o.kind === "search" ? v.hl.search : v.hl.prefix, say: verdict });
    });
    snap({ op: ops.length, done: true, at: null, look: 0, answer: got, hl: v.hl.end ?? v.hl.mark, say: v.end(t, count, ops) });
    return f;
  }
  const total = (ops) => ops.filter((o) => o.kind === "insert").reduce((s, o) => s + o.text.length, 0);
  const nameOf = (t, id) => (id ? q(t.all[id].path) : "koren");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti početak se pamti jednom", height: 330,
    lead: "Napravi strukturu u koju se ubacuju reči, a pita se dvoje: da li je baš ova reč ubačena, i da li <b>neka</b> ubačena reč ovako počinje.",
    frames({ ops }) {
      const t = grow(ops), f = [], got = [], lead = ops.findIndex((o) => o.kind !== "insert"), words = [...new Set(ops.slice(0, lead).map((o) => o.text))];
      const n0 = grow(ops.slice(0, lead)).all.length, sum = words.reduce((s, w) => s + w.length, 0), dup = sum - (n0 - 1);
      f.push({ op: lead - 1, rows: words, got: [], say: `Ubačen${words.length === 1 ? "a je reč" : "e su reči"} ${join(words.map(q))}, ukupno ${letters(sum)}. Za pitanje o celoj reči dovoljan je običan skup. Za pitanje o početku nije: skup vidi reč kao celinu i ne zna kako ona počinje.` });
      if (dup) f.push({ op: lead - 1, rows: words, dup: true, got: [], say: `Pogledaj početke. Istaknuta slova ponavljaju ono što već piše u nekoj reči iznad: od ${letters(sum)}, ${dup} ${plural(dup, "je višak", "su višak", "je višak")}. Pitanje o početku se odnosi baš na taj zajednički deo.` });
      f.push({ op: lead - 1, count: n0, ends: words.map((w) => t.by.get(w)), got: [], say: `${dup ? "Zato se isti početak napiše jednom, a reči se razdvoje tek gde se razlikuju." : "Reči se napišu kao put, slovo po slovo, a put kreće od zajedničkog korena."} Dobija se stablo u kom je svaki čvor jedan početak, a put od korena do njega je njegov tekst. Prsten kaže da se tu neka reč i završava.` });
      let count = n0, ends = words.map((w) => t.by.get(w)), trap = false, plain = false;
      const res = answers(ops);
      ops.forEach((o, op) => {
        if (op < lead) return;
        if (o.kind === "insert") { const before = count; for (let i = 1; i <= o.text.length; i++) count = Math.max(count, t.by.get(o.text.slice(0, i)) + 1); const id = t.by.get(o.text), again = ends.includes(id); ends = [...new Set([...ends, id])];
          f.push({ op, ok: true, count, ends, at: id, got: [...got], say: `Ubacuje se ${q(o.text)}. ${again ? "Ta reč je već tu, pa se ništa ne menja." : count === before ? "Put već postoji, pa je dovoljno dodati prsten. Nijedno slovo se ne upisuje." : `${plural(count - before, "Nastaje", "Nastaju", "Nastaje")} ${nodes(count - before)}, a ostatak puta je već bio tu.`}` }); return; }
        const path = [0]; for (let i = 1; i <= o.text.length; i++) { const id = t.by.get(o.text.slice(0, i)); if (id == null || id >= count) break; path.push(id); }
        const hit = path.length - 1 === o.text.length, ans = res[got.length]; got.push(ans);
        const say = !hit ? `${code(`${o.kind} ${o.text}`)}: put se prekida ${path.length === 1 ? "već kod korena" : `posle ${q(o.text.slice(0, path.length - 1))}`}, jer nijedna reč ne ide dalje slovom ${q(o.text[path.length - 1])}. Odgovor je <b>false</b>.`
          : o.kind === "startsWith" ? `${code(`startsWith ${o.text}`)}: ${plain ? "put postoji" : "ovde se pita samo da li put postoji. Postoji"}, pa je <b>true</b>.${plain || ends.includes(path.at(-1)) ? "" : " Isti tekst, isto mesto u stablu, a za celu reč bi odgovor bio drugačiji."}`
            : ans ? `${code(`search ${o.text}`)}: put postoji i na kraju je prsten, pa je <b>true</b>.` : `${code(`search ${o.text}`)}: ${trap ? "put postoji, prstena nema" : `put postoji, jer je ${q(o.text)} početak neke ubačene reči. Ali baš ta reč <b>nije ubačena</b>, i zato nema prstena`}. Odgovor je <b>false</b>.`;
        if (hit && o.kind === "startsWith") plain = true; if (hit && !ans) trap = true;
        f.push({ op, ok: true, count, ends, path, at: path.at(-1), got: [...got], say });
      });
      f.push({ op: ops.length, done: true, count, ends, got, answer: got, say: `Odgovori su redom: <b>${got.join(", ")}</b>. Za svaki je pređeno najviše onoliko veza koliko traženi tekst ima slova, bez obzira na to koliko je reči ubačeno. U tome je ceo dobitak.` });
      return f;
    },
    draw(f, { ops }) {
      const t = grow(ops);
      if (!f.rows) return [...trie(f, t), ...list(f, ops), legend()];
      const seen = new Set(), out = [];
      f.rows.forEach((w, r) => [...w].forEach((c, i) => {
        const id = t.by.get(w.slice(0, i + 1)), again = seen.has(id); seen.add(id);
        out.push(mark.cell(again ? `d${r}_${i}` : "n" + id, 110 + i * 40, 40 + r * 38, 28, 28, c, { round: true, size: 15, state: f.dup && again ? "compare" : "idle" }));
      }));
      return [...out, ...list(f, ops)];
    },
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("Trie")} sa tri naredbe. ${code("insert(word)")} ubaci reč. ${code("search(word)")} kaže da li je baš ta reč ubačena. ${code("starts_with(prefix)")} kaže da li neka ubačena reč počinje tim tekstom.</p>
        <pre>insert("apple")
search("apple")       -> true
search("app")         -> false    „app“ je samo početak
starts_with("app")    -> true
insert("app")
search("app")         -> true     tek sada je i reč</pre>`],
      ["Ključno zapažanje", `
        <p>Reči sa istim početkom taj početak ne moraju da čuvaju svaka za sebe. Ako se svaka napiše kao put slovo po slovo od zajedničkog korena, dobije se ${concept("trie", "trie")}: stablo u kom jedan čvor predstavlja jedan početak.</p>
        <p>Otuda odmah sledi i odgovor na drugo pitanje. Čvor postoji samo ako je kroz njega prošla neka ubačena reč. Dakle „neka reč tako počinje“ znači isto što i „taj čvor postoji“.</p>`],
      ["Reč i početak nisu isto", `
        <p>Kad je ubačena samo „apple“, u stablu postoji i put za „app“. Iz samog puta ne može da se vidi da „app“ nije reč. Zato svaki čvor ima oznaku da se tu završava ubačena reč. ${code("search")} je gleda, a ${code("starts_with")} ne. To je jedina razlika između ta dva pitanja.</p>`],
      ["Šta se stvara pri ubacivanju", `
        <p>Nov čvor nastaje samo za slova posle mesta gde se reč odvaja od svega što je već tu. Kad je reč početak neke ranije, ne nastaje nijedan, samo se doda oznaka. Zato broj čvorova nije zbir dužina reči, nego broj različitih početaka.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reči i početci imaju od 1 do 2.000 slova, i to samo mala slova od a do z.</li>
        <li>Svih poziva zajedno je najviše 30.000.</li>
        <li>Brisanja nema, i ne traži se koliko reči počinje nekim tekstom.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Zaboravljena oznaka kraja.</b> Program prođe većinu primera, a ${code("search(\"app\")")} pre ubacivanja pogrešno vrati true.</li>
        <li><b>Kraća reč posle duže.</b> Oznaka mora da se doda i kad nijedan čvor nije nastao.</li>
        <li><b>Duža reč posle kraće.</b> Oznaka kraće ne sme da nestane zato što put sada ide dalje.</li>
        <li><b>Tekst koji nije a–z.</b> Ovde ga nema. U stvarnom programu ${code("letter - b'a'")} za veliko slovo pukne ili pročita pogrešno mesto.</li></ul>`],
    ],
  };

  // ---------- 1. svi početci ----------
  const allPrefixes = {
    id: "svi_poceci", tab: "1. Mapa svih početaka", name: "Mapa svih početaka", file: "all_prefixes", title: "Svaki početak je svoj ključ", height: 340,
    time: "O(L²)", space: "O(n · L²)",
    lead: "Ako se pita za početke, upiši unapred sve početke. Pitanje je tada jedno čitanje iz mape, ali ubacivanje reči od L slova pravi do L novih tekstova.",
    pro: "Oba pitanja su jedno heširanje, bez ikakvog stabla", con: "Isti tekst se prepisuje mnogo puta; duga reč zauzme L²/2 slova",
    why: [["Prednost", "Kad su reči kratke i ubacuju se jednom, a pitanja mnogo, ovo je u nekoliko redova."], ["Mana", "Ubacivanje je najsporije od svih pet rešenja."]],
    frames({ ops }) {
      const t = grow(ops), f = [], got = [], have = [], words = [];
      let inserts = 0, missed = 0;
      const weight = () => have.reduce((s, id) => s + t.all[id].depth, 0);
      const snap = (o) => f.push({ have: [...have], words: [...words], got: [...got], weight: weight(), ...o });
      snap({ op: -1, hl: ["starts: HashMap<String, bool>,"], say: `Mapa je prazna. Ključ će biti početak, a vrednost odgovor na pitanje da li je taj početak i sam ubačena reč.` });
      ops.forEach((o, op) => {
        const path = [...Array(o.text.length + 1)].map((_, i) => t.by.get(o.text.slice(0, i))), id = path.at(-1);
        if (o.kind === "insert") {
          const fresh = path.slice(0, -1).filter((x) => !have.includes(x)), old = path.length - 1 - fresh.length, was = have.includes(id), wasWord = words.includes(id);
          if (!inserts++) fresh.forEach((x, i) => { have.push(x); snap({ op, on: [x], hl: ["self.starts.insert(word[..end].to_string(), false);"], say: i === 0 ? `Početci reči ${q(o.text)}, od najkraćeg. Prvi je prazan tekst: njime počinje svaka reč.` : i === 1 ? `${q(t.all[x].path)} ide kao nov ključ, sa vrednošću false: to je za sada samo početak.` : i === 2 ? `${q(t.all[x].path)} je opet ceo tekst za sebe, iako se od prethodnog razlikuje za jedno slovo.` : `I ${q(t.all[x].path)}, ponovo od prvog slova.` }); });
          else if (fresh.length) { have.push(...fresh); snap({ op, on: fresh, hl: ["self.starts.insert(word[..end].to_string(), false);"], say: `${q(o.text)}: ${old} ${plural(old, "početak je već tu", "početka su već tu", "početaka je već tu")}. ${plural(fresh.length, "Dodaje", "Dodaju", "Dodaje")} se ${join(fresh.map((x) => q(t.all[x].path)))}.` }); }
          if (!was) have.push(id); if (!wasWord) words.push(id);
          snap({ op, ok: true, on: [id], hl: ["self.starts.insert(word, true);"], say: wasWord ? `${q(o.text)} je već u mapi kao reč. Vrednost true se upiše preko istog true.` : was ? `${q(o.text)} je već ključ, ali sa vrednošću false. Ona se menja u true. Tu nov ključ ne treba.` : `${!fresh.length ? `Svi kraći početci reči ${q(o.text)} su već ključevi, pa se dodaje samo ona cela` : `Cela reč ${q(o.text)} ide`}, sa vrednošću true.` });
          return;
        }
        const exists = id != null && have.includes(id), word = exists && words.includes(id), ans = o.kind === "search" ? word : exists;
        got.push(ans);
        snap({ op, ok: true, on: exists ? [id] : [], ask: exists ? null : o.text, hl: [o.kind === "search" ? "self.starts.get(&word) == Some(&true)" : "self.starts.contains_key(&prefix)"], say: !exists ? `Ključa ${q(o.text)} nema: <b>false</b>.${missed++ ? "" : " Da se to sazna, dovoljno je jedno heširanje, a ne prolaz kroz reči."}` : o.kind === "search" ? `Ključ ${q(o.text)} postoji, i vrednost mu je ${word}. ${word ? "To je ubačena reč: <b>true</b>." : "Postoji samo kao početak, pa je odgovor <b>false</b>."}` : `Ključ ${q(o.text)} postoji. Za početak je to dovoljno, vrednost se ne gleda: <b>true</b>.` });
      });
      snap({ op: ops.length, done: true, answer: got, hl: ["for end in 0..word.len() {"], say: `U mapi je ${keys(have.length)}, a u njima ${letters(weight())}. Svaki ključ je jedan čvor stabla iz prethodnog taba, samo što umesto jednog slova čuva ceo put. Stablo za isto treba ${letters(have.length - 1)}.` });
      return f;
    },
    draw(f, { ops }) {
      const t = grow(ops), out = [];
      for (let d = 0; d <= MAX.word; d++) t.all.filter((n) => n.depth === d).sort((a, b) => (a.path < b.path ? -1 : 1)).forEach((n, r) => {
        if (!f.have.includes(n.id)) return;
        const word = f.words.includes(n.id);
        out.push(mark.cell("k" + n.id, 16 + d * 74, 40 + r * 47, 66, 26, n.path || "\"\"", { size: 14, sub: String(word), state: f.on?.includes(n.id) ? "active" : word ? "found" : "idle" }));
      });
      return [label("kl", 16, 26, "starts: početak, a ispod da li je reč"), ...out, ...list(f, ops), label("cnt", 480, 282, `ključeva ${f.have.length}, slova u njima ${f.weight}`, { size: 13 }), ...(f.ask ? [mark.text("no", 480, 308, `nema ključa ${q(f.ask)}`, { size: 14, cls: "strong" })] : [])];
    },
    article: [
      ["Ideja", `<p>${concept("hashmap", "Heš mapa")} odgovara samo na pitanje o celom ključu. Da bi odgovorila i na pitanje o početku, svaki početak mora da bude ključ. Vrednost uz ključ čuva razliku između „reč“ i „samo početak“.</p>`],
      ["Zašto je tačno", `<p>Posle svakog ubacivanja u mapi su tačno svi početci svih ubačenih reči. Zato ključ postoji ako i samo ako neka reč tako počinje. Vrednost true dobija samo cela reč, i nikad se ne vraća na false, jer petlja za početke postojeći ključ ne dira.</p>`],
      ["Složenost", `<p><b>Ubacivanje, O(L²)</b>: početci imaju 0, 1, 2, …, L slova, ukupno oko L²/2, i svi se prepišu. Za reč od 2.000 slova je to dva miliona slova. <b>Pitanje, O(L)</b>, koliko traje heširanje.</p>
        <p><b>Memorija, do O(n · L²).</b> Za kratke reči izgleda bezazleno. Na rečima od 200 slova jedna reč zauzme oko 30 KB.</p>`],
      ["Veza sa stablom", `<p>Ključevi ove mape i čvorovi stabla su isti spisak. Stablo samo primeti da je svaki početak jednak prethodnom plus jedno slovo, pa umesto celog teksta pamti to slovo i vezu. Sve što sledi je ista ideja bez prepisivanja.</p>`],
      ["Zamke", `<ul><li><b>Prepisivanje true sa false.</b> Da se početci upisuju bez provere, ubacivanje „apple“ posle „app“ bi izbrisalo podatak da je „app“ reč.</li>
        <li><b>${code("get(...).is_some()")} za search.</b> Ključ postoji i za reč koja nije ubačena. Mora da se pogleda vrednost.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("word[..end]")} seče po bajtovima. Za mala engleska slova je to isto što i po slovima, a za „č“ bi sečenje usred slova prekinulo program.</li>
        <li>${code("contains_key(&word[..end])")} traži bez novog teksta, a ${code("to_string")} se zove samo kad ključa nema. Sa ${concept("entry", "entry")} bi nov tekst nastao svaki put.</li></ul>`],
    ],
  };

  // ---------- 2. uređen skup ----------
  const orderedSet = {
    id: "uredjen_skup", tab: "2. Uređen skup", name: "Uređen skup reči", file: "ordered_set", title: "Reči sa istim početkom stoje zajedno", height: 320,
    time: "O(L log n)", space: "O(n · L)",
    lead: "Po abecedi su sve reči koje počinju sa „ap“ jedna do druge, a ispred njih nema nijedne veće od samog „ap“. Zato je dovoljno pogledati jednu reč: prvu koja nije manja.",
    pro: "Desetak i više puta manje memorije od svakog stabla slova; dugačku reč samo preuzme", con: "Svako pitanje poredi cele reči, i sporije je od stabla sa 26 mesta",
    why: [["Prednost", "Gotova struktura iz biblioteke, koja uz to ume i da nabroji sve reči sa datim početkom."], ["Mana", "Vreme pitanja raste sa brojem reči."]],
    frames({ ops }) {
      const f = [], got = [], words = [];
      let inserts = 0, hits = 0;
      const snap = (o) => f.push({ words: [...words], got: [...got], ...o });
      snap({ op: -1, hl: ["words: BTreeSet<String>,"], say: `Skup je prazan. On reči stalno drži po abecedi, ma kojim redom stizale. Kako to radi iznutra, ovde nije važno.` });
      ops.forEach((o, op) => {
        if (o.kind === "insert") {
          const again = words.includes(o.text); if (!again) { words.push(o.text); words.sort(); }
          const i = words.indexOf(o.text), next = words[i + 1];
          snap({ op, ok: true, on: o.text, hl: ["self.words.insert(word);"], say: again ? `${q(o.text)} je već u skupu. Skup ne čuva dvaput istu reč.` : !inserts++ ? `${q(o.text)} ulazi kao jedna celina. Početci se ne izdvajaju, i ništa se ne deli.` : next?.startsWith(o.text) ? `${q(o.text)} staje ispred ${q(next)}: kad je jedna reč početak druge, kraća je po abecedi prva. Na tome počiva odgovor o početku.` : `${q(o.text)} ide na svoje mesto po abecedi${next ? `, ispred ${q(next)}` : ", na kraj"}.` });
          return;
        }
        const i = words.findIndex((w) => w >= o.text), first = words[i];
        if (o.kind === "search") { const ans = words.includes(o.text); got.push(ans); snap({ op, ok: true, ask: o.text, spot: i < 0 ? words.length : i, good: ans, hl: ["self.words.contains(&word)"], say: ans ? `${q(o.text)} je u skupu, ista od prvog do poslednjeg slova: <b>true</b>.` : first?.startsWith(o.text) ? `Tu gde bi ${q(o.text)} stajala je ${q(first)}. Počinje isto, ali to nije ta reč: <b>false</b>.` : `Na mestu gde bi ${q(o.text)} stajala ${first ? `je ${q(first)}` : "nema ničega"}: <b>false</b>.` }); return; }
        const ans = !!first?.startsWith(o.text); 
        snap({ op, ask: o.text, spot: i < 0 ? words.length : i, hl: ["let first = self.words.range::<str, _>(from).next();"], say: `Nađi prvu reč koja nije manja od ${q(o.text)}. ${first ? `To je ${q(first)}.` : `Nema je, sve su manje.`} ${hits++ ? "" : `Svaka reč koja počinje sa ${q(o.text)} je bar toliko velika, pa nijedna od njih ne može da bude ispred.`}` });
        got.push(ans);
        snap({ op, ok: true, ask: o.text, spot: i < 0 ? words.length : i, good: ans, hl: ["first.is_some_and(|word| word.starts_with(&prefix))"], say: ans ? `${q(first)} počinje sa ${q(o.text)}: <b>true</b>. Da ih ima još, stajale bi odmah iza nje.` : `${first ? `${q(first)} ne počinje sa ${q(o.text)}, a da ijedna takva postoji, bila bi ispred nje` : "Nema reči koja bi to mogla da bude"}. Dalje ne treba gledati: <b>false</b>.` });
      });
      snap({ op: ops.length, done: true, answer: got, hl: ["let from = (Included(prefix.as_str()), Unbounded);"], say: `U skupu je ${words.length} ${plural(words.length, "reč", "reči", "reči")} i ${letters(words.reduce((s, w) => s + w.length, 0))}, svaka napisana u celini. Zajednički početci se ponavljaju, a ipak je ovo najmanja struktura od svih pet: nema nijednu vezu po slovu.` });
      return f;
    },
    draw(f, { ops }) {
      const out = [label("sl", 30, 26, "words, po abecedi")], row = (key, text, x, y, look) => [...text].map((c, i) => mark.cell(`${key}_${i}`, x + i * 27, y, 25, 26, c, { size: 15, state: look(i) }));
      const target = f.ask ? f.words[f.spot] : null, same = target ? [...f.ask].findIndex((c, i) => target[i] !== c) : 0, common = !target ? 0 : same < 0 ? f.ask.length : same;
      f.words.forEach((w, r) => out.push(...row("w" + w, w, 30, 38 + r * 36, (i) => (f.ask ? (w === target ? (i < common ? (f.good ? "found" : "compare") : "idle") : "dim") : w === f.on ? "active" : "idle"))));
      if (f.ask) {
        const y = 38 + f.spot * 36;
        out.push(...row("q", f.ask, 260, y, () => "active"), label("ql", 260, y + 44, target ? `zajedničkih slova: ${common} od ${f.ask.length}` : "ispod svih reči", { size: 13 }));
        if (target) out.push(mark.link("to", 252, y + 13, 30 + target.length * 27 + 6, y + 13, { arrow: true, state: "active" }));
      }
      return [...out, ...list(f, ops)];
    },
    article: [
      ["Ideja", `<p>Rečnik na papiru rešava isti problem bez ikakvog stabla: reči su po abecedi, pa su sve koje počinju sa „ap“ na jednom mestu. ${concept("btreeset", "BTreeSet")} drži taj red i dok se reči dodaju.</p>`],
      ["Zašto je jedna reč dovoljna", `<p>Neka je p traženi početak. Svaka reč koja počinje sa p po abecedi nije ispred p, jer je ili jednaka ili duža. Uz to, između p i reči koja njime počinje ne može da stane nijedna koja njime ne počinje: takva bi se već u prvih nekoliko slova razlikovala, pa bi bila ili ispred svih ili iza svih.</p>
        <p>Zato prva reč koja nije manja od p ili počinje sa p, ili takve nema.</p>`],
      ["Složenost", `<p><b>Vreme, O(L log n)</b>: oko log n poređenja, a svako gleda najviše L slova, i stane na prvom različitom. <b>Memorija, O(n · L)</b>: sam tekst, po 24 bajta za svaki ${code("String")} i malo za stablo skupa.</p>
        <p>Dubina skupa raste veoma sporo, jer u jednom njegovom čvoru stoji do 11 reči. Vreme pitanja je u merenju od 10 do 30.000 reči poraslo oko četiri puta.</p>`],
      ["Šta ume, a stablo slova teže", `<p>Sve reči sa početkom p su u opsegu odmah iza nađene. ${code("range(from).take_while(|w| w.starts_with(p))")} ih nabraja redom. Dopunjavanje pri kucanju traži baš to, a ne odgovor da ili ne.</p>`],
      ["Zamke", `<ul><li><b>Gornja granica opsega.</b> Nije potrebna, i lako se pogreši: „sledeći tekst posle p“ ne postoji uvek u lepom obliku. Dovoljno je proveriti prvu reč.</li>
        <li><b>Bajtovi, a ne abeceda.</b> Rust poredi tekst po bajtovima. Za a–z je to abeceda, a „č“ dolazi posle „z“, i velika slova pre malih. Na ispravnost pitanja o početku to ne utiče, samo na redosled ispisa.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>Skup čuva ${code("String")}, a granica je ${code("&str")}. Zato piše ${code("range::<str, _>")}: bez toga prevodilac ne zna po kom tipu se poredi.</li>
        <li>Običan zapis ${code("prefix..")} ovde ne prolazi, jer ${code("str")} nema poznatu veličinu. Par ${code("(Included(...), Unbounded)")} govori isto.</li></ul>`],
    ],
  };

  // ---------- 3. mapa dece ----------
  /** Donja slika: naslov i ono što čuva čvor u kom se sada radi. */
  const inspector = (t, f, title) => label("it", W / 2, 318, title(nameOf(t, f.look ?? 0)), { anchor: "middle" });
  const kidsOf = (t, f) => t.all.filter((n) => n.parent === (f.look ?? 0) && n.id < f.count);
  const mapChildren = {
    id: "mapa_dece", tab: "3. Stablo, mapa dece", name: "Stablo sa mapom dece", file: "map_children", title: "Čvor pamti samo slova koja ima", height: 380,
    time: "O(L)", space: "O(n · L)",
    lead: "Svaki čvor ima malu heš mapu: slovo, pa dete. Reč je put kroz te mape, i dužina puta ne zavisi od broja reči.",
    pro: "Radi za bilo koje znakove, ne samo za 26 slova", con: "Svaki čvor plaća celu mapu, pa ne štedi ni vreme ni memoriju",
    why: [["Prednost", "Jedino od tri stabla koje bi radilo i kad se za znak uzme bilo koji bajt."], ["Mana", "Heširanje za svako slovo, a najmanja mapa je veća od 26 praznih veza."]],
    frames: ({ ops }) => treeFrames(ops, {
      hl: { open: ["root: Node,"], create: ["node = node.children.entry(letter).or_default();"], hop: ["node = node.children.entry(letter).or_default();"], mark: ["node.is_word = true;"], step: ["node = node.children.get(&letter)?;"], miss: ["node = node.children.get(&letter)?;"], search: ["self.walk(&word).is_some_and(|node| node.is_word)"], prefix: ["self.walk(&prefix).is_some()"] },
      open: `Na početku postoji samo koren. Njegova mapa je prazna i još ništa ne zauzima. Donja slika će pokazivati mapu čvora u kom se radi.`,
      create: (w, i) => (i === 1 ? `Ubacuje se ${q(w)}. U korenu se traži ${q(w[0])}. Nema ga, pa mapa dobija nov zapis: slovo i nov, prazan čvor.` : i === 2 ? `Sada se radi u čvoru ${q(w.slice(0, 1))}. Ni on nema nijedno dete, pa ${q(w[1])} pravi prvu mapu samo za taj čvor.` : `${q(w[i - 1])}: opet nov čvor i u prethodnom nova mapa, zbog jednog deteta.`),
      gap: (c, path) => `U mapi čvora ${q(path)} nema slova ${q(c)}, pa se tu odvaja.`,
      many: () => `Kod je isti kao za postojeće: ${code("entry")} vrati dete, a ${code("or_default")} ga napravi ako ga nema.`,
      step: (w, i) => (i === 1 ? `Pitanje kreće od korena. Slovo ${q(w[0])} se hešira i nađe u njegovoj mapi.` : `U mapi čvora ${q(w.slice(0, i - 1))} se traži ${q(w[i - 1])}: postoji, silazi se.`),
      miss: `Znak ${code("?")} tu prekida funkciju i vraća ${code("None")}.`,
      end: (t, count, ops) => `Slova u rečima je bilo ${total(ops)}, a stablo ima ${nodes(count - 1)} ispod korena. Svaki čvor koji ima decu drži i svoju mapu, i to je skriven trošak: najmanja mapa odmah zauzme mesta za nekoliko zapisa.`,
    }),
    draw(f, { ops }) {
      const t = grow(ops), ks = kidsOf(t, f), w = 64, shown = ks.length + (f.want && !ks.some((k) => k.letter === f.want) ? 1 : 0), x0 = (W - shown * w) / 2;
      return [...trie(f, t), ...list(f, ops), legend(), inspector(t, f, (n) => `mapa dece, čvor: ${n}`),
        ...ks.map((k, i) => mark.cell("m" + k.id, x0 + i * w, 330, w - 8, 30, `${k.letter} →`, { size: 15, state: k.letter === f.want ? "active" : "idle" })),
        ...(shown > ks.length ? [mark.cell("mx", x0 + ks.length * w, 330, w - 8, 30, `${f.want} ?`, { size: 15, state: "ghost" })] : []),
        ...(shown ? [] : [label("me", W / 2, 350, "prazna", { anchor: "middle" })])];
    },
    article: [
      ["Ideja", `<p>Čvor odgovara na jedno pitanje: koje dete ima za ovo slovo. ${concept("hashmap", "HashMap")} je najočigledniji način da se to zapiše. Uz nju ide još oznaka da se tu završava reč.</p>
        <p>Cela struktura je rekurzivan tip: čvor ima mapu čvorova. Kod oba pitanja je isti silazak, ${code("walk")}, a razlikuje se samo šta se na kraju gleda.</p>`],
      ["Zašto je tačno", `<p>Do jednog teksta od korena vodi najviše jedan put, jer čvor za svako slovo ima najviše jedno dete. Ubacivanje napravi ceo put i označi kraj. Zato put postoji ako i samo ako je neka reč njime prošla, a oznaka postoji ako i samo ako se neka tu završila.</p>`],
      ["Složenost", `<p><b>Vreme, O(L)</b> za sve tri naredbe, gde je L dužina teksta. Broj reči se nigde ne pojavljuje. <b>Memorija, O(n · L)</b> u najgorem slučaju, kad reči ništa ne dele.</p>`],
      ["Zašto mapa ne štedi", `<p>Očekivanje je da mapa pobeđuje po memoriji, jer čuva samo postojeću decu. Merenje kaže suprotno: ovo stablo je na svim merenim veličinama zauzelo <b>više</b> od stabla sa 26 mesta. Mapa sama zauzima 48 bajtova u čvoru, a čim dobije prvi zapis, zauzme mesto za nekoliko njih. Većina čvorova u ovakvom stablu ima baš jedno dete.</p>
        <p>Štedljiviji oblik je mali uređen niz parova (slovo, broj čvora) u svakom čvoru. Takav je u kartici za druge projekte.</p>`],
      ["Kada ipak mapa", `<p>Kad znak može da bude bilo šta, 26 mesta ne postoji. Sa ${code("HashMap<char, Node>")} isto stablo radi i za „č“ i za znakove drugih pisama. Još jednostavnije: ostavi bajtove, kao ovde, i stablo radi za svaki UTF-8 tekst, samo što je „č“ tada dva koraka.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("node = node.children.entry(letter).or_default()")}: ${code("node")} je ${code("&mut Node")} koja se u svakom krugu premesti na dete. Stara pozajmica se time završava, pa prevodilac nema primedbu.</li>
        <li>${code("get(&letter)?")} u funkciji koja vraća ${code("Option")} odmah izađe sa ${code("None")}. Vidi ${concept("operator-upitnik", "operator ?")}.</li></ul>`],
    ],
  };

  // ---------- 4. 26 mesta ----------
  const boxed = {
    id: "dvadeset_sest", tab: "4. Stablo, 26 mesta", name: "Stablo sa 26 mesta", file: "boxed_children", title: "Slovo je odmah i broj mesta", height: 380,
    time: "O(L)", space: "O(n · L)",
    lead: "Slova ima samo 26, pa čvor umesto mape ima 26 unapred pripremljenih mesta. Za „p“ se gleda mesto 15, bez traženja i bez heširanja.",
    pro: "Korak je jedno čitanje sa poznatog mesta", con: "Čvor zauzima 216 bajtova i kad ima jedno dete, i svaki se posebno traži od sistema",
    why: [["Prednost", "Najčešći oblik u udžbenicima: kod je kratak, a koraci su očigledni."], ["Mana", "Ubacivanje većinu vremena troši na zauzimanje čvorova."]],
    frames: ({ ops }) => treeFrames(ops, {
      hl: { open: ["root: Node,"], create: ["node = place.get_or_insert_with(Box::default);"], hop: ["node = place.get_or_insert_with(Box::default);"], mark: ["node.is_word = true;"], step: ["node = place.as_deref()?;"], miss: ["node = place.as_deref()?;"], search: ["self.walk(&word).is_some_and(|node| node.is_word)"], prefix: ["self.walk(&prefix).is_some()"] },
      open: `Koren je jedan čvor. Dole je ono što on drži: 26 mesta, po jedno za svako slovo, sva prazna. Zauzeta su odmah, iako dece nema.`,
      create: (w, i) => (i === 1 ? `Ubacuje se ${q(w)}. Slovo ${q(w[0])} je mesto broj ${w.charCodeAt(0) - 97}. Prazno je, pa se zauzme nov čvor i veza do njega upiše baš tu.` : i === 2 ? `U čvoru ${q(w.slice(0, 1))} je to mesto ${w.charCodeAt(1) - 97}. Iskorišćeno je jedno od 26, a ostalih 25 stoji prazno. Tako će biti u većini čvorova.` : `${q(w[i - 1])}, mesto ${w.charCodeAt(i - 1) - 97}: još jedan čvor sa svojih 26 mesta.`),
      gap: (c, path) => `U čvoru ${q(path)} je mesto za ${q(c)} prazno, pa se tu odvaja.`,
      many: (fresh) => `Svaki je posebno zauzet komad memorije, ukupno ${LC.esc((fresh.length * 216).toLocaleString("sr-Latn"))} bajtova.`,
      step: (w, i) => (i === 1 ? `Pitanje: od slova ${q(w[0])} se oduzme ${q("a")} i dobije mesto ${w.charCodeAt(0) - 97}. Tamo je veza, pa se silazi.` : `${q(w[i - 1])} je mesto ${w.charCodeAt(i - 1) - 97}. Popunjeno je, ide se dalje. Ništa se ne poredi, samo se čita.`),
      miss: `Mesto postoji, ali je u njemu ${code("None")}.`,
      end: (t, count) => `Stablo ima ${nodes(count)} sa korenom, dakle ${count * 26} mesta za veze, a popunjeno je ${count - 1}. Sve ostalo je cena za to što se slovo nalazi bez traženja.`,
    }),
    draw(f, { ops }) {
      const t = grow(ops), ks = kidsOf(t, f);
      return [...trie(f, t), ...list(f, ops), legend(), inspector(t, f, (n) => `26 mesta za decu, čvor: ${n}`),
        ...Array.from({ length: 26 }, (_, i) => { const c = String.fromCharCode(97 + i), has = ks.some((k) => k.letter === c); return mark.cell("p" + i, 16 + i * 28, 330, 26, 28, c, { size: 14, state: c === f.want ? (has ? "active" : "compare") : has ? "found" : "dim" }); })];
    },
    article: [
      ["Ideja", `<p>Kad su mogući ključevi mali brojevi od 0 do 25, mapa nije potrebna: ključ je indeks. To je ${concept("direktno-adresiranje", "direktno adresiranje")}. Razlika ${code("letter - b'a'")} za „a“ daje 0, a za „z“ 25.</p>`],
      ["Zašto je tačno", `<p>Svako slovo ima tačno jedno mesto, i dva različita nikad nisu na istom. Zato su putevi jednoznačni, isto kao sa mapom, a prazno mesto znači „nijedna reč ne ide ovuda“.</p>`],
      ["Složenost", `<p><b>Vreme, O(L)</b>, uz najjeftiniji mogući korak. <b>Memorija, O(n · L)</b> čvorova, ali svaki od 216 bajtova: 26 veza po 8, i oznaka kraja koju poravnanje proširi na 8.</p>
        <p>Najgori slučaj koji zadatak dozvoljava, 30.000 reči od po 2.000 slova bez zajedničkih početaka, tražio bi oko 13 GB. Takav ulaz se u praksi ne pojavljuje, ali pokazuje koliko je ovo stablo rasipno za duge reči.</p>`],
      ["Gde odlazi vreme", `<p>Kod pitanja skoro sve ode na čekanje memorije: čvorovi su razbacani, i svaki korak može da traži nov komad. Kod ubacivanja se za svaki nov čvor od sistema traži 216 bajtova, koji se zatim popune nulama.</p>`],
      ["Zamke", `<ul><li><b>Znak van a–z.</b> ${code("letter - b'a'")} za veliko slovo prekine program u režimu sa proverama, a bez njih da broj preko 25, pa program stane na pristupu nizu. Ovde zadatak garantuje mala slova.</li>
        <li><b>Brisanje dubokog stabla.</b> ${code("Box")} se oslobađa rekurzivno, po jedan poziv za svako slovo. Za 2.000 slova je to u redu, a za tekstove od više stotina hiljada ne bi bilo.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("Option<Box<Node>>")} zauzima 8 bajtova, isto koliko i sama veza: ${code("None")} je nula. Vidi ${concept("option-box", "Option<Box<T>>")}.</li>
        <li>${concept("get-or-insert-with", "get_or_insert_with")} pravi čvor samo kad je mesto prazno, i u oba slučaja vrati ${code("&mut")} na njega.</li>
        <li>${code("as_deref")} od ${code("&Option<Box<Node>>")} napravi ${code("Option<&Node>")}, pa ${code("?")} odmah daje čvor.</li>
        <li>${code("derive(Default)")} radi za niz do 32 člana, pa 26 praznih mesta ne mora da se piše.</li></ul>`],
    ],
  };

  // ---------- 5. niz čvorova ----------
  const arena = {
    id: "niz_cvorova", tab: "5. Stablo u jednom nizu", name: "Stablo u jednom nizu", file: "arena", title: "Veza je redni broj, a ne adresa", height: 400, best: true, technique: ["Direct addressing", "Trie"],
    time: "O(L)", space: "O(n · L)",
    lead: "Isto stablo sa 26 mesta, ali svi čvorovi stoje jedan za drugim u jednom nizu. Veza je mesto u tom nizu, pa staje u 4 bajta umesto u 8.",
    pro: "Najbrže ubacivanje među stablima, i brža pitanja kad je reči mnogo", con: "I dalje 108 bajtova po slovu: za dugačke reči gubi od uređenog skupa",
    why: [["Zašto ovo", "Vreme ne zavisi od broja reči, a konstanta je najmanja od tri stabla."], ["Kada ne", "Kad su reči dugačke ili ih ima toliko da je memorija važna."]],
    frames: ({ ops }) => treeFrames(ops, {
      hl: { open: ["nodes: vec![Node::default()],"], create: ["next = self.nodes.len() as u32;", "self.nodes.push(Node::default());"], hop: ["at = next as usize;"], mark: ["self.nodes[at].is_word = true;"], step: ["next => node = &self.nodes[next as usize],"], miss: ["0 => return None,"], search: ["self.walk(&word).is_some_and(|node| node.is_word)"], prefix: ["self.walk(&prefix).is_some()"] },
      open: `Dole je niz ${code("nodes")}, i u njemu samo koren, na mestu 0. On nije ničije dete, pa broj 0 u nekoj vezi može da znači „nema deteta“.`,
      create: (w, i, id) => (i === 1 ? `Ubacuje se ${q(w)}. Koren nema dete za ${q(w[0])}, pa se nov čvor doda na kraj niza. To je mesto ${id}, i taj broj se upiše u koren. Luk pokazuje vezu.` : i === 2 ? `${q(w[1])} dobija mesto ${id}. Nova reč obično nastaje kao niz susednih čvorova, pa pri prolasku sledeći čvor procesor često već ima pri ruci.` : `${q(w[i - 1])} ide na mesto ${id}.`),
      gap: (c, path) => `Čvor ${q(path)} na mestu za ${q(c)} ima nulu, pa se tu odvaja.`,
      many: (fresh) => `${fresh.length === 1 ? `Ide na mesto ${fresh[0]}` : `Idu na mesta od ${fresh[0]} do ${fresh.at(-1)}`}, na kraj niza, ma gde da se u stablu odvojila.`,
      step: (w, i) => (i === 1 ? `Pitanje: u korenu se pročita broj za ${q(w[0])} i skoči na to mesto u nizu.` : `Broj za ${q(w[i - 1])} nije nula, pa je to sledeće mesto.`),
      miss: `U nizu dece na tom mestu piše 0.`,
      end: (t, count, ops) => `${nodes(count)} u jednom nizu, svaki od 108 bajtova. Slova u rečima je bilo ${total(ops)}. Sistem je za memoriju pitan samo kad nizu ponestane mesta, a ne za svaki čvor. Put kroz stablo je ostao isti.`,
    }),
    draw(f, { ops }) {
      const t = grow(ops), w = 28, x0 = 16, mx = (id) => x0 + id * w + 13, from = f.look, to = f.want == null ? null : kidsOf(t, f).find((k) => k.letter === f.want)?.id;
      return [...trie(f, t), ...list(f, ops), legend(), label("it", x0, 320, `nodes: mesto u nizu je broj čvora`),
        ...t.all.filter((n) => n.id < f.count).map((n) => mark.cell("v" + n.id, x0 + n.id * w, 352, w - 2, 26, n.id ? n.letter : "•", { size: 14, sub: n.id, state: n.id === f.at || f.fresh?.includes(n.id) ? "active" : f.path?.includes(n.id) ? "compare" : f.ends.includes(n.id) ? "found" : "idle" })),
        ...(to != null && from != null ? [mark.arc("hop", mx(from), mx(to), 349, { state: "active", lift: 16 })] : [])];
    },
    article: [
      ["Ideja", `<p>Stablo sa 26 mesta ima dve mane koje nemaju veze sa samom idejom: veza zauzima 8 bajtova, i svaki čvor se posebno zauzima. Obe nestanu kad se svi čvorovi stave u jedan ${concept("vec", "Vec")}, a veza bude ${code("u32")}, redni broj čvora. Takav raspored se često zove <b>arena</b>.</p>`],
      ["Zašto nula sme da znači „nema“", `<p>Na mestu 0 je koren. Nijedan čvor nema koren za dete, pa se broj 0 kao prava veza nikad ne pojavljuje. Zato nov čvor, popunjen nulama, već ispravno kaže da nema nijedno dete, i ${code("Option")} nije potreban.</p>`],
      ["Zašto je tačno", `<p>Čvorovi se samo dodaju na kraj i nikad ne uklanjaju. Broj jednom dodeljen čvoru zato zauvek pokazuje na njega, i kad se ceo niz premesti na veće mesto. Adresa to ne bi preživela, a broj hoće.</p>`],
      ["Složenost", `<p><b>Vreme, O(L)</b> za pitanje. Za ubacivanje je O(L) u proseku: kad se niz popuni, udvostruči se i prepiše, ali je to raspoređeno na sve čvorove dodate do tada. <b>Memorija, O(n · L)</b> čvorova po 108 bajtova, i do duplo više dok se niz udvostručuje.</p>`],
      ["Gde gubi", `<p>Svako slovo koje nije u zajedničkom početku košta ceo čvor. Kod reči od 200 slova, koje se razlikuju već posle desetak, skoro celo stablo su lanci čvorova sa po jednim detetom. ${concept("btreeset", "Uređen skup")} takvu reč samo preuzme, i u merenju je tada daleko brži.</p>
        <p>Pravi lek su zbijena stabla: lanac bez grananja postane jedan čvor sa komadom teksta (na engleskom radix tree). Kod je znatno duži, jer čvor pri ubacivanju ponekad mora da se podeli.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("self.nodes[at]")} se svaki put traži ispočetka. Zadržana ${code("&mut")} na čvor ne bi dozvolila ${code("push")} u isti niz, i to s razlogom: ${code("push")} sme da premesti sve.</li>
        <li>${code("as u32")} je ovde bezbedno: preko četiri milijarde čvorova bi zauzelo preko 460 GB.</li>
        <li>Oslobađanje je jedan potez, bez rekurzije, pa dužina reči nije ograničena stekom.</li></ul>`],
    ],
  };

  LC.start({
    number: 208, title: "Implement Trie (Prefix Tree)", difficulty: "Srednje", url: "https://leetcode.com/problems/implement-trie-prefix-tree/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "pretraga-po-prefiksu",
      summary: "Struktura za reči sa naredbama insert, search (cela reč) i startsWith (počinje li neka reč ovako).",
      topics: ["Strings", "Trie"],
      techniques: ["Direct addressing", "Hash table", "Trie"],
      structures: ["BTreeSet", "HashMap", "String", "Trie", "Balanced tree", "Vec"],
      rust: ["Default", "entry", "get_or_insert_with", "impl and methods", "is_some_and and is_none_or", "match", "? operator", "Option<Box<T>>", "or_default"],
    },
    input: {
      fields: [{ id: "ops", label: "naredbe (insert, search, startsWith)", size: 60 }],
      presets: [
        { label: "Početak koji kasnije postane reč", values: { ops: "insert apple, insert apt, insert bat, search app, startsWith app, insert app, search app, startsWith bar" } },
        { label: "LeetCode primer", values: { ops: "insert apple, search apple, search app, startsWith app, insert app, search app" } },
        { label: "Bez zajedničkih slova", values: { ops: "insert mak, insert lav, insert zec, search lav, startsWith ma, startsWith a" } },
        { label: "Svaka reč je početak sledeće", values: { ops: "insert s, insert so, insert sok, insert sokak, search soka, search so, startsWith soka" } },
        { label: "Ista reč dvaput", values: { ops: "insert ko, insert ko, search ko, search k, startsWith kol" } },
      ],
      parse(v) {
        const ops = v.ops.split(",").map((s) => s.trim()).filter(Boolean).map((s) => {
          const m = /^(insert|search|startsWith)\s+([a-z]+)$/.exec(s);
          if (!m) throw new Error(`„${s.slice(0, 24)}“: naredba je insert, search ili startsWith, pa razmak i mala slova a–z.`);
          if (m[2].length > MAX.word) throw new Error(`„${m[2].slice(0, 12)}“: za prikaz treba najviše ${MAX.word} slova.`);
          return { kind: m[1], text: m[2] };
        });
        if (ops.length > MAX.ops) throw new Error(`za prikaz treba najviše ${MAX.ops} naredbi.`);
        if (ops[0]?.kind !== "insert") throw new Error("prva naredba neka bude insert.");
        if (!ops.some((o) => o.kind !== "insert")) throw new Error("treba bar jedno pitanje: search ili startsWith.");
        const { all } = grow(ops);
        if (all.length > MAX.nodes) throw new Error("za prikaz ima previše različitih početaka; skrati reči.");
        if (all.filter((n) => !all.some((m) => m.parent === n.id)).length > MAX.leaves) throw new Error(`za prikaz stablo sme da ima najviše ${MAX.leaves} krajeva.`);
        return { ops };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), abc = rnd() < 0.5 ? "ab" : "aklz";
        const word = () => Array.from({ length: 1 + pick(MAX.word) }, () => abc[pick(abc.length)]).join("");
        for (;;) {
          const ops = [{ kind: "insert", text: word() }, ...Array.from({ length: pick(MAX.ops - 1) }, () => ({ kind: ["insert", "insert", "search", "startsWith"][pick(4)], text: word() }))];
          ops.push({ kind: pick(2) ? "search" : "startsWith", text: rnd() < 0.6 ? ops[pick(ops.length)].text.slice(0, 1 + pick(MAX.word)) : word() });
          const { all } = grow(ops);
          if (all.length <= MAX.nodes && all.filter((n) => !all.some((m) => m.parent === n.id)).length <= MAX.leaves) return { ops };
        }
      },
      /** Nezavisno od scena: spisak reči i prolaz kroz njega za svako pitanje. */
      valid: ({ ops }, ans) => JSON.stringify(ans) === JSON.stringify(answers(ops)),
    },
    scenes: [task, allPrefixes, orderedSet, mapChildren, boxed, arena],
    compare: {
      nLabel: "broj ubačenih reči",
      layouts: [["insert", "ubacivanje"], ["query", "pitanja"], ["mixed", "naizmenično"], ["long_insert", "ubacivanje, 200 slova"], ["long_query", "pitanja, 200 slova"]],
      benchNote: "Vreme je po jednoj naredbi. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako merenje u novom procesu. Obične reči su od slogova, 4 do 12 slova, pa dele početke kao i prave. Reči od 200 slova se razlikuju posle prvih desetak. Pola pitanja je o ubačenoj reči. U naredbu ulazi i oslobađanje teksta koji je stigao, jednako za sve, a oslobađanje cele strukture se ne meri.",
      verdictTitle: "Izabrano: stablo u jednom nizu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`), kb = (b) => (b < 1000 ? `${num(Math.round(b))} B` : `${num(Math.round(b / 100) / 10)} KB`);
        const N = 30000, i = at("insert", N), k = at("query", N), m = at("mixed", N), mem = at("memory", N), li = at("long_insert", 1000), lq = at("long_query", 1000), lm = at("long_memory", 1000);
        const names = { all_prefixes: "mapa svih početaka", ordered_set: "uređen skup", map_children: "mapa dece", boxed_children: "26 mesta" }, kinds = { insert: "ubacivanje", query: "pitanja", mixed: "naizmenično", long_insert: "ubacivanje reči od 200 slova", long_query: "pitanja za reči od 200 slova" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => bench[l].filter((r) => r[s] < r.arena * 0.9).sort((a, b) => a[s] / a.arena - b[s] / b.arena).slice(0, 1).map((r) => `${names[s]}, ${kinds[l]}: najviše za n = ${num(r.n)}, ${t(r[s])} prema ${t(r.arena)}`)));
        const order = Object.keys(names).concat("arena"), row = (name, r) => `<tr><td>${name}</td>${order.map((s) => `<td class="num">${kb(r[s])}</td>`).join("")}</tr>`;
        return `<p>Tri stabla jedina imaju vreme O(L), bez obzira na broj reči, a ovo je od njih najbrže. Sa ${num(N)} reči ubacivanje traje ${t(i.arena)}, a pitanje ${t(k.arena)}.</p>
        <ul><li><b>Zašto ne 26 mesta sa posebnim čvorovima:</b> isti put kroz stablo, ali je ubacivanje ${x(i.boxed_children, i.arena)} puta sporije, a pitanje ${x(k.boxed_children, k.arena)} puta. Dok je reči malo, pitanja su im praktično jednaka.</li>
        <li><b>Zašto ne mapa dece:</b> naizmenične naredbe su ${x(m.map_children, m.arena)} puta sporije, a ni memorije ne štedi.</li>
        <li><b>Zašto ne mapa svih početaka:</b> pitanje je blizu, ${t(k.all_prefixes)}, ali ubacivanje je ${x(i.all_prefixes, i.arena)} puta sporije. Za reč od 200 slova je to ${t(li.all_prefixes)}.</li>
        <li><b>Zašto ne uređen skup:</b> za obične reči su pitanja ${x(k.ordered_set, k.arena)} puta sporija, i sve sporija što je reči više. Ali troši ${x(mem.arena, mem.ordered_set)} puta manje memorije.</li>
        <li><b>Gde izabrano gubi</b>, za više od 10 %: ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini"}. Na rečima od 200 slova uređen skup je bolji po svemu: ubacivanje ${t(li.ordered_set)} prema ${t(li.arena)}, pitanje ${t(lq.ordered_set)} prema ${t(lq.arena)}.</li></ul>
        <p>Memorija po reči, izmerena posle svih ubacivanja:</p>
        <table><thead><tr><th>reči</th>${order.map((s) => `<th>${names[s] ?? "jedan niz"}</th>`).join("")}</tr></thead><tbody>${row(`${num(N)}, 4–12 slova`, mem)}${row("1.000, 200 slova", lm)}</tbody></table>`;
      },
      article: [
        ["Pet odgovora na pitanje „šta je ključ“", `
          <table><thead><tr><th>rešenje</th><th>šta se čuva</th><th>kako se nađe početak</th></tr></thead><tbody>
          <tr><td>mapa svih početaka</td><td>svaki početak kao ceo tekst</td><td>jedno heširanje</td></tr>
          <tr><td>uređen skup</td><td>cele reči, po abecedi</td><td>prva reč koja nije manja</td></tr>
          <tr><td>mapa dece</td><td>jedno slovo po čvoru</td><td>heširanje za svako slovo</td></tr>
          <tr><td>26 mesta</td><td>jedno slovo po čvoru</td><td>indeks za svako slovo, pa skok na adresu</td></tr>
          <tr><td>jedan niz</td><td>jedno slovo po čvoru</td><td>indeks za svako slovo, pa skok na mesto u nizu</td></tr></tbody></table>
          <p>Poslednja tri su ista struktura, i na papiru im je sve jednako. Razlikuje se samo kako čvor pamti decu i gde stoji, a to je u merenju odnos i od nekoliko puta.</p>`],
        ["O(L) nije uvek brže od O(L log n)", `
          <p>Uređen skup na papiru gubi, jer mu vreme raste sa brojem reči. Za dugačke reči ipak ubedljivo pobeđuje. Razlog je u tome šta je jedan korak. Stablo za svako slovo skoči na drugo mesto u memoriji. Skup poredi dva teksta koja stoje uredno jedan pored drugog, i obično stane posle nekoliko slova, jer se reči tu već razlikuju.</p>
          <p>Kod ubacivanja je razlika još veća: skup reč preuzme kakva jeste, a stablo za svako slovo napravi čvor od sto i više bajtova.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Zadatak kakav jeste:</b> kratke reči od malih slova, mnogo pitanja da ili ne. Stablo u jednom nizu.</li>
          <li><b>Stvaran program:</b> najčešće uređen skup, ili još jednostavnije uređen niz. Radi za svaki tekst, troši najmanje memorije, i odmah nabraja sve reči sa datim početkom. Kartica „Pretraga po prefiksu“ ima merenja za taj slučaj.</li>
          <li><b>Tekst se čita slovo po slovo, a pita se posle svakog:</b> stablo, jer se pamti čvor do kog se stiglo, pa je sledeće slovo samo jedan korak. Tako radi ${problem("0139", "word_break", "Word Break")}.</li>
          <li><b>Traži se najduža ubačena reč kojom dati tekst počinje</b> (pozivni broj, putanja): stablo to nađe u jednom silasku.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređen ${code("Vec")} sa ${concept("binarna-pretraga", "binarnom pretragom")}.</b> Ista ideja kao uređen skup, ali svako ubacivanje pomera sve posle svog mesta. Vredi kad su sve reči poznate na početku.</li>
          <li><b>Zbijeno stablo</b> (radix tree). Lanac bez grananja je jedan čvor sa tekstom. Popravilo bi gubitak na dugačkim rečima, uz znatno složenije ubacivanje. Nije mereno ovde.</li>
          <li><b>Veze u jednoj zajedničkoj mapi</b>, sa ključem (čvor, slovo). Nema mape po čvoru, ali ostaje heširanje za svako slovo. Nije mereno ovde.</li>
          <li><b>Spisak reči i prolaz kroz njega.</b> Svako pitanje gleda sve reči, dakle O(n · L). Služi samo za proveru ostalih u testovima.</li></ul>`],
      ],
    },
  });
})();
