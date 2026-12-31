// Char boundaries instead of byte indices: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const wide = (c) => { const p = c.codePointAt(0); return p < 0x80 ? 1 : p < 0x800 ? 2 : p < 0x10000 ? 3 : 4; };
  const bytes = (t) => [...t].reduce((n, c) => n + wide(c), 0);
  const count = (t) => [...t].length;
  /** Znakovi sa mestom prvog i mestom iza poslednjeg bajta. */
  const spans = (t) => { let at = 0; return [...t].map((c) => { const from = at; at += wide(c); return { c, from, to: at }; }); };
  /** Znak kroz koji prolazi rez na mestu `max`, ako takav postoji. */
  const split = (t, max) => spans(t).find((s) => s.from < max && max < s.to);
  const floor = (t, max) => spans(t).filter((s) => s.to <= max).map((s) => s.c).join("");
  const panic = (t, max) => { const s = split(t, max); return `byte index ${max} is not a char boundary; it is inside '${s.c}' (bytes ${s.from}..${s.to}) of \`${t}\``; };
  const plural = (n, one, few, many) => `${code(n)} ${n === 1 ? one : n > 1 && n < 5 ? few : many}`;
  const B = (n) => plural(n, "bajt", "bajta", "bajtova"), Z = (n) => plural(n, "znak", "znaka", "znakova");
  const H = 344, U = 40;

  // ---------- zajednički crtež ----------
  // Gore je ime: svaki znak je širok koliko ima bajtova. Ispod su bajtovi sa brojevima, pa traka koliko tabla prima.
  // Kad kraj trake stoji usred znaka, vidi se da rez tu ne može.
  const strip = (t, max, o = {}) => {
    const m = [];
    spans(t).forEach((s, k) => {
      const inside = o.cut != null && s.to <= o.cut, hit = s.from < o.bad && o.bad < s.to;
      m.push(mark.cell(`c${k}`, 16 + s.from * U, 32, (s.to - s.from) * U, 38, s.c === " " ? "␣" : s.c, { size: 18, state: hit ? "compare" : inside ? "found" : o.cut != null ? "dim" : "idle" }));
      for (let b = s.from; b < s.to; b++) m.push(mark.cell(`b${b}`, 16 + b * U, 74, U, 24, b, { size: 12, state: o.at === b ? "active" : hit ? "compare" : "idle" }));
    });
    m.push(mark.cell("max", 16, 102, max * U, 24, `${max} B`, { size: 12, state: "active" }));
    return m;
  };
  const board = (f, { names, max }) => {
    const m = [label("ln", 16, 22, f.i == null ? "znakovi, bajtovi i širina table" : `ime ${f.i + 1}`), ...strip(names[f.i ?? 0], max, f), label("lt", 16, 184, "tabla")];
    if (f.note) m.push(mark.cell("note", 16, 134, 728, 30, f.note[0], { size: Math.min(13, Math.floor(700 / (f.note[0].length * 0.6))), state: f.note[1] }));
    names.forEach((_, i) => {
      const row = f.rows[i], y = 194 + i * 36;
      m.push(mark.cell(`r${i}`, 16, y, 520, 30, row ? `${i + 1}. ${row[0]}` : `${i + 1}.`, { size: 14, state: row ? row[1] : f.i === i ? "active" : "idle" }), mark.cell(`n${i}`, 544, y, 200, 30, row?.[2] ?? "", { size: 13, state: row ? row[1] : "idle" }));
    });
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tabla prima bajtove, a ime je od slova", height: 318,
    lead: "Tabla na stajalištu u jedan red prima ograničen broj <b>bajtova</b>. Duže ime mora da se skrati, a duži red tabla odbije. U UTF-8 zapisu slovo sa kvačicom zauzima dva bajta.",
    article: [
      ["Šta se tačno traži", `
        <p>Za svako ime treba poslati red koji ima najviše zadati broj bajtova, počinje kao ime, i sastoji se od celih znakova. Uz to neka bude najduži mogući. Kraće ime se šalje celo.</p>`],
      ["Zašto granica u bajtovima", `
        <p>Tako je određuju uređaji, zaglavlja poruka i polja stalne veličine u fajlu. Za njih je tekst niz bajtova, i ne znaju gde se koji znak završava. To mora da zna onaj ko tekst skraćuje.</p>`],
      ["Šta se već zna", `
        <p>Kako se slovo deli na bajtove i po čemu se vidi da neki bajt nije početak znaka, nacrtano je na strani <a href="../../memory/utf8_chars/index.html">Chars in UTF-8</a>. Ovde se to uzima kao poznato, i gleda se koji poziv napisati.</p>`],
      ["Zašto se greška kasno primeti", `
        <p>Da bi se pojavila, ime mora da bude duže od reda, i još da slovo sa kvačicom stoji baš na mestu reza. „Kraljevo“ prođe, „Vrnjačka Banja“ ne prođe, a na tabli sa jednim bajtom više ili manje bi i ona prošla.</p>`],
    ],
    frames({ names, max }) {
      const f = [{ upto: 0, i: 0, say: `Imena: ${code(names.length)}, a red prima bajtova: ${code(max)}. Gore je prvo ime. Svaki znak je širok koliko i njegov zapis.` }];
      names.forEach((t, i) => {
        const n = bytes(t), s = split(t, max), extra = n - count(t);
        f.push({ upto: i + 1, i, bad: s ? max : undefined, say: n <= max ? `${code(t)}: znakova ${code(count(t))}, bajtova ${code(n)}. Staje ceo.${extra && count(t) !== n ? " Slova sa više bajtova ga čine širim nego što izgleda." : ""}` : s ? `${code(t)}: bajtova ${code(n)}, pa ne staje. Kraj reda pada <b>usred znaka</b> ${code(s.c)}, koji zauzima mesta od ${code(s.from)} do ${code(s.to - 1)}.` : `${code(t)}: bajtova ${code(n)}, pa ne staje. Kraj reda pada tačno između dva znaka.` });
      });
      const k = names.filter((t) => split(t, max)).length, answer = `imena kojima rez pada usred znaka: ${k}`;
      f.push({ upto: names.length, i: names.length - 1, bad: split(names.at(-1), max) ? max : undefined, end: true, answer, say: k ? `Broj ${code(max)} je ispravan broj bajtova, ali za neka imena nije ispravno mesto za rez. Zavisi od teksta, a ne od broja.` : `Ovog puta nijedan rez ne pada usred znaka. Dovoljno je da se doda jedno slovo ili promeni širina reda, pa da više ne bude tako.` });
      return f;
    },
    draw(f, { names, max }) {
      const X = [16, 316, 424, 532], W = [292, 100, 100, 212], m = [label("ln", 16, 22, `ime ${f.i + 1}`), ...strip(names[f.i], max, f)];
      ["ime", "znakova", "bajtova", `na mestu ${max}`].forEach((t, k) => m.push(label(`h${k}`, X[k], 152, t)));
      names.forEach((t, i) => {
        const on = i < f.upto, y = 160 + i * 30, s = split(t, max), n = bytes(t);
        [t, on ? count(t) : "", on ? n : "", !on ? "" : n <= max ? "staje ceo" : s ? `usred '${s.c}'` : "između znakova"].forEach((v, k) => m.push(mark.cell(`t${i}_${k}`, X[k], y, W[k], 26, v, { size: 13, state: k < 3 ? (on && i === f.i && !f.end ? "active" : "idle") : !on ? "idle" : s ? "compare" : "found" })));
      });
      if (f.end) m.push(mark.cell("out", 16, 284, 728, 28, f.answer, { size: 14, state: "seen" }));
      return m;
    },
  };

  // ---------- 1. rez po bajtu ----------
  const byByte = {
    id: "bajt", tab: "1. Rez po bajtu", name: "Isečak do zadatog bajta", file: "by_byte", title: "Jedno ime obori celu tablu", height: H,
    lead: "Ako je ime predugačko, uzmi prvih <code>max</code> bajtova. Broj je tačno onaj koji tabla traži. Ali isečak teksta sme da se završi samo između dva znaka.",
    pro: "Najkraće, i tačno za svaki tekst u kome je znak jedan bajt", con: "Panika čim kraj reda padne usred slova, a to zavisi od podataka",
    article: [
      ["Zašto panika, a ne pola slova", `
        <p><code>&amp;str</code> po dogovoru uvek sadrži ispravan UTF-8. Pola slova to nije, pa <code>&amp;text[..max]</code> ne može ni da vrati pogrešan tekst: ili je rez na granici znaka, ili program pada. Poruka kaže i koje je slovo presečeno i koje bajtove zauzima.</p>`],
      ["Šta sve propadne", `
        <p>Panika prekida <code>rows</code>, pa propadnu i imena koja su već bila skraćena. Na tabli zato nema ničega, a ne jednog reda manje.</p>`],
      ["Isto rade i drugi pozivi", `
        <p><code>String::truncate(max)</code> i <code>split_at(max)</code> takođe padaju kad mesto nije granica znaka. <code>split_at_checked</code>, od verzije 1.80, vraća <code>None</code>. Test <code>others_that_panic</code>.</p>`],
      ["Zašto prođe probu", `
        <p>Test <code>ascii_hides_the_difference</code>: za imena bez kvačica sva tri rešenja daju isto, za svaku širinu. Proba sa rečju „test“ zato ne kaže ništa. U probu stavi ime sa slovom kao što su č, š ili đ, i prođi <b>sve</b> širine od nule do dužine imena.</p>`],
      ["Kada je ovo ispravno", `
        <p>Kad broj nije iz glave, nego ga je dao sam tekst: <code>find</code>, <code>char_indices</code> i <code>match_indices</code> vraćaju samo granice znakova. Rez po takvom broju, u <b>istom</b> tekstu, ne može da padne.</p>`],
    ],
    frames({ names, max }) {
      const rows = [], f = [{ rows: [], note: [`red prima najviše ${max} B`, "idle"], hl: ["names.iter().map(|name| cut(name, max)).collect()"], say: `Imena idu redom. Tabla dobija spisak tek kad su svi redovi gotovi.` }];
      let bad = null;
      for (const [i, t] of names.entries()) {
        const n = bytes(t);
        if (n <= max) {
          rows[i] = [t, "found", `${n} B`];
          f.push({ i, cut: n, rows: [...rows], note: [`${n} ≤ ${max}`, "found"], hl: ["if text.len() <= max {"], say: `${code(t)} ima ${B(n)} i staje ceo. ${code("len()")} broji bajtove, pa je provera ispravna.` });
          continue;
        }
        const s = split(t, max);
        f.push({ i, rows: [...rows], note: [`${n} > ${max}, mora da se skrati`, "active"], hl: ["if text.len() <= max {"], say: `${code(t)} ima ${B(n)}, a red prima ${code(max)}. Provera ne prolazi, pa sledi rez.` });
        if (s) {
          bad = [i, panic(t, max)];
          rows[i] = ["panika", "compare", "nema reda"];
          f.push({ i, bad: max, rows: [...rows], note: [bad[1], "compare"], hl: ["&text[..max]"], say: `Mesto ${code(max)} je usred znaka ${code(s.c)}, koji zauzima bajtove ${code(`${s.from}..${s.to}`)}. Isečak bi sadržao pola znaka, a takav ${code("&str")} ne sme da postoji. Program pada.` });
          break;
        }
        const out = floor(t, max);
        rows[i] = [out, "found", `${bytes(out)} B`];
        f.push({ i, cut: max, rows: [...rows], note: [`rez na mestu ${max}`, "found"], hl: ["&text[..max]"], say: `Na mestu ${code(max)} jedan znak se završava, a drugi počinje, pa rez prolazi: ${code(out)}.` });
      }
      if (bad) f.push({ i: bad[0], bad: max, rows: names.map((_, k) => (rows[k] ? (k < bad[0] ? [rows[k][0], "ghost", "nije poslato"] : rows[k]) : ["nije došlo na red", "ghost", ""])), note: ["tabla ne dobija nijedan red", "compare"], hl: ["names.iter().map(|name| cut(name, max)).collect()"], answer: `panika, ime ${bad[0] + 1}: ${bad[1]}`, say: `Palo je jedno ime, a nema <b>nijednog</b> reda. Ista tabla sa drugim spiskom bi radila godinama.` });
      else f.push({ i: names.length - 1, rows, note: ["svi redovi su poslati", "found"], hl: ["names.iter().map(|name| cut(name, max)).collect()"], answer: rows.map((r) => r[0]).join(" / "), say: `Svi redovi su ispravni. Nijedan rez nije pao usred slova, ali to je bila osobina ovih imena, a ne ovog koda.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. po broju znakova ----------
  const byCount = {
    id: "znakovi", tab: "2. Broj znakova", name: "chars().take(max)", file: "by_count", title: "Nijedno slovo nije presečeno, a red je predug", height: H,
    lead: "Uzima se prvih <code>max</code> <b>znakova</b>. Znak je uvek ceo, pa panike nema ni za jedan tekst. Ali tabla ne broji znakove.",
    pro: "Nikad ne pada, i tačno je kad se ograničenje zaista zadaje u znakovima", con: "Broji pogrešnu meru: red od šest slova ume da ima više od šest bajtova",
    article: [
      ["Šta je popravljeno", `
        <p><code>chars()</code> čita ceo znak po ceo znak, pa mesto usred slova ne može ni da se izabere. Panika je nestala, a sa njom i jedini znak da nešto nije u redu.</p>`],
      ["Šta je ostalo", `
        <p>Promenljiva se i dalje zove <code>max</code>, a znači nešto drugo. Za tekst bez kvačica dva broja su jednaka, pa se zamena ne primeti. Pogledaj „Čačak“ u početnom primeru: ima pet slova, dakle <b>nije ni skraćen</b>, a ima sedam bajtova.</p>
        <p>Ko red primi, može da ga odbije ili da ga sam preseče. U drugom slučaju pola slova ipak stigne na tablu, samo sada iz tuđeg koda.</p>`],
      ["Kopija", `
        <p><code>collect()</code> pravi nov <code>String</code> za svaki red. Isečak originala bi bio dovoljan: početak imena već postoji u memoriji. Zato treće rešenje vraća <code>&amp;str</code>.</p>`],
      ["Kada je ovo prava mera", `
        <p>Kad pravilo kaže „najviše 20 znakova“: u obrascu, ili u koloni koja se meri u znakovima. I širina u <code>format!("{:&gt;6}")</code> broji znakove; test <code>width_counts_chars</code>. Bez kopije se isto dobija ovako:</p>
        <pre><code>match text.char_indices().nth(max) {
    Some((end, _)) =&gt; &amp;text[..end],
    None =&gt; text,
}</code></pre>`],
    ],
    frames({ names, max }) {
      const rows = [], f = [{ rows: [], note: [`uzima se najviše ${max} znakova`, "idle"], hl: ["names.iter().map(|name| cut(name, max)).collect()"], say: `Isti spisak. Sada se broje znakovi, pa rez uvek pada između dva.` }];
      names.forEach((t, i) => {
        const out = [...t].slice(0, max).join(""), n = bytes(out), ok = n <= max, whole = out === t;
        rows[i] = [out, ok ? "found" : "compare", ok ? `${n} B` : `${n} B, odbijeno`];
        f.push({ i, cut: n, rows: [...rows], note: [`znakova ${count(out)}, bajtova ${n}`, ok ? "found" : "compare"], hl: ["text.chars().take(max).collect()"], say: ok ? `${code(out)}: znakova ${code(count(out))}, bajtova ${code(n)}. Staje u red.` : whole ? `${code(t)} ima samo ${Z(count(t))}, pa se <b>i ne skraćuje</b>. Bajtova je ${code(n)}, i zeleni deo prelazi traku table.` : `Uzeto: ${Z(max)}, ${code(out)}, a to je ${B(n)}. Zeleni deo prelazi traku, i tabla red ne prima.` });
      });
      const k = rows.filter((r) => r[1] === "compare").length;
      f.push({ i: names.length - 1, rows, note: [k ? `odbijeno redova: ${k}` : "svi redovi su primljeni", k ? "compare" : "found"], hl: ["names.iter().map(|name| cut(name, max)).collect()"], answer: rows.map((r) => `${r[0]} (${r[2]})`).join(" / "), say: k ? `Program je uredno završio, a tabla je odbila redova: ${code(k)}. Uslov je bio u bajtovima, a brojalo se nešto drugo.` : `Svi redovi staju, jer u onome što je uzeto nema dovoljno širokih slova da pređu granicu.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. granica znaka ----------
  const boundary = {
    id: "granica", tab: "3. Granica znaka", name: "floor_char_boundary", file: "boundary", title: "Poslednje mesto gde rez sme da padne", height: H, best: true,
    lead: "Broj bajtova ostaje onaj koji tabla traži, ali se ne koristi odmah kao mesto. Prvo se pita: koja je poslednja granica znaka koja nije iza njega?",
    pro: "Nikad ne pada, nikad ne prelazi ograničenje, i ne pravi kopiju", con: "Traži Rust 1.91, i čuva znakove, a ne ono što čitalac vidi kao slovo",
    article: [
      ["Ideja", `
        <p>Tražen broj i dozvoljeno mesto su dve različite stvari. <code>floor_char_boundary(max)</code> prvi pretvori u drugo: vrati <code>max</code> ako je to granica, a inače najbližu pre njega. Tek taj broj ide u isečak.</p>`],
      ["Zašto je tačno", `
        <p>Vraćeno mesto je granica, pa <code>&amp;text[..end]</code> ne može da padne. Nije veće od <code>max</code>, pa red staje. A najdalja je takva, pa se ne gubi ništa što je moglo da stane. Test <code>three_ways_to_the_same_boundary</code> proverava sva tri svojstva za svaku širinu.</p>`],
      ["Zašto nema uslova za kratko ime", `
        <p>Kad je <code>max</code> veće ili jednako dužini, rezultat je <code>text.len()</code>, a to je uvek granica. Isečak je tada ceo tekst.</p>`],
      ["Na starijem Rustu", `
        <p>Metoda je dostupna od verzije 1.91. Ranije se isto piše petljom unazad:</p>
        <pre><code>let mut end = max.min(text.len());
while !text.is_char_boundary(end) {
    end -= 1;
}</code></pre>
        <p>Petlja se sigurno zaustavi, jer je 0 uvek granica, a unazad ide najviše tri koraka, jer znak nema više od četiri bajta. Bez <code>min</code> bi za kratak tekst prošla i kroz mesta kojih nema.</p>`],
      ["Zamke", `
        <ul><li><b>Prazan rezultat.</b> Ako prvi znak ne staje u <code>max</code>, granica je 0, i red je prazan. To je ispravno, ali pozivalac treba da zna da se može desiti.</li>
        <li><b>Tri tačke na kraju.</b> „…“ zauzima tri bajta. Prvo se oduzme od <code>max</code>, pa se traži granica, a ne obrnuto.</li>
        <li><b>Znak nije uvek slovo.</b> Kvačica može da bude poseban znak iza slova, pa rez između njih prolazi. O tome je animacija u tabu Dublje.</li></ul>`],
    ],
    frames({ names, max }) {
      const rows = [], f = [{ rows: [], note: [`red prima najviše ${max} B`, "idle"], hl: ["names.iter().map(|name| cut(name, max)).collect()"], say: `Isti spisak, i opet se broje bajtovi. Razlika je u tome što se mesto za rez prvo proveri.` }];
      names.forEach((t, i) => {
        const n = bytes(t), out = floor(t, max), s = split(t, max), end = bytes(out);
        if (s) f.push({ i, bad: max, at: max, rows: [...rows], note: [`${max}: usred '${s.c}', nije granica`, "compare"], hl: ["let end = text.floor_char_boundary(max);"], say: `${code(t)}: mesto ${code(max)} je usred znaka ${code(s.c)}. Isti položaj koji je u prvom rešenju oborio program, ovde je samo odgovor „ne“, pa se ide unazad.` });
        rows[i] = [out || "(prazan red)", "found", `${end} B`];
        f.push({ i, cut: end, at: n > max ? end : undefined, rows: [...rows], note: [`end = ${end}`, "found"], hl: [n > max ? "&text[..end]" : "let end = text.floor_char_boundary(max);"], say: n <= max ? `${code(t)} ima ${B(n)}. Granica koja nije iza ${code(max)} je kraj teksta, pa red ostaje ceo, bez ijednog uslova u kodu.` : s ? `Prva granica unazad je ${code(end)}, gde znak ${code(s.c)} počinje. Šalje se ${code(out || "(prazan red)")}: neiskorišćeno ostaje ${B(max - end)}, jer pola znaka ne vredi ništa.` : `${code(t)}: mesto ${code(max)} je već granica, pa je ${code(`end = ${end}`)}. Šalje se ${code(out)}.` });
      });
      f.push({ i: names.length - 1, rows, note: ["svi redovi su primljeni", "found"], hl: ["names.iter().map(|name| cut(name, max)).collect()"], answer: names.map((t) => floor(t, max)).join(" / "), say: `Svaki red staje, i svaki se sastoji od celih znakova. Tako je za svaki tekst i svaku širinu, jer se mesto za rez uvek dobija od samog teksta.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: floor_char_boundary, pa isečak",
    verdict: () => `<p>Prvo rešenje broji ono što treba, a seče gde ne sme. Drugo seče gde sme, a broji nešto drugo. Treće razdvaja ta dva posla: ograničenje ostaje u bajtovima, a mesto za rez određuje tekst.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je ograničenje zadato u znakovima. Tada je drugo rešenje tačno, a ovo bi ime sa kvačicama skratilo više nego što treba.</li>
      <li><b>Gde još:</b> pre verzije 1.91. Metoda ne postoji, pa ostaje petlja sa <code>is_char_boundary</code>.</li>
      <li><b>Šta ne rešava nijedno:</b> slovo sastavljeno od više znakova. Rez između slova i njegove kvačice je granica znaka, i sva tri ga dozvoljavaju.</li>
      <li><b>Brzina nije merena.</b> Razlika koja se vidi iz koda je da drugo rešenje pravi nov <code>String</code> za svaki red, a druga dva ne.</li></ul>`,
    article: [
      ["Koja mera za koje pitanje", `
        <table><thead><tr><th>pitanje</th><th>mera</th><th>poziv</th></tr></thead><tbody>
        <tr><td>staje li u polje ili poruku</td><td>bajtovi</td><td><code>len()</code>, <code>floor_char_boundary</code></td></tr>
        <tr><td>pravilo „najviše 20 znakova“</td><td>znakovi</td><td><code>chars().count()</code>, <code>char_indices().nth(20)</code></td></tr>
        <tr><td>deo pre zareza</td><td>nijedna</td><td><code>split_once(',')</code></td></tr>
        <tr><td>koliko slova vidi čitalac</td><td>grupe znakova</td><td>nema u standardnoj biblioteci; paket <code>unicode-segmentation</code>, nije proban ovde</td></tr></tbody></table>
        <p>Treći red je najčešći slučaj u stvarnom kodu. Ako se mesto traži samo da bi se po njemu seklo, obično postoji metoda koja vraća gotove delove.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>rez po bajtu</th><th>broj znakova</th><th>granica znaka</th></tr></thead><tbody>
        <tr><td>nova tabla prima 8 umesto 6 bajtova</td><td>može da padne na drugim imenima</td><td>mogu da pređu druga imena</td><td>bez izmene</td></tr>
        <tr><td>„…“ na kraju skraćenog imena</td><td>oduzmi 3, pa opet može da padne</td><td>oduzmi 1 znak, a bajtovi opet nisu tačni</td><td>oduzmi 3, pa traži granicu</td></tr>
        <tr><td>poslednjih N bajtova umesto prvih</td><td>isti pad na početku</td><td>treba znati broj znakova</td><td><code>ceil_char_boundary(len - N)</code></td></tr>
        <tr><td>tekst deli na delove od po N bajtova</td><td>pad na bilo kojoj granici dela</td><td>delovi nejednake dužine</td><td>petlja: odseci do granice, nastavi od nje</td></tr></tbody></table>`],
      ["Zamene koje ne pomažu", `
        <ul><li><b><code>text.get(..max).unwrap_or(text)</code>.</b> Ne pada, ali baš za ime kome je rez trebalo pomeriti vrati <b>ceo</b> tekst. <code>get</code> je dobar kad <code>None</code> znači nešto; test <code>get_only_reports</code>.</li>
        <li><b><code>String::from_utf8_lossy(&amp;text.as_bytes()[..max])</code>.</b> Ne pada, ali pola slova zameni znakom �, koji sam ima tri bajta. Red od šest bajtova postane osam; test <code>lossy_makes_it_longer</code>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Petlja sa <code>is_char_boundary</code></b> i obilazak sa <code>char_indices</code> unapred. Daju isti rez, i test ih poredi sa izabranim. Prva je za starije izdanje jezika, druga kad usput treba i nešto uraditi sa svakim znakom.</li>
        <li><b><code>Vec&lt;char&gt;</code>.</b> Mesta su tada redni brojevi znakova, ali je tekst prepisan, a dužina u bajtovima mora ponovo da se računa.</li>
        <li><b>Rad nad <code>&amp;[u8]</code>.</b> Ispravno za podatke koji nisu tekst, ili kad je format sigurno ASCII.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  // Tri mere istog teksta: ono što se vidi, znakovi, bajtovi.
  const measures = {
    label: "Slovo koje su dva znaka", height: 270,
    frames: () => [
      { see: ["é"], ch: [["U+00E9", 2]], say: "Slovo <b>é</b> kao jedan znak. Zauzima dva bajta, i rez između njih nije dozvoljen. Do sada je sve kao sa č i š." },
      { see: ["é"], ch: [["e", 1], ["U+0301", 2]], say: "Isto slovo na ekranu, a drugačije u memoriji: obično <code>e</code>, pa poseban znak koji preko prethodnog slova crta akcent. Znakova je dva, a bajtova tri. Poređenje sa <code>==</code> kaže da to nije isti tekst." },
      { see: ["e"], ch: [["e", 1], ["U+0301", 2]], cut: 1, say: "Između ta dva znaka <b>jeste</b> granica. Zato <code>floor_char_boundary</code> od „Café“ u pet bajtova napravi „Cafe“: ispravan UTF-8, a druga reč." },
      { see: ["zastava Srbije"], ch: [["U+1F1F7", 4], ["U+1F1F8", 4]], say: "Zastava je par znakova koji se crta kao jedna slika. Svaki ima četiri bajta." },
      { see: ["pola para"], ch: [["U+1F1F7", 4], ["U+1F1F8", 4]], cut: 1, say: "Red od šest bajtova zadrži samo prvi. Rez je opet na granici znaka, a zastave više nema." },
      { see: ["ceo, ili nijedan"], ch: [["U+1F1F7", 4], ["U+1F1F8", 4]], group: true, say: "Kad je važno šta čitalac vidi, seče se između grupa znakova (engleski <i>grapheme clusters</i>). Pravila za to nisu u standardnoj biblioteci. Dokumentacija za <code>floor_char_boundary</code> na ovo i upozorava." },
    ],
    draw(f) {
      const total = f.ch.reduce((n, [, b]) => n + b, 0), u = 560 / total, m = [label("a", 16, 54, "čitalac vidi"), label("b", 16, 128, "znakovi"), label("c", 16, 200, "bajtovi")];
      m.push(mark.cell("see", 180, 26, 560, 46, f.see[0], { size: 18, state: f.cut ? "compare" : f.group ? "found" : "active" }));
      let at = 0;
      f.ch.forEach(([t, b], k) => {
        const lost = f.cut != null && k >= f.cut;
        m.push(mark.cell(`h${k}`, 180 + at * u, 100, b * u, 46, t, { size: 15, state: lost ? "ghost" : "seen" }));
        for (let i = 0; i < b; i++) m.push(mark.cell(`y${at + i}`, 180 + (at + i) * u, 172, u, 44, at + i, { size: 14, state: lost ? "ghost" : "idle" }));
        at += b;
      });
      m.push(mark.text("n", 460, 250, f.cut ? "rez je na granici znaka, i prolazi" : `znakova: ${f.ch.length}, bajtova: ${total}`, { size: 14, anchor: "middle" }));
      return m;
    },
  };
  // Mesto nađeno u kopiji sa malim slovima, upotrebljeno u originalu.
  const A = "İzmir linija 5".normalize("NFC"), L = [["i", 1], ["U+0307", 2], ...[..."zmir linija 5"].map((c) => [c, 1])];
  const other = {
    label: "Broj važi samo za tekst iz kog je", height: 286,
    frames: () => [
      { n: 0, say: "Pretraga bez obzira na velika slova: od teksta se napravi kopija malim slovima, i u njoj se traži <code>linija</code>. Ime mesta počinje turskim slovom İ, koje zauzima dva bajta." },
      { n: 1, say: "<code>to_lowercase()</code> od njega napravi <b>dva</b> znaka: <code>i</code> i tačku iznad, ukupno tri bajta. Sve iza je pomereno za jedno mesto." },
      { n: 2, say: "<code>find</code> u kopiji vraća 8, i to je tačno, za kopiju." },
      { n: 3, say: "Isti broj u originalu pokazuje jedno mesto dalje, pa <code>&amp;text[8..]</code> daje „inija 5“. Panike nema, jer je i to granica. Da iza stoji šire slovo, bilo bi panike." },
      { n: 4, say: "Broj se koristi u tekstu iz kog je dobijen. Ako je traženo čist ASCII, dovoljno je <code>to_ascii_lowercase()</code>: ono nijednom znaku ne menja dužinu, pa su mesta ista. Test <code>index_from_another_string</code>." },
    ],
    draw(f) {
      const u = 45, m = [label("a", 16, 28, "original"), label("b", 16, 132, "kopija malim slovima")];
      spans(A).forEach((s, k) => m.push(mark.cell(`o${k}`, 16 + s.from * u, 38, (s.to - s.from) * u, 40, s.c === " " ? "␣" : s.c, { size: 17, state: f.n === 3 && s.from >= 8 ? "compare" : f.n === 4 && s.from >= 7 ? "found" : !k && f.n === 0 ? "active" : "idle" })));
      if (f.n >= 1 && f.n < 4) {
        let at = 0;
        L.forEach(([t, b], k) => { m.push(mark.cell(`l${k}`, 16 + at * u, 142, b * u, 40, t === " " ? "␣" : t, { size: b > 1 ? 13 : 17, state: f.n === 1 && k < 2 ? "active" : f.n >= 2 && at >= 8 && at < 14 ? "found" : "idle" })); at += b; });
      }
      if (f.n === 4) { const low = [..."İzmir linija 5"]; spans(low.join("")).forEach((s, k) => m.push(mark.cell(`l${k}`, 16 + s.from * u, 142, (s.to - s.from) * u, 40, s.c === " " ? "␣" : s.c, { size: 17, state: s.from >= 7 && s.from < 13 ? "found" : "idle" }))); }
      m.push(mark.cell("r", 16, 214, 728, 44, ["traži se linija", "original 15 B, kopija 16 B", "lower.find(\"linija\") = Some(8)", "&text[8..] = \"inija 5\"", "to_ascii_lowercase: mesto 7 u oba"][f.n], { size: 15, state: ["idle", "active", "found", "compare", "found"][f.n] }));
      return m;
    },
  };

  LC.start({
    title: "Char boundaries instead of byte indices", group: "Strings and memory", home: "rust_patterns/index.html", strict: true,
    summary: "Broj bajtova je ograničenje, a ne mesto za rez: prvo nađi granicu znaka, pa seci, da slovo sa kvačicom ne obori program.",
    input: {
      fields: [{ id: "names", label: "imena", size: 44 }, { id: "max", label: "bajtova u redu", size: 3 }],
      presets: [
        { label: "Četiri stajališta", values: { names: "Kraljevo, Vrnjačka Banja, Užice, Čačak", max: "6" } },
        { label: "Isto, dva bajta više", values: { names: "Kraljevo, Vrnjačka Banja, Užice, Čačak", max: "8" } },
        { label: "Bez kvačica", values: { names: "Kraljevo, Novi Sad, Zemun", max: "6" } },
        { label: "Ćirilica", values: { names: "Ниш, Шабац, Нови Сад", max: "7" } },
        { label: "Uzak red", values: { names: "Šid, Đunis, Žabalj", max: "1" } },
        { label: "Znak od četiri bajta", values: { names: "Bus 🚌 pun, Čuprija", max: "6" } },
      ],
      parse({ names, max }) {
        const list = names.normalize("NFC").split(",").map((t) => t.trim()).filter(Boolean), n = Number(max.trim());
        if (!list.length || list.length > 4) throw new Error("Za prikaz od jednog do četiri imena, odvojena zarezom.");
        if (!/^\d{1,2}$/.test(max.trim()) || n < 1 || n > 18) throw new Error("Red prima od 1 do 18 bajtova.");
        for (const t of list) {
          if (bytes(t) > 18) throw new Error(`„${t}“ ima ${bytes(t)} bajtova, a na scenu staje 18.`);
          if (/[\p{M}\p{C}'\\`"]/u.test(t)) throw new Error(`„${t}“: navodnici, kosa crta i spojeni znaci nisu za ovaj crtež.`);
        }
        return { names: list, max: n };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], letters = [..."abcčdđeimnoršužŠČ€н🚌"];
        const names = Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => { let t = pick(letters); while (rnd() < 0.85) { const c = pick(letters); if (bytes(t + c) > 18) break; t += c; } return t; });
        return { names, max: 1 + Math.floor(rnd() * 18) };
      },
      // Provera ide preko samih bajtova: nastavak znaka je 10xxxxxx.
      valid({ names, max }, answer, { id }) {
        const raw = (t) => [...unescape(encodeURIComponent(t))].map((c) => c.charCodeAt(0)), inside = (t) => { const b = raw(t); return max < b.length && b[max] >> 6 === 2; };
        const back = (t) => { const b = raw(t); let end = Math.min(max, b.length); while (end < b.length && b[end] >> 6 === 2) end--; return decodeURIComponent(escape(String.fromCharCode(...b.slice(0, end)))); };
        if (id === "zadatak") return answer === `imena kojima rez pada usred znaka: ${names.filter(inside).length}`;
        if (id === "granica") return answer === names.map(back).join(" / ");
        if (id === "znakovi") return answer === names.map((t) => { const out = Array.from(t).slice(0, max).join(""), n = raw(out).length; return `${out} (${n} B${n > max ? ", odbijeno" : ""})`; }).join(" / ");
        const k = names.findIndex(inside);
        if (k < 0) return answer === names.map(back).join(" / ");
        return answer.startsWith(`panika, ime ${k + 1}: byte index ${max} is not a char boundary; it is inside '`) && answer.endsWith(`of \`${names[k]}\``) && answer.includes(`(bytes ${raw(back(names[k])).length}..`);
      },
    },
    scenes: [task, byByte, byCount, boundary],
    compare,
    deep: {
      figures: { Problem: other, Rešenje: measures },
      article: [
        ["Problem", `
          <p>U Rustu su mesta u tekstu uvek brojevi bajtova, a ljudi misle u slovima. Dok je tekst engleski, to je isti broj. Greška zato ne liči na grešku: broj je izračunat, izmeren ili zadat pravilom, samo nije nastao iz <b>tog</b> teksta. Animacija pokazuje najneobičniji oblik iste greške, gde je broj čak i nađen pomoću <code>find</code>.</p>`],
        ["Rešenje", `
          <p>Svaki broj po kome se seče mora da potiče od teksta koji se seče. Ograničenje spolja se zato prvo pretvori u granicu. A šta je granica, zavisi od toga ko će rezultat čitati: program, ili čovek.</p>`],
        ["Analogija", `
          <p>Traka platna sa odštampanim slikama različite širine. Kupac traži najviše šest metara. Ako se odmeri tačno šest, makaze mogu da prođu kroz sliku. Zato se odmeri šest, pa se makaze vrate do poslednje praznine između dve slike. Platna je malo manje, a nijedna slika nije presečena.</p>`],
        ["Struktura", `
          <ul><li><b>Ograničenje</b>: broj bajtova, zadat spolja.</li>
          <li><b>Pretvaranje</b>: <code>floor_char_boundary</code>, ili <code>ceil_char_boundary</code> kad se seče početak.</li>
          <li><b>Rez</b>: <code>&amp;text[..end]</code>, sada bez mogućnosti da padne.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Tekst ide u polje ograničeno bajtovima: uređaj, zaglavlje, zapis stalne veličine.</li>
          <li>Tekst se skraćuje za dnevnik ili poruku o grešci. Panika baš tu sakrije pravu grešku.</li>
          <li>Dugačak tekst se šalje u delovima.</li>
          <li><b>Ne:</b> kad se traži deo do nekog znaka. Tu pomažu <code>split_once</code>, <code>strip_prefix</code> i <code>lines</code>.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Potraži <code>[..</code>, <code>truncate(</code> i <code>split_at(</code> nad tekstom, i za svaki broj pitaj odakle je.</li>
          <li>Ako je iz <code>find</code> ili <code>char_indices</code> nad istim tekstom, u redu je.</li>
          <li>Ako je spolja, provuci ga kroz <code>floor_char_boundary</code>.</li>
          <li>U imenu parametra napiši meru: <code>max_bytes</code> ili <code>max_chars</code>. Drugo rešenje se tada ne bi ni napisalo greškom.</li>
          <li>U testu prođi sve širine, od 0 do dužine teksta, sa znakovima od jednog, dva, tri i četiri bajta.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> funkcija ne može da padne ni za jedan tekst ni za jedan broj.</li>
          <li><b>Za:</b> vraća pogled na original, bez novog bloka na heap-u.</li>
          <li><b>Protiv:</b> red ume da bude do tri bajta kraći od dozvoljenog.</li>
          <li><b>Protiv:</b> ne čuva spojene znakove, pa slovo može da ostane bez svog akcenta.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../memory/utf8_chars/index.html"><b>Chars in UTF-8</b></a>: kako znak postaje jedan do četiri bajta, i kako se po bajtu vidi da nije početak.</li>
          <li><a href="../../memory/string_slices/index.html"><b>String, &amp;str and bytes</b></a>: šta je isečak u memoriji, i zašto nema <code>s[0]</code>.</li>
          <li><a href="../slice_patterns/index.html"><b>Slice patterns instead of indexing</b></a>: ista misao za spiskove: indeks uz prećutanu pretpostavku.</li>
          <li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: zašto funkcija vraća <code>&amp;str</code>, a ne <code>String</code>.</li>
          <li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: broj bajtova i broj znakova kao dva tipa, kad se često mešaju.</li><li><a href="../peekable_lexer/index.html"><b>Peekable instead of a flag</b></a>: tekst koji se čita znak po znak, pa se i ne seče po bajtovima.</li><li><a href="../path_not_string/index.html"><b>Path instead of String</b></a>: još jedan tekst koji se ne seče po mestu nađenog znaka.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/primitive.str.html#method.floor_char_boundary" target="_blank" rel="noopener">str::floor_char_boundary</a>, <a href="https://doc.rust-lang.org/std/primitive.str.html#method.is_char_boundary" target="_blank" rel="noopener">str::is_char_boundary</a>, <a href="https://doc.rust-lang.org/std/primitive.str.html#method.char_indices" target="_blank" rel="noopener">str::char_indices</a> i poglavlje knjige <a href="https://doc.rust-lang.org/book/ch08-02-strings.html" target="_blank" rel="noopener">Storing UTF-8 Encoded Text with Strings</a>.</p>`],
      ],
    },
  });
})();
