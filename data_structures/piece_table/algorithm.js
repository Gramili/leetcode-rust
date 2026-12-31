// Piece table: slova se ne pomeraju, tekst je spisak komada, a poništavanje vraća stari deo spiska. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });
  const X0 = 16, RIGHT = 744, MAX = 24, MOST = 5;

  // ---------- tekst iz unosa: `|` je nov red ----------
  const size = (c) => (c.codePointAt(0) < 128 ? 1 : 2), bytes = (list) => list.reduce((s, x) => s + size(x.c ?? x), 0);
  const glyph = (c) => (c === "|" ? "⏎" : c === " " ? "␣" : c), word = (list) => list.map((x) => glyph(x.c ?? x)).join(""), plain = (list) => list.map((x) => x.c ?? x).join(""), quote = (list) => `„${LC.esc(plain(list))}“`;
  const letters = (n) => (n === 1 ? "jednog bajta" : `bajtova: ${n}`);
  /**
   * Operacije redom nad nizom znakova. `each(op, t)` dobija stanje posle operacije; t.kind je vrsta koraka:
   * "new" (nov komad kucanja), "more" (nastavak), "cut" ili "undo". Znak je { id, c }; otkucani imaju id od 100.
   */
  const play = ({ text, ops }, each = () => {}) => {
    const t = { now: [...text].map((c, id) => ({ id, c })), before: [], typing: null, typed: 100 };
    ops.forEach((op, k) => {
      const was = t.now;
      if (op.undo) { t.now = t.before.pop(); t.typing = null; t.kind = "undo"; }
      else if (op.cut) { t.before.push(was); t.gone = was.slice(op.at, op.at + op.cut); t.now = [...was.slice(0, op.at), ...was.slice(op.at + op.cut)]; t.typing = null; t.kind = "cut"; }
      else {
        t.kind = t.typing === op.at ? "more" : "new"; if (t.kind === "new") t.before.push(was);
        t.put = [...op.put].map((c) => ({ id: t.typed++, c })); t.now = [...was.slice(0, op.at), ...t.put, ...was.slice(op.at)]; t.typing = op.at + t.put.length;
      }
      each(op, t, k, was);
    });
    return t;
  };
  const answerOf = (list) => `„${plain(list)}“`, finalOf = (input) => answerOf(play(input).now);
  const nameOf = (op) => (op.undo ? "poništi poslednji korak" : op.cut ? `izbaci znakova: ${op.cut}, od mesta ${op.at}` : `ukucaj „${word([...op.put])}“ na mesto ${op.at}`);
  const title = (op, k) => `${k + 1}. ${nameOf(op)}`;
  const U = 24, cells = (list, x, y, look, idx = false, p = "c") => { let b = 0; return list.map((ch) => { const w = size(ch.c) * U, m = mark.cell(`${p}${ch.id}`, x + b * U, y, w - 2, 32, glyph(ch.c), { size: 15, state: look(ch), ...(idx ? { sub: String(b) } : {}) }); b += size(ch.c); return m; }); };
  const head = (f, right) => [label("top", X0, 24, f.top), strong("cnt", RIGHT, 24, right, { anchor: "end" })];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Da bi se izmena poništila, nešto mora da se zapamti", height: 330,
    lead: "Velik tekst se menja na više mesta, a svaki korak mora da može da se poništi. Slika prati odakle dolaze slova konačnog teksta, i šta je stvarno trebalo pomeriti.",
    article: [
      ["Šta se traži", `
        <p>Tri operacije nad tekstom: ${code("4+grad")} ukuca reč na mesto 4, ${code("4-3")} izbaci tri znaka od mesta 4, a ${code("<")} <b>poništi poslednji korak</b>. Mesta se broje u znakovima, od nule. Donja crta ${code("_")} je razmak, a uspravna ${code("|")} nov red.</p>
        <p>Kucanje koje se nastavlja tačno tamo gde je prethodno stalo pripada istom koraku, kao u uređivačima: poništava se cela reč, a ne poslednje slovo.</p>`],
      ["Šta je teško", `
        <p>Na stranici ${page("data_structures/gap_buffer", "Gap buffer")} je rešeno kucanje na jednom mestu. Ovde su dva nova zahteva. Izmene su <b>svuda</b> po tekstu, pa se slobodan prostor svaki put prenosi. I ništa se ne sme zaboraviti: izbačen deo mora negde da ostane, da bi mogao da se vrati.</p>`],
      ["Ključno zapažanje", `
        <p>Koliko god izmena bilo, slova u konačnom tekstu dolaze sa samo dva mesta: iz teksta koji je otvoren, ili iz onoga što je otkucano. Oba izvora se mogu čuvati <b>nepromenjena</b>. Menja se samo odgovor na pitanje „koji delovi, i kojim redom“, a to je kratak spisak brojeva.</p>`],
      ["Znak i bajt", `
        <p>U unosu se broje znakovi, a u Rustu bajtovi. Naša slova č, ć, š, ž i đ su po dva bajta, pa su na slici dvostruko šira. Zašto se to mora paziti, piše kod ${page("data_structures/gap_buffer", "gap buffer-a")}; sva tri rešenja ovde odbijaju mesto usred slova.</p>`],
    ],
    frames(input) {
      const f = [], rows = []; let first = [...input.text].map((c, id) => ({ id, c })), gone = 0, undone = 0;
      const t = play(input, (op, st, k) => { rows.push([title(op, k), word(st.now), op.undo]); if (st.kind === "cut") gone += bytes(st.gone); if (op.undo) undone++; });
      const live = new Set(t.now.map((c) => c.id)); let runs = 0; t.now.forEach((c, i) => { if (i === 0 || t.now[i - 1].id !== c.id - 1) runs++; });
      f.push({ kind: "text", now: first, look: () => "idle", note: `bajtova: ${bytes(first)}`, say: `Tekst kakav je otvoren. Zamisli da je iza njega još nekoliko miliona slova, i da se menja na raznim mestima.` });
      f.push({ kind: "rows", rows, note: `koraka: ${rows.length}`, say: `Tekst posle svake operacije. ${undone ? `Poništavanja su istaknuta. Posle njih se vraćaju slova kojih u redu iznad više nema, dakle negde su morala da ostanu.` : "Poništavanja u ovom unosu nema, ali svaki korak mora da ostane takav da može da se poništi."}` });
      f.push({ kind: "text", now: t.now, look: (c) => (c.id < 100 ? "seen" : "active"), note: `iz otvorenog teksta: ${bytes(t.now.filter((c) => c.id < 100))}, otkucano: ${bytes(t.now.filter((c) => c.id >= 100))}`, say: `Isti konačan tekst, obojen po poreklu. ${t.now.length ? `Istaknuto je otkucano, a sve ostalo je iz teksta sa početka. Trećeg izvora nema.` : "Prazan je, dakle ne uzima ništa ni iz jednog izvora."}` });
      f.push({ kind: "source", first, live: [...live], note: `komada u konačnom tekstu: ${runs}`, say: `Gledano sa druge strane: ovo je tekst sa početka, a prigušena su slova koja se na kraju ne vide. Preostala su u istom redosledu kao pre. Ceo konačan tekst se dobija od komada: ${runs}, svaki je neprekidan deo jednog izvora.` });
      f.push({ kind: "bars", n: 1, note: "jedna izmena u tekstu od 10.000.000 bajtova", say: "Koliko bi to koštalo u tekstu od deset miliona bajtova? Ko pre svakog koraka sačuva ceo tekst, svaki put prepiše svih deset miliona." });
      f.push({ kind: "bars", n: 2, note: "jedna izmena u tekstu od 10.000.000 bajtova", say: "Ko prenosi slobodan prostor do mesta izmene, za dva nasumična mesta u proseku prepiše trećinu teksta. I poništavanje je izmena, pa i ono plaća isto." });
      f.push({ kind: "bars", n: 3, note: "jedna izmena u tekstu od 10.000.000 bajtova", answer: answerOf(t.now), say: `Ko slova ne dira, menja samo spisak komada, a on je kratak dok je izmena malo. Sva rešenja za ovaj unos moraju da daju ${answerOf(t.now)}.` });
      return f;
    },
    draw(f) {
      const note = strong("note", X0, 316, f.note);
      if (f.kind === "text") return [label("l", X0, 90, "širina znaka je broj bajtova"), ...(f.now.length ? cells(f.now, X0, 110, f.look) : [mark.cell("e", X0, 110, 80, 32, "prazno", { size: 14, state: "ghost" })]), note];
      if (f.kind === "source") return [label("l", X0, 90, "otvoren tekst: šta se od njega na kraju vidi"), ...cells(f.first, X0, 110, (c) => (f.live.includes(c.id) ? "found" : "dim")), note];
      if (f.kind === "rows") return [...f.rows.flatMap(([a, b, u], i) => [label(`a${i}`, X0, 40 + i * 32, a), mark.cell(`r${i}`, 390, 20 + i * 32, 340, 28, b || "prazno", { size: 14, state: u ? "found" : "idle" })]), note];
      return [...[["ceo tekst pre svakog koraka", 600, "10.000.000", "compare"], ["od prethodne do ove izmene", 200, "oko 3.300.000", "compare"], ["samo spisak komada", 4, "0 bajtova teksta", "found"]].slice(0, f.n).flatMap(([t, w, n, state], i) => [label(`n${i}`, X0, 40 + i * 84, t), mark.cell(`b${i}`, X0, 50 + i * 84, w, 32, "", { state }), strong(`v${i}`, X0 + w + 12, 72 + i * 84, n)]), note];
    },
  };

  // ---------- 1. ceo tekst pre svakog koraka ----------
  const copies = {
    id: "kopije", tab: "1. Cele kopije", name: "Cele kopije", file: "copies", title: "Pre svakog koraka se sačuva ceo tekst", height: 320,
    time: "O(n)", space: "O(n) po koraku",
    lead: "Najkraći put do poništavanja: običan <code>String</code>, a pre izmene njegova kopija na stek. Poništiti znači uzeti poslednju kopiju.",
    pro: "Nema računanja obrnute izmene, pa nema ni gde da se pogreši", con: "Hiljadu koraka je hiljadu celih tekstova u memoriji",
    article: [
      ["Ideja", `<p>Ranije stanje se ne računa, nego se čuva. ${code("undo")} skine vrh ${concept("stek", "steka")} i stavi ga umesto teksta, a ta zamena premesti samo tri broja, bez ijednog slova.</p>`],
      ["Zašto se ne pogreši", `<p>Obrnuta izmena mora da se napiše posebno za svaku vrstu izmene, i svaka nova vrsta je nova prilika za grešku. Kopija ne zna ni šta je izmena bila. Zato je dobra i kao merilo u testu: ${code("same_as_all_earlier_states")} sva tri rešenja poredi baš sa spiskom svih ranijih stanja.</p>`],
      ["Kad je dovoljno", `<ul><li>Polje za unos, kratka beleška: nekoliko hiljada bajtova i nekoliko desetina koraka.</li><li>Stanje nije tekst, nego mala struktura, na primer crtež od dvadesetak oblika.</li><li>Broj koraka je ograničen, pa se najstariji odbacuju.</li></ul>`],
      ["Gde pukne", `<p>Memorija je proizvod dužine teksta i broja koraka. Sto hiljada bajtova i hiljadu koraka je sto megabajta. Za milion bajtova bi bio ceo gigabajt, i zato ovo rešenje u merenju tu više ne učestvuje.</p>`],
    ],
    frames(input) {
      const f = []; let moved = 0, first = true;
      const snap = (st, o) => f.push({ now: st.now, before: st.before.map((b) => word(b)), moved, hot: [], ...o });
      snap({ now: [...input.text].map((c, id) => ({ id, c })), before: [] }, { top: "na početku", hl: ["before: Vec::new(),"], say: "Jedan tekst i prazan stek ranijih stanja." });
      const t = play(input, (op, st, k, was) => {
        const top = title(op, k), n = bytes(was);
        if (op.undo) return snap(st, { top, all: true, hl: ["self.text = text;"], say: `Poslednja kopija postaje tekst. Ništa se ne računa i ne prepisuje, a stanje posle poništenog koraka se odbacuje.` });
        const tail = bytes(was.slice(op.at + (op.cut ?? 0)));
        if (st.kind === "more") { moved += tail; return snap(st, { top, hot: st.put.map((c) => c.id), hl: ["if self.typing != Some(at) {", "self.text.insert_str(at, text);"], say: `Kuca se tačno tamo gde se stalo, pa je to isti korak i nema nove kopije. Pomera se samo ostatak iza, ${letters(tail)}.` }); }
        moved += n + tail;
        snap(st, { top, fresh: true, hot: op.cut ? [] : st.put.map((c) => c.id), hl: op.cut ? ['self.text.replace_range(from..to, "");'] : ["self.text.insert_str(at, text);"], say: `${first ? "Pre izmene ceo tekst odlazi na stek" : "Opet prvo ceo tekst na stek"}, ${letters(n)}. ${op.cut ? `Zatim se izbaci ${quote(st.gone)}` : `Zatim se ukuca ${quote(st.put)}`}, a ostatak iza se pomeri, ${letters(tail)}.` }); first = false;
      });
      snap(t, { top: "kraj", done: true, answer: answerOf(t.now), hl: ["pub fn text(&self) -> String {"], say: `Tekst je ${answerOf(t.now)}. Prepisano je bajtova: ${moved}, a na steku je ostalo celih tekstova: ${t.before.length}.` });
      return f;
    },
    draw: (f) => [...head(f, `prepisano bajtova: ${f.moved}`), ...cells(f.now, X0, 52, (c) => (f.done || f.all ? "found" : f.hot.includes(c.id) ? "active" : "idle")), label("l", X0, 122, f.before.length ? "stek ranijih stanja, poslednje je najniže" : "stek ranijih stanja je prazan"), ...f.before.map((b, i) => mark.cell(`k${i}`, X0, 134 + i * 36, 340, 30, b || "prazno", { size: 14, state: f.fresh && i === f.before.length - 1 ? "compare" : "seen" }))],
  };

  // ---------- 2. gap buffer i obrnute izmene ----------
  const inverse = {
    id: "obrnute", tab: "2. Obrnute izmene", name: "Gap buffer i obrnute izmene", file: "inverse", title: "Uz svaki korak se pamti kako se vraća", height: 330,
    time: "O(n)", space: "O(n + izbačeno)",
    lead: "Tekst je u gap buffer-u, a sa strane je spisak: za ukucano se pamti koliko treba izbaciti, a za izbačeno sama slova. Poništavanje je izmena kao i svaka druga.",
    pro: "Tekst je u dva cela komada, a spisak je kratak; za kratke tekstove je i brži (vidi merenje)", con: "I izmena i njeno poništavanje čekaju da rupa stigne do njih",
    article: [
      ["Ideja", `<p>Obrnuta izmena ima isti oblik kao obična: na mestu ${code("at")} izbaci ${code("cut")} bajtova i upiši ${code("put")}. Zato je dovoljna jedna funkcija, ${code("replace")}, koju zovu i kucanje i brisanje i poništavanje. To je obrazac ${page("patterns/command", "Command")} sveden na tri polja.</p>`],
      ["Zašto izbačena slova moraju da se kopiraju", `<p>U gap buffer-u brisanje samo proširi rupu, i slova u njoj neko vreme još postoje. Ali prvo sledeće kucanje ih prepiše. Zato pre toga moraju u spisak. Ko označi i obriše pola velike knjige, upravo je napravio kopiju te polovine.</p>`],
      ["Kako radi rupa", `<p>Crta na slici je mesto rupe. Kucanje na tom mestu ne pomera ništa, a za drugo mesto se prenese sve što je između. Kako rupa raste i zašto se kursor ne računa, piše na stranici ${page("data_structures/gap_buffer", "Gap buffer")}.</p>`],
      ["Zamka: mesta važe samo redom", `<p>Zapis „na mestu 4 izbaci 7“ tačan je samo za tekst kakav je bio odmah posle tog koraka. Koraci zato moraju da se vraćaju tačno obrnutim redom. Poništiti samo treći od pet nije moguće bez preračunavanja svih mesta iza njega.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("Step")} za ukucano ima prazan ${code("Vec")}, koji ne zauzima memoriju na heap-u.</li><li>${code("match self.undo.last_mut()")} sa uslovom spaja nastavak kucanja sa prethodnim korakom; bez uslova bi se spojile i dve odvojene reči.</li><li>Otvaranje uzme bajtove iz ${code("String")}-a bez kopije, ${code("into_bytes")}. Rupa tada ima širinu nula, pa prva ukucana reč plati prepisivanje celog teksta.</li></ul>`],
    ],
    frames(input) {
      const f = [], undo = []; let moved = 0, hole = [...input.text].length, room = 0, told = {};
      const snap = (now, o) => f.push({ now, undo: undo.map((s) => ({ ...s })), moved, hole, hot: [], went: [], ...o });
      const bring = (was, at) => { const went = was.slice(Math.min(at, hole), Math.max(at, hole)); hole = at; moved += bytes(went); return went; };
      const grow = (was, need) => { if (room >= need) return 0; const n = bytes(was); moved += n; room = need + 16 + Math.floor(n / 8); return n; };
      const way = (went) => (went.length ? `Rupa prvo dolazi do tog mesta, i usput se prenosi ${letters(bytes(went))}.` : "Rupa je već tu, pa se ne prenosi ništa.");
      snap([...input.text].map((c, id) => ({ id, c })), { top: "na početku", hl: ["start: end,"], say: "Crta pokazuje gde je rupa: na početku je iza celog teksta. Spisak koraka unazad je prazan." });
      const t = play(input, (op, st, k, was) => {
        const top = title(op, k);
        if (op.undo) {
          const s = undo.pop(), went = bring(was, s.at), n = [...s.put].length, bigger = grow(was, bytes([...s.put])); hole = s.at + n; moved += bytes([...s.put]); room += s.cut - bytes([...s.put]);
          const more = told.undo ? "" : " Poništavanje je, dakle, i samo izmena, i plaća isto što i ona."; told.undo = true;
          return snap(st.now, { top, hot: st.now.slice(s.at, s.at + n).map((c) => c.id), went: went.map((c) => c.id), hl: ["self.replace(step.at, step.cut, &step.put);"], say: `Poslednji zapis kaže: na bajtu ${s.byte} ${s.cut ? `izbaci ${letters(s.cut)}` : `vrati ${quote([...s.put])}`}. ${way(went)}${bigger ? " Nije bilo dovoljno praznog mesta, pa se tekst usput prepisao u veći niz." : ""}${more}` });
        }
        const went = bring(was, op.at);
        if (op.cut) {
          const n = bytes(st.gone); moved += n; room += n; undo.push({ at: op.at, byte: bytes(was.slice(0, op.at)), cut: 0, put: plain(st.gone) });
          snap(st.now, { top, went: went.map((c) => c.id), hl: ["let put = self.replace(from, to - from, &[]);"], say: `${way(went)} Izbaciti ${quote(st.gone)} znači proširiti rupu preko njega.${told.cut ? " Slova se prepišu u spisak." : " Ali ta slova će sledeće kucanje prepisati, pa se prvo kopiraju u spisak."}` }); told.cut = true; return;
        }
        const n = bytes(st.put), bigger = grow(was, n); room -= n; hole = op.at + st.put.length;
        if (st.kind === "more") undo.at(-1).cut += n; else undo.push({ at: op.at, byte: bytes(was.slice(0, op.at)), cut: n, put: "" });
        snap(st.now, { top, hot: st.put.map((c) => c.id), went: went.map((c) => c.id), hl: st.kind === "more" ? ["Some(step) if self.typing == Some(at) => step.cut += text.len(),"] : bigger ? ["self.grow(put.len());", "self.replace(at, 0, text.as_bytes());"] : ["self.replace(at, 0, text.as_bytes());"], say: st.kind === "more" ? `Nastavlja se isto kucanje. Rupa je baš tu, a poslednji zapis se samo produži: izbaciti sada treba ${letters(undo.at(-1).cut)}.` : `${way(went)} ${bigger ? `U njoj nema mesta, pa se pravi veći niz i prepisuje ceo tekst, ${letters(bigger)}. ` : ""}Upisuje se ${quote(st.put)}, a u spisak ide samo broj: za poništavanje je dovoljno znati koliko da se izbaci.` });
      });
      snap(t.now, { top: "kraj", done: true, answer: answerOf(t.now), hl: ["let parts = [&self.buf[..self.start], &self.buf[self.end..]];"], say: `Tekst je ${answerOf(t.now)}. Prepisano je bajtova: ${moved}. U spisku je zapisa: ${undo.length}, i u njima su kopije samo onoga što je izbačeno.` });
      return f;
    },
    draw(f) {
      const x = X0 + bytes(f.now.slice(0, f.hole)) * U;
      return [...head(f, `prepisano bajtova: ${f.moved}`), ...cells(f.now, X0, 60, (c) => (f.done ? "found" : f.hot.includes(c.id) ? "active" : f.went.includes(c.id) ? "compare" : "idle")), mark.cell("hole", x - 3, 48, 4, 56, "", { state: "active", over: true }), label("l", X0, 134, f.undo.length ? "koraci unazad, poslednji je najniži" : "koraka unazad nema"),
        ...f.undo.map((s, i) => mark.cell(`u${i}`, X0, 146 + i * 36, 380, 30, `na bajtu ${s.byte}: ${s.cut ? `izbaci ${s.cut}` : `vrati „${word([...s.put])}“`}`, { size: 13, state: i === f.undo.length - 1 && !f.done ? "compare" : "seen" }))];
    },
  };

  // ---------- 3. piece table ----------
  const HP = { letters: "self.added.push_str(text);", more: "self.pieces[i].len += text.len();", put: "let i = self.replace(at..at, Some(new));", list: "let old = self.pieces.splice(range, parts).collect();", cut: "self.replace(from..to, None);", undo: "self.pieces.splice(new, step.old);", find: "begin += piece.len;" };
  const pieces = {
    id: "komadi", tab: "3. Piece table", name: "Piece table", file: "pieces", title: "Slova miruju, a menja se samo spisak komada", height: 340, best: true,
    time: "O(k), k je broj komada", space: "O(n + otkucano + koraci)",
    lead: "Otvoren tekst se nikad ne menja, a otkucano se samo dopisuje u drugi niz. Tekst koji se vidi je spisak komada, i svaki kaže: iz kog niza, odakle i dokle.",
    pro: "Ni izmena ni poništavanje ne zavise od dužine teksta, a izbačeno se ne kopira", con: "Traženje mesta ide kroz spisak, koji raste sa svakom razbacanom izmenom",
    article: [
      ["Ideja", `<p>Komad su tri podatka: da li je iz izvornog ili iz otkucanog teksta, od kog bajta i koliko bajtova. Ubacivanje usred komada ga podeli na dva i između stavi nov. Izbacivanje skrati ili izostavi komade. Nijedno slovo se pri tom ne pomeri, što proverava test ${code("original_letters_never_move")}: delovi izvornog teksta posle izmena imaju istu adresu.</p>`],
      ["Zašto je poništavanje jeftino", `<p>Izbačena slova nisu nestala, samo ih nijedan komad više ne pominje. Zato je dovoljno vratiti stare komade. Ovde se ne čuva ceo spisak, nego samo deo koji je izmena zamenila: od kog mesta, koliko je novih komada i koji su bili stari. ${code("Vec::splice")} (vidi ${concept("splice", "splice")}) ionako vrati ono što je izbacio, pa se taj podatak dobija usput.</p>`],
      ["Kucanje slovo po slovo", `<p>Kad bi svako slovo bilo svoj komad, spisak bi rastao brzinom kucanja. Ali slova otkucana jedno za drugim leže jedno za drugim i u nizu otkucanog, pa se poslednji komad samo produži. Hiljadu slova je jedan komad više u spisku od dva dela oko njega; test ${code("typing_makes_one_piece")}. Pri tom se mesto uopšte ne traži, jer se pamti koji je komad poslednji.</p>`],
      ["Traženje mesta", `<p>Nigde ne piše na kom mestu u tekstu komad počinje. Kad bi pisalo, svaka izmena bi morala da ispravi sve iza sebe. Zato se dužine sabiraju od početka spiska. Sa hiljadu komada to nije mnogo, sa sto hiljada jeste, i tada se komadi stavljaju u stablo; slika je u tabu „Dublje“.</p>`],
      ["Zašto je tačno", `<p>Pravilo je jedno: komadi, pročitani redom, daju tekst. ${code("replace")} uzima komade koje izmena dodiruje, i na njihovo mesto stavi početak prvog, nov komad i kraj poslednjeg. Zbir ostaje tačan, a komadi oko njih se ne diraju. Poništavanje na isto mesto vrati iste komade, pa je spisak jednak kao pre koraka.</p>`],
      ["Cena koja se ne vidi odmah", `<p>Otkucano se nikad ne briše, ni kad se poništi. Uređivač otvoren danima zato polako raste. A tekst više nije u jednom komadu, pa svako čitanje celine skače između dva niza onoliko puta koliko ima komada.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("parts()")} vraća isečke redom, bez ijedne kopije. Za upis u datoteku ili pretragu red po red to je dovoljno, i ne mora da se pravi ceo ${code("String")}.</li>
        <li>${code("assert!")} nad ${code("is_char_boundary")} proverava samo mesto reza. Pošto su oba niza ${code("String")}, a rezovi su između znakova, svaki komad je sigurno ispravan UTF-8.</li>
        <li>${code("parts.extend(new)")} prima ${code("Option")}: iz ${code("None")} ne doda ništa, a iz ${code("Some")} jedan komad, pa kucanje i brisanje dele isti kod.</li></ul>`],
    ],
    frames(input) {
      const orig = [...input.text].map((c, id) => ({ id, c })), added = [], undo = [], f = [], told = {}; let next = 1, list = [{ id: 0, src: "o", a: 0, b: orig.length }], typing = null;
      const from = (p) => (p.src === "o" ? orig : added), text = () => list.flatMap((p) => from(p).slice(p.a, p.b));
      const snap = (o) => f.push({ orig, added: [...added], undo: undo.map((s) => `${s.count}→${s.old.length}`), list: list.map((p) => ({ ...p, text: word(from(p).slice(p.a, p.b)), from: bytes(from(p).slice(0, p.a)), to: bytes(from(p).slice(0, p.b)) })), hot: [], look: [], ...o });
      const find = (at) => { let i = 0; while (i < list.length && at >= list[i].b - list[i].a) at -= list[i].b - list[i++].a; return [i, at]; };
      const replace = (at, cut, put) => {
        const [i, skip] = find(at), [j, used] = find(at + cut), parts = [];
        if (skip) parts.push({ ...list[i], id: next++, b: list[i].a + skip });
        const place = i + parts.length; if (put) parts.push(put);
        if (used) parts.push({ ...list[j], id: next++, a: list[j].a + used });
        const old = list.splice(i, j + (used ? 1 : 0) - i, ...parts); undo.push({ first: i, count: parts.length, old });
        return [place, parts.map((p) => p.id), old.length, i];
      };
      snap({ top: "na početku", hl: ["pieces: vec![whole],"], say: `Otvoren tekst je jedan komad: iz izvornog niza, od bajta 0 do ${bytes(orig)}. Ovde se to vidi kao „i 0..${bytes(orig)}“. Otkucanog još nema.` });
      input.ops.forEach((op, k) => {
        const top = title(op, k);
        if (op.undo) { const s = undo.pop(); typing = null; list.splice(s.first, s.count, ...s.old); snap({ top, hot: s.old.map((p) => p.id), hl: [HP.undo], say: `Poslednji korak je umesto starih komada (${s.old.length}) stavio nove (${s.count}). ${s.old.length ? "Sada se stari vrate na isto mesto." : "Vraćati nema šta, pa se novi samo uklone iz spiska."} ${told.undo || !s.old.length ? "Nijedno slovo se ne pomera." : "Slova koja su „izbačena“ sve vreme su u svojim nizovima, pa nijedno ne mora ni da se pročita."}${s.old.length ? "" : " Otkucano ostaje u svom nizu, i kad ga više niko ne pominje."}` }); told.undo ||= s.old.length > 0; return; }
        if (op.put) {
          const a = added.length; [...op.put].forEach((c) => added.push({ id: 100 + added.length, c }));
          if (typing?.[0] === op.at) { const p = (list[typing[1]] = { ...list[typing[1]], b: added.length }); typing[0] += [...op.put].length; return snap({ top, hot: [p.id], fresh: a, hl: [HP.letters, HP.more], say: `Kucanje se nastavlja tamo gde je stalo. Nova slova su u nizu otkucanog odmah iza prethodnih, pa se isti komad samo produži. Komada i koraka unazad je koliko i pre.` }); }
          const [i] = find(op.at);
          snap({ top, fresh: a, hl: [HP.letters], say: `${quote(added.slice(a))} se dopisuje na kraj niza otkucanog. ${told.put ? "" : "Uvek na kraj, ma gde se u tekstu kucalo. "}Spisak ga još ne pominje, pa se u tekstu ne vidi.` });
          const [place, , was] = replace(op.at, 0, { id: next++, src: "a", a, b: added.length }); typing = [op.at + [...op.put].length, place];
          snap({ top, hot: [list[place].id], look: was ? [list[place - 1]?.id, list[place + 1]?.id] : [], hl: [HP.put, HP.list], say: `${i ? `Dužine se sabiraju redom, preskočenih komada: ${i}. ` : ""}${was ? `Mesto ${op.at} je usred komada, pa se on deli na dva, a između dolazi nov.` : `Mesto ${op.at} je tačno na granici komada, pa se nov samo umetne.`}${told.split || !was ? "" : " Podeliti komad znači upisati nekoliko brojeva: slova ostaju gde su bila."}` }); told.put = true; told.split ||= was > 0; return;
        }
        const [i, skip] = find(op.at), gone = text().slice(op.at, op.at + op.cut), touched = list.slice(i, find(op.at + op.cut)[0] + (find(op.at + op.cut)[1] ? 1 : 0)).map((p) => p.id); typing = null;
        snap({ top, look: touched, hl: i ? [HP.find, HP.cut] : [HP.cut], say: `${i ? `Preskočenih komada: ${i}. ` : ""}Deo koji se izbacuje, ${quote(gone)}, ${touched.length > 1 ? `prelazi preko više komada, njih ${touched.length}` : `je u jednom komadu${skip ? `, od njegovog znaka ${skip}` : ", na njegovom početku"}`}.` });
        const [, ids, was] = replace(op.at, op.cut);
        snap({ top, hot: ids, hl: [HP.list], say: `${ids.length ? `Umesto starih komada (${was}) sada stoje ostaci sa strane, njih ${ids.length}.` : `Izbačen je tačno ceo komad (${was}), pa na njegovo mesto ne dolazi ništa.`} ${told.cut ? "Slova se ne diraju." : `Slova ${quote(gone)} i dalje su gde su bila, samo ih spisak preskače. Stari komadi odlaze u zapis za korak unazad.`}` }); told.cut = true;
      });
      const t = text(), moved = added.length ? `, a otkucano je samo dopisano, ${letters(bytes(added))}` : "";
      snap({ top: "kraj", done: true, answer: answerOf(t), hl: ["self.parts().for_each(|part| text.push_str(part));"], say: `Komadi pročitani redom daju ${answerOf(t)}. Komada je ${list.length}. Izvorni tekst nije ni pipnut${moved}.` });
      return f;
    },
    draw(f) {
      const used = (src) => (c) => { const arr = src === "o" ? f.orig : f.added, i = arr.indexOf(c); return f.fresh != null && src === "a" && i >= f.fresh ? "active" : f.list.some((p) => p.src === src && i >= p.a && i < p.b) ? "idle" : "dim"; };
      const m = [...head(f, `komada: ${f.list.length}`), label("l1", X0, 64, "izvorni (i)"), ...cells(f.orig, 110, 42, used("o"), true, "o"), label("l2", X0, 128, "otkucano (o)"), ...(f.added.length ? cells(f.added, 110, 106, used("a"), true, "a") : [label("no", 110, 128, "još ništa")]), label("l3", X0, 184, "spisak komada; pročitan redom daje tekst")];
      let x = X0; for (const p of f.list) { const w = Math.max(56, 10 + p.text.length * 8); m.push(mark.cell(`p${p.id}`, x, 196, w - 3, 34, p.text, { size: 13, state: f.done ? "found" : f.hot.includes(p.id) ? "active" : f.look.includes(p.id) ? "compare" : p.src === "a" ? "seen" : "idle" }), label(`q${p.id}`, x + w / 2 - 1, 246, `${p.src === "o" ? "i" : "o"} ${p.from}..${p.to}`, { size: 12, anchor: "middle" })); x += w; }
      if (!f.list.length) m.push(mark.cell("pe", X0, 196, 80, 34, "prazno", { size: 13, state: "ghost" }));
      m.push(label("l4", X0, 284, f.undo.length ? "koraci unazad: koliko novih komada se vraća u koliko starih" : "koraka unazad nema"), ...f.undo.map((s, i) => mark.cell(`u${i}`, X0 + i * 64, 294, 58, 28, s, { size: 14, state: "seen" })));
      return m;
    },
  };

  // ---------- poređenje ----------
  const rowAt = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "bajtova u tekstu", race: [1000, 10000, 100000],
    layouts: [["izmene", "izmene na nasumičnim mestima"], ["ponistavanje", "poništavanje tih izmena"], ["kucanje", "kucanje na jednom mestu"], ["citanje", "ceo tekst kao String"]],
    benchNote: "Vreme <b>po izmeni</b>, po poništenom koraku i po otkucanom slovu. Krug je 1.000 izmena na nasumičnim mestima, naizmenično pet slova unutra i do deset napolje, pa poništavanje svih; svaki krug ima druga mesta. <b>Ceo tekst</b> se pravi posle 1.000 izmena. Cele kopije se preko 100.000 bajtova ne mere osim pri kucanju, jer bi hiljadu kopija zauzelo gigabajte. Medijana do 25 krugova, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: piece table",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns == null ? "nije mereno" : ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`), b = (x) => (x == null ? "nije mereno" : x < 1e3 ? `${num(Math.round(x))} B` : x < 1e6 ? `${r(x / 1e3)} kB` : `${r(x / 1e6)} MB`), M = 10000000, K = 10000;
      const FILES = [["copies", "cele kopije"], ["inverse", "gap buffer i obrnute izmene"], ["pieces", "piece table"]], at = (k, n) => rowAt(bench[k], n);
      const line = (name, x, f = t) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${f(x[k])}</td>`).join("")}</tr>`;
      const table = (n) => `<table><thead><tr><th>${num(n)} bajtova</th>${FILES.map(([, x]) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${line("izmena na nasumičnom mestu", at("izmene", n))}${line("poništavanje", at("ponistavanje", n))}${line("jedno slovo pri kucanju", at("kucanje", n))}${line("ceo tekst kao String", at("citanje", n))}${line("memorija posle 1.000 izmena, preko teksta", at("memorija", n), b)}</tbody></table>`;
      const e = at("izmene", M), u = at("ponistavanje", M), rd = at("citanje", M), lost = bench.izmene.filter((x) => x.inverse < x.pieces).map((x) => x.n), small = lost.at(-1), cross = bench.komadi.find((x) => x.pieces > x.inverse);
      return `${table(K)}${table(M)}
        <p>Kod piece table-a cena izmene i poništavanja zavisi od broja komada, a ne od dužine teksta. Od ${num(1000)} do ${num(M)} bajtova izmena sa ${t(at("izmene", 1000).pieces)} dođe na ${t(e.pieces)}, a gap buffer sa ${t(at("izmene", 1000).inverse)} na ${t(e.inverse)}. Na najvećem tekstu je izmena ${r(e.inverse / e.pieces)} puta jeftinija, a poništavanje ${r(u.inverse / u.pieces)} puta.</p>
        <ul><li><b>Gde gubi, mali tekst:</b> ${lost.length ? `gap buffer sa obrnutim izmenama je brži do ${num(small)} bajtova: tamo je izmena ${t(at("izmene", small).inverse)} prema ${t(at("izmene", small).pieces)}. Preneti nekoliko hiljada bajtova je brže nego deliti komade` : "ovde ni na jednoj veličini nije sporiji od gap buffer-a"}.</li>
        <li><b>Gde gubi, ceo tekst odjednom:</b> na ${num(K)} bajtova ${t(at("citanje", K).pieces)} prema ${t(at("citanje", K).inverse)}, jer se posle 1.000 izmena skuplja od oko hiljadu komada. Na ${num(M)} broj komada je isti, a teksta je mnogo više, pa je ${t(rd.pieces)} prema ${t(rd.inverse)}${rd.pieces < rd.inverse ? ": gap buffer tu na kraju još proverava da li su bajtovi ispravan UTF-8" : ""}.</li>
        <li><b>Gde gubi, mnogo ranijih izmena:</b> spisak se pretražuje redom, pa cena raste sa njim. ${cross ? `U tekstu od milion bajtova, od merenih veličina, gap buffer je prvi put brži posle ${num(cross.n)} razbacanih izmena: ${t(cross.inverse)} prema ${t(cross.pieces)}.` : "Do merenih veličina ipak ostaje brži od gap buffer-a."} Pre te tačke treba stablo.</li></ul>
        <p>Jedna izmena u tekstu od milion bajtova, zavisno od toga koliko je razbacanih izmena bilo pre nje:</p>
        <table><thead><tr><th>ranijih izmena</th><th>gap buffer</th><th>piece table</th></tr></thead><tbody>${bench.komadi.map((x) => `<tr><td>${num(x.n)}</td><td>${t(x.inverse)}</td><td>${t(x.pieces)}</td></tr>`).join("")}</tbody></table>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U prva dva rasporeda linija gap buffer-a raste sa tekstom, jer je razdaljina između dva nasumična mesta srazmerna njegovoj dužini. Linija piece table-a je gotovo ravna, a visinu joj određuje broj komada, koji u krugu poraste do oko hiljadu.</p>
        <p>Treći raspored je namerno povoljan za oba: na jednom mestu rupa stoji, a poslednji komad se produžava. Ko samo kuca, ne mora da bira po brzini.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>tekst i rad sa njim</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>kratak tekst i nekoliko koraka unazad</td><td>cele kopije</td></tr>
        <tr><td>do stotinak hiljada bajtova, običan rad</td><td>gap buffer i spisak obrnutih izmena</td></tr>
        <tr><td>velika datoteka, izmene svuda, poništavanje</td><td>piece table</td></tr>
        <tr><td>isto, a sesija traje dugo ili se menja hiljadama mesta</td><td>piece table u stablu, ili ${page("data_structures/rope", "rope")}</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>cele kopije</th><th>obrnute izmene</th><th>piece table</th></tr></thead><tbody>
        <tr><td>vrati poništeno (redo)</td><td>drugi stek kopija</td><td>${code("replace")} vraća izbačeno, pa od toga napravi zapis za korak napred</td><td>${code("splice")} vraća izbačene komade; baš to je korak napred</td></tr>
        <tr><td>da li je tekst menjan od otvaranja</td><td>uporedi sa prvom kopijom</td><td>uporedi sadržaj</td><td>jedan komad, izvorni i ceo: nije. Inače uporedi sadržaj</td></tr>
        <tr><td>zameni reč na 10.000 mesta kao jedan korak</td><td>jedna kopija</td><td>poseban zapis za grupu</td><td>oko 20.000 komada; spisak je od tada spor</td></tr>
        <tr><td>drži samo poslednjih 100 koraka</td><td>skini najstariju kopiju</td><td>skini najstariji zapis</td><td>skini zapis, ali slova u nizu otkucanog ostaju</td></tr>
        <tr><td>idi na red 5.000</td><td colspan="2">broj prelome od početka</td><td>isto; ili uz komad pamti broj preloma u njemu</td></tr></tbody></table>`],
      ["Poznat korisnik", `
        <p>Uređivač VS Code je 2018. prešao na piece table čiji su komadi u crveno-crnom stablu. Autori u objavi navode i manu: velika datoteka sa hiljadama izmena ima hiljade ili desetine hiljada čvorova, i čitanje jednog reda je sporije nego iz niza redova. Procenili su da se to u prikazu ne oseti.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Ceo spisak kao korak unazad.</b> Umesto izmenjenog dela spiska čuva se ceo stari spisak. Prostije je, ali svaki korak tada prepiše sve komade.</li>
        <li><b>${code("String")} sa obrnutim izmenama.</b> Isto drugo rešenje bez rupe: svaka izmena pomera ceo ostatak. Razlika je izmerena na stranici ${page("data_structures/gap_buffer", "Gap buffer")}.</li>
        <li><b>${page("data_structures/rope", "Rope")}.</b> I on je spisak komada u stablu, ali komadi sami drže svoja slova, pa se ona ipak prepisuju kad se komad deli ili spaja. Ima svoju stranicu.</li>
        <li><b>Sređivanje.</b> Kad komada bude previše, od celog teksta se napravi nov izvorni niz sa jednim komadom. Stari koraci unazad tada više ne važe, pa se to radi na primer pri čuvanju datoteke.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const T = [["Aa", "lep ", 4], ["Bb", "gradovi", 7], ["Cc", " svima", 6], ["Dd", " danas", 6]];
  const treeFig = {
    label: "isti komadi u stablu; traži se bajt 13", height: 296,
    frames: () => [
      { n: 0, say: "Četiri komada kao listovi stabla. U svakom čvoru piše koliko bajtova ima <b>levo</b> od njega, u njegovom levom delu." },
      { n: 1, say: "Traži se bajt 13. U korenu piše 11. Trinaest nije manje, pa se ide desno, a levih 11 se oduzme: ostaje 2. Dva komada su preskočena jednim poređenjem." },
      { n: 2, say: "U desnom čvoru piše 6, a 2 je manje, pa se ide levo. Stiže se do komada, i to je njegov bajt 2." },
      { n: 3, say: "Izmena promeni taj komad i brojeve samo na putu do korena. Sa sto hiljada komada to je oko 17 čvorova umesto sto hiljada sabiranja. Dodatno se stablo održava uravnoteženo, i to je najveći deo koda." },
    ],
    draw(f) {
      const X = [100, 285, 470, 655], on = (k) => (f.n === 3 ? "found" : f.n >= k ? "active" : "idle"), ln = (k, a, b, c, d, s) => mark.link(k, a, b, c, d, { arrow: true, state: s ? "active" : undefined });
      return [strong("ask", 24, 34, ["", "13 ≥ 11: desno, ostaje 2", "2 < 6: levo", "menja se samo put"][f.n]), ln("a", 350, 64, 214, 107), ln("b", 408, 64, 542, 107, f.n >= 1), ln("c", 172, 146, 116, 197), ln("d", 210, 146, 268, 197), ln("e", 544, 146, 486, 197, f.n >= 2), ln("g", 582, 146, 638, 197),
        mark.cell("r", 324, 28, 110, 34, "levo 11", { size: 14, round: true, state: on(1) }), mark.cell("x", 136, 110, 110, 34, "levo 4", { size: 14, round: true }), mark.cell("y", 508, 110, 110, 34, "levo 6", { size: 14, round: true, state: on(2) }),
        ...T.map(([k, s, n], i) => mark.cell(k, X[i] - 68, 200, 136, 36, `„${s}“`.replaceAll(" ", "␣"), { size: 14, sub: `bajtova ${n}`, state: i === 2 ? on(2) : "idle" })), label("t", 24, 284, f.n >= 2 ? "komad 3, njegov bajt 2" : f.n ? "ostalo je pola stabla" : "redom bi se sabiralo 4, pa 7, pa 6")];
    },
  };
  const redoFig = {
    label: "tekst „lep dan“: izbaci „dan“, pa unazad, pa napred", height: 262,
    frames: () => [
      { list: [["lep dan", 0]], back: [], fwd: [], say: "Jedan komad. Oba steka su prazna: nema šta ni da se poništi ni da se vrati." },
      { list: [["lep ", 1]], back: ["lep dan"], fwd: [], say: "Izbacivanje zameni komad kraćim. <code>splice</code> vrati stari, i on ide na stek za korak unazad." },
      { list: [["lep dan", 1]], back: [], fwd: ["lep "], say: "Poništavanje: stari komad se vraća u spisak. I ovoga puta <code>splice</code> vrati ono što je izbacio, a to je baš kraći komad. On ide na <b>drugi</b> stek." },
      { list: [["lep ", 1]], back: ["lep dan"], fwd: [], say: "Korak napred radi potpuno isto, samo iz drugog steka u prvi. Ista funkcija, zamenjeni stekovi. Nova izmena mora da isprazni drugi stek, jer njegovi komadi više ne bi odgovarali spisku." },
    ],
    draw: (f) => [["spisak komada", f.list.map((x) => x[0]), f.list.map((x) => (x[1] ? "active" : "idle"))], ["korak unazad", f.back, ["seen"]], ["korak napred", f.fwd, ["seen"]]].flatMap(([name, items, states], i) => [label(`l${i}`, 24, 52 + i * 80, name), ...(items.length ? items.map((t, k) => mark.cell(`c${i}_${k}`, 190 + k * 150, 30 + i * 80, 140, 36, `„${t}“`.replaceAll(" ", "␣"), { size: 15, state: states[k] })) : [mark.cell(`e${i}`, 190, 30 + i * 80, 140, 36, "prazno", { size: 14, state: "ghost" })])]),
  };
  const deep = {
    title: "Piece table: stablo komada i korak napred",
    figures: { "Komadi u stablu": treeFig, "Korak napred": redoFig },
    article: [
      ["Čemu služi", `<p>Za velik sadržaj koji se malo menja, a stara stanja se vraćaju. Izvorni deo može da ostane i datoteka koja se samo čita, jer u nju niko ne piše. Isti oblik ima montaža zvuka ili videa: snimci se ne seku, nego projekat pamti koji delovi idu kojim redom.</p>`],
      ["Analogija", `<p>Urednik sa makazama i listom hartije. Rukopis se ne precrtava i ne prepisuje: na poseban papir se pišu dopune, a na listu stoji uputstvo slagaču: „rukopis, redovi 1 do 40; dopuna 3; rukopis, redovi 52 do 90“. Predomisliti se znači vratiti prethodnu stavku na listu, jer su i rukopis i dopune netaknuti.</p>`],
      ["Komadi u stablu", `<p>Spisak je dovoljan dok komada ima do nekoliko hiljada. Posle toga traženje mesta postane najskuplji deo izmene, što se vidi u poslednjoj tabeli na <a href="#poredjenje">poređenju</a>. Isti brojevi levo od čvora vode i kroz ${page("data_structures/rope", "Rope")}, i tamo je kod za to.</p>`],
      ["Korak napred", `<p>Ovo je prednost toga što se pamti zamenjeni deo spiska, a ne vrsta izmene: unazad i napred su ista operacija. U kodu na stranici drugog steka nema, da ostane kratak.</p>`],
      ["Kako se implementira", `<ol><li>Drži dva teksta i spisak komada. Izvorni ne sme da ima nijednu metodu koja ga menja.</li><li>Napiši jednu zamenu: bajtovi ${code("cut")} postaju najviše jedan nov komad. Kucanje je zamena praznog opsega, a brisanje zamena ničim.</li><li>Korak unazad je ono što je ${code("splice")} izbacio, sa mestom i brojem novih.</li><li>Tek na kraju dodaj produžavanje poslednjeg komada, i poništi ga posle svakog brisanja i poništavanja. Zaboravljeno poništavanje bi produžilo pogrešan komad.</li><li>Testiraj prema spisku svih ranijih stanja, sa slovima od dva, tri i četiri bajta.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> brisanje ne kopira ništa, ni kad je obrisano pola knjige.</li><li><b>Za:</b> otvoren tekst ostaje netaknut, pa se prvobitno stanje uvek može dobiti.</li><li><b>Protiv:</b> pretraga reči mora da pazi na granice komada, jer reč može da počne u jednom, a završi u drugom.</li><li><b>Protiv:</b> brzina zavisi od istorije: isti tekst je brz odmah posle otvaranja, a sporiji posle mnogo razbacanih izmena.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/gap_buffer", "Gap buffer")}</b>: isti posao kad se kuca na jednom mestu.</li><li><b>${page("data_structures/rope", "Rope")}</b>: komadi u stablu, i premeštanje celih delova teksta.</li><li><b>${page("data_structures/persistent_vector", "Persistent vector")}</b>: stara stanja kao zasebne vrednosti, a ne kao koraci unazad.</li><li><b>${page("patterns/command", "Command")}</b>: izmena kao vrednost koja ume i da se poništi.</li><li>Pojmovi: ${concept("splice", "splice")}, ${concept("string", "String")}, ${concept("utf-8", "UTF-8")}, ${concept("stek", "stek")}.</li></ul>`],
    ],
  };

  const CHARS = /^[a-zčćžšđ0-9 |]*$/;
  /** Da li sve staje na sliku; vraća poruku ili null. */
  const trouble = (input) => {
    let bad = null, typed = 0; if (bytes([...input.text]) > MAX) return `Tekst: najviše ${MAX} bajtova; č, ć, š, ž i đ su po dva.`;
    play(input, (op, t) => { if (bytes(t.now) > MAX) bad = `Za prikaz tekst sme da poraste najviše do ${MAX} bajtova.`; if (op.put) typed += bytes([...op.put]); });
    return bad ?? (typed > MAX ? `Za prikaz se ukupno kuca najviše ${MAX} bajtova.` : null);
  };
  LC.start({
    title: "Piece table", group: "Text buffers", home: "data_structures/index.html", strict: true,
    summary: "Tekst kao spisak komada iz dva niza koji se nikad ne menjaju: izmena i poništavanje diraju samo spisak, ma koliki tekst bio.",
    input: {
      fields: [{ id: "text", label: "otvoren tekst (| je nov red)", size: 26 }, { id: "ops", label: "redom: 4+reč ubaci, 4-3 izbaci, < poništi", size: 34 }],
      presets: [
        { label: "Zamena reči, pa predomišljanje", values: { text: "lep dan svima", ops: "4-3 4+grad 8+ovi 0-4 <" } },
        { label: "Poništavanje do početka", values: { text: "zima je", ops: "0+duga_ 9-3 9+_ide < < <" } },
        { label: "Brisanje preko više komada", values: { text: "abcdef|ghij", ops: "3+123 8+45 2-9 <" } },
        { label: "Samo kucanje, slovo po slovo", values: { text: "kuća", ops: "4+i 5+c 6+a <" } },
        { label: "Kratak tekst, jedna ispravka", values: { text: "šuma", ops: "0-1 0+p" } },
      ],
      parse(v) {
        const text = v.text.toLowerCase(); if (!CHARS.test(text) || !text) throw new Error("Tekst: slova, cifre, razmak i | za nov red; bar jedan znak.");
        const ops = [], lens = []; let len = [...text].length, typing = null;
        for (const s of v.ops.trim().toLowerCase().split(/\s+/).filter(Boolean)) {
          let m;
          if (s === "<") { if (!lens.length) throw new Error("Znak < nema šta da poništi."); len = lens.pop(); typing = null; ops.push({ undo: true }); continue; }
          if ((m = /^(\d{1,2})[-−–](\d{1,2})$/.exec(s))) { const at = +m[1], cut = +m[2]; if (!cut || at + cut > len) throw new Error(`„${s}“: tekst tada ima znakova ${len}, a mesta se broje od 0.`); lens.push(len); len -= cut; typing = null; ops.push({ at, cut }); continue; }
          if (!(m = /^(\d{1,2})\+(.+)$/.exec(s)) || !CHARS.test(m[2].replaceAll("_", " "))) throw new Error(`„${s}“ nije ni 4+reč, ni 4-3, ni <. Razmak se kuca kao _.`);
          const at = +m[1], put = m[2].replaceAll("_", " "); if (at > len) throw new Error(`„${s}“: tekst tada ima znakova ${len}.`);
          if (typing !== at) lens.push(len); len += [...put].length; typing = at + [...put].length; ops.push({ at, put });
        }
        if (!ops.length || ops.length > 8) throw new Error("Od 1 do 8 operacija.");
        if (ops.filter((o) => !o.undo).length > MOST) throw new Error(`Za prikaz najviše ${MOST} izmena, uz poništavanja.`);
        const bad = trouble({ text, ops }); if (bad) throw new Error(bad);
        return { text, ops };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), CH = "abcčdešžk |", some = (n) => Array.from({ length: 1 + below(n) }, () => CH[below(CH.length)]).join("");
        for (;;) {
          const text = some(14), ops = [], lens = []; let len = [...text].length, typing = null, edits = 0;
          for (let k = 2 + below(7); k > 0; k--) {
            const what = rnd();
            if (what < 0.3 && lens.length) { ops.push({ undo: true }); len = lens.pop(); typing = null; }
            else if (edits === MOST) continue;
            else if (what < 0.6 && len) { const at = below(len), cut = 1 + below(Math.min(6, len - at)); lens.push(len); ops.push({ at, cut }); len -= cut; typing = null; edits++; }
            else { const at = typing != null && rnd() < 0.5 ? typing : below(len + 1), put = some(5); if (typing !== at) lens.push(len); ops.push({ at, put }); len += [...put].length; typing = at + [...put].length; edits++; }
          }
          if (ops.length && !trouble({ text, ops })) return { text, ops };
        }
      },
      /** Nezavisno od scena: prvo se izbace poništeni koraci, pa se ostale izmene primene na običan tekst. */
      valid({ text, ops }, ans) {
        const steps = []; let typing = null;
        for (const o of ops) { if (o.undo) { steps.pop(); typing = null; } else if (o.put && typing === o.at) { steps.at(-1).push(o); typing += [...o.put].length; } else { steps.push([o]); typing = o.put ? o.at + [...o.put].length : null; } }
        const t = [...text]; for (const o of steps.flat()) t.splice(o.at, o.cut ?? 0, ...(o.put ?? ""));
        return ans === `„${t.join("")}“`;
      },
    },
    scenes: [task, copies, inverse, pieces], compare, deep,
  });
})();
