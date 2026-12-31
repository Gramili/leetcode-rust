// Rope: dugačak tekst kao uravnoteženo stablo kratkih komada. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const by = (n) => `${n} ${plural(n, "bajt", "bajta", "bajtova")}`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });

  // ---------- tekst iz unosa ----------
  const MAX = 6, CAP = 26;
  const size = (c) => (c.codePointAt(0) < 128 ? 1 : 2);
  const bytes = (list) => list.reduce((s, x) => s + size(x.c ?? x), 0);
  const glyph = (c) => (c === " " ? "␣" : c);
  const quote = (list) => `„${list.map((x) => x.c ?? x).join("")}“`;
  const start = (text) => [...text].map((c, id) => ({ id, c }));
  /** Broj znakova do bajta `at`; mesto je uvek na početku znaka. */
  const chars = (list, at) => { let i = 0, b = 0; while (b < at) b += size(list[i++].c); return i; };
  const answerOf = (text, reads) => `${quote(text)}${reads.length ? `; pročitano: ${reads.map(glyph).join(" ")}` : ""}`;
  /** Ime koraka, za natpis; mesta su u bajtovima. */
  const title = (op, k) => `${k + 1}. ${op.kind === "read" ? `čitanje na ${op.at}` : op.kind === "put" ? `umetanje ${quote([...op.text])} na ${op.at}` : op.kind === "cut" ? `brisanje ${op.at}..${op.to}` : `premeštanje ${op.at}..${op.to} na ${op.back}`}`;

  // ---------- crtanje ----------
  const X0 = 20, U = 23;
  const cells = (list, x, y, look, o = {}) => { let b = 0; return list.map((ch) => { const w = size(ch.c) * U, m = mark.cell(`c${ch.id}`, x + b * U, y, w - 2, 34, glyph(ch.c), { size: 15, state: look(ch), ...o }); b += size(ch.c); return m; }); };
  const head = (f) => [label("top", X0, 22, f.top), strong("cnt", 744, 22, `prepisano bajtova: ${f.moved}`, { anchor: "end" })];
  const readLine = (f, y) => (f.reads?.length ? [label("reads", X0, y, `pročitano: ${f.reads.map(glyph).join(" ")}`)] : []);

  // ---------- zadatak ----------
  /** Za svaku izmenu: mesto, koliko je bajtova iza njega, i gde bi posle nje stajala rupa. */
  const edits = ({ text, ops }) => {
    const t = [...text], out = [];
    for (const op of ops) {
      if (op.kind === "read") continue;
      const i = chars(t.map((c) => ({ c })), op.at);
      if (op.kind === "put") { out.push({ at: op.at, tail: bytes(t.slice(i)), end: op.at + bytes([...op.text]), name: `umetni na ${op.at}` }); t.splice(i, 0, ...op.text); continue; }
      const j = chars(t.map((c) => ({ c })), op.to), gone = t.slice(i, j);
      out.push({ at: op.at, tail: bytes(t.slice(j)), end: op.at, name: `iseci ${op.at}..${op.to}` }); t.splice(i, j - i);
      if (op.kind === "move") { const k = chars(t.map((c) => ({ c })), op.back); out.push({ at: op.back, tail: bytes(t.slice(k)), end: op.back + bytes(gone), name: `vrati na ${op.back}` }); t.splice(k, 0, ...gone); }
    }
    return out;
  };
  /** Gde je rupa pre izmene i; na početku je ispred teksta. */
  const hole = (all, i) => (i ? all[i - 1].end : 0);
  const final = ({ text, ops }) => { const reads = []; let t = [...text].map((c) => ({ c })); for (const op of ops) { const i = chars(t, op.at); if (op.kind === "read") { reads.push(t[i].c); continue; } if (op.kind === "put") { t.splice(i, 0, ...[...op.text].map((c) => ({ c }))); continue; } const gone = t.splice(i, chars(t, op.to) - i); if (op.kind === "move") t.splice(chars(t, op.back), 0, ...gone); } return answerOf(t, reads); };
  const BX = 150, BU = 21;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Izmene svuda po tekstu, pa nijedna rupa ne pomaže", height: 356,
    lead: "Tekst je dugačak, a menja se na mnogo mesta: jedna ispravka na početku, sledeća na kraju, pa se ceo pasus preseli. Slika pokazuje šta se pri tom prepisuje, i zašto je i samo nalaženje mesta deo problema.",
    article: [
      ["Šta se traži", `
        <p>Četiri operacije nad dugačkim tekstom: pročitaj znak, umetni tekst, izbriši deo, i premesti deo na drugo mesto. Mesta su u bajtovima, od nule, kao i u Rustu.</p>
        <p>U polju za unos ${code("7?")} čita znak na mestu 7, ${code("7+nova_")} umeće tekst (donja crta je razmak), ${code("5..8-")} briše bajtove od 5 do 8, bez osmog, a ${code("13..20>0")} ih iseče i vrati na mesto 0. Slova č, ć, š, ž i đ imaju po dva bajta, i na slici su dvaput šira.</p>`],
      ["Šta je drugačije nego kod gap buffer-a", `
        <p>${page("data_structures/gap_buffer", "Gap buffer")} drži prazan prostor tamo gde se kuca, i računa na to da će i sledeća izmena biti tu. Kad više ljudi piše isti dokument, kad se menja reč na hiljadu mesta, ili kad program ispravlja tekst po spisku, svaka izmena je na novom mestu. Rupa tada putuje preko pola teksta, i dobitka nema.</p>`],
      ["Ključno zapažanje", `
        <p>Izmena je skupa jer je sve u jednom komadu. Ako se tekst iseče na kratke komade, umetanje pomera samo ostatak <b>jednog</b> od njih. Ali tada niko više ne zna gde je bajt 700.000: dužine komada treba sabrati od početka.</p>
        <p>Zbirove koji se menjaju već rešava stablo. Nad svaka dva dela stoji čvor koji pamti <b>koliko je bajtova levo</b>. Od korena se jednim poređenjem zna na koju stranu treba, i posle nekoliko koraka se stigne do komada. Izmena popravi samo brojeve na tom putu.</p>`],
      ["Premeštanje dela", `
        <p>Seljenje pasusa u jednom nizu znači dva pomeranja ostatka i kopiju samog pasusa. U stablu je deo teksta podstablo, pa se on otkači i prikači drugde, a slova ostanu gde su bila u memoriji.</p>`],
    ],
    frames(input) {
      const all = edits(input), t = start(input.text), n = bytes(t), total = all.reduce((s, e) => s + e.tail, 0), jumps = all.reduce((s, e, i) => s + Math.abs(e.at - hole(all, i)), 0), far = jumps * 2 > total, f = [], pieces = split(t), ans = final(input);
      f.push({ kind: "text", spots: [], note: `bajtova: ${n}, izmena: ${all.length}`, say: `Tekst od ${by(n)}, i spisak izmena. ${all.length < 2 ? "Ovde je samo jedna." : far ? "Mesta nisu jedno pored drugog, i to je ono što ovaj zadatak razlikuje od običnog kucanja." : "Ovde su mesta jedno do drugog, a to je baš slučaj za koji postoji gap buffer."}` });
      f.push({ kind: "bars", tail: true, note: `ukupno pomereno: ${total}`, say: `Dok je sve u jednom nizu, svaka izmena pomera ceo svoj ostatak. Trake su ti ostaci, zajedno ${by(total)}, a tekst ima ${n}.` });
      f.push({ kind: "bars", note: `ukupno pređeno: ${jumps}`, say: `Sa rupom na mestu poslednje izmene pomera se samo ono između dva mesta. Trake su sada ta rastojanja, zajedno ${jumps}. ${all.length < 2 ? "Jedna izmena ne govori ništa: rupa se isplati tek kad se na istom mestu radi više puta." : !far ? "Ovde je to dobro, jer su mesta blizu jedno drugom; za takav rad gap buffer je bolji izbor." : jumps >= total ? "To je čak i gore: rupa svaki put putuje sa jednog kraja teksta na drugi." : "Nije mnogo bolje: kad su mesta razbacana, i rastojanja su velika."}` });
      f.push({ kind: "pieces", pieces, note: `komada: ${pieces.length}, najviše ${MAX} bajtova u svakom`, say: `Isti tekst u komadima od najviše ${MAX} bajtova. Izmena sada pomera slova samo unutar svog komada, ma koliko teksta bilo iza.` });
      const where = all.at(-1).at, sums = []; let b = 0; for (const p of pieces) { sums.push(b); b += bytes(p); }
      f.push({ kind: "pieces", pieces, sums, note: `gde je bajt ${where}? saberi dužine od početka`, say: `Ali gde je bajt ${where}? Početak svakog komada zavisi od dužine svih pre njega, i menja se sa svakom izmenom. U tekstu od milion bajtova, sa komadima od hiljadu, to je hiljadu sabiranja pre nego što se išta uradi.` });
      f.push({ kind: "bars2", note: "tekst od 1.000.000 bajtova", say: "Zbirovi po parovima, pa po parovima parova, daju stablo. Od hiljadu komada do pravog se stiže u deset poređenja, a izmena popravi samo tih deset zbirova." });
      f.push({ kind: "text", done: true, note: `na kraju: ${ans}`, answer: ans, say: `Sva rešenja moraju da daju isto: ${ans}. Razlikuju se po tome šta su usput prepisala i koliko su dugo tražila mesto.` });
      return f;
    },
    draw(f, input) {
      const t = start(input.text), all = edits(input);
      if (f.kind === "text") return [label("l", X0, 60, f.done ? "pre izmena" : "tekst; širina znaka je broj bajtova"), ...cells(t, X0, 76, () => (f.done ? "seen" : "idle")), ...(f.done ? [] : all.map((e, i) => mark.text(`n${i}`, X0, 150 + i * 24, `${i + 1}. ${e.name}`, { size: 14 }))), strong("note", X0, f.done ? 170 : 340, f.note)];
      if (f.kind === "bars") return [label("l", X0, 26, "izmena"), label("l2", BX, 26, f.tail ? "ostatak teksta koji se pomera" : "put rupe od prethodne izmene"), ...all.flatMap((e, i) => { const from = f.tail ? e.at : Math.min(e.at, hole(all, i)), w = f.tail ? e.tail : Math.abs(e.at - hole(all, i)), y = 42 + i * 30; return [mark.text(`n${i}`, X0, y + 17, e.name, { size: 13 }), mark.cell(`b${i}`, BX + from * BU, y, Math.max(3, w * BU - 2), 24, w ? String(w) : "", { size: 13, state: f.tail ? "compare" : "active" })]; }), strong("note", X0, 340, f.note)];
      if (f.kind === "pieces") { let x = X0; const m = []; f.pieces.forEach((p, i) => { m.push(...cells(p, x, 110, () => (f.sums ? "seen" : "idle"))); const w = bytes(p) * U; m.push(label(`pl${i}`, x + w / 2, 168, by(bytes(p)), { size: 13, anchor: "middle" })); if (f.sums) m.push(strong(`ps${i}`, x + w / 2, 94, `od ${f.sums[i]}`, { size: 13, anchor: "middle" })); x += w + 14; }); return [label("l", X0, 40, f.sums ? "iznad: bajt kojim komad počinje" : "kratki komadi"), ...m, strong("note", X0, 220, f.note)]; }
      return [strong("note", X0, 40, f.note), ...[["jedan niz: pomera se prosečna polovina", 560, "500.000 bajtova", "compare"], ["komadi od 1.000: sabiranje dužina", 60, "do 1.000 sabiranja", "active"], ["stablo nad istim komadima", 5, "10 poređenja", "found"]].flatMap(([name, w, t, state], i) => [label(`n${i}`, X0, 92 + i * 84, name), mark.cell(`b${i}`, X0, 104 + i * 84, w, 30, "", { state }), strong(`v${i}`, X0 + 12 + w, 125 + i * 84, t)])];
    },
  };
  /** Polovljenje dok komad ne stane u MAX, isto kao u Rustu. */
  function split(list) {
    const n = bytes(list);
    if (n <= MAX) return [list];
    let half = Math.floor(n / 2), i = 0, b = 0;
    while (b < half) b += size(list[i++].c);
    return [...split(list.slice(0, i)), ...split(list.slice(i))];
  }

  // ---------- 1. String ----------
  const string = {
    id: "string", tab: "1. String", name: "String", file: "string", title: "Jedan niz: mesto se zna odmah, a pomera se sve iza njega", height: 190,
    time: "O(n)", space: "O(n)",
    lead: "Bajt broj 700.000 je na adresi početka plus 700.000, pa se čita odmah. Svaka izmena ispred njega zato mora da pomeri sve iza sebe.",
    pro: "Čitanje bilo kog mesta je jedan korak, a ceo tekst je stalno jedan <code>&str</code>", con: "Umetanje, brisanje i premeštanje pomeraju ceo ostatak, ma koliko mala bila izmena",
    article: [
      ["Ideja", `<p>Sve četiri operacije već postoje u biblioteci: ${code("get")}, ${code("insert_str")}, ${concept("drain", "<code>drain</code>")}. Mesto u tekstu je samo broj, i zato je ovo merilo za ostala dva: ono što oni dobiju na izmenama, izgube na čitanju.</p>`],
      ["Šta se prepisuje", `<p>Umetanje pomeri ostatak udesno, brisanje ulevo. Premeštanje radi oba, a još i kopira sam deo napolje pa nazad. Kopiranje je veoma brzo, ali raste sa tekstom: deset puta duža knjiga znači deset puta sporije svako slovo.</p>`],
      ["Kad je dovoljno", `<ul><li>Tekst do desetak hiljada bajtova; tu je i u <a href="#poredjenje">merenju</a> ispred stabla.</li><li>Tekst se uglavnom čita, traži i šalje dalje.</li><li>Sve izmene su poznate unapred. Tada je najbolje jednim prolazom napraviti <b>nov</b> ${code("String")}, i ništa se ne pomera dvaput.</li></ul>`],
      ["Granice znakova", `<p>Mesto usred slova č nije dozvoljeno: ${code("insert_str")} i ${code("drain")} tada prekidaju program, a ${code("get(at..)")} vraća ${code("None")}. Zato ${code("char_at")} nikad ne puca, ni za mesto posle kraja.</p>`],
    ],
    frames(input) {
      let t = start(input.text), moved = 0, id = 100; const f = [], reads = [];
      const snap = (o) => f.push({ t: [...t], moved, reads: [...reads], hot: [], tail: [], ...o });
      snap({ top: "na početku", hl: ["text: text.to_string(),"], say: `Tekst je jedan komad memorije od ${by(bytes(t))}.` });
      input.ops.forEach((op, k) => {
        const i = chars(t, op.at), top = title(op, k);
        if (op.kind === "read") { reads.push(t[i].c); return snap({ top, hot: [t[i].id], hl: ["self.text.get(at..)?.chars().next()"], say: `Mesto ${op.at} je odmah poznato. Tu počinje ${glyph(t[i].c)}. Nijedan drugi bajt nije pogledan.` }); }
        if (op.kind === "put") { const tail = t.slice(i), fresh = [...op.text].map((c) => ({ id: id++, c })), n = bytes(tail); moved += n; t.splice(i, 0, ...fresh); return snap({ top, hot: fresh.map((c) => c.id), tail: tail.map((c) => c.id), hl: ["self.text.insert_str(at, text);"], say: n ? `Ostatak iza mesta ${op.at} ide udesno za ${bytes(fresh)}: pomereno bajtova ${n}. Tek onda se upiše novi tekst.` : "Iza ovog mesta nema ničega, pa je ovo dopisivanje na kraj." }); }
        const j = chars(t, op.to), gone = t.slice(i, j), tail = t.slice(j), n = bytes(tail);
        snap({ top, hot: gone.map((c) => c.id), hl: ["pub fn cut(&mut self, from: usize, to: usize) -> String {"], say: `Deo od ${op.at} do ${op.to} je ${quote(gone)}, ${by(bytes(gone))}.` });
        t.splice(i, j - i); moved += n + (op.kind === "move" ? bytes(gone) : 0);
        snap({ top, tail: tail.map((c) => c.id), hl: ["self.text.drain(from..to).collect()"], say: `${n ? `Da ne ostane rupa, ${by(n)} iza njega ${plural(n, "ide", "idu", "ide")} ulevo.` : "Iza njega nema ničega, pa se tekst samo skrati."}${op.kind === "move" ? ` Isečak je prepisan sa strane, još ${bytes(gone)}.` : ""}` });
        if (op.kind === "cut") return;
        const b = chars(t, op.back), rest = t.slice(b), r = bytes(rest) + bytes(gone); moved += r; t.splice(b, 0, ...gone);
        snap({ top, hot: gone.map((c) => c.id), tail: rest.map((c) => c.id), hl: ["self.text.insert_str(at, &piece);"], say: `Isečak se vraća na mesto ${op.back}. Pomeraju se svi iza njega, i on sam se prepisuje: još ${by(r)}.` });
      });
      snap({ top: "kraj", done: true, answer: answerOf(t, reads), hl: ["pub fn text(&self) -> String {"], say: `Dobijeno je ${answerOf(t, reads)}. Prepisano je bajtova: ${moved}, za tekst od ${bytes(t)}.` });
      return f;
    },
    draw: (f) => [...head(f), ...cells(f.t, X0, 64, (c) => (f.done ? "found" : f.hot.includes(c.id) ? "active" : f.tail.includes(c.id) ? "compare" : "idle")), label("len", X0, 136, `bajtova u tekstu: ${bytes(f.t)}`), ...readLine(f, 168)],
  };

  // ---------- 2. niz komada ----------
  const GAP = 14;
  /** Komadi u redovima, sleva nadesno; vraća mesta komada. */
  const place = (pieces) => { let x = X0, y = 60; return pieces.map((p) => { const w = Math.max(1, bytes(p)) * U; if (x + w > 745) { x = X0; y += 82; } const at = { x, y, w }; x += w + GAP; return at; }); };
  const chunks = {
    id: "komadi", tab: "2. Niz komada", name: "Niz komada", file: "chunks", title: "Izmena je u jednom komadu, ali se on traži od početka", height: 330,
    time: "O(n / MAX + MAX)", space: "O(n)",
    lead: `Tekst je niz kratkih <code>String</code>-ova. Slova se pomeraju samo unutar jednog, a mesto se nalazi preskakanjem celih komada. Na slici komad ima najviše ${MAX} bajtova, a u programu 1.024.`,
    pro: "Malo koda, i najbrži za tekst od desetak do stotinak hiljada bajtova", con: "Traženje i pomeranje opisa i dalje rastu sa tekstom, samo hiljadu puta sporije",
    article: [
      ["Ideja", `<p>Ista ideja kao niz redova na stranici ${page("data_structures/gap_buffer", "Gap buffer")}, samo što komad ne prati prelome, nego dužinu. Zato mu ne smeta ni tekst sa jednim ogromnim redom, ni milion praznih.</p>`],
      ["Prevelik i premali komad", `<p>Komad koji preraste ${code("MAX")} se deli na polovine. Dva susedna koja zajedno staju u jedan se spoje. Bez spajanja bi se tekst posle mnogo brisanja pretvorio u hiljade komada od po nekoliko slova, i traženje bi bilo sve sporije, iako teksta ima sve manje.</p>`],
      ["Zašto se ne deli na pun i ostatak", `<p>Komad od 1.025 bajtova mogao bi da se podeli na 1.024 i 1. Ali prvo sledeće slovo na istom mestu bi ga opet prepunilo. Kad se deli napola, obe strane imaju mesta za još oko pet stotina.</p>`],
      ["Traženje je jeftinije nego što izgleda", `<p>Opisi komada (pokazivač, dužina, kapacitet) stoje jedan do drugog, i za svaki se samo oduzme dužina. Dok ih je hiljadu, to je kraće od skakanja po stablu kroz memoriju. Tek kad ih je toliko da ne staju u brze keševe procesora, linija u <a href="#poredjenje">merenju</a> naglo krene uvis.</p>`],
      ["Premeštanje", `<p>Celi komadi izlaze iz niza i vraćaju se na drugo mesto bez prepisivanja slova: seli se njihovih 24 bajta opisa. Slova se prepisuju samo u komadima na ivicama, gde se seče i spaja.</p>`],
    ],
    frames(input) {
      let ps = split(start(input.text)), moved = 0, id = 100, first = true, split1 = 0; const f = [], reads = [];
      const snap = (o) => f.push({ ps: ps.map((p) => [...p]), moved, reads: [...reads], hot: [], tail: [], skip: 0, cur: null, ...o });
      const find = (at) => { let i = 0; while (i < ps.length - 1 && at > bytes(ps[i])) at -= bytes(ps[i++]); return [i, at]; };
      const cutAt = (at) => { const [i, inner] = find(at); if (!inner) return i; const k = chars(ps[i], inner), rest = ps[i].slice(k); ps[i] = ps[i].slice(0, k); if (rest.length) { moved += bytes(rest); ps.splice(i + 1, 0, rest); } return i + 1; };
      const merge = (a, b) => { const out = []; for (let i = b + 1; i >= Math.max(0, a - 1); i--) if (i > 0 && i < ps.length && bytes(ps[i - 1]) + bytes(ps[i]) <= MAX) { const [next] = ps.splice(i, 1); moved += bytes(next); ps[i - 1] = [...ps[i - 1], ...next]; out.push(...ps[i - 1].map((c) => c.id)); } if (!ps.length) ps.push([]); return out; };
      snap({ top: "na početku", hl: ["chop(text, MAX, &mut pieces);"], say: `Tekst je polovljen dok svaki komad nije stao u ${MAX} bajtova. Komada je ${ps.length}, i svaki je poseban String.` });
      const walk = (at, top) => { const [i, inner] = find(at); if (i) snap({ top, skip: i, cur: i, hl: ["at -= piece.len();"], say: `Mesto ${at}: ${i === 1 ? "prvi komad se preskače" : `komadi se preskaču redom, njih ${i}`}, i ostaje mesto ${inner} u komadu ${i}.${first ? " Svaki pre njega je morao da se pogleda." : ""}` }); else snap({ top, cur: i, hl: ["if at <= piece.len() {"], say: `Mesto ${at} je već u prvom komadu.` }); first = false; return [i, inner]; };
      input.ops.forEach((op, k) => {
        const top = title(op, k), [i, inner] = walk(op.at, top);
        if (op.kind === "read") { let p = i, c = ps[i][chars(ps[i], inner)]; if (!c) c = ps[++p][0]; reads.push(c.c); return snap({ top, cur: p, hot: [c.id], hl: ["let mut rest = self.pieces[i].get(inner..)?.chars();"], say: `${p === i ? `U komadu ${i}, na mestu ${inner},` : `Kraj komada ${i} je isto što i početak sledećeg. Tamo`} počinje ${glyph(c.c)}.` }); }
        if (op.kind === "put") {
          const c = chars(ps[i], inner), tail = ps[i].slice(c), fresh = [...op.text].map((ch) => ({ id: id++, c: ch })); moved += bytes(tail);
          const whole = [...ps[i].slice(0, c), ...fresh, ...tail], parts = split(whole); ps.splice(i, 1, ...parts);
          if (parts.length > 1) moved += bytes(whole);
          return snap({ top, cur: i, hot: fresh.map((x) => x.id), tail: tail.map((x) => x.id), hl: parts.length > 1 ? ["if self.pieces[i].len() > MAX {", "self.pieces.splice(i..=i, parts);"] : ["self.pieces[i].insert_str(inner, text);"], say: parts.length > 1 ? `Komad bi imao ${by(bytes(whole))}, više od ${MAX}, pa je podeljen na ${parts.length}. ${split1++ ? "Opet se pomeraju samo opisi komada iza njega." : "Opisi svih komada iza njega pomereni su u nizu, ali njihova slova nisu."}` : `Novi tekst staje. ${tail.length ? `Pomeren je samo ostatak ovog komada, ${by(bytes(tail))}.` : "Iza njega u ovom komadu nema ničega, pa se ne pomera ništa."}` });
        }
        const a = cutAt(op.at), b = cutAt(op.to), out = ps.slice(a, b), gone = out.flat();
        snap({ top, hot: gone.map((c) => c.id), hl: ["let rest = self.pieces[i].split_off(inner);", "self.pieces.insert(i + 1, rest);"], say: `Seče se na oba kraja, pa deo ${quote(gone)} sada čine celi komadi: ${out.length}.` });
        ps.splice(a, b - a); const glued = merge(a, a);
        snap({ top, tail: glued, hl: ["let out = self.pieces.drain(first..last).collect();", "self.merge(first, first);"], say: `Ti komadi izlaze iz niza${op.kind === "move" ? " i čekaju sa strane" : ""}. ${glued.length ? `Susedi koji zajedno staju u ${MAX} su spojeni, da ne ostane mrvica.` : "Susedi su dovoljno veliki, pa nema spajanja."}` });
        if (op.kind === "cut") return;
        const at = cutAt(op.back); ps.splice(at, 0, ...out); const glue = merge(at, at + out.length);
        snap({ top, hot: gone.map((c) => c.id), tail: glue.filter((x) => !gone.some((g) => g.id === x)), hl: ["self.pieces.splice(first..first, pieces);", "self.merge(first, last);"], say: `Na mestu ${op.back} se opet seče, i isti komadi ulaze tu.${glue.length ? " Na šavovima su kratki komadi spojeni." : ""}` });
      });
      const t = ps.flat();
      snap({ top: "kraj", done: true, answer: answerOf(t, reads), hl: ["self.pieces.concat()"], say: `Spojeni komadi daju ${answerOf(t, reads)}. Prepisano je bajtova: ${moved}. Na ovako kratkom tekstu to nije ušteda, ali taj broj zavisi samo od veličine komada, a ne i od dužine teksta.` });
      return f;
    },
    draw(f) {
      const at = place(f.ps), m = head(f);
      f.ps.forEach((p, i) => { m.push(...cells(p, at[i].x, at[i].y, (c) => (f.done ? "found" : f.hot.includes(c.id) ? "active" : f.tail.includes(c.id) ? "compare" : i < f.skip ? "seen" : "idle"))); if (!p.length) m.push(mark.cell("empty", at[i].x, at[i].y, 40, 34, "", { state: "ghost" })); m.push((i === f.cur ? strong : label)(`pn${i}`, at[i].x + (p.length ? at[i].w / 2 : 20), at[i].y + 53, `${i}: ${bytes(p)}`, { size: 13, anchor: "middle" })); });
      return [...m, label("leg", X0, 316, "ispod: redni broj komada i broj bajtova"), ...(f.reads.length ? [strong("reads", 744, 316, `pročitano: ${f.reads.map(glyph).join(" ")}`, { anchor: "end" })] : [])];
    },
  };

  // ---------- 3. rope, isti postupci kao u Rustu ----------
  /** Stablo sa brojačima: listovi { id, chars }, čvorovi { id, left, right }. Ništa se ne menja u mestu. */
  function ropeOf(emit = () => {}) {
    let next = 0; const r = { moved: 0 };
    const leaf = (list, id = next++) => ({ id: `l${id}`, chars: list });
    const len = (t) => (t.chars ? bytes(t.chars) : t.len), height = (t) => (t.chars ? 0 : t.height);
    r.len = len; r.height = height;
    const node = (left, right) => {
      if (left.chars && right.chars && len(left) + len(right) <= MAX) { r.moved += len(right); r.merged = true; return leaf([...left.chars, ...right.chars]); }
      return { id: `n${next++}`, left, right, weight: len(left), len: len(left) + len(right), height: Math.max(height(left), height(right)) + 1 };
    };
    const balance = (left, right) => {
      const [a, b] = [height(left), height(right)];
      if (a > b + 1) { r.turned = true; const m = left.right; return !m.chars && m.height > height(left.left) ? node(node(left.left, m.left), node(m.right, right)) : node(left.left, node(m, right)); }
      if (b > a + 1) { r.turned = true; const m = right.left; return !m.chars && m.height > height(right.right) ? node(node(left, m.left), node(m.right, right.right)) : node(node(left, m), right.right); }
      return node(left, right);
    };
    r.join = (left, right) => {
      if (!len(left)) return right;
      if (!len(right)) return left;
      const [a, b] = [height(left), height(right)];
      if (a > b + 1) return balance(left.left, r.join(left.right, right));
      if (b > a + 1) return balance(r.join(left, right.left), right.right);
      return node(left, right);
    };
    r.build = (list) => { if (bytes(list) <= MAX) return leaf(list); let half = Math.floor(bytes(list) / 2), i = 0, b = 0; while (b < half) b += size(list[i++].c); return r.join(r.build(list.slice(0, i)), r.build(list.slice(i))); };
    r.insert = (t, at, fresh) => {
      if (t.chars) { const i = chars(t.chars, at), all = [...t.chars.slice(0, i), ...fresh, ...t.chars.slice(i)]; r.moved += bytes(t.chars.slice(i)); if (bytes(all) <= MAX) return { ...t, chars: all }; r.moved += bytes(all); r.parts = split(all).length; return r.build(all); }
      const goLeft = at <= t.weight, left = goLeft ? r.insert(t.left, at, fresh) : t.left, right = goLeft ? t.right : r.insert(t.right, at - t.weight, fresh);
      if (Math.abs(height(left) - height(right)) > 1) return r.join(left, right);
      return { ...t, left, right, weight: len(left), len: len(left) + len(right), height: Math.max(height(left), height(right)) + 1 };
    };
    r.split = (t, at) => {
      if (t.chars) { const i = chars(t.chars, at); if (i < t.chars.length) r.moved += bytes(t.chars.slice(i)); return [{ ...t, chars: t.chars.slice(0, i) }, leaf(t.chars.slice(i))]; }
      if (at <= t.weight) { const [a, b] = r.split(t.left, at); return [a, r.join(b, t.right)]; }
      const [a, b] = r.split(t.right, at - t.weight); return [r.join(t.left, a), b];
    };
    return r;
  }
  const leaves = (t) => (t.chars ? [t] : [...leaves(t.left), ...leaves(t.right)]);
  /** Put od korena do lista: spisak { t, at, left }. */
  const path = (t, at, strict) => { const out = []; while (!t.chars) { const left = strict ? at < t.weight : at <= t.weight; out.push({ t, at, left }); if (!left) at -= t.weight; t = left ? t.left : t.right; } out.push({ t, at }); return out; };
  const RU = 19, LG = 12, NR = 30, DY = 48, TY = 56;
  /** Listovi redom sleva nadesno, svaki širok koliko ima bajtova; čvor je na sredini između svoje dece. */
  function drawRope(roots, look, { on = [], x = X0, names = [] } = {}) {
    const links = [], out = [];
    let left = x;
    const walk = (t, depth) => {
      const y = TY + depth * DY;
      if (t.chars) {
        const w = Math.max(1, bytes(t.chars)) * RU, at = left; left += w + LG;
        if (!t.chars.length) out.push(mark.cell(t.id, at, y, RU * 2, 30, "", { state: "ghost" }));
        let b = 0; for (const ch of t.chars) { const cw = size(ch.c) * RU; out.push(mark.cell(`c${ch.id}`, at + b * RU, y, cw - 1, 30, glyph(ch.c), { size: 14, state: look(ch, t) })); b += size(ch.c); }
        out.push(label(`s${t.id}`, at + w / 2, y + 45, String(bytes(t.chars)), { size: 12, anchor: "middle" }));
        return { x: at + w / 2, y };
      }
      const a = walk(t.left, depth + 1), b = walk(t.right, depth + 1), cx = (a.x + b.x) / 2;
      for (const [k, kid] of [["a", a], ["b", b]]) { const dx = kid.x - cx, dy = kid.y - (y + 26), far = Math.hypot(dx, dy) || 1; links.push(mark.link(`e${t.id}${k}`, cx + (dx / far) * 3, y + 28, kid.x, kid.y - 2, { state: on.includes(t.id) ? "active" : undefined })); }
      out.push(mark.cell(t.id, cx - NR / 2, y, NR, 26, String(t.weight), { size: 14, round: true, state: on.includes(t.id) ? "active" : "idle" }));
      return { x: cx, y };
    };
    roots.forEach((t, i) => { const from = left; walk(t, 0); if (names[i]) out.push(label(`rn${i}`, from, TY - 10, names[i], { size: 12 })); left += 14; });
    return [...links, ...out];
  }
  const HR = { left: "Tree::Node(node) if at < node.weight => tree = &node.left,", right: "at -= node.weight;", leaf: "return piece.get(at..)?.chars().next();", put: "piece.insert_str(at, text);", over: "*self = Self::build(piece);", weight: "node.weight += text.len();", cutTwo: "let (rest, after) = take(&mut self.root).split(to);", cutOne: "let (before, middle) = rest.split(from);", glue: "self.root = Tree::join(before, after);", paste: "let (before, after) = take(&mut self.root).split(at);", back: "self.root = Tree::join(Tree::join(before, piece.root), after);" };
  const rope = {
    id: "rope", tab: "3. Rope", name: "Rope", file: "rope", title: "Broj levih bajtova vodi do komada", height: 366, best: true,
    time: "O(log n)", space: "O(n)",
    lead: `Komadi su listovi uravnoteženog stabla, a u svakom čvoru piše koliko je bajtova levo od njega. Isecanje i premeštanje otkače i prikače cele grane. Na slici komad ima najviše ${MAX} bajtova, a u programu 1.024.`,
    pro: "Nijedna operacija ne raste srazmerno sa tekstom, ni kad su izmene svuda", con: "Najviše koda, a čitanje jednog znaka je silazak kroz stablo umesto jednog koraka",
    article: [
      ["Ideja", `<p>Čvor ne drži tekst, nego broj: ${code("weight")}, dužinu svega levo od sebe. Traženo mesto se poredi sa njim. Ako je manje, ide se levo. Ako nije, ide se desno, a broj se oduzme, jer se tamo mesta broje iznova. Isti trik koristi i ${page("data_structures/fenwick_tree", "Fenwick tree")} kad traži gde zbir pređe granicu.</p>`],
      ["Dve osnovne radnje", `<p><b>Sečenje</b> silazi do jednog komada i podeli samo njega. Na povratku se grane koje su cele sa jedne strane reza spajaju u dva nova stabla. <b>Spajanje</b> napravi čvor iznad dva stabla. Brisanje su dva sečenja i jedno spajanje, a premeštanje još jedno sečenje i dva spajanja. Umetanje kratkog teksta je poseban slučaj: piše se pravo u komad, pa ne seče ništa.</p>`],
      ["Zašto ostaje uravnoteženo", `<p>Kad se spajaju stabla različitih visina, niže se ne stavlja pored višeg pod nov koren, nego silazi niz njegovu ivicu dok ne naiđe na deo svoje visine. Tamo se ugradi, a na povratku se, ako je neka strana viša za dva, ${concept("rotacija-stabla", "rotacijom")} vrati u red. Pravilo je isto kao kod AVL stabla: visine dva deteta se razlikuju najviše za jedan. Redosled listova rotacija ne menja, pa tekst ostaje isti.</p>
        <p>Bez toga bi kucanje uvek na istom mestu napravilo lanac, a silazak kroz njega bio običan prolaz kroz niz. Test ${code("typing_at_one_place_stays_balanced")} kuca 10.000 slova na početak.</p>`],
      ["Zašto se tekst ne usitni", `<p>Dva komada pod istim čvorom koji zajedno staju u jedan se odmah spoje. To je dovoljno: u ovakvom stablu list čiji je sused grana uvek ima za suseda baš jedan takav par, pa na svaka tri komada dolazi bar ${code("MAX")} bajtova. Komada zato nikad nema više od 3 · n / MAX + 1. Test ${code("balanced")} to proverava posle svake pojedine izmene.</p>`],
      ["Granice znakova", `<p>Komad je ${code("String")}, dakle uvek ispravan tekst. Kad se deli napola, rez može da padne usred slova č, i tada se pomera iza njega. Zato ${code("char_at")} nikad ne mora da sastavlja znak iz dva komada. Mesto usred slova koje zada pozivalac ${code("insert_str")} i ${code("split_off")} odbiju prekidom programa, isto kao kod običnog ${code("String")}-a.</p>`],
      ["Složenost", `<p>Za tekst od 10 miliona bajtova u komadima od 1.024 stablo ima 14 nivoa. Umetanje prođe njih i pomeri najviše jedan komad. Sečenje takođe, uz spajanja na povratku čiji se troškovi sabiraju u O(log n), jer se svako plaća razlikom visina, a one se nižu jedna na drugu.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("split")} i ${code("join")} uzimaju stablo u vlasništvo i vraćaju novo. Iz ${code("&mut self")} se stablo izvadi sa ${concept("mem-take", "<code>take</code>")}, koji na njegovo mesto stavi prazan komad; vidi ${page("rust_patterns/take_replace", "Take and replace")}.</li>
        <li>Prazan ${code("String::new()")} ne zauzima memoriju, pa je ta zamena besplatna.</li>
        <li>${code("MAX")} je parametar tipa, sa podrazumevanom vrednošću. Program koristi ${code("Rope")}, a testovi ${code("Rope<6>")}, u kome se seče i spaja na svakom koraku.</li></ul>`],
    ],
    frames(input) {
      const f = [], reads = [], r = ropeOf(); let root = r.build(start(input.text)), id = 100, seen = 0, fixed = 0; r.moved = 0;
      const snap = (o) => f.push({ roots: [root], names: [], moved: r.moved, reads: [...reads], hot: [], tail: [], on: [], ...o });
      const weigh = (p) => p.slice(0, -1).map((s) => `${s.at} ${s.left ? (s.at === s.t.weight ? "=" : "&lt;") : s.at === s.t.weight ? "≥" : "&gt;"} ${s.t.weight} ${s.left ? "levo" : "desno"}`).join(", ");
      snap({ top: "na početku", hl: ["root: Tree::build(text),"], say: `${root.chars ? "Tekst je kratak, pa je celo stablo jedan komad, bez ijednog čvora." : `Komada je ${leaves(root).length}, a iznad njih stablo. Broj u čvoru je dužina svega levo od njega. U korenu piše ${root.weight}: toliko bajtova ima cela leva strana.`} Ispod komada je njegova dužina.` });
      const walk = (at, top, strict) => {
        const p = path(root, at, strict), end = p.at(-1);
        snap({ top, on: p.map((s) => s.t.id), hl: root.chars ? ["match tree {"] : strict ? [HR.left, HR.right] : ["if at <= node.weight {", "node.right.insert(at - node.weight, text);"], look: end.t.id, say: `Mesto ${at}. ${p.length > 1 ? `${seen++ ? "" : "U svakom čvoru jedno poređenje: "}${weigh(p)}. Stiže se do komada ${quote(end.t.chars)}, na mesto ${end.at} u njemu.${seen === 1 && p.some((s) => !s.left) ? " Kad se ide desno, preskočeni bajtovi se oduzmu." : ""}` : "Stablo je samo jedan komad."}` });
        return end;
      };
      input.ops.forEach((op, k) => {
        const top = title(op, k);
        if (op.kind === "read") { const end = walk(op.at, top, true), c = end.t.chars[chars(end.t.chars, end.at)]; reads.push(c.c); return snap({ top, hot: [c.id], on: path(root, op.at, true).map((s) => s.t.id), hl: [HR.leaf], say: `Tu počinje ${glyph(c.c)}. Pogledano je čvorova: ${path(root, op.at, true).length - 1}, a od slova samo ovaj komad.` }); }
        if (op.kind === "put") {
          const lefts = path(root, op.at, false).some((s) => s.left), end = walk(op.at, top, false), tail = end.t.chars.slice(chars(end.t.chars, end.at)), fresh = [...op.text].map((c) => ({ id: id++, c })), before = height(root); r.parts = 0; r.turned = false; r.merged = false;
          root = r.insert(root, op.at, fresh);
          const n = bytes(end.t.chars) + bytes(fresh);
          return snap({ top, hot: fresh.map((c) => c.id), tail: tail.map((c) => c.id), hl: r.parts ? [HR.put, HR.over] : [HR.put, HR.weight], say: r.parts ? `Komad bi imao ${by(n)}, pa je podeljen na ${r.parts}, i na njegovom mestu je grana. ${r.turned ? "Jedna strana je time postala viša za dva nivoa, pa je stablo preuređeno." : height(root) > before ? "Stablo je dobilo jedan nivo." : ""} ${fixed++ ? "" : "Popravljeni su samo brojevi na putu do korena."}` : `Staje u komad. ${tail.length ? `Pomeren je samo njegov ostatak, ${by(bytes(tail))}.` : "Iza mesta u njemu nema ničega, pa se ne pomera ništa."} ${lefts ? `U čvorovima u kojima se išlo levo broj raste za ${bytes(fresh)}.` : ""}` });
        }
        const [rest, after] = r.split(root, op.to);
        root = rest; snap({ top, roots: [rest, after].filter(r.len), names: [`do ${op.to}`, ...(r.len(after) ? [`od ${op.to}`] : [])], hl: [HR.cutTwo], say: r.len(after) ? `Prvi rez, na ${op.to}. Podeljen je najviše jedan komad, a grane koje su cele levo ili desno od reza samo su prikačene na svoju stranu.` : `Rez na ${op.to} je na samom kraju teksta, pa iza njega nema ničega.` });
        const [before, middle] = r.split(rest, op.at), gone = leaves(middle).flatMap((l) => l.chars), parts = [[before, `do ${op.at}`], [middle, "isečak"], [after, `od ${op.to}`]].filter(([t]) => r.len(t));
        snap({ top, roots: parts.map((p) => p[0]), names: parts.map((p) => p[1]), hot: gone.map((c) => c.id), hl: [HR.cutOne], say: `Drugi rez, na ${op.at}. Deo ${quote(gone)} je sada zasebno stablo. Rezalo se od kraja, da prvo mesto ne bi moralo ponovo da se računa.` });
        r.turned = r.merged = false; root = r.join(before, after);
        snap({ top, ...(op.kind === "move" && r.len(root) ? { roots: [root, middle], names: ["ostatak", "isečak"], hot: gone.map((c) => c.id) } : {}), hl: [HR.glue], say: `Spoljna dva dela se spajaju.${r.turned ? " Nisu iste visine, pa niže silazi niz ivicu višeg, a stablo se usput preuredi." : r.merged ? " Na šavu su bila dva kratka komada, i postala su jedan." : ""} ${op.kind === "cut" ? "Isečak se odbacuje." : "Isečak čeka sa strane, a njegova slova niko nije dirao."}` });
        if (op.kind === "cut") return;
        const [a, b] = r.split(root, op.back), three = [[a, `do ${op.back}`], [middle, "isečak"], [b, `od ${op.back}`]].filter(([t]) => r.len(t));
        if (three.length === 3) snap({ top, roots: three.map((p) => p[0]), names: three.map((p) => p[1]), hot: gone.map((c) => c.id), hl: [HR.paste], say: `Rez na mestu ${op.back}, gde isečak treba da uđe.` });
        root = r.join(r.join(a, middle), b);
        snap({ top, hot: gone.map((c) => c.id), hl: [HR.back], say: `Dva spajanja, i ${quote(gone)} je na mestu ${op.back}. Da je isečak bio pola knjige, posao bi bio isti: seku se i spajaju samo ivice.` });
      });
      const t = leaves(root).flatMap((l) => l.chars);
      snap({ top: "kraj", done: true, answer: answerOf(t, reads), hl: ["self.each_piece(|piece| all.push_str(piece));"], say: `Listovi sleva nadesno daju ${answerOf(t, reads)}. Prepisano je bajtova: ${r.moved}, a visina stabla je ${r.height(root)}. ${bytes(t) < 40 ? "Na ovako kratkom tekstu to nije ušteda; ona dolazi od toga što deset puta duži tekst doda samo tri ili četiri nivoa." : ""}` });
      return f;
    },
    draw: (f) => [...head(f), ...drawRope(f.roots, (c, t) => (f.done ? "found" : f.hot.includes(c.id) ? "active" : f.tail.includes(c.id) ? "compare" : t.id === f.look ? "compare" : "idle"), { on: f.on, names: f.roots.length > 1 ? f.names : [] }), ...readLine(f, 356)],
  };
  const height = (t) => (t.chars ? 0 : t.height);

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "bajtova u tekstu",
    layouts: [["izmene", "izmene svuda po tekstu"], ["kucanje", "kucanje na jednom mestu"], ["premestanje", "premeštanje četvrtine teksta"], ["znak", "čitanje jednog znaka"], ["prolaz", "prolaz kroz ceo tekst"]],
    benchNote: "Vreme <b>jedne operacije</b>. Izmena je jedno ukucano ili obrisano slovo; kod prvog rasporeda svaki put na drugom, nasumičnom mestu, a kod drugog 16 slova pa 16 brisanja u sredini. Premeštanje iseče četvrtinu teksta i vrati je na drugo mesto. Prolaz prebroji razmake. Komad ima najviše 1.024 bajta, a otprilike svako petnaesto slovo je č ili š. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: rope",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`), M = 1000000, S = 100000, B = 10000000;
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brži` : mine / other >= 1.15 ? `${r(mine / other)} puta sporiji` : "otprilike jednako brz");
      const FILES = [["string", "String"], ["chunks", "niz komada"], ["rope", "rope"], ["gap", "gap buffer"]], at = (k, n) => row(bench[k], n);
      const line = (name, x, show = t) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${x[k] == null ? "–" : show(x[k])}</td>`).join("")}</tr>`;
      const table = (n) => `<table><thead><tr><th>${num(n)} bajtova</th>${FILES.map(([, x]) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${line("izmena, svaki put drugde", at("izmene", n))}${line("izmena na istom mestu", at("kucanje", n))}${line("premeštanje četvrtine", at("premestanje", n))}${line("čitanje jednog znaka", at("znak", n))}${line("prolaz kroz ceo tekst", at("prolaz", n))}</tbody></table>`;
      const best = bench.izmene.filter((x) => x.rope <= Math.min(x.string, x.chunks)).map((x) => x.n), lost = bench.izmene.filter((x) => x.chunks < x.rope).map((x) => x.n), small = bench.izmene.filter((x) => x.gap < x.rope).map((x) => x.n), big = at("izmene", B), mid = at("izmene", S), mem = at("memorija", M);
      return `${table(S)}${table(B)}
        <p>Rope je jedini kome nijedna izmena ne raste srazmerno sa tekstom. Od ${num(1000)} do ${num(B)} bajtova njegova izmena poraste sa ${t(at("izmene", 1000).rope)} na ${t(big.rope)}, a u ${code("String")}-u sa ${t(at("izmene", 1000).string)} na ${t(big.string)}. ${best.length ? `Za izmene svuda po tekstu je najbrži od sva tri od ${num(best[0])} bajtova naviše.` : "U ovom merenju ipak nije najbrži ni na jednoj veličini."}</p>
        <ul><li><b>Gde gubi, srednji tekst:</b> ${lost.length ? `niz komada je brži na ${lost.map((n) => num(n)).join("; ")} bajtova. Na ${num(S)} su to ${t(mid.chunks)} prema ${t(mid.rope)}` : "niz komada nije brži ni na jednoj veličini"}. Ko zna da tekst neće preći nekoliko stotina hiljada bajtova, neka uzme niz komada: kraći je i jednostavniji.</li>
        <li><b>Gde gubi, kucanje na jednom mestu:</b> prema gap buffer-u je ${versus(at("kucanje", M).rope, at("kucanje", M).gap)} na ${num(M)} bajtova. Obe brojke su daleko ispod onoga što osoba koja kuca može da oseti, ali za jedan kursor stablo ne treba. ${small.length ? `Na kratkom tekstu gap buffer je brži od rope-a i kad su izmene razbacane: do ${num(small.at(-1))} bajtova je i pola teksta brzo prepisano.` : ""}</li>
        <li><b>Gde gubi, čitanje znaka:</b> ${t(at("znak", B).rope)} prema ${t(at("znak", B).string)} u ${code("String")}-u. Petlja koja čita znak po znak preko mesta zato je loša ideja; komad po komad je skoro isto kao niz (${t(at("prolaz", M).rope)} prema ${t(at("prolaz", M).string)} za ${num(M)} bajtova).</li>
        <li><b>Memorija</b> posle hiljadu izmena, u bajtovima po bajtu teksta: ${FILES.slice(0, 3).map(([k, n]) => `${n} ${num(Math.round(mem[k] * 100) / 100)}`).join(", ")}. ${code("String")} pri prvoj izmeni udvostruči ceo kapacitet, a kod komada to radi svaki za sebe.</li></ul>
        <p>Koliki komad? Isti rope na ${num(M)} bajtova, a menja se samo ${code("MAX")}:</p>
        <table><thead><tr><th>MAX</th><th>izmena</th><th>prolaz</th><th>memorija po bajtu</th></tr></thead><tbody>${bench.komadi.map((x) => `<tr><td>${num(x.n)}</td><td>${t(x.izmene)}</td><td>${t(x.prolaz)}</td><td>${num(Math.round(x.memorija * 100) / 100)}</td></tr>`).join("")}</tbody></table>`;
    },
    article: [
      ["Jedan kursor ili mnogo mesta", `
        <p>${page("data_structures/gap_buffer", "Gap buffer")} i rope rešavaju isti problem uz suprotne pretpostavke. Gap buffer kaže: sledeća izmena je tu gde i prethodna. Kad je to tačno, slovo je jedan upis, i ništa ne može da ga stigne. Kad nije, plaća rastojanje. Rope ne pretpostavlja ništa: svaka izmena košta isto, pa i ona na istom mestu.</p>
        <table><thead><tr><th>rad sa tekstom</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>kratak tekst, ili se piše samo na kraju</td><td>${code("String")}</td></tr>
        <tr><td>jedna osoba kuca, jedan kursor</td><td>gap buffer</td></tr>
        <tr><td>izmene svuda, tekst do nekoliko stotina hiljada bajtova</td><td>niz komada</td></tr>
        <tr><td>izmene svuda, ogroman tekst, sečenje i lepljenje velikih delova, više kursora</td><td>rope</td></tr>
        <tr><td>sve izmene su poznate unapred</td><td>jedan prolaz u nov ${code("String")}</td></tr></tbody></table>`],
      ["Kako čitati merenje", `
        <p>Linija ${code("String")}-a raste pravo sa tekstom. Niz komada je prvo skoro ravan, jer se najviše vremena troši unutar komada, a onda krene uvis: broj komada postaje važniji od njihove veličine. Rope raste za po malo na svakih deset puta, za nekoliko novih nivoa i za to što dublji čvorovi češće nisu u kešu.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>String</th><th>niz komada</th><th>rope</th></tr></thead><tbody>
        <tr><td>idi na red 5.000</td><td>broj prelome od početka</td><td>uz komad čuvaj broj preloma, pa sabiraj</td><td>uz ${code("weight")} čuvaj i broj preloma levo; isti silazak, slika u tabu „Dublje“</td></tr>
        <tr><td>mesto u znakovima umesto u bajtovima</td><td>${code("char_indices")}, O(n)</td><td>broj znakova uz komad</td><td>broj znakova uz ${code("weight")}</td></tr>
        <tr><td>nađi reč</td><td>${code("find")}</td><td colspan="2">u svakom komadu, i posebno preko šavova: reč može da počne u jednom, a završi u drugom</td></tr>
        <tr><td>sačuvaj sliku teksta dok neko drugi piše</td><td>kopija celog</td><td>kopija celog</td><td>sa ${code("Arc")} umesto ${code("Box")} nova verzija deli sve netaknute grane; slika u tabu „Dublje“</td></tr>
        <tr><td>daj ceo tekst kao ${code("&str")}</td><td>već jeste</td><td colspan="2">mora da se napravi; za upis u datoteku dovoljan je komad po komad</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema rope. Postoji paket ${code("ropey")}: tekst je u UTF-8 komadima, a izmene i isečci se zadaju u <b>znakovima</b>, a ne u bajtovima, pa rez ne može da padne usred slova. Nije meren ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Gap buffer.</b> Ima svoju stranicu. Gore je meren na istim izmenama.</li>
        <li><b>Rope sa više dece po čvoru</b>, kao ${page("data_structures/b_tree", "B-tree")}. Plići je, i manje skače po memoriji, ali su sečenje i spajanje mnogo duži za pisanje. Ideja sa brojem levih bajtova je ista.</li>
        <li><b>Spajanje bez uravnotežavanja</b>, pa popravka tek kad stablo postane preduboko. Tako je u radu iz 1995. u kome je rope opisan. Spajanje je tada O(1), ali cena popravke dođe odjednom.</li>
        <li><b>Piece table.</b> Tekst se ne pomera, nego se pamti spisak delova. Napravljen je i izmeren na stranici ${page("data_structures/piece_table", "Piece table")}.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const kNode = (key, x, y, t, state, sub) => mark.cell(key, x - 34, y, 68, 32, t, { round: true, size: 15, state, ...(sub ? { sub } : {}) });
  const wire = (key, x1, y1, x2, y2, state) => mark.link(key, x1, y1, x2, y2, { state });
  const ROWS = [["ab⏎c", 1], ["d⏎⏎e", 2], ["fg⏎h", 1], ["i⏎jk", 1]];
  const lines = {
    label: "gde počinje red 4? Ispod komada je broj preloma u njemu", height: 300,
    frames: () => [
      { on: [], say: "Isti tekst, ali u čvorovima umesto bajtova piše <b>broj preloma reda levo</b>. Redovi se broje od nule, pa red 4 počinje iza četvrtog preloma." },
      { on: ["r"], n: 4, say: "Koren: levo su 3 preloma, a traži se četvrti. Nije levo. Ide se desno i traži prvi: 4 − 3 = 1." },
      { on: ["r", "b"], n: 1, say: "Desni čvor: levo je 1 prelom, a traži se prvi. Tu je, pa se ide levo." },
      { on: ["r", "b"], n: 1, leaf: 2, say: "U komadu „fg⏎h“ prvi prelom je iza g, pa red 4 počinje slovom h. Tri komada nisu ni pogledana. Oba broja mogu da stoje u istom čvoru, i sa oba se silazi istom petljom." },
    ],
    draw(f) {
      const X = [110, 290, 470, 650], s = (k) => (f.on.includes(k) ? "active" : "idle"), m = [wire("e1", 370, 64, 208, 108), wire("e2", 390, 64, 552, 108, s("r")), wire("e3", 190, 144, 118, 188), wire("e4", 210, 144, 282, 188), wire("e5", 550, 144, 478, 188, s("b")), wire("e6", 570, 144, 642, 188), kNode("r", 380, 30, "3", s("r")), kNode("a", 200, 110, "1", "idle"), kNode("b", 560, 110, "1", s("b"))];
      ROWS.forEach(([t, k], i) => m.push(mark.cell(`l${i}`, X[i] - 62, 190, 124, 36, t, { size: 17, sub: String(k), state: f.leaf === i ? "found" : "seen" })));
      return [...m, strong("n", 20, 284, f.leaf != null ? "red 4 počinje slovom h" : f.n ? `traži se prelom broj ${f.n}` : "preloma ukupno: 5")];
    },
  };
  const versions = {
    label: "stara i nova verzija dele grane koje se nisu menjale", height: 330,
    frames: () => [
      { n: 0, say: "Stablo sa četiri komada, a svaka veza je <code>Arc</code>, brojač vlasnika umesto jedinog vlasnika. Ovo je proširenje; kod na stranici koristi <code>Box</code>." },
      { n: 1, say: "Menja se treći komad. Umesto izmene u mestu pravi se <b>nov</b> komad. Stari niko ne dira." },
      { n: 2, say: "Isto važi za čvorove na putu do korena: dva nova čvora, a svaki pokazuje na jednu novu i jednu staru granu." },
      { n: 3, say: "Sada postoje dva korena. Stari i dalje daje ceo stari tekst, pa je poništavanje izmene samo povratak na njega. Napravljeno je novo: <b>1 komad i 2 čvora</b>, a cela leva polovina i četvrti komad su zajednički." },
    ],
    draw(f) {
      const old = f.n === 3 ? "ghost" : undefined, X = [90, 230, 370, 650], cell = (k, x, t, state) => mark.cell(k, x - 55, 230, 110, 36, t, { size: 15, state });
      const m = [wire("o1", 215, 74, 165, 138, old), wire("o2", 245, 74, 435, 140, old), wire("o3", 150, 172, 98, 228), wire("o4", 170, 172, 222, 228), wire("o5", 440, 174, 380, 228, old), wire("o6", 460, 174, 625, 228, old)];
      if (f.n > 1) m.push(wire("n1", 620, 74, 610, 138, "active"), wire("n2", 588, 68, 190, 146, "active"), wire("n3", 595, 172, 520, 228, "active"), wire("n4", 612, 172, 645, 228, "active"));
      m.push(kNode("or", 230, 42, "koren", f.n === 3 ? "ghost" : "idle"), kNode("oa", 160, 140, "", "idle"), kNode("ob", 450, 142, "", f.n === 3 ? "ghost" : "idle"), cell("p0", X[0], "brza␣", "idle"), cell("p1", X[1], "lisica", "idle"), cell("p2", X[2], "␣skače", f.n === 3 ? "ghost" : "idle"), cell("p3", X[3], "␣psa", "idle"));
      if (f.n > 0) m.push(cell("q2", 510, "␣spava", "active"));
      if (f.n > 1) m.push(kNode("nr", 622, 42, "novi", "active"), kNode("nb", 602, 140, "", "active"));
      return [...m, strong("t", 20, 314, ["komada: 4, čvorova: 3", "nov komad: 1", "nov komad: 1, novih čvorova: 2", "zajedničko: 3 komada i 1 čvor"][f.n])];
    },
  };
  const LIST = ["ab", "cd", "ef", "gh", "ij"];
  const seam = {
    label: "visoko stablo i jedan komad: gde se ugradi", height: 330,
    frames: () => [
      { k: 0, say: "Levo je stablo visine 2, desno samo jedan komad, visine 0. Broj u čvoru je ovde njegova visina." },
      { k: 1, say: "Najprostije: nov koren iznad oba. Tekst je tačan, ali koren ima decu visine 2 i 0. Kad se tako doda još hiljadu komada, svaki prolaz do početka teksta ima hiljadu nivoa." },
      { k: 2, say: "Ovako radi <code>join</code>: niže stablo silazi niz <b>desnu ivicu</b> višeg, dok razlika visina ne bude najviše jedan. To je ovde čvor iznad „ef“ i „gh“." },
      { k: 3, say: "Tamo se ugradi, i sve razlike su opet najviše jedan. Redosled listova je isti: ab, cd, ef, gh, ij. Da je na povratku neka strana postala viša za dva, popravila bi je jedna rotacija." },
    ],
    draw(f) {
      const m = [], leaf = (i, x, y, s = "idle") => m.push(mark.cell(`l${i}`, x - 30, y, 60, 32, LIST[i], { size: 16, state: s })), n = (key, x, y, h, s = "idle") => m.push(kNode(key, x, y, String(h), s)), e = (key, x1, y1, x2, y2, s) => m.unshift(wire(key, x1, y1 + 33, x2, y2 - 1, s));
      const y = [30, 100, 170, 240];
      if (f.k === 0 || f.k === 2) { e("a", 300, y[0], 180, y[1]); e("b", 300, y[0], 420, y[1], f.k === 2 ? "active" : undefined); e("c", 180, y[1], 120, y[2]); e("d", 180, y[1], 240, y[2]); e("e", 420, y[1], 360, y[2]); e("f", 420, y[1], 480, y[2]); n("r", 300, y[0], 2, f.k === 2 ? "active" : "idle"); n("p", 180, y[1], 1); n("q", 420, y[1], 1, f.k === 2 ? "active" : "idle"); [120, 240, 360, 480].forEach((x, i) => leaf(i, x, y[2])); leaf(4, 640, f.k ? y[1] : y[0], "active"); }
      if (f.k === 1) { e("n1", 480, y[0], 300, y[1], "compare"); e("n2", 480, y[0], 640, y[1], "compare"); e("a", 300, y[1], 180, y[2]); e("b", 300, y[1], 420, y[2]); e("c", 180, y[2], 120, y[3]); e("d", 180, y[2], 240, y[3]); e("e", 420, y[2], 360, y[3]); e("f", 420, y[2], 480, y[3]); n("new", 480, y[0], 3, "compare"); n("r", 300, y[1], 2); n("p", 180, y[2], 1); n("q", 420, y[2], 1); [120, 240, 360, 480].forEach((x, i) => leaf(i, x, y[3])); leaf(4, 640, y[1], "active"); }
      if (f.k === 3) { e("a", 330, y[0], 180, y[1]); e("n1", 330, y[0], 500, y[1], "active"); e("c", 180, y[1], 120, y[2]); e("d", 180, y[1], 240, y[2]); e("n2", 500, y[1], 420, y[2], "active"); e("n3", 500, y[1], 600, y[2], "active"); e("e", 420, y[2], 360, y[3]); e("f", 420, y[2], 480, y[3]); n("r", 330, y[0], 3); n("p", 180, y[1], 1); n("new", 500, y[1], 2, "found"); n("q", 420, y[2], 1); leaf(0, 120, y[2]); leaf(1, 240, y[2]); leaf(2, 360, y[3]); leaf(3, 480, y[3]); leaf(4, 600, y[2], "active"); }
      return [...m, strong("t", 20, 316, ["pre spajanja", "visine dece: 2 i 0", "visine 1 i 0: tu može", "visine dece: 1 i 2, pa 1 i 0"][f.k])];
    },
  };
  const deep = {
    title: "Rope: spajanje, drugi brojači i stare verzije",
    figures: { "Kuda ide niže stablo": seam, "Drugi broj u istom čvoru": lines, "Stara verzija ostaje": versions },
    article: [
      ["Čemu služi", `<p>Za svaki dugačak niz koji se menja u sredini, na mnogo mesta, i seče i lepi u velikim delovima. Tekst je najpoznatiji slučaj, ali isto važi i za spisak isečaka u montaži zvuka ili za niz naredbi koje program ubacuje jednu između drugih. Za stabla pretrage je potreban ključ; ovde ključa nema, a mesto u nizu se <b>računa</b> iz dužina.</p>`],
      ["Analogija", `<p>Knjiga u više svezaka. Na polici piše koliko strana ima levo od svake pregrade, pa se strana 700 nađe bez listanja: „levo ih je 400, dakle desno, i to trista prva“. Kad se u jednu svesku ubaci list, menja se samo ona i nekoliko natpisa. A ceo tom može da se preseli na drugu policu bez prepisivanja ijedne strane.</p>`],
      ["Kuda ide niže stablo", `<p>${code("join")} je srce cele strukture: na njega se svode i sečenje, i lepljenje, i popravka posle umetanja. Broj koraka mu je razlika visina, a ne visina, pa je spajanje dva slična stabla skoro besplatno. ${page("data_structures/red_black_tree", "Red-black tree")} čuva istu vrstu ravnoteže drugim pravilom, sa bojama.</p>`],
      ["Drugi broj u istom čvoru", `<p>U čvoru može da stoji sve što se za celinu dobija iz dva dela: broj bajtova, znakova, preloma reda, reči. Za svako od njih isti silazak odgovara na pitanje „gde je k-ti“. To je pravilo sa stranice ${page("data_structures/segment_tree", "Segment tree")}, samo što ovde listovi mogu i da se umeću.</p>`],
      ["Stara verzija ostaje", `<p>Kad se ništa ne menja u mestu, nego se prave samo novi čvorovi na putu do korena, stara verzija ostaje čitljiva. Cena je O(log n) novih čvorova po izmeni i brojanje vlasnika. Tako uređivač može da čuva datoteku na disk iz jedne niti dok se u drugoj kuca. Kako dva vlasnika dele isti podatak, crta stranica ${page("memory/shared_state", "Shared state between threads")}.</p>`],
      ["Kako se implementira", `<ol><li>Napiši ${code("node")}, koji računa dužinu i visinu, i odmah spaja dva kratka komada. Nigde drugde ne pravi čvor.</li><li>Napiši ${code("join")} sa rotacijom na povratku, i ${code("split")} preko njega.</li><li>Umetanje kratkog teksta uradi u mestu, bez sečenja: to je najčešća operacija.</li><li>Kad deliš komad, pomeri rez iza započetog znaka.</li><li>Testiraj sa komadima od šest bajtova prema ${code("Vec<char>")}, i posle svake izmene proveri visinu i broj komada.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> cena izmene ne zavisi od mesta, ni od veličine isečka.</li><li><b>Za:</b> prolaz redom je gotovo isto brz kao kroz jedan niz, jer su komadi dugački.</li><li><b>Protiv:</b> nema jednog ${code("&str")}, pa svaka funkcija koja ga traži dobija kopiju ili komad po komad.</li><li><b>Protiv:</b> pretraga mora da pazi na šavove između komada.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><a href="../persistent_vector/index.html"><b>Persistent vector</b></a>: isto deljenje delova između verzija, za niz.</li><li><b>${page("data_structures/gap_buffer", "Gap buffer")}</b>: isti posao za jedan kursor.</li><li><b>${page("data_structures/binary_heap", "Binary heap")}</b> je stablo čiji se oblik nikad ne menja, pa mu ne trebaju ni pokazivači ni rotacije.</li><li><b>${page("data_structures/skip_list", "Skip list")}</b> može da reši isto ako uz svaku strelicu piše koliko bajtova preskače.</li><li>Pojmovi: ${concept("uravnotezeno-stablo", "uravnoteženo stablo")}, ${concept("rotacija-stabla", "rotacija stabla")}, ${concept("mem-take", "mem::take")}, ${concept("string", "String")}.</li><li>Strukturu su pod ovim imenom opisali Hans Boehm, Russ Atkinson i Michael Plass 1995. godine, u radu „Ropes: an Alternative to Strings“.</li>
        <li><a href="../piece_table/index.html"><b>Piece table</b></a>: isti komadi teksta u spisku umesto u stablu.</li></ul>`],
    ],
  };

  LC.start({
    title: "Rope", group: "Text buffers", home: "data_structures/index.html", strict: true,
    summary: "Dugačak tekst kao uravnoteženo stablo kratkih komada: izmena, isecanje i premeštanje koštaju isto ma gde bili.",
    input: {
      fields: [{ id: "text", label: "tekst", size: 26 }, { id: "ops", label: "redom: 7?  7+nova_  5..8-  5..8>0", size: 34 }],
      presets: [
        { label: "Čitanje, umetanje i premeštanje", values: { text: "kiša pada, vuk spava", ops: "12? 6+opet_ 0..6>11" } },
        { label: "Brisanje preko granice komada", values: { text: "jedan dva tri četiri", ops: "4..13- 5?" } },
        { label: "Izmene na suprotnim krajevima", values: { text: "prvi red i poslednji", ops: "20+! 0+> 21+! 0+>" } },
        { label: "Sve na jednom mestu: gap buffer je bolji", values: { text: "sneg pada", ops: "5+tiho 9+_ 10+i_ 12+dugo_" } },
        { label: "Kratak tekst: jedan komad", values: { text: "noć", ops: "2? 4+as" } },
      ],
      parse(v) {
        const text = v.text.toLowerCase();
        if (!/^[a-zčćžšđ0-9 .,!?>]+$/.test(text)) throw new Error("Tekst: slova, cifre, razmak i . , ! ? > ; bar jedan znak.");
        let now = [...text].map((c) => ({ c })); const ops = [];
        const inside = (at, s) => { let b = 0; for (const ch of now) { if (b === at) return; b += size(ch.c); if (b > at) throw new Error(`„${s}“: mesto ${at} je usred slova ${ch.c}, koje ima dva bajta.`); } if (at > b) throw new Error(`„${s}“: tekst tada ima ${by(b)}.`); };
        const check = () => { if (bytes(now) > CAP) throw new Error(`Za prikaz tekst najviše ${CAP} bajtova; č, ć, š, ž i đ su po dva.`); };
        check();
        for (const s of v.ops.trim().toLowerCase().split(/\s+/).filter(Boolean)) {
          let m;
          if ((m = /^(\d+)\?$/.exec(s))) { const at = Number(m[1]); inside(at, s); if (at === bytes(now)) throw new Error(`„${s}“: na kraju teksta nema znaka.`); ops.push({ kind: "read", at }); continue; }
          if ((m = /^(\d+)\+([a-zčćžšđ0-9_.,!?>]+)$/.exec(s))) { const at = Number(m[1]), add = m[2].replaceAll("_", " "); inside(at, s); now.splice(chars(now, at), 0, ...[...add].map((c) => ({ c }))); check(); ops.push({ kind: "put", at, text: add }); continue; }
          if (!(m = /^(\d+)\.\.(\d+)(?:[-−]|>(\d+))$/.exec(s))) throw new Error(`„${s}“ nije ni čitanje (7?), ni umetanje (7+nova), ni brisanje (5..8-), ni premeštanje (5..8>0).`);
          const [at, to] = [Number(m[1]), Number(m[2])]; inside(at, s); inside(to, s);
          if (at >= to) throw new Error(`„${s}“: deo mora da ima bar jedan bajt.`);
          const i = chars(now, at), gone = now.splice(i, chars(now, to) - i);
          if (m[3] == null) { if (!now.length) throw new Error(`„${s}“ bi izbrisalo ceo tekst; za prikaz neka nešto ostane.`); ops.push({ kind: "cut", at, to }); continue; }
          const back = Number(m[3]); inside(back, s);
          if (back === at) throw new Error(`„${s}“ vraća deo na isto mesto. Mesto se broji posle isecanja.`);
          now.splice(chars(now, back), 0, ...gone); ops.push({ kind: "move", at, to, back });
        }
        if (!ops.some((o) => o.kind !== "read")) throw new Error("Bar jedna izmena, na primer 0+a.");
        if (ops.length > 5) throw new Error("Za prikaz najviše 5 koraka.");
        return { text, ops };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), ch = () => "abcčdešžk "[below(10)];
        for (;;) {
          const text = Array.from({ length: 1 + below(20) }, ch).join(""), now = [...text].map((c) => ({ c })), ops = []; let ok = bytes(now) <= CAP;
          for (let k = 1 + below(5); k > 0 && ok; k--) {
            const what = below(4), i = below(now.length + (what === 1 ? 1 : 0)), at = bytes(now.slice(0, i));
            if (what === 0) ops.push({ kind: "read", at });
            else if (what === 1) { const add = Array.from({ length: 1 + below(8) }, ch).join(""); ops.push({ kind: "put", at, text: add }); now.splice(i, 0, ...[...add].map((c) => ({ c }))); }
            else { const j = i + 1 + below(now.length - i), to = bytes(now.slice(0, j)), gone = now.splice(i, j - i); if (!now.length) { ok = false; break; } if (what === 2) { ops.push({ kind: "cut", at, to }); continue; } const b = below(now.length + 1); if (b === i) { ok = false; break; } ops.push({ kind: "move", at, to, back: bytes(now.slice(0, b)) }); now.splice(b, 0, ...gone); }
            ok &&= bytes(now) <= CAP;
          }
          if (ok && ops.some((o) => o.kind !== "read")) return { text, ops };
        }
      },
      /** Nezavisno od scena: svaki bajt je posebno mesto, a slovo od dva bajta su dva mesta. */
      valid({ text, ops }, ans) {
        const wide = (s) => [...s].flatMap((c) => (size(c) === 2 ? [c, ""] : [c])); let t = wide(text); const reads = [];
        for (const o of ops) {
          if (o.kind === "read") reads.push(t[o.at]);
          else if (o.kind === "put") t = [...t.slice(0, o.at), ...wide(o.text), ...t.slice(o.at)];
          else { const gone = t.slice(o.at, o.to); t = [...t.slice(0, o.at), ...t.slice(o.to)]; if (o.kind === "move") t = [...t.slice(0, o.back), ...gone, ...t.slice(o.back)]; }
        }
        return ans === `„${t.join("")}“${reads.length ? `; pročitano: ${reads.map((c) => (c === " " ? "␣" : c)).join(" ")}` : ""}`;
      },
    },
    scenes: [task, string, chunks, rope], compare, deep,
  });
})();
