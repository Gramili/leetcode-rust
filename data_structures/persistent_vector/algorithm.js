// Persistent vector: stare verzije niza ostaju, a prepisuje se samo put do izmene. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });
  const X0 = 20, RIGHT = 744;

  // ---------- operacije iz unosa ----------
  /** Verzija `v` je broj ili null za sadašnje stanje. */
  const who = (v) => (v == null ? "sada" : `v${v}`);
  const show = (a) => `[${a.join(" ")}]`;
  const answerOf = (saved, now, reads) => `${[...saved.map((a, k) => `v${k} ${show(a)}`), `sada ${show(now)}`].join("; ")}${reads.length ? `; pročitano: ${reads.join(" ")}` : ""}`;
  /** Stanja redom: niz sačuvanih, sadašnje, i kojih se mesta sadašnje razlikuje od poslednje sačuvane. */
  const play = ({ items, ops }, each = () => {}) => {
    const s = { now: [...items], saved: [], reads: [] };
    ops.forEach((op, k) => {
      if (op.kind === "save") s.saved.push([...s.now]);
      else if (op.kind === "set") s.now[op.at] = op.value;
      else if (op.kind === "push") s.now.push(op.value);
      else s.reads.push((op.v == null ? s.now : s.saved[op.v])[op.at]);
      each(op, s, k);
    });
    return s;
  };
  const finalOf = (input) => { const s = play(input); return answerOf(s.saved, s.now, s.reads); };
  const nameOf = (op, saves) => (op.kind === "save" ? `sačuvaj ${who(saves)}` : op.kind === "set" ? `na mesto ${op.at} upiši ${op.value}` : op.kind === "push" ? `dodaj ${op.value} na kraj` : `pročitaj mesto ${op.at} u ${op.v == null ? "sadašnjem stanju" : who(op.v)}`);
  const titles = ({ ops }) => { let saves = 0; return ops.map((op, k) => `${k + 1}. ${nameOf(op, op.kind === "save" ? saves++ : 0)}`); };

  // ---------- redovi polja, za prva dva rešenja i zadatak ----------
  const CX = 92, CW = 36;
  const rowOf = (key, name, a, y, look, o = {}) => [strong(`${key}n`, X0, y + 22, name), ...a.map((x, i) => mark.cell(`${key}${i}`, CX + i * CW, y, CW - 3, 32, String(x), { size: 15, state: look(i), ...o }))];
  const head = (f, what) => [label("top", X0, 22, f.top), strong("cnt", RIGHT, 22, `${what}: ${f.moved}`, { anchor: "end" })];
  const readLine = (f, y) => (f.reads?.length ? [strong("reads", RIGHT, y, `pročitano: ${f.reads.join(" ")}`, { anchor: "end" })] : []);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Niz se menja, a stare verzije moraju da ostanu", height: 330,
    lead: "Niz se menja element po element, a neko i dalje treba njegovo ranije stanje: da poništi izmenu, da uporedi, ili da mirno pročita celinu dok se piše dalje. Obična izmena u mestu to stanje briše.",
    article: [
      ["Šta se traži", `
        <p>Niz sa pet operacija. U polju za unos ${code("*")} sačuva sadašnje stanje kao novu verziju, ${code("2=5")} upiše 5 na mesto 2, ${code("+7")} doda 7 na kraj, ${code("0:2?")} pročita mesto 2 u verziji v0, a ${code("2?")} isto to u sadašnjem stanju. Verzije se broje redom, od v0.</p>
        <p>Sačuvana verzija se više ne menja, ma šta se posle radilo.</p>`],
      ["Gde se ovo sreće", `
        <ul><li>Poništavanje izmena u uređivaču: svaki korak je jedna verzija.</li>
        <li>Izveštaj koji se računa minut, dok se podaci i dalje menjaju. Mora da vidi stanje iz jednog trenutka.</li>
        <li>Pretraga koja proba potez, pa ga vrati.</li>
        <li>Poređenje: šta se promenilo od jutros.</li></ul>`],
      ["Ključno zapažanje", `
        <p>Susedne verzije se najčešće razlikuju u jednom ili nekoliko polja. Kopija celog niza zato skoro u celosti prepisuje ono što već postoji. Kad bi verzije mogle da <b>dele</b> iste delove, nova bi koštala samo koliko i razlika.</p>
        <p>Deljenje je bezbedno baš zato što se stare verzije ne menjaju: ko drži zajednički deo, zna da ga niko neće izmeniti ispod njega. Ovakve strukture se na engleskom zovu <i>persistent</i>. To nema veze sa upisom na disk; stara verzija opstaje, i to je sve.</p>`],
      ["Zašto ne samo jedan dugačak spisak izmena", `
        <p>Moguće je, i to je drugo rešenje. Verzija je tada jeftina, ali se element više ne nalazi odmah. Isto to, na nivou cele aplikacije, radi ${page("architecture/event_sourcing", "Event sourcing")}.</p>`],
    ],
    frames(input) {
      const s = play(input), ans = answerOf(s.saved, s.now, s.reads), f = [], first = s.saved[0], lost = first.findIndex((x, i) => x !== s.now[i]), rows = [...s.saved.map((a, k) => [who(k), a]), ["sada", s.now]];
      const differ = rows.map(([, a], k) => a.map((x, i) => k > 0 && x !== rows[k - 1][1][i])), copied = s.saved.reduce((n, a) => n + a.length, 0), changed = differ.flat().filter(Boolean).length;
      f.push({ kind: "ops", say: `Početni niz (elemenata: ${input.items.length}) i spisak onoga što se sa njim radi. Posle svega treba da postoje i sadašnje stanje i sačuvane verzije: ${s.saved.map((_, k) => who(k)).join(", ")}.` });
      f.push({ kind: "place", rows: [["sada", s.now]], hot: [s.now.map((x, i) => x !== first[i])], note: lost < 0 ? (s.now.length > first.length ? "koliko je v0 imala elemenata? ne zna se" : "v0 je ista kao sadašnje stanje") : `šta je bilo na mestu ${lost} u v0? ne zna se`, say: `Kad se menja u mestu, ostaje samo poslednje stanje. ${lost >= 0 ? `Na mestu ${lost} sada piše ${s.now[lost]}, a ono što je tu bilo pre toga ne postoji više nigde.` : s.now.length > first.length ? "Iz njega se ne vidi ni koliko je elemenata bilo ranije." : "Ovoga puta je slučajno isto kao v0, ali se ni to iz njega ne vidi."}` });
      f.push({ kind: "place", rows, hot: differ.map((d) => d.map(() => false)), note: `prepisano polja: ${copied}`, say: `Najprostije: svaki put sačuvaj celu kopiju. Sačuvanih je ${s.saved.length}, i za njih je prepisano polja: ${copied}.` });
      f.push({ kind: "place", rows, hot: differ, note: `prepisano polja: ${copied}, razlikuje se: ${changed}`, say: `Obojena su samo polja koja se razlikuju od verzije iznad: ${changed}. Sva ostala su iste vrednosti, zapisane ponovo.` });
      f.push({ kind: "bars", note: "niz od 1.000.000 elemenata, jedna izmena", say: "Na velikom nizu to postaje ceo trošak: milion prepisanih polja zbog jednog. Kad bi niz bio isečen na delove od po 32, a delovi povezani stablom, za novu verziju bi se prepisao jedan deo i put do njega, zajedno najviše 128 polja." });
      f.push({ kind: "place", rows, hot: differ.map((d) => d.map(() => false)), done: true, note: "", answer: ans, say: `Sva rešenja moraju da daju isto: ${ans}. Razlikuju se po tome koliko košta sačuvati verziju, a koliko pročitati element iz nje.` });
      return f;
    },
    draw(f, input) {
      if (f.kind === "ops") return [label("l", X0, 30, "početni niz; ispod polja je njegovo mesto"), ...rowOf("a", "sada", input.items, 44, () => "idle"), ...input.items.map((_, i) => label(`i${i}`, CX + i * CW + 16, 94, String(i), { size: 12, anchor: "middle" })), ...titles(input).map((t, k) => mark.text(`o${k}`, X0 + (k > 4 ? 380 : 0), 130 + (k % 5) * 26, t, { size: 14 }))];
      if (f.kind === "bars") return [strong("note", X0, 40, f.note), ...[["cela kopija", 600, "1.000.000", "compare"], ["jedan deo i put do njega", 5, "128", "found"]].flatMap(([t, w, n, state], i) => [label(`n${i}`, X0, 100 + i * 90, `${t}: prepisano polja`), mark.cell(`b${i}`, X0, 112 + i * 90, w, 32, "", { state }), strong(`v${i}`, X0 + w + 12, 134 + i * 90, n)])];
      return [label("l", X0, 26, f.rows.length > 1 ? "sve što treba da postoji" : "izmena u mestu"), ...f.rows.flatMap(([name, a], k) => rowOf(`r${name}_`, name, a, 44 + k * 52, (i) => (f.done ? "found" : f.hot[k][i] ? "compare" : "seen"))), ...(f.note ? [strong("note", X0, 296, f.note)] : [])];
    },
  };

  // ---------- 1. cela kopija ----------
  const clones = {
    id: "kopija", tab: "1. Cela kopija", name: "Vec::clone", file: "clones", title: "Svaka verzija je poseban niz", height: 280,
    time: "O(n) po verziji", space: "O(n) po verziji",
    lead: "Sadašnje stanje je običan <code>Vec</code>. Kad verziju treba sačuvati, ceo se prepiše sa strane.",
    pro: "Čitanje i izmena su kao u svakom nizu, a kod kratkih je i kopija jeftina", con: "I za jednu izmenu se prepiše i zauzme ceo niz",
    article: [
      ["Ideja", `<p>Verzije nemaju ništa zajedničko, pa ne mogu ni da smetaju jedna drugoj. Sačuvana verzija je običan ${code("&[T]")}: može da se uredi, pretraži ili pošalje bilo kojoj funkciji.</p>`],
      ["Šta tačno košta", `<p>Prepisivanje uzastopnih polja je za računar vrlo brzo, i zato ovo rešenje dugo pobeđuje. Raste, međutim, na dve strane: i vreme i memorija su srazmerni dužini, za svaku verziju posebno. Hiljadu verzija niza od milion brojeva po 4 bajta je 4 gigabajta.</p>`],
      ["Kad element nije broj", `<p>${concept("clone", "<code>clone</code>")} niza tekstova kopira i svaki tekst: za svaki element po jedno traženje memorije. Tada se kopija isplati još ređe. Niz ${code("Vec<Rc<str>>")} je izlaz na pola puta, jer se tekstovi dele, a prepisuju se samo adrese.</p>`],
      ["Kad je dovoljno", `<ul><li>Niz do otprilike hiljadu elemenata; vidi <a href="#poredjenje">merenje</a>.</li><li>Verzija se čuva retko, a menja se mnogo između dva čuvanja.</li><li>Sačuvanu verziju treba dati funkciji koja traži ${code("&[T]")}.</li></ul>`],
    ],
    frames(input) {
      const f = [], names = titles(input), base = { moved: 0, reads: [] }; let moved = 0, edits = 0;
      f.push({ ...base, now: [...input.items], saved: [], top: "na početku", hl: ["Self { now: items, saved }"], say: `Jedan niz, i još nijedna sačuvana verzija.` });
      const s = play(input, (op, st, k) => {
        const snap = { top: names[k], now: [...st.now], saved: st.saved.map((a) => [...a]), reads: [...st.reads] };
        if (op.kind === "save") { moved += st.now.length; f.push({ ...snap, moved, fresh: st.saved.length - 1, hl: ["self.saved.push(self.now.clone());"], say: `${st.saved.length === 1 ? "Ne zna se koje će se polje kasnije menjati, pa se prepisuju sva" : "Opet se prepisuju sva"}: ${st.now.length}. ${st.saved.length === 1 ? "Od sada v0 ima svoja." : "I ona koja su ista kao u prethodnoj verziji."}` }); }
        else if (op.kind === "set") f.push({ ...snap, moved, hot: op.at, hl: ["*place = value;"], say: edits++ ? `Opet samo sadašnji niz: na mestu ${op.at} je sada ${op.value}.` : `Izmena sadašnjeg niza, u mestu.${st.saved.length ? " Sačuvane verzije imaju svoja polja, pa ih ovo ne dira." : ""}` });
        else if (op.kind === "push") f.push({ ...snap, moved, hot: st.now.length - 1, hl: ["self.now.push(value);"], say: `Običan ${code("push")}. Sačuvane verzije ostaju kraće.` });
        else f.push({ ...snap, moved, look: [op.v, op.at], hl: [op.v == null ? "pub fn now(&self) -> &[T] {" : "self.saved.get(version).map(Vec::as_slice)"], say: `${op.v == null ? "I sadašnje stanje je" : `${who(op.v)} je`} običan niz, pa je mesto ${op.at} jedan skok: ${st.reads.at(-1)}.` });
      });
      const ans = answerOf(s.saved, s.now, s.reads);
      f.push({ top: "kraj", moved, now: s.now, saved: s.saved, reads: s.reads, done: true, answer: ans, hl: ["pub struct History<T> {"], say: `Dobijeno je ${ans}. Prepisano je polja: ${moved}, a izmena je bilo ${input.ops.filter((o) => ["set", "push"].includes(o.kind)).length}.` });
      return f;
    },
    draw(f) {
      const look = (v, k) => (i) => (f.done ? "found" : f.look && f.look[0] === v && f.look[1] === i ? "found" : v == null ? (f.hot === i ? "active" : "idle") : f.fresh === k ? "compare" : "seen");
      return [...head(f, "prepisano polja"), ...rowOf("now", "sada", f.now, 40, look(null)), ...f.saved.flatMap((a, k) => rowOf(`v${k}_`, who(k), a, 96 + k * 48, look(k, k))), ...readLine(f, 264)];
    },
  };

  // ---------- 2. spisak izmena ----------
  const BW = 74;
  const changes = {
    id: "spisak", tab: "2. Spisak izmena", name: "Spisak izmena", file: "changes", title: "Verzija je mesto u spisku, a element se traži unazad", height: 330,
    time: "O(k) po čitanju", space: "O(n + k)",
    lead: "Početni niz se nikad ne menja. Svaka izmena se dopiše u spisak, a verzija pamti samo koliko je izmena tada bilo.",
    pro: "Verzija je dva broja, a izmena jedan zapis; i ne zavise od dužine niza", con: "Čitanje prolazi kroz izmene unazad, i sve je sporije što ih je više",
    article: [
      ["Ideja", `<p>Stanje posle k izmena je potpuno određeno početnim nizom i sa prvih k zapisa. Zato je dovoljno zapamtiti broj k. Spisak se samo produžava, pa ono što je iza k staroj verziji ne smeta.</p>`],
      ["Zašto se traži unazad", `<p>Ako je isto mesto menjano više puta, važi poslednja izmena. Kad se ide od kraja, prva na koju se naiđe je prava, i tu se staje. Najgori je baš najčešći slučaj: mesto nije menjano, pa se pregleda ceo spisak da bi se to utvrdilo.</p>`],
      ["Dužina se pamti posebno", `<p>Da verzija pamti samo k, čitanje mesta koje tada još nije postojalo ne bi umelo da kaže ${code("None")} bez prolaska kroz spisak. Zato verzija ima i dužinu.</p>`],
      ["Jedna linija istorije", `<p>Spisak podrazumeva da svaka izmena dolazi posle prethodne. Kad neko hoće da od v0 nastavi drugačije, zapisi dva nastavka bi se pomešali. Rešava se tako što svaka izmena pamti svoju prethodnu, pa spisak postane stablo, ali se tada čita kroz pokazivače, još sporije.</p>`],
      ["Kako se ubrzava", `<p>S vremena na vreme se napravi pun niz, i od njega počne nov spisak. Ovde je to ${code("forget")}. Ko čuva i stare verzije, čuva i više takvih snimaka. Isto to radi ${page("architecture/event_sourcing", "Event sourcing")} sa stanjem naloga.</p>`],
    ],
    frames(input) {
      const f = [], names = titles(input), base = input.items, list = [], marks = [], snap = (o) => f.push({ list: [...list], marks: [...marks], moved: list.length, reads: [], ...o }); let scanned = 0, hinted = 0;
      snap({ top: "na početku", hl: ["base: items,"], say: "Početni niz se odlaže i od sada se samo čita. Spisak izmena je prazan." });
      const s = play(input, (op, st, k) => {
        const top = names[k], reads = [...st.reads];
        if (op.kind === "save") { marks.push(list.length); return snap({ top, reads, mark: marks.length - 1, hl: ["self.saved.push((self.changes.len(), self.len));"], say: `${who(marks.length - 1)} su dva broja: izmena ${list.length}, elemenata ${st.now.length}. ${marks.length > 1 ? "" : "Traka ispod spiska pokazuje dokle ova verzija gleda."}${list.length ? "" : " Izmena još nema, pa gleda samo u početni niz."}` }); }
        if (op.kind === "set") { list.push([op.at, op.value]); return snap({ top, reads, hot: list.length - 1, hl: ["self.changes.push((at, value));"], say: `Dopisuje se „mesto ${op.at}, vrednost ${op.value}“. Početni niz i dalje kaže ${op.at < base.length ? base[op.at] : "da tog mesta nema"}${hinted++ ? "" : ", a trake starih verzija se ne pomeraju"}.` }); }
        if (op.kind === "push") { list.push([st.now.length - 1, op.value]); return snap({ top, reads, hot: list.length - 1, hl: ["self.changes.push((self.len, value));"], say: `I dodavanje je izmena: mesto ${st.now.length - 1}, koje do sada nije postojalo, dobija vrednost ${op.value}.` }); }
        const count = op.v == null ? list.length : marks[op.v]; let j = count - 1; while (j >= 0 && list[j][0] !== op.at) j--;
        const seen = Array.from({ length: count - Math.max(j, 0) }, (_, i) => count - 1 - i).filter((i) => i > j); scanned += seen.length + (j >= 0 ? 1 : 0);
        const before = reads.slice(0, -1), hlFind = ["let old = self.changes[..count].iter().rev();", "match old.into_iter().find(|change| change.0 == at) {"];
        if (count) snap({ top, reads: before, seen: seen.length ? seen : [j], mark: op.v ?? undefined, hl: hlFind, say: `${op.v == null ? "Sadašnje stanje gleda sve izmene" : `${who(op.v)} gleda izmena: ${count}`}, od poslednje ka prvoj. ${seen.length ? `Zapisa koji se ne tiču mesta ${op.at}: ${seen.length}.` : `Već prvi pogledani zapis je za mesto ${op.at}.`}` });
        return j >= 0 ? snap({ top, reads, seen, hit: j, hl: ["Some(change) => Some(&change.1),"], say: `Zapis „${op.at} = ${list[j][1]}“ je poslednja reč o tom mestu: ${reads.at(-1)}.${seen.length ? " Sve preskočene izmene su bile trošak ovog čitanja." : ""}` })
          : snap({ top, reads, seen, baseHit: op.at, hl: ["None => self.base.get(at),"], say: `${count ? "Mesto se u tim izmenama ne pominje" : `${who(op.v)} nema nijednu izmenu`}, pa važi početni niz: ${reads.at(-1)}.` });
      });
      const ans = answerOf(s.saved, s.now, s.reads);
      snap({ top: "kraj", reads: s.reads, full: s.now, answer: ans, hl: ["let mut items = self.base.clone();"], say: `Ceo niz se dobija tako što se na kopiju početnog redom primene izmene: ${ans}. Zapisa u spisku je ${list.length}${s.reads.length ? `, a za čitanja ih je pregledano ${scanned}. Posle hiljadu izmena bi ih po čitanju bilo do hiljadu` : ""}.` });
      return f;
    },
    draw(f, input) {
      const m = [...head(f, "zapisa u spisku"), ...rowOf("b", "početni", input.items, 40, (i) => (f.baseHit === i ? "found" : "seen")), strong("ln", X0, 122, "izmene")];
      if (!f.list.length) m.push(label("le", CX, 122, "još nijedna"));
      f.list.forEach(([at, x], i) => m.push(mark.cell(`c${i}`, CX + i * BW, 100, BW - 6, 32, `${at} = ${x}`, { size: 14, state: f.hit === i ? "found" : f.seen?.includes(i) ? "compare" : f.hot === i ? "active" : "idle" })));
      f.marks.forEach((k, v) => m.push(strong(`mn${v}`, X0, 164 + v * 30, who(v)), k ? mark.cell(`m${v}`, CX, 150 + v * 30, k * BW - 6, 20, "", { state: f.mark === v ? "active" : "seen" }) : label(`m0${v}`, CX, 164 + v * 30, "bez izmena")));
      if (f.full) m.push(...rowOf("z", "sada", f.full, 248, () => "found"));
      return [...m, ...readLine(f, 316)];
    },
  };

  // ---------- 3. stablo; isti potezi kao u Rustu, sa grananjem 2 ----------
  const tree = () => {
    let next = 0;
    const made = [], t = { copied: 0, made, now: null, len: 0, saved: [] };
    const node = (lv, pos, body) => { const n = { id: next++, lv, pos, ...body }; made.push(n); return n; };
    const leaf = (pos, vals) => node(0, pos, { vals }), inner = (lv, pos, kids) => node(lv, pos, { kids });
    /** Svi živi čvorovi, sa brojem vlasnika i imenima verzija koje od njih počinju. */
    t.live = () => {
      const out = new Map(), hold = (n, name) => { let e = out.get(n); if (!e) { out.set(n, (e = { n, count: 0, names: [] })); n.kids?.forEach((k) => hold(k)); } e.count++; if (name) e.names.push(name); };
      t.saved.forEach((s, k) => hold(s.root, who(k))); hold(t.now, "sada");
      return out;
    };
    const owners = (n) => t.live().get(n).count;
    /** Rc::make_mut: kopija samo ako vlasnika ima više. `put` upisuje nov čvor na mesto starog. */
    const own = (n, put, seen) => {
      if (owners(n) < 2) { seen?.(n, false); return n; }
      const c = n.kids ? inner(n.lv, n.pos, [...n.kids]) : leaf(n.pos, [...n.vals]);
      t.copied += (n.kids ?? n.vals).length; put(c); seen?.(c, true); return c;
    };
    const top = (seen) => own(t.now, (c) => (t.now = c), seen);
    t.save = () => t.saved.push({ root: t.now, len: t.len });
    t.set = (at, value, seen) => { let n = top(seen); while (n.kids) { const p = n, k = (at >> n.lv) & 1; n = own(p.kids[k], (c) => (p.kids[k] = c), seen); } n.vals[at & 1] = value; return n; };
    t.grow = () => { if (t.len !== 2 << t.now.lv) return false; t.now = inner(t.now.lv + 1, 0, [t.now]); return true; };
    t.push = (value, seen) => { t.grow(); const at = t.len++; let n = top(seen); while (n.kids) { const p = n, k = (at >> n.lv) & 1; if (k === p.kids.length) p.kids.push(p.lv === 1 ? leaf(at >> 1, []) : inner(p.lv - 1, at >> p.lv, [])); n = own(p.kids[k], (c) => (p.kids[k] = c), seen); } n.vals.push(value); return n; };
    t.path = (v, at) => { let n = v == null ? t.now : t.saved[v].root; const out = [n]; while (n.kids) out.push((n = n.kids[(at >> n.lv) & 1])); return out; };
    t.start = (items) => { t.now = leaf(0, []); items.forEach((x) => t.push(x)); t.copied = 0; };
    return t;
  };
  /** Kojim putem se ide: bitovi mesta od najvišeg, i smer za svaki. */
  const bits = (at, lv) => Array.from({ length: lv + 1 }, (_, i) => (at >> (lv - i)) & 1);
  const way = (at, lv) => { const b = bits(at, lv); return lv ? `Mesto ${at} je binarno ${b.join("")}: ${b.map((x) => (x ? "desno" : "levo")).join(", ")}.` : `Stablo je samo jedan list, pa mesto ${at} u njemu odmah važi.`; };
  const NW = 64, LW = 30, STEP = 96;
  /** Mesta svih čvorova koji će ikad postojati, da se slika ne pomera. */
  const layout = (made) => {
    const levels = Math.max(...made.map((n) => n.lv)) + 1, gap = levels > 3 ? 78 : 96, at = new Map();
    for (let lv = 0; lv < levels; lv++) {
      const row = made.filter((n) => n.lv === lv).sort((a, b) => a.pos - b.pos || a.id - b.id), y = 48 + (levels - 1 - lv) * gap;
      if (!lv) { row.forEach((n, i) => at.set(n.id, { x: X0 + i * (2 * LW + 14), y })); continue; }
      const want = row.map((n) => n.kids.reduce((s, k) => s + at.get(k.id).x + (k.kids ? NW / 2 : LW), 0) / n.kids.length - NW / 2);
      for (let i = 0; i < row.length; i++) want[i] = Math.max(X0, want[i], i ? want[i - 1] + STEP : 0);
      for (let i = row.length - 1, lim = RIGHT - STEP + 8; i >= 0; i--) { want[i] = Math.min(want[i], lim); lim = want[i] - STEP; }
      row.forEach((n, i) => at.set(n.id, { x: want[i], y }));
    }
    return at;
  };
  const HL = { save: ["let root = Rc::clone(&self.root);", "Self { root, ..*self }"], way: "let kid = &mut kids[(at >> shift) & (B - 1)];", root: "let mut node = Rc::make_mut(&mut self.root);", kid: "node = Rc::make_mut(kid);", put: "items[at & (B - 1)] = value;", grow: "self.root = Rc::new(Node::Inner(vec![old]));", branch: "kids.push(Rc::new(Self::empty(shift)));", push: "Node::Leaf(items) => return items.push(value),", get: "Node::Inner(kids) => &kids[(at >> shift) & (B - 1)],", got: "Node::Leaf(items) => return items.get(at & (B - 1))," };
  const vector = {
    id: "stablo", tab: "3. Persistent vector", name: "Persistent vector", file: "vector", title: "Prepiše se samo put, i samo ako ga još neko drži", height: 394, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Elementi su u kratkim listovima, a nad njima je stablo. Verzije su različiti koreni nad istim listovima. Na slici svaki čvor ima dvoje dece, a u programu 32, pa stablo za milion elemenata ima samo četiri nivoa.",
    pro: "Nova verzija i izmena koštaju nekoliko kratkih čvorova, ma koliki bio niz", con: "Čitanje je silazak kroz stablo, a prolaz je sporiji nego kroz jedan niz",
    article: [
      ["Ideja", `<p>List drži elemente, a čvor iznad njega adrese dece. Verzija je samo adresa korena i dužina. Kad se promeni element, menja se njegov list. Kako list ima novu adresu, menja se i čvor iznad, i tako do korena. Sve što nije na tom putu ostaje zajedničko.</p>`],
      ["Kako se nalazi mesto", `<p>Ne poredi se ništa. Kad čvor ima 32 deteta, pet bitova mesta kaže koje je dete na redu, sledećih pet koje je unuče, i tako do lista. Zato ${code("B")} mora da bude stepen dvojke. Sa dvoje dece, kao na slici, to je jedan bit po nivou. Ista ideja kao ${page("data_structures/trie", "Trie")}, samo što su „slova“ delovi broja.</p>`],
      ["Šta radi Rc::make_mut", `<p>Pita ${code("Rc")} koliko ima vlasnika. Ako je jedan, niko drugi ne može da vidi izmenu, pa daje ${code("&mut")} na isto mesto. Ako ih je više, napravi kopiju, uzme nju, a staru ostavi ostalima. Test ${code("make_mut_copies_only_when_shared")} proverava oba slučaja preko adrese.</p>
        <p>Na slici je to broj uz čvor: ×2 znači da bi izmena morala da ga kopira, a bez broja da je vlasnik jedan.</p>`],
      ["Zašto se vlasnici broje i ispod", `<p>Kopija čvora ima iste adrese dece kao original, pa svako dete dobije još jednog vlasnika. Zbog toga čvor ispod kopiranog nikad ne prođe kao „samo naš“, iako ga verzija ne drži direktno. Pravilo je mesno, a važi za celo stablo.</p>`],
      ["Izmene bez verzije su u mestu", `<p>Posle prve izmene put pripada samo sadašnjem stanju. Sledeće izmene istim putem ne kopiraju ništa, dok neko opet ne sačuva verziju. Zato i pravljenje celog niza, element po element, ne pravi nijednu kopiju. Test ${code("a_dropped_version_frees_the_path")}: i kad se stara verzija odbaci, izmene se vraćaju u mesto.</p>`],
      ["Dodavanje na kraj", `<p>Kad je stablo puno, stari koren postane prvo dete novog, i stablo poraste za nivo. Stare verzije i dalje drže stari koren, i ništa ne primete. Brisanje sa kraja bi išlo obrnutim putem; ubacivanje u sredinu ovde ne postoji, jer bi pomerilo sva mesta iza.</p>`],
      ["Složenost", `<p>Broj nivoa je log₃₂ n: za milion elemenata 4, za milijardu 6. Izmena prepiše najviše jedan čvor po nivou, dakle do 32 polja na svakom. Čitanje je isti silazak bez prepisivanja. Zauzeće je O(n) za prvu verziju i O(log n) za svaku sledeću.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("Clone")} je napisan rukom. Izveden bi tražio da i ${code("T")} ume da se kopira, a ovde se ne kopira nijedan element.</li>
        <li>Pogrešno ${code("B")} se vidi pri prevođenju: ${code("assert!")} je u konstanti.</li>
        <li>${code("Rc")} važi za jednu nit. Za čitanje verzije iz druge niti isti kod radi sa ${code("Arc")}, koji ima isti ${code("make_mut")}; vidi ${page("memory/shared_state", "Shared state between threads")}.</li>
        <li>List je ${code("Vec")} u ${code("Rc")}-u, pa je do elemenata dva skoka po nivou. Sa jednim skokom bi čitanje verovatno bilo brže (nije mereno), ali bi tražio niz stalne veličine i pažnju oko praznih mesta.</li></ul>`],
    ],
    frames(input) {
      const t = tree(), f = [], names = titles(input), reads = []; t.start(input.items);
      const snap = (o) => f.push({ nodes: [...t.live().values()].map(({ n, count, names: who }) => ({ id: n.id, lv: n.lv, pos: n.pos, vals: n.vals && [...n.vals], kids: n.kids?.map((k) => k.id), count, names: who })), moved: t.copied, reads: [...reads], fresh: [], path: [], ...o });
      const nodes = (n) => `čvorova: ${n}`, deep = () => t.now.lv + 1;
      snap({ top: "na početku", hl: ["pub struct Vector<T, const B: usize = 32> {"], say: `${t.now.kids ? `Listovi drže elemente, a iznad je stablo. Nivoa je ${deep()}.` : "Niz je kratak, pa je celo stablo jedan list."} Ispod lista su mesta koja pokriva. Oznaka ${code("sada")} stoji ${t.now.kids ? "u korenu" : "ispod lista"} od kog počinje sadašnje stanje.` });
      let told = false, inPlace = 0, saves = 0, oldReads = 0;
      input.ops.forEach((op, k) => {
        const top = names[k], before = t.copied, fresh = [], path = [], seen = (n, copy) => { path.push(n.id); if (copy) fresh.push(n.id); };
        if (op.kind === "save") { t.save(); return snap({ top, path: [t.now.id], hl: HL.save, say: `${who(t.saved.length - 1)} dobija adresu istog korena, i to je sve. ${saves++ ? "Opet nije prepisano ništa." : "Nijedan element nije prepisan. Promenio se samo broj vlasnika korena: ×2."}` }); }
        if (op.kind === "read") { const p = t.path(op.v, op.at), x = p.at(-1).vals[op.at & 1]; reads.push(x); return snap({ top, path: p.map((n) => n.id), hit: [p.at(-1).id, op.at & 1], hl: p.length > 1 ? [HL.get, HL.got] : [HL.got], say: `${way(op.at, p.length - 1)} ${p.length > 1 ? `Kreće se od korena koji drži ${op.v == null ? "sadašnje stanje" : who(op.v)}, i stiže do ${x}.` : `Tu je ${x}.`} ${op.v == null || t.saved[op.v].root === t.now || oldReads++ ? "" : "Kasnije izmene su pravile svoje čvorove, pa ovaj put nisu dirale."}` }); }
        if (op.kind === "push") {
          const lv = t.now.lv;
          if (t.grow()) snap({ top, path: [t.now.id], hl: [HL.grow], say: `Sva mesta su zauzeta, njih ${t.len}. Stari koren postaje prvo dete novog, i stablo dobija nivo. ${t.saved.some((s) => s.root === t.now.kids[0]) ? "Sačuvana verzija i dalje drži stari koren, i za nju je sve isto." : "Nijedan element se nije pomerio."}` });
          const had = new Set(t.made), at = t.len, n = t.push(op.value, seen), opened = t.made.filter((x) => !had.has(x) && !fresh.includes(x.id)), copies = fresh.length;
          return snap({ top, path, fresh: [...fresh, ...opened.map((x) => x.id)], hit: [n.id, at & 1], hl: [...(opened.length ? [HL.branch] : []), HL.push], say: `${way(at, t.now.lv)} ${opened.length ? `Tamo još nema ničega, pa se otvara novih ${nodes(opened.length)}.` : "U listu ima mesta."} ${copies ? `Usput je kopirano ${nodes(copies)}, jer ih drži još neko.` : t.now.lv > lv ? "Stari deo stabla nije ni pipnut." : "Na putu je vlasnik svuda jedan, pa nema kopija."}` });
        }
        const n0 = t.now.lv, all = t.path(null, op.at), shared = all.some((n) => t.live().get(n).count > 1);
        if (shared && !told) {
          told = true;
          snap({ top, path: all.map((n) => n.id), hl: [HL.way], say: `${way(op.at, n0)} Ali v${t.saved.length - 1} mora da ostane kakva jeste, pa se ovim putem ne sme pisati preko.` });
          const steps = [];
          t.set(op.at, t.path(null, op.at).at(-1).vals[op.at & 1], (n, copy) => { path.push(n.id); if (copy) fresh.push(n.id); steps.push([n, copy]); snap({ top, path: [...path], fresh: [...fresh], hl: [steps.length === 1 ? HL.root : HL.kid], say: copy ? (steps.length === 1 ? `Koren ima dva vlasnika, pa ${code("make_mut")} pravi kopiju za sadašnje stanje. ${n.kids ? "Deca nisu kopirana: kopija ima iste adrese, i zato svako dete sada ima dva vlasnika." : ""}` : n.kids ? `Isto pitanje jedan nivo niže. I ovde su dva vlasnika, stari i novi roditelj, pa opet nastaje kopija.` : `Na redu je list. Kopiraju se samo njegovi elementi, ${n.vals.length === 1 ? "jedan" : "dva"}. Sa grananjem 32 bilo bi ih najviše 32.`) : `Ovde je vlasnik jedan, pa se ide dalje bez kopije.` }); });
          const n = t.set(op.at, op.value);
          return snap({ top, path, fresh, hit: [n.id, op.at & 1], hl: [HL.put], say: `Tek sada se upisuje ${op.value}, u list koji pripada samo sadašnjem stanju. Prepisano je polja: ${t.copied - before}. Obojeni čvorovi su novi, a sve ostalo je isto kao pre izmene i ne pravi se ponovo.` });
        }
        const n = t.set(op.at, op.value, seen), c = fresh.length;
        snap({ top, path, fresh, hit: [n.id, op.at & 1], hl: c ? [HL.kid, HL.put] : [HL.put], say: `${way(op.at, n0)} ${c === path.length ? `Ceo put drži i sačuvana verzija, pa je kopirano ${nodes(c)}.` : c ? `Gornji deo puta je već naš od prošle izmene. Kopirano je samo ispod, ${nodes(c)}.` : inPlace++ ? "Opet je vlasnik svuda jedan, pa se piše u mestu." : `Na celom putu je vlasnik jedan, pa ${code("make_mut")} ne kopira ništa, i piše se u mestu.`}` });
      });
      const s = play(input), ans = answerOf(s.saved, s.now, s.reads), live = t.live().size, count = (n) => (n.kids ? 1 + n.kids.reduce((a, k) => a + count(k), 0) : 1), apart = [...t.saved.map((x) => x.root), t.now].reduce((a, r) => a + count(r), 0);
      snap({ top: "kraj", done: true, answer: ans, hl: ["go(&self.root, &mut visit);"], say: `Iz svakog korena se listovi čitaju sleva nadesno: ${ans}. Svih stanja je ${t.saved.length + 1}, a zajedno imaju ${nodes(live)}. Da ništa ne dele, bilo bi ih ${apart}.` });
      const at = layout(t.made);
      return f.map((x) => ({ ...x, at }));
    },
    draw(f) {
      const links = [], out = [], by = new Map(f.nodes.map((n) => [n.id, n]));
      for (const n of f.nodes) {
        const { x, y } = f.at.get(n.id), on = f.path.includes(n.id), fresh = f.fresh.includes(n.id), state = fresh ? "active" : on ? "compare" : n.count > 1 ? "seen" : "idle", times = n.count > 1 ? `×${n.count}` : "";
        if (n.kids) {
          out.push(mark.cell(`n${n.id}`, x, y, NW, 28, n.names.join(" "), { size: 13, round: true, state: f.done && n.names.length ? "found" : state }));
          if (times) out.push(strong(`x${n.id}`, x + NW + 4, y + 19, times, { size: 13 }));
          n.kids.forEach((k, i) => { const c = f.at.get(k), w = by.get(k).kids ? NW / 2 : LW; links.push(mark.link(`e${n.id}_${i}`, x + NW / 2 + (i ? 10 : -10), y + 31, c.x + w, c.y - 3, { arrow: true, state: on && f.path.includes(k) ? "active" : undefined })); });
          continue;
        }
        for (let i = 0; i < 2; i++) out.push(mark.cell(`s${n.id}_${i}`, x + i * LW, y, LW - 2, 30, n.vals[i] ?? "", { size: 14, state: f.hit?.[0] === n.id && f.hit[1] === i ? "found" : n.vals[i] == null ? "ghost" : state }));
        out.push(label(`r${n.id}`, x + LW - 1, y + 46, `${2 * n.pos}, ${2 * n.pos + 1}`, { size: 12, anchor: "middle" }));
        const under = [...n.names, times].filter(Boolean).join(" ");
        if (under) out.push(strong(`u${n.id}`, x + LW - 1, y + 63, under, { size: 12, anchor: "middle" }));
      }
      return [...links, ...out, ...head(f, "prepisano polja"), label("leg", X0, 384, "×2: vlasnika je dvoje; ispod lista: mesta u nizu", { size: 13 }), ...readLine(f, 384)];
    },
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "elemenata u nizu",
    layouts: [["verzija", "nova verzija i jedna izmena"], ["izmena", "izmena bez čuvanja verzija"], ["citanje", "čitanje jednog elementa"], ["prolaz", "prolaz kroz ceo niz"]],
    benchNote: "Elementi su <code>u32</code>, a mesta nasumična. <b>Nova verzija</b>: sačuvaj stanje, pa promeni jedan element; posle svakih 16 verzija sve se odbace, i to je uračunato. <b>Čitanje</b> i <b>prolaz</b> su iz sadašnjeg stanja, posle 1.000 izmena sa po jednom verzijom; spisak izmena zato ima 1.000 zapisa. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: persistent vector",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`), b = (x) => (x < 1e3 ? `${num(Math.round(x))} B` : x < 1e6 ? `${r(x / 1e3)} kB` : `${r(x / 1e6)} MB`), M = 1000000, K = 1000;
      const FILES = [["clones", "Vec::clone"], ["changes", "spisak izmena"], ["vector", "persistent vector"]], at = (k, n) => row(bench[k], n);
      const line = (name, x, f = t) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${f(x[k])}</td>`).join("")}</tr>`;
      const table = (n) => `<table><thead><tr><th>${num(n)} elemenata</th>${FILES.map(([, x]) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${line("nova verzija i izmena", at("verzija", n))}${line("memorija po verziji", at("memorija", n), b)}${line("izmena bez verzije", at("izmena", n))}${line("čitanje elementa", at("citanje", n))}${line("prolaz kroz ceo niz", at("prolaz", n))}</tbody></table>`;
      const lost = bench.verzija.filter((x) => x.clones < x.vector).map((x) => x.n), v = at("verzija", M), c = at("citanje", M), p = at("prolaz", M), e = at("izmena", M);
      return `${table(K)}${table(M)}
        <p>Persistent vector je jedini kome nijedna od ovih operacija nije loša. Od ${num(10)} do ${num(M)} elemenata nova verzija poraste sa ${t(at("verzija", 10).vector)} na ${t(v.vector)}, a cela kopija sa ${t(at("verzija", 10).clones)} na ${t(v.clones)}. Na ${num(M)} je to ${r(v.clones / v.vector)} puta manje vremena i ${r(at("memorija", M).clones / at("memorija", M).vector)} puta manje memorije po verziji.</p>
        <ul><li><b>Gde gubi, kratak niz:</b> ${lost.length ? `cela kopija je brža do ${num(lost.at(-1))} elemenata: tamo je ${t(at("verzija", lost.at(-1)).clones)} prema ${t(at("verzija", lost.at(-1)).vector)}. Za takve nizove uzmi ${code("Vec::clone")}` : "ovde nije sporiji od kopije ni na jednoj veličini"}.</li>
        <li><b>Gde gubi, čitanje:</b> na ${num(M)} elemenata ${t(c.vector)} prema ${t(c.clones)} u običnom nizu, za nasumična mesta. Prolaz kroz sve je ${r(p.vector / p.clones)} puta sporiji. Ko mnogo čita, a verzije čuva retko, bolje prolazi sa ${code("Vec")}-om.</li>
        <li><b>Gde gubi, izmena kad verzije ne trebaju:</b> ${t(e.vector)} prema ${t(e.clones)}. Kopija nema, ali silazak ostaje.</li>
        <li><b>Gde gubi, samo pisanje:</b> spisak izmena novu verziju napravi za ${t(v.changes)}, gotovo isto za svaku dužinu niza. Cenu plaća čitanje: ${t(c.changes)} posle ${num(K)} izmena, i raste sa svakom sledećom. Dobar je kad se stare verzije skoro nikad ne čitaju.</li></ul>
        <p>Koliko dece po čvoru? Ista struktura na ${num(M)} elemenata, a menja se samo ${code("B")}:</p>
        <table><thead><tr><th>B</th><th>nova verzija</th><th>čitanje</th><th>prolaz</th><th>memorija po verziji</th></tr></thead><tbody>${bench.grananje.map((x) => `<tr><td>${num(x.n)}</td><td>${t(x.verzija)}</td><td>${t(x.citanje)}</td><td>${t(x.prolaz)}</td><td>${b(x.memorija)}</td></tr>`).join("")}</tbody></table>
        <p>Usko stablo ima mnogo nivoa, pa je dugačak i put koji se čita i put koji se kopira. Široko čita brže, ali za jednu izmenu prepisuje dugačke čvorove.</p>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Linija cele kopije ide pravo uvis: dok niz staje u brze keševe, prepisivanje je skoro besplatno, a posle toga se svaki put prelazi preko glavne memorije. Persistent vector raste u stepenicama, po jedan nivo na svaka 32 puta više elemenata. Između stepenica raste zato što čvorovi sve češće nisu u kešu.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>Vec::clone</th><th>spisak izmena</th><th>persistent vector</th></tr></thead><tbody>
        <tr><td>vrati se na staru verziju i nastavi od nje</td><td>kopija te verzije</td><td>teško: spisak ima jedan pravac</td><td>${code("let mut now = v0.clone()")}; slika u tabu „Dublje“</td></tr>
        <tr><td>šta se promenilo između dve verzije</td><td>uporedi sve elemente</td><td>već piše u spisku</td><td>uporedi samo grane sa različitom adresom, ${code("Rc::ptr_eq")}</td></tr>
        <tr><td>zaboravi najstariju verziju</td><td>odmah se oslobodi</td><td>njene izmene se prvo upišu u početni niz</td><td>odmah; oslobodi se samo ono što je imala jedino ona</td></tr>
        <tr><td>čitaj verziju iz druge niti</td><td>radi, svako ima svoje</td><td>treba brava, jer spisak raste</td><td>${code("Arc")} umesto ${code("Rc")}</td></tr>
        <tr><td>ubaci element u sredinu</td><td>${code("insert")}, pomera ostatak</td><td>dopiše se, ali se mesta svih kasnijih čitanja preračunavaju</td><td>ne podržava; za to je ${page("data_structures/rope", "Rope")}, gde čvor pamti dužinu</td></tr>
        <tr><td>daj sve kao ${code("&[T]")}</td><td>već jeste</td><td colspan="2">mora da se napravi; kod stabla se može i list po list</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka ima deo rešenja, ${code("Rc::make_mut")}, ali ne i strukturu. Paket ${code("rpds")} ima ${code("Vector")} građen ovako (u dokumentaciji: <i>bitmapped vector trie</i>). Paket ${code("imbl")} ima ${code("Vector")} drugačije vrste, <i>RRB</i>, koji ume i da se seče i spaja u O(log n). Nijedan nije meren ovde.</p>
        <p>U jeziku Clojure je ovo podrazumevani niz: dokumentacija za pristup elementu kaže „u log32N skokova“.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Rep.</b> Poslednjih do 32 elementa stoji van stabla, pa dodavanje na kraj najčešće ne silazi nikuda. Slika je u tabu „Dublje“; kod je bez njega, da se vidi samo deljenje.</li>
        <li><b>Binarno stablo.</b> Grananje 2 je u tabeli iznad: radi, ali je put dugačak.</li>
        <li><b>Kopija po delovima od po 32, bez stabla.</b> ${code("Vec<Rc<[T]>>")} deli delove, ali spisak njihovih adresa opet mora da se prepiše ceo. To je ovo stablo sa samo dva nivoa, i za srednje nizove je razumna sredina.</li>
        <li><b>Spisak suprotnih izmena.</b> Za čisto poništavanje je dovoljno pamtiti šta je bilo na mestu pre izmene i vraćati se korak po korak. Tada stara verzija ne može da se čita dok postoji nova.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const kNode = (key, x, y, t, state) => mark.cell(key, x - 36, y, 72, 30, t, { round: true, size: 13, state });
  const line = (key, x1, y1, x2, y2, state) => mark.link(key, x1, y1, x2, y2, { arrow: true, state });
  const DIG = [2, 4, 11, 16], AT = 70000, SMALL = 17;
  const digits = {
    label: "mesto 70.000 u nizu od milion, sa 32 deteta po čvoru", height: 300,
    frames: () => [
      { n: 0, say: "Broj 70.000 zapisan binarno i isečen na grupe od po pet bitova, od kraja. Pet bitova daje broj od 0 do 31, tačno koliko dece ima čvor." },
      { n: 1, say: "Prva grupa: 00010, dakle 2. U korenu se bira dete broj 2. Svako od njih pokriva 32.768 mesta." },
      { n: 2, say: "Druga grupa: 00100, dete broj 4. Ovde svako pokriva 1.024 mesta." },
      { n: 3, say: "Treća: 01011, dete broj 11. Njegova deca su već listovi, po 32 elementa." },
      { n: 4, say: "Poslednja: 10000, element broj 16 u listu. Provera: 2 · 32.768 + 4 · 1.024 + 11 · 32 + 16 = 70.000. Četiri pristupa, i nijedno poređenje." },
    ],
    draw(f) {
      const m = [strong("t", X0, 30, `${AT.toLocaleString("de-DE")} =`)];
      DIG.forEach((d, i) => {
        const y = 66 + i * 58, on = i < f.n;
        m.push(mark.cell(`g${i}`, 130 + i * 84, 10, 78, 30, d.toString(2).padStart(5, "0"), { size: 15, state: on ? (i === f.n - 1 ? "active" : "seen") : "idle" }));
        if (!on) return;
        m.push(label(`l${i}`, X0, y + 16, ["koren", "čvor", "čvor", "list"][i]), strong(`v${i}`, 650, y + 16, `${i === 3 ? "element" : "dete"} ${d}`));
        for (let k = 0; k < 32; k++) m.push(mark.cell(`c${i}_${k}`, 90 + k * SMALL, y, SMALL - 2, 22, "", { state: k === d ? (i === 3 ? "found" : "active") : "idle" }));
      });
      return m;
    },
  };
  const branches = {
    label: "dva različita nastavka iste verzije", height: 310,
    frames: () => [
      { n: 0, say: "Verzija v0, sa četiri lista." },
      { n: 1, say: "Prvi nastavak menja početak: nov list, nov čvor i nov koren. Desna polovina je zajednička sa v0." },
      { n: 2, say: "Drugi nastavak kreće <b>opet od v0</b>, a ne od prvog, i menja kraj. Njegova nova polovina je desna, a leva je zajednička sa v0." },
      { n: 3, say: "Tri stanja, a ni jedno ne zna za ostala. Spisak izmena ovo ne ume, jer bi se zapisi dva nastavka pomešali. Test <code>history_can_branch</code> radi baš ovo." },
    ],
    draw(f) {
      const L = [190, 310, 430, 550], leaf = (k, x, t, s) => mark.cell(k, x - 42, 230, 84, 32, t, { size: 14, state: s }), on = (n) => (f.n === n ? "active" : f.n === 3 ? "found" : "idle"), base = f.n === 3 ? "seen" : "idle";
      const m = [line("a", 355, 68, 285, 128), line("b", 385, 68, 455, 128), line("c", 258, 162, 200, 226), line("d", 282, 162, 306, 226), line("e", 458, 162, 434, 226), line("g", 482, 162, 540, 226)];
      if (f.n >= 1) m.push(line("l1", 178, 68, 138, 128, on(1)), line("l2", 204, 68, 436, 129, on(1)), line("l3", 122, 162, 80, 226, on(1)), line("l4", 144, 162, 290, 226, on(1)));
      if (f.n >= 2) m.push(line("r1", 562, 68, 602, 128, on(2)), line("r2", 536, 68, 304, 129, on(2)), line("r3", 618, 162, 660, 226, on(2)), line("r4", 596, 162, 450, 226, on(2)));
      m.push(kNode("v0", 370, 36, "v0", base), kNode("A", 270, 130, "", base), kNode("B", 470, 130, "", base), ...["4 8", "1 6", "3 9", "2 7"].map((t, i) => leaf(`p${i}`, L[i], t, base)));
      if (f.n >= 1) m.push(kNode("vl", 190, 36, "prvi", on(1)), kNode("Al", 130, 130, "", on(1)), leaf("pl", 70, "5 8", on(1)));
      if (f.n >= 2) m.push(kNode("vr", 550, 36, "drugi", on(2)), kNode("Br", 610, 130, "", on(2)), leaf("pr", 670, "2 0", on(2)));
      return [...m, strong("t", X0, 298, ["listova: 4", "novo: 1 list, 1 čvor, 1 koren", "novo: 1 list, 1 čvor, 1 koren", "listova: 6, umesto 12"][f.n])];
    },
  };
  const tail = {
    label: "dodavanje na kraj sa posebnim repom", height: 270,
    frames: () => [
      { t: ["i", "j"], full: 2, note: "prepisano u stablu: 0", say: "Ovde list ima četiri mesta. Osam elemenata je u stablu, a poslednja dva stoje sa strane, u repu. Verzija pamti i koren i rep." },
      { t: ["i", "j", "k"], hot: 2, full: 2, note: "prepisano u stablu: 0", say: "Nov element ide u rep. Kopira se najviše on, a stablo se ne dira, i nema silaska." },
      { t: ["i", "j", "k", "l"], hot: 3, full: 2, note: "prepisano u stablu: 0", say: "Isto još jednom. Rep je sada pun." },
      { t: ["m"], hot: 0, full: 3, note: "prepisano u stablu: put do novog lista", say: "Za sledeći više nema mesta. Ceo pun rep se prikači u stablo kao gotov list, i tek tada se prepiše put. Sa 32 mesta to je jednom u 32 dodavanja." },
    ],
    draw(f) {
      const X = [40, 200, 360], m = [], four = (k, x, list, look) => Array.from({ length: 4 }, (_, i) => mark.cell(`${k}${i}`, x + i * 32, 150, 30, 32, list[i] ?? "", { size: 15, state: list[i] == null ? "ghost" : look(i) }));
      X.slice(0, f.full).forEach((x, i) => m.push(line(`e${i}`, 262 + (i - 1) * 14, 72, x + 63, 146, i === 2 ? "active" : undefined), ...four(`l${i}_`, x, ["abcd", "efgh", "ijkl"][i], () => (i === 2 ? "active" : "seen"))));
      m.push(kNode("r", 262, 40, "koren", f.full === 3 ? "active" : "seen"), label("tl", 570, 134, "rep"), ...four("t", 570, f.t, (i) => (i === f.hot ? "found" : "idle")));
      return [...m, strong("n", X0, 246, f.note)];
    },
  };
  const deep = {
    title: "Persistent vector: bitovi, nastavci i rep",
    figures: { "Put iz bitova mesta": digits, "Dva nastavka iste verzije": branches, "Rep": tail },
    article: [
      ["Čemu služi", `<p>Za podatak koji se menja malo po malo, a kome ranija stanja i dalje trebaju. Ako ranije stanje ne treba nikome, treba ti ${code("Vec")}. Ako treba samo poslednje pre izmene, dovoljna je i jedna kopija.</p>`],
      ["Analogija", `<p>Fascikla sa planovima zgrade. Na prvoj strani piše gde je koji sprat, na strani sprata gde je koji stan. Kad se stan prepravi, nacrta se nov list za njega, nova strana za taj sprat i nova prva strana. Svi ostali listovi su isti, i obe fascikle ih koriste. Stara fascikla se i dalje čita kao da se ništa nije desilo.</p>`],
      ["Put iz bitova mesta", `<p>Zbog ovoga nema ni poređenja ni uravnotežavanja. Oblik stabla je potpuno određen dužinom niza, pa se nikad ne kvari, kao kod ${page("data_structures/binary_heap", "Binary heap")}. O samim potezima: ${concept("pomeranje-bitova", "pomeranje bitova")} i ${concept("bitmaska", "bitmaska")}.</p>`],
      ["Dva nastavka iste verzije", `<p>Verzije ne moraju da budu u nizu, mogu da budu i stablo. Pretraga koja proba više poteza iz istog položaja svakom potezu da svoj nastavak, i ne mora ništa da vraća.</p>`],
      ["Rep", `<p>Dodavanje na kraj je kod nizova najčešća izmena, a u ovom stablu je uvek silazak do dna. Zato gotove izvedbe, među njima i ona u jeziku Clojure, poslednji list drže van stabla. Čitanje tada prvo pogleda da li je mesto u repu.</p>`],
      ["Kako se implementira", `<ol><li>Napiši ${code("get")} sa pomeranjem i maskom. Dužinu proveri pre silaska, jer viši bitovi prevelikog mesta inače ostanu neprimećeni.</li><li>${code("set")} je isti silazak, sa ${code("Rc::make_mut")} na svakom nivou. Ne proveravaj brojače rukom.</li><li>${code("push")} pre silaska pita da li je stablo puno, i tada doda koren.</li><li>Testiraj sa grananjem 2 ili 4, prema kopijama celog niza, i posle svake grupe izmena pročitaj <b>sve</b> stare verzije.</li><li>Proveri i deljenje: adrese netaknutih listova moraju da budu iste u obe verzije. Bez toga bi i pogrešan kod, koji kopira sve, prošao testove.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> verzija je jedna adresa i dužina, pa može da ih bude koliko i izmena.</li><li><b>Za:</b> odbacivanje verzije je obično nestajanje vrednosti; brojači sami oslobode ono što više niko ne drži.</li><li><b>Za:</b> bez sačuvanih verzija izmena je u mestu, pa se ne plaća ono što se ne koristi.</li><li><b>Protiv:</b> elementi nisu jedan do drugog, pa nema ${code("&[T]")}, a prolaz skače od lista do lista.</li><li><b>Protiv:</b> svaka kopija čvora poveća brojače sve njegove dece, i do 32 upisa na raznim mestima u memoriji.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("memory/rc_counts", "Rc, cycles and Weak")}</b>: kako brojač vlasnika raste i pada. Krug ovde ne može da nastane, jer deca nikad ne pokazuju nagore.</li><li><b>${page("data_structures/rope", "Rope")}</b>: ista ideja deljenja, ali za niz u koji se umeće u sredinu.</li><li><b>${page("data_structures/lsm_tree", "LSM tree")}</b>: i tamo se stari delovi ne menjaju, nego se dopisuju novi.</li><li><b>${page("rust_patterns/cow", "Cow")}</b>: kopija tek kad zatreba, za jednu vrednost.</li><li>Pojmovi: ${concept("rc-i-refcell", "Rc i RefCell")}, ${concept("trie", "trie")}, ${concept("clone", "clone")}.</li>
        <li><a href="../hamt/index.html"><b>Hash array mapped trie</b></a>: isto deljenje među verzijama, za mapu umesto za niz.</li><li><a href="../../memory/rc_make_mut/index.html"><b>Rc::make_mut and copy on write</b></a>: isto na dva reda tabele.</li></ul>`],
    ],
  };

  LC.start({
    title: "Persistent vector", group: "Persistent", home: "data_structures/index.html", strict: true,
    summary: "Niz čije stare verzije ostaju čitljive: sve dele iste delove, a izmena prepiše samo put od korena do jednog lista.",
    input: {
      fields: [{ id: "items", label: "niz", size: 20 }, { id: "ops", label: "redom: *  2=5  +7  0:2?  2?", size: 34 }],
      presets: [
        { label: "Dve verzije, pa izmena u mestu", values: { items: "4 8 1 6 3 9 2 7", ops: "* 2=5 * 6=0 7=9 0:2? 2?" } },
        { label: "Dodavanje preko punog stabla", values: { items: "5 3 8 1", ops: "* +7 +2 * 0=9 0:0? 4?" } },
        { label: "Isto mesto, tri verzije", values: { items: "1 2 3 4 5 6", ops: "* 3=7 * 3=8 * 3=9 0:3? 1:3?" } },
        { label: "Jedna verzija, mnogo izmena", values: { items: "9 9 9 9 9 9 9 9", ops: "* 0=1 1=2 0=3 5=4 4=6 0:0? 0?" } },
        { label: "Kratak niz: kopija je dovoljna", values: { items: "6 2", ops: "* 1=4 0:1?" } },
      ],
      parse(v) {
        const items = v.items.trim().split(/[\s,]+/).filter(Boolean);
        if (!items.length || items.length > 8 || !items.every((t) => /^\d{1,2}$/.test(t))) throw new Error("Niz: od 1 do 8 brojeva od 0 do 99, razdvojenih razmakom.");
        const ops = [], lens = []; let len = items.length, writes = 0, reads = 0, fresh = true;
        for (const s of v.ops.trim().split(/\s+/).filter(Boolean)) {
          let m;
          if (s === "*") { if (!fresh) throw new Error("Dva puta * bez izmene između dalo bi dve iste verzije."); if (lens.length === 3) throw new Error("Za prikaz najviše 3 sačuvane verzije."); lens.push(len); fresh = false; ops.push({ kind: "save" }); continue; }
          if ((m = /^(\d{1,2})=(\d{1,2})$/.exec(s))) { if (+m[1] >= len) throw new Error(`„${s}“: niz tada ima elemenata ${len}, a mesta se broje od 0.`); ops.push({ kind: "set", at: +m[1], value: +m[2] }); writes++; fresh = true; continue; }
          if ((m = /^\+(\d{1,2})$/.exec(s))) { ops.push({ kind: "push", value: +m[1] }); len++; writes++; fresh = true; continue; }
          if (!(m = /^(?:(\d):)?(\d{1,2})\?$/.exec(s))) throw new Error(`„${s}“ nije ni *, ni izmena (2=5), ni dodavanje (+7), ni čitanje (0:2? ili 2?).`);
          const ver = m[1] == null ? null : +m[1];
          if (ver != null && ver >= lens.length) throw new Error(`„${s}“: verzija v${ver} tada još ne postoji.`);
          if (+m[2] >= (ver == null ? len : lens[ver])) throw new Error(`„${s}“: ${ver == null ? "niz" : who(ver)} ima elemenata ${ver == null ? len : lens[ver]}, a mesta se broje od 0.`);
          ops.push({ kind: "read", v: ver, at: +m[2] }); reads++;
        }
        if (!lens.length || !writes) throw new Error("Bar jedno * i bar jedna izmena, na primer: * 0=5");
        if (writes > 5) throw new Error("Za prikaz najviše 5 izmena i dodavanja.");
        if (reads > 2) throw new Error("Za prikaz najviše 2 čitanja.");
        return { items: items.map(Number), ops };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), items = Array.from({ length: 1 + below(8) }, () => below(100)), ops = [], lens = []; let len = items.length, writes = 0, reads = 0, fresh = true;
        const first = below(3), steps = 2 + below(9);
        for (let k = 0; k < steps || !writes || !lens.length; k++) {
          const what = below(6);
          if ((what === 0 || k === first || k > steps) && fresh && lens.length < 3) { ops.push({ kind: "save" }); lens.push(len); fresh = false; }
          else if (what < 3 && writes < 5) { ops.push({ kind: "set", at: below(len), value: below(100) }); writes++; fresh = true; }
          else if (what === 3 && writes < 5) { ops.push({ kind: "push", value: below(100) }); len++; writes++; fresh = true; }
          else if (what > 3 && reads < 2) { const v = lens.length && below(2) ? below(lens.length) : null; ops.push({ kind: "read", v, at: below(v == null ? len : lens[v]) }); reads++; }
        }
        return { items, ops };
      },
      /** Nezavisno od scena: za svako mesto cela istorija vrednosti, sa rednim brojem izmene. */
      valid({ items, ops }, ans) {
        const past = items.map((x) => [[0, x]]), cuts = [], reads = []; let time = 0, len = items.length;
        const at = (i, when) => past[i].filter(([w]) => w <= when).at(-1)[1], all = (n, when) => `[${Array.from({ length: n }, (_, i) => at(i, when)).join(" ")}]`;
        for (const o of ops) {
          if (o.kind === "save") cuts.push([len, time]);
          else if (o.kind === "set") past[o.at].push([++time, o.value]);
          else if (o.kind === "push") { past.push([[++time, o.value]]); len++; }
          else reads.push(at(o.at, o.v == null ? time : cuts[o.v][1]));
        }
        return ans === `${cuts.map(([n, w], k) => `v${k} ${all(n, w)}; `).join("")}sada ${all(len, time)}${reads.length ? `; pročitano: ${reads.join(" ")}` : ""}`;
      },
    },
    scenes: [task, clones, changes, vector], compare, deep,
  });
})();
