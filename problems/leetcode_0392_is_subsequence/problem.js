// Is Subsequence: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_T = 12, MAX_S = 6, MAX_ABC = 8;

  // ---------- račun ----------
  /** Najranija mesta: za svako slovo iz s prvo takvo posle prethodnog. Staje kod prvog koje ne nađe. */
  const earliest = (s, t) => { const at = []; let from = 0; for (const c of s) { const i = t.indexOf(c, from); if (i < 0) break; at.push(i); from = i + 1; } return at; };
  /** Najkasnija mesta, od kraja; samo kad s jeste podniz. */
  const latest = (s, t) => { const at = []; let to = t.length - 1; for (const c of [...s].reverse()) { const i = t.lastIndexOf(c, to); at.unshift(i); to = i - 1; } return at; };
  const isSub = (s, t) => earliest(s, t).length === s.length;
  const letters = (s, t) => [...new Set(s + t)].sort();
  const list = (a) => a.join(", ");

  // ---------- crtanje ----------
  const STEP = 52, CW = 46;
  const X = (i, n) => (W - n * STEP) / 2 + 3 + i * STEP, mid = (i, n) => X(i, n) + CW / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const middle = (key, y, t) => label(key, W / 2, y, t, { anchor: "middle" });
  const row = (key, text, y, look) => [...text].map((c, i) => mark.cell(key + i, X(i, text.length), y, CW, 40, c, { state: look(i) }));
  const index = (n, y) => range(n).map((i) => label("ix" + i, mid(i, n), y, i, { anchor: "middle", size: 12 }));
  const verdict = (f, y) => (f.answer == null ? [] : [mark.text("v", W / 2, y, f.answer ? "odgovor: da" : "odgovor: ne", { anchor: "middle", cls: "strong", size: 18 })]);
  /** Dva teksta jedan ispod drugog, i strelica od svakog smeštenog slova do njegovog mesta. */
  const pair = (s, t, at, { sLook, tLook, link = () => "found" }) => [
    label("sn", 14, 45, "s"), ...row("s", s, 20, sLook), label("tn", 14, 155, "t"), ...row("t", t, 130, tLook), ...index(t.length, 188),
    ...at.map((p, k) => mark.link("l" + k, mid(k, s.length), 64, mid(p, t.length), 126, { arrow: true, state: link(k) }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najranije slovo nikad ne smeta", height: 265,
    lead: "Da li se tekst s dobija kad se iz teksta t obrišu neka slova, a ostala ostanu istim redom? Svako slovo iz s mora da dobije svoje mesto u t, i mesta moraju da idu <b>sleva nadesno</b>.",
    frames({ s, t }) {
      const f = [], early = earliest(s, t), ok = early.length === s.length;
      f.push({ at: [], say: `Tekst s je ${s ? code(s) : "prazan"}, a t je ${t ? code(t) : "prazan"}. Za svako slovo iz s traži se mesto u t, bez ukrštanja i bez dva slova na istom mestu.` });
      if (!s) {
        f.push({ at: [], answer: true, say: "Prazan tekst se dobija kad se obriše sve. Odgovor je <b>da</b>, i kad je t prazan." });
        return f;
      }
      if (!ok) {
        early.forEach((p, k) => f.push({ at: early.slice(0, k + 1), say: `Slovo ${code(s[k])} se smešta na najranije mesto koje sme: ${p}. Za ostala tako ostaje najviše teksta.` }));
        const from = early.length ? early.at(-1) + 1 : 0;
        f.push({ at: early, stuck: early.length, from, answer: false, say: `Za ${code(s[early.length])} nema mesta ${from ? `desno od mesta ${from - 1}` : "u celom t"}. ${early.length ? "Drugačiji izbor ne bi pomogao: svako drugo mesto za ranija slova je dalje desno, pa bi ostatak bio samo kraći." : ""} Odgovor je <b>ne</b>.` });
        return f;
      }
      let at = latest(s, t);
      f.push({ at: [...at], note: "najkasnija mesta", say: `Neko je smestio sva slova, ali što je moguće kasnije: mesta ${list(at)}. I to je ispravno. Da li bi uspelo i sa najranijim mestima?` });
      early.forEach((p, k) => {
        if (at[k] === p) return;
        const was = at[k]; at = [...at]; at[k] = p;
        f.push({ at, moved: k, was, say: `Slovo ${code(s[k])} se premešta sa ${was} na najranije mesto, ${p}. ${k ? `Levo od njega je i dalje mesto ${at[k - 1]}` : "Levo od njega nema nikoga"}${k + 1 < s.length ? `, a sledeće slovo je na mestu ${at[k + 1]}, i dalje desno` : ""}. <b>Raspored je ostao ispravan.</b>` });
      });
      f.push({ at, all: true, note: "najranija mesta", say: `Sva slova su na najranijim mestima: ${list(at)}. Isto premeštanje radi za svaki ispravan raspored. Zato važi: ako ispravan raspored postoji, naći će ga i onaj ko uvek uzima <b>najranije</b> slovo.` });
      const last = t.lastIndexOf(s[0]);
      if (s.length > 1 && !isSub(s.slice(1), t.slice(last + 1))) f.push({ at: [last], wrong: true, say: `Obrnuto ne važi. Ako se ${code(s[0])} smesti na poslednje takvo mesto, ${last}, desno od njega nema dovoljno slova i odgovor bi bio pogrešno „ne“. Kasniji izbor može da pokvari, a najraniji ne može.` });
      f.push({ at, all: true, answer: true, say: `Odgovor je <b>da</b>: ${code(s)} se dobija kad u ${code(t)} ostanu samo mesta ${list(at)}.` });
      return f;
    },
    draw(f, { s, t }) {
      return [...pair(s, t, f.at, {
        sLook: (k) => (k === f.stuck ? "compare" : k === f.moved ? "active" : k < f.at.length ? (f.wrong ? "compare" : "seen") : "idle"),
        tLook: (i) => { const k = f.at.indexOf(i); return k >= 0 ? (f.wrong ? "compare" : k === f.moved ? "active" : "found") : i === f.was ? "ghost" : f.stuck != null && i < f.from ? "dim" : f.all || (f.wrong && i < f.at[0]) ? "dim" : "idle"; },
        link: (k) => (f.wrong ? "compare" : k === f.moved ? "active" : "found"),
      }), ...(f.note ? [middle("nt", 218, f.note)] : []), ...verdict(f, 246)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Iz dužeg teksta t smeju da se obrišu slova, koliko god ih treba, ali se preostala ne smeju premeštati. Pitanje je da li tako može da se dobije kraći tekst s. To se zove ${concept("podniz", "podniz")}.</p>
        <pre>s = "abc", t = "ahbgdc"  ->  true
s = "axc", t = "ahbgdc"  ->  false</pre>`],
      ["Zašto je najranije slovo uvek dobar izbor", `
        <p>Neka postoji bilo koji ispravan raspored, sa mestima p₀ &lt; p₁ &lt; p₂… Neka je e₀ najranije mesto prvog slova. Tada je e₀ ≤ p₀, a p₀ &lt; p₁, pa je i e₀ levo od p₁. Prvo slovo zato može da se premesti na e₀, a ostala se ne diraju.</p>
        <p>Sada je prvo slovo rešeno, pa se isto kaže za drugo: najranije takvo mesto desno od e₀ nije dalje od p₁. I tako redom do poslednjeg. Od svakog ispravnog rasporeda se stiže do pohlepnog. Dakle, <b>ako pohlepni ne uspe, ispravnog nema</b>. Obrnuti smer je očigledan: kad uspe, sam je ispravan raspored.</p>
        <p>To je dokaz zamenom, uobičajen za ${concept("pohlepni-izbor", "pohlepni izbor")}.</p>`],
      ["Ograničenja", `
        <ul><li>s ima od 0 do 100 slova, t od 0 do 10.000. Slova su mala engleska.</li>
        <li>Oba teksta smeju da budu prazna. Prazan s je podniz svakog teksta.</li>
        <li>s može da bude i duži od t; tada je odgovor sigurno „ne“.</li></ul>`],
      ["Dodatno pitanje", `
        <p>Zadatak na kraju pita šta ako tekstova s stiže ogroman broj, preko milijardu, a t je uvek isti. Tada se isplati da se t jednom pripremi, pa da odgovor više ne zavisi od njegove dužine. Dva od tri rešenja su takve pripreme. Potpis funkcije ipak prima jedan par, pa se i izbor donosi za jedan par, a mnogo pitanja je izmereno posebno.</p>`],
      ["Gde su zamke", `
        <ul><li><b>Ista slova nisu dovoljna.</b> ${code("cba")} nije podniz od ${code("abc")}, iako su sva slova tu.</li>
        <li><b>Jedno mesto služi jednom.</b> ${code("aa")} nije podniz od ${code("a")}. Posle svakog nađenog slova se kreće od <b>sledećeg</b> mesta.</li>
        <li><b>Podniz nije podniska.</b> Slova ne moraju da budu jedno do drugog.</li></ul>`],
    ],
  };

  // ---------- 1. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "1. Dva pokazivača", name: "Dva pokazivača", file: "two_pointers", best: true, technique: ["Two pointers", "Greedy"], title: "Uzmi slovo čim naiđe", height: 275,
    time: "O(m + n)", space: "O(1)",
    lead: "Jedan pokazivač stoji na slovu iz s koje se traži, a drugi ide kroz t. Kad se slova poklope, pomere se oba. Inače se pomera samo onaj u t.",
    pro: "Ništa se ne priprema i ništa se ne pamti; najbrže za jedan par", con: "Za svako novo s se t čita ispočetka",
    why: [["Zašto je izabrano", "Zadatak pita za jedan par, a za njega je jedan prolaz bez pripreme najkraći mogući posao."], ["Mana", "Kad je t isti za hiljade pitanja, isti tekst se čita hiljadama puta."]],
    frames({ s, t }) {
      const f = [], SEEK = "rest.iter().position(|&x| x == letter)", TAKE = "rest = &rest[skipped + 1..];";
      f.push({ i: 0, at: [], hl: ["let mut rest = t.as_bytes();"], say: `Ostatak je na početku ceo t, ${t.length} ${plural(t.length, "slovo", "slova", "slova")}. Još ništa nije nađeno.` });
      const at = []; let i = 0, told = false;
      for (const [k, c] of [...s].entries()) {
        for (; i < t.length && t[i] !== c; i++) {
          f.push({ i, k, at: [...at], miss: true, hl: [SEEK], say: told ? `Mesto ${i}: ${code(t[i])}, a traži se ${code(c)}. Dalje.` : `Traži se ${code(c)}, a na mestu ${i} je ${code(t[i])}. Preskače se, i to zauvek: ne treba ni sledećim slovima, jer ona moraju da budu još desnije.` });
          told = true;
        }
        if (i === t.length) {
          f.push({ i, k, at: [...at], answer: false, hl: ["return false;"], say: `Tekst t je potrošen, a ${code(c)} nije nađeno. Odgovor je <b>ne</b>.` });
          return f;
        }
        at.push(i);
        f.push({ i, k, at: [...at], hl: [TAKE], say: k === 0 ? `Mesto ${i} je ${code(c)}. Uzima se odmah, bez gledanja da li ih ima još, a ostatak počinje od mesta ${i + 1}.` : `Mesto ${i}: ${code(c)}, poklapa se. ${k + 1 < s.length ? `Sledeće se traži ${code(s[k + 1])}.` : "To je bilo poslednje slovo."}` });
        i++;
      }
      f.push({ i, at: [...at], answer: true, hl: ["    true\n"].map((x) => x.trimEnd()), say: s ? `Svih ${s.length} ${plural(s.length, "slovo je našlo", "slova su našla", "slova je našlo")} mesto. Odgovor je <b>da</b>${i < t.length ? `, a ${t.length - i} ${plural(t.length - i, "slovo", "slova", "slova")} na kraju t nije ni pročitano` : ""}.` : "Prazno s: petlja nije ni počela, i odgovor je <b>da</b>." });
      return f;
    },
    draw(f, { s, t }) {
      const cur = f.at.at(-1) === f.i;
      return [...pair(s, t, f.at, {
        sLook: (k) => (k === f.k ? (f.answer === false ? "compare" : cur ? "found" : "active") : k < f.at.length ? "seen" : "idle"),
        tLook: (i) => (f.at.includes(i) ? "found" : i === f.i && f.miss ? "compare" : i < f.i ? "dim" : "idle"),
      }), middle("st", 222, `pročitano slova iz t: ${Math.min(t.length, f.i + (f.miss || cur ? 1 : 0))}`), ...verdict(f, 255)];
    },
    article: [
      ["Ideja", `
        <p>Pošto najranije mesto nikad ne smeta, nema šta da se bira. Ide se kroz t sleva nadesno i uzima prvo slovo koje odgovara. ${concept("dva-pokazivaca", "Dva pokazivača")} su ovde: slovo iz s na koje se čeka, i mesto u t do kog se stiglo. Nijedan se nikad ne vraća.</p>`],
      ["Zašto je tačno", `
        <p>Posle k nađenih slova važi: mesto poslednjeg od njih je <b>najranije moguće</b> mesto na kom može da se završi prvih k slova iz s. Za k = 1 je to očigledno. Ako važi za k, onda se sledeće slovo traži u najdužem mogućem ostatku, pa je i ono na najranijem mestu. Kad se u najdužem ostatku ne nađe, nema ga ni u jednom kraćem. Slika tog dokaza je u sceni <a href="#zadatak">„Zadatak“</a>.</p>`],
      ["Zamka: isto mesto dvaput", `
        <p>Novi ostatak počinje od <code>skipped + 1</code>. Bez tog „plus jedan“ bi za ${code("aa")} isto ${code("a")} poslužilo dvaput, i ${code("a")} bi ispao dovoljan tekst t.</p>
        <p>Isečak <code>&amp;rest[skipped + 1..]</code> je ispravan i kad je nađeno poslednje slovo: početak je tada jednak dužini, a rezultat je prazan isečak, ne greška.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>, gde je m dužina s, a n dužina t: svako slovo oba teksta se pročita najviše jednom. Kad se s završi ranije, ostatak t se ne čita. <b>Memorija, O(1)</b>.</p>
        <p>U najgorem slučaju bolje ne može. Kad poslednje slovo nedostaje, odgovor „ne“ je siguran tek kad se pročita ceo t.</p>`],
      ["Kako je napisano", `
        <p>Uobičajen oblik ima petlju po t i brojač nađenih slova. Ovde je petlja po s, a preskakanje radi metoda ${concept("position", "position")}. Posao je isti, ali je njena petlja kraća: poredi sa jednim te istim slovom, pa procesor za svako mesto radi manje. U probnom merenju je na dugačkim tekstovima bila nekoliko puta brža od oblika sa brojačem.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("let-else", "let else")} vadi mesto iz <code>Option</code>, a kad ga nema, odmah završava funkciju.</li>
        <li>${concept("isecak", "Isečak")} <code>rest</code> je samo pogled u t. Skraćivanje ništa ne kopira.</li>
        <li>Isto može i u jednom redu, preko iteratora: <code>s.bytes().all(|c| t.any(|x| x == c))</code>, gde je <code>t</code> iterator koji se troši. Taj oblik stoji na stranici ${concept("podniz", "Podniz")}.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const NAME = 70, TX = (i) => 100 + i * 49, TW = 45;
  const table = {
    id: "tabela", tab: "2. Tabela sledećih", name: "Tabela sledećih pojava", file: "next_table", technique: ["Backward DP", "Direct addressing"], title: "Za svako mesto unapred: gde je sledeće a, sledeće b…", height: 425,
    time: "O(n · 26)", space: "O(n · 26)",
    lead: "Pre pitanja se za svako mesto u t zapiše gde je od njega nadesno prvo pojavljivanje svakog slova. Odgovor je zatim skakanje: jedno čitanje iz tabele za svako slovo iz s.",
    pro: "Pitanje traje O(m), ma koliko t bio dug; najbrže za mnogo pitanja", con: "26 brojeva za svako slovo iz t; za jedno pitanje je priprema čist gubitak",
    why: [["Prednost", "Posle pripreme dužina teksta t više ne utiče na vreme pitanja."], ["Mana", "Za t od 10.000 slova tabela zauzima oko jednog megabajta."]],
    frames({ s, t }) {
      const n = t.length, f = [], next = (i, c) => { const p = t.indexOf(c, i); return p < 0 ? n : p; };
      f.push({ from: n, hl: ["let mut next = vec![[n as u32; 26]; n + 1];"], say: `Poslednja kolona je „posle kraja“: tu nema nijednog slova, pa svuda piše n = ${n}, na slici crtica. Prava tabela ima svih 26 slova, a crtaju se samo ona iz s i t.` });
      for (let i = n - 1; i >= 0; i--) f.push({ from: i, set: i, hl: ["next[i] = next[i + 1];", "next[i][usize::from(t[i] - b'a')] = i as u32;"], say: i === n - 1 ? `Kolona ${i} se prepiše od kolone desno, pa se promeni jedno polje: ${code(t[i])} je baš tu, na mestu ${i}. Ide se od kraja, jer kolona desno mora već da bude gotova.` : next(i + 1, t[i]) < n ? `Kolona ${i}: ${code(t[i])} je sada najbliže na ${i}, a ne više na ${next(i + 1, t[i])}. Ostalo je isto kao desno.` : `Kolona ${i}: ${code(t[i])} se pojavljuje prvi put gledano od kraja, na mestu ${i}. Ostalo je isto kao desno.` });
      const path = []; let at = 0;
      for (const [k, c] of [...s].entries()) {
        const place = next(at, c), none = place === n;
        path.push([at, c]);
        f.push({ from: 0, path: [...path], k, at, place, ...(none ? { answer: false } : {}), hl: [none ? "return false;" : "from = place + 1;"], say: none ? `Kolona ${at}, red ${code(c)}: crtica. Od mesta ${at} nadalje tog slova nema, pa je odgovor <b>ne</b>.` : k === 0 ? `Priprema je gotova. Kreće se od mesta 0, red ${code(c)}: prvo takvo slovo je na mestu ${place}. Jedno čitanje, bez hodanja kroz t. Sledeće se traži od mesta ${place + 1}.` : `Kolona ${at}, red ${code(c)}: mesto ${place}. ${k + 1 < s.length ? `Dalje od ${place + 1}.` : ""}` });
        if (none) return f;
        at = place + 1;
      }
      f.push({ from: 0, path: [...path], k: s.length, answer: true, hl: ["        true"], say: s ? `Sva slova su nađena, uz ${s.length} ${plural(s.length, "čitanje", "čitanja", "čitanja")}. Odgovor je <b>da</b>. Za sledeće s se ista tabela koristi ponovo.` : "Prazno s ne čita tabelu. Odgovor je <b>da</b>." });
      return f;
    },
    draw(f, { s, t }) {
      const n = t.length, abc = letters(s, t), Y = (r) => 158 + r * 26, last = f.path?.at(-1);
      const m = [label("sn", 24, 34, "s"), ...[...s].map((c, k) => mark.cell("s" + k, TX(k), 14, TW, 30, c, { size: 17, state: k === f.k ? (f.answer === false ? "compare" : "active") : k < f.k ? "seen" : "idle" })),
        label("tn", 24, 92, "t"), ...[...t].map((c, i) => mark.cell("t" + i, TX(i), 72, TW, 30, c, { size: 17, state: i === f.set ? "active" : i === f.place ? "found" : "idle" })),
        ...range(n + 1).map((i) => label("ix" + i, TX(i) + TW / 2, 124, i === n ? "kraj" : i, { anchor: "middle", size: 12 })), label("od", 24, 146, "od mesta →", { size: 12 })];
      abc.forEach((c, r) => {
        m.push(label("r" + c, NAME, Y(r) + 17, c, { size: 15 }));
        for (let i = f.from; i <= n; i++) {
          const p = t.indexOf(c, i), on = last && last[0] === i && last[1] === c, was = f.path?.some(([a, b]) => a === i && b === c);
          m.push(mark.cell(`n${c}${i}`, TX(i), Y(r), TW, 23, p < 0 ? "–" : p, { size: 13, state: on ? (p < 0 ? "compare" : "found") : was ? "seen" : i === f.set && t[i] === c ? "active" : f.path && i !== last?.[0] ? "dim" : "idle" }));
        }
      });
      return [...m, ...verdict(f, 405)];
    },
    article: [
      ["Ideja", `
        <p>Dva pokazivača najviše vremena provedu preskačući slova koja ne trebaju. Pitanje „gde je prvo ${code("k")} od mesta 7 nadalje“ ne zavisi od s, nego samo od t. Mogućih pitanja je (n + 1) · 26, pa svi odgovori mogu da se zapišu unapred.</p>`],
      ["Kako se tabela puni", `
        <p>Od kraja ka početku. Od mesta i nadalje se sve vidi isto kao od mesta i + 1, osim što je na samom i još jedno slovo. Zato je nova kolona kopija one desno, sa jednim promenjenim poljem. To je ${concept("dp-unazad", "punjenje unazad")}: svako stanje se dobija iz onog posle njega.</p>`],
      ["Zašto je tačno", `
        <p>Tabela daje baš ono mesto koje bi našao pohlepni prolaz, najranije od zadatog. Razlika je samo u tome što se do njega ne hoda. Dokaz da je najranije mesto dobro je zato isti kao kod <a href="#dva_pokazivaca">prvog rešenja</a>.</p>`],
      ["Zamka: kolona posle kraja", `
        <p>Kolona ima n + 1, a ne n. Kad je nađeno slovo na poslednjem mestu, sledeće se traži od mesta n, i ta kolona mora da postoji. Vrednost n u polju znači „nema ga“. Može da posluži baš zato što to nikad nije pravo mesto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(26 · n)</b> za pripremu i O(m) za svako pitanje. Za t od 10.000 slova je to 260.000 upisa pre prvog odgovora. <b>Memorija, O(26 · n)</b>: 104 bajta po mestu, ukupno oko 1 MB.</p>
        <p>Mesta u ovom zadatku staju i u 16 bita, pa bi tabela mogla da bude upola manja. Ostavljen je <code>u32</code>, da duži t ne bi tiho dao pogrešan odgovor.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>next[i] = next[i + 1]</code> kopira ceo red, jer je <code>[u32; 26]</code> niz stalne dužine i kopira se kao običan broj.</li>
        <li>Redovi stoje jedan za drugim u memoriji, pa je cela tabela jedan ${concept("vec", "Vec")}, a ne 10.000 malih.</li>
        <li>Ako se u s javi znak van a–z, <code>letter - b'a'</code> bi izašao iz tabele i prekinuo program. Zadatak garantuje da takvih nema.</li></ul>`],
    ],
  };

  // ---------- 3. spiskovi mesta ----------
  const places = {
    id: "spiskovi", tab: "3. Spiskovi mesta", name: "Spiskovi mesta", file: "positions", technique: ["Inverted index", "Binary search"], title: "Za svako slovo spisak mesta, pa polovljenje", height: 425,
    time: "O(n + m log n)", space: "O(n)",
    lead: "Za svako slovo se zapiše na kojim mestima stoji. Spiskovi su uređeni, pa se prvo mesto koje nije pre traženog nalazi polovljenjem.",
    pro: "Priprema je jedan prolaz, i zapisuje se jedan broj po slovu, bez obzira na veličinu azbuke", con: "Svako slovo iz s traži polovljenje, pa je pitanje sporije nego iz tabele",
    why: [["Prednost", "Memorija ne zavisi od broja različitih slova. Kad umesto slova stoje reči ili vrste događaja, tabela otpada, a ovo ostaje."], ["Mana", "Kad je azbuka mala a pitanja mnogo, tabela odgovara brže."]],
    frames({ s, t }) {
      const f = [], total = t.length;
      f.push({ made: 0, hl: ["let mut places = [const { Vec::new() }; 26];"], say: "Svako slovo dobija svoj spisak mesta, za početak prazan. Crtaju se samo slova iz s i t." });
      range(total).forEach((i) => f.push({ made: i + 1, set: i, hl: ["places[usize::from(letter - b'a')].push(i as u32);"], say: i === 0 ? `Mesto 0 je ${code(t[0])}, pa se 0 dopisuje na kraj tog spiska.` : `Mesto ${i} ide u spisak slova ${code(t[i])}.${i === total - 1 ? " Pošto se t čita sleva, svi spiskovi su već uređeni." : ""}` }));
      let from = 0; const used = [];
      for (const [k, c] of [...s].entries()) {
        const all = range(total).filter((i) => t[i] === c), skip = all.filter((p) => p < from).length, place = all[skip];
        if (place == null) {
          f.push({ made: total, k, key: c, from, skip, used: [...used], answer: false, hl: ["return false;"], say: `Spisak slova ${code(c)} ${all.length ? `ima samo mesta pre ${from}` : "je prazan"}, pa granica pada iza njegovog kraja. Odgovor je <b>ne</b>.` });
          return f;
        }
        used.push(place);
        f.push({ made: total, k, key: c, from, skip, place, used: [...used], hl: ["list.partition_point(|&place| place < from);", "from = place + 1;"], say: k === 0 ? `Pitanje kreće. Traži se ${code(c)} od mesta 0: u spisku [${list(all)}] je to prvi broj, ${place}.` : `Traži se ${code(c)} od mesta ${from}. U spisku [${list(all)}] ${skip ? `${plural(skip, "otpada", "otpadaju", "otpada")} ${skip} s početka` : "ne otpada nijedan"}, i prvi dobar je ${place}.` });
        from = place + 1;
      }
      f.push({ made: total, k: s.length, used: [...used], answer: true, hl: ["        true"], say: s ? `Za svako slovo je nađeno mesto: ${list(used)}. Odgovor je <b>da</b>. Spiskovi ostaju za sledeće s.` : "Prazno s ne traži ništa. Odgovor je <b>da</b>." });
      return f;
    },
    draw(f, { s, t }) {
      const n = t.length, abc = letters(s, t), Y = (r) => 158 + r * 28;
      const m = [label("sn", 24, 34, "s"), ...[...s].map((c, k) => mark.cell("s" + k, TX(k), 14, TW, 30, c, { size: 17, state: k === f.k ? (f.answer === false ? "compare" : "active") : k < f.k ? "seen" : "idle" })),
        label("tn", 24, 92, "t"), ...[...t].map((c, i) => mark.cell("t" + i, TX(i), 72, TW, 30, c, { size: 17, state: i === f.set ? "active" : i === f.place ? "found" : f.used?.includes(i) ? "seen" : f.from > i ? "dim" : "idle" })),
        ...range(n).map((i) => label("ix" + i, TX(i) + TW / 2, 124, i, { anchor: "middle", size: 12 }))];
      abc.forEach((c, r) => {
        m.push(label("r" + c, NAME, Y(r) + 17, c, { size: 15 }));
        range(n).filter((i) => i < f.made && t[i] === c).forEach((i, j) => m.push(mark.cell("p" + i, TX(j), Y(r), TW, 24, i, { size: 13, state: i === f.set ? "active" : i === f.place ? "found" : f.key == null ? "idle" : c !== f.key ? "idle" : j < f.skip ? "dim" : "compare" })));
      });
      return [...m, ...(f.key ? [label("fr", W - 24, 34, `traži se ${f.key}, od mesta ${f.from}`, { anchor: "end" })] : []), ...verdict(f, 405)];
    },
    article: [
      ["Ideja", `
        <p>Tabela za svako mesto pamti sva slova, pa isti broj stoji upisan u mnogo kolona. Spisak ga pamti jednom. To je ${concept("invertovani-indeks", "invertovani indeks")}: umesto „šta stoji na mestu 5“ odgovara na „gde sve stoji a“.</p>`],
      ["Kako se nalazi sledeće mesto", `
        <p>Traži se prvi broj u spisku koji nije manji od <code>from</code>. Spisak je uređen, pa su svi manji na početku, i granicu nalazi ${concept("partition-point", "partition_point")}, dakle ${concept("binarna-pretraga", "binarna pretraga")}. Ako je granica na samom kraju, takvog slova više nema.</p>`],
      ["Zašto je tačno", `
        <p>Prvi broj koji nije manji od <code>from</code> je najranije slobodno mesto tog slova. To je isti pohlepni izbor kao u ostala dva rešenja, samo je drugi način da se do njega dođe.</p>`],
      ["Kada se isplati", `
        <p>Za jedno pitanje ne: i priprema mora da pročita ceo t, a pored toga i upisuje. Kad pitanja ima mnogo, priprema se podeli na sva. Od tabele je sporije po pitanju, a zauzima mnogo manje: oko 40 KB prema 1 MB za t od 10.000 slova.</p>
        <p>Pravi razlog da se izabere je velika „azbuka“. U dnevniku sa hiljadama vrsta događaja tabela bi imala hiljade kolona po redu. Spiskovi i tada zauzimaju jedan broj po događaju, a niz od 26 spiskova zameni ${concept("hashmap", "HashMap")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + m log n)</b>: jedan prolaz za pripremu, pa za svako slovo iz s jedno polovljenje. Kad su slova ravnomerno raspoređena, spisak od 10.000 / 26 ≈ 385 mesta traži oko devet poređenja. <b>Memorija, O(n)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>[const { Vec::new() }; 26]</code> pravi 26 praznih spiskova. Bez reči ${concept("const", "const")} se ne bi prevelo, jer <code>Vec</code> ne može da se kopira 26 puta.</li>
        <li>${concept("get", "get")} vraća <code>None</code> kad je granica iza kraja, pa poseban uslov nije potreban.</li>
        <li><code>from</code> dobija tip <code>u32</code> iz poređenja sa brojevima u spisku.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 392, title: "Is Subsequence", difficulty: "Lako", url: "https://leetcode.com/problems/is-subsequence/",
    meta: {
      date: "2026-12-30",
      card: "slican-tekst",
      summary: "Da li se kraći tekst dobija brisanjem slova iz dužeg, bez menjanja redosleda.",
      topics: ["Strings", "Subsequence and subarray"],
      techniques: ["Backward DP", "Binary search", "Direct addressing", "Greedy", "Inverted index", "Two pointers"],
      structures: ["Array", "Matrix", "String", "Vec"],
      rust: ["as_bytes", "const", "enumerate", "get", "let else", "partition_point", "position", "rev", "Slice"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 12 }, { id: "t", label: "t", size: 20 }],
      presets: [
        { label: "Više mesta za isto slovo", values: { s: "atika", t: "matematika" } },
        { label: "LeetCode 1", values: { s: "abc", t: "ahbgdc" } },
        { label: "LeetCode 2: slova nema", values: { s: "axc", t: "ahbgdc" } },
        { label: "Sva slova su tu, red nije", values: { s: "lok", t: "kolo" } },
        { label: "Isto slovo dvaput", values: { s: "aa", t: "lav" } },
        { label: "Prazno s", values: { s: "", t: "abc" } },
      ],
      parse(q) {
        const s = q.s.trim(), t = q.t.trim();
        if (/[^a-z]/.test(s + t)) throw new Error("Slova su samo mala engleska, a–z, bez razmaka.");
        if (s.length > MAX_S || t.length > MAX_T) throw new Error(`Za prikaz: s do ${MAX_S}, a t do ${MAX_T} slova.`);
        if (letters(s, t).length > MAX_ABC) throw new Error(`Za prikaz: u oba teksta zajedno najviše ${MAX_ABC} različitih slova.`);
        return { s, t };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), abc = 1 + pick(MAX_ABC), word = (n) => range(n).map(() => String.fromCharCode(97 + pick(abc))).join("");
        const t = word(pick(MAX_T + 1));
        // u pola slučajeva se s dobija brisanjem, da odgovor „da“ ne bude redak
        const s = pick(2) ? word(pick(MAX_S + 1)) : [...t].filter(() => pick(2)).slice(0, MAX_S).join("");
        return { s, t };
      },
      /** Nezavisno od scena: s kao obrazac u kom između slova sme da stoji bilo šta. */
      valid: ({ s, t }, ans) => ans === new RegExp([...s].join(".*")).test(t),
    },
    scenes: [task, pointers, table, places],
    compare: {
      nLabel: "dužina teksta t",
      layouts: [["spread", "slova iz celog t"], ["early", "slova s početka"], ["missing", "poslednjeg nema"], ["many", "1.000 pitanja"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. s ima n / 10 slova, najmanje 3 i najviše 100, a svaki poziv dobija druge tekstove. Prva tri rasporeda mere jedan poziv, zajedno sa oslobađanjem ulaza. „1.000 pitanja“ je ukupno vreme za 1.000 različitih s nad istim t: jedna priprema i svi odgovori. Polovina tih odgovora je „ne“.",
      verdictTitle: "Izabrano: dva pokazivača",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, ME = "two_pointers", a = at("spread", N), e = at("early", N), z = at("missing", N), m = at("many", N);
        const names = { two_pointers: "dva pokazivača", next_table: "tabela", positions: "spiskovi" };
        const best = (r) => Object.keys(names).sort((p, q) => r[p] - r[q])[0];
        const wins = (k) => bench.questions.find((r) => r[k] < r[ME])?.n;
        return `<p>Za jedan par tekstova, a to zadatak i traži, jedan prolaz nema premca. Za t od ${num(N)} slova: ${t(a[ME])} kad su slova iz celog teksta, ${t(e[ME])} kad su sva pri početku i ${t(z[ME])} kad poslednjeg nema.</p>
        <ul><li><b>Zašto ne tabela:</b> ${t(a.next_table)} za jedan poziv, ${x(a.next_table, a[ME])} puta duže. Skoro sve je priprema.</li>
        <li><b>Zašto ne spiskovi:</b> ${t(a.positions)}, ${x(a.positions, a[ME])} puta duže, iz istog razloga.</li>
        <li><b>Gde izabrano gubi: mnogo pitanja nad istim t.</b> Za 1.000 pitanja ukupno ${t(m[ME])}, a tabela ${t(m.next_table)}, ${x(m[ME], m.next_table)} puta brže. Spiskovi su između: ${t(m.positions)}.</li></ul>
        <table><thead><tr><th>pitanja nad istim t od ${num(N)} slova</th>${Object.values(names).map((v) => `<th>${v}</th>`).join("")}<th>najbrže</th></tr></thead><tbody>
        ${bench.questions.map((r) => `<tr><td>${num(r.n)}</td>${Object.keys(names).map((k) => `<td>${t(r[k])}</td>`).join("")}<td>${names[best(r)]}</td></tr>`).join("")}</tbody></table>
        <p>Od merenih brojeva pitanja, spiskovi prvi put pretiču izabrano kod ${num(wins("positions"))}, a tabela kod ${num(wins("next_table"))}. Za dodatno pitanje iz zadatka je zato odgovor tabela, dok azbuka ima 26 slova i dok jedan megabajt nije problem.</p>`;
      },
      article: [
        ["Isti izbor, tri načina da se nađe", `
          <p>Sva tri rešenja nalaze ista mesta, najranija. Razlikuju se samo po tome kako odgovaraju na pitanje „gde je sledeće ovo slovo“:</p>
          <table><thead><tr><th>rešenje</th><th>priprema</th><th>jedno pitanje</th><th>memorija za n = 10.000</th></tr></thead><tbody>
          <tr><td>dva pokazivača</td><td>nema</td><td>O(m + n), hodanje</td><td>ništa</td></tr>
          <tr><td>tabela</td><td>O(26 · n)</td><td>O(m), čitanje</td><td>oko 1 MB</td></tr>
          <tr><td>spiskovi</td><td>O(n)</td><td>O(m log n), polovljenje</td><td>oko 40 KB, uz rezervu do dvaput više</td></tr></tbody></table>`],
        ["Kad pitanja ima mnogo, a tekst t se menja", `
          <p>Priprema vredi samo dok t miruje. Dopisivanje na kraj spiskovi podnose lako: novo mesto je veće od svih, pa ide na kraj svog spiska. Tabela to ne može, jer se novo slovo vidi iz svih ranijih kolona.</p>
          <p>Obrnut slučaj je jedan s i mnogo raznih t, na primer pretraga po spisku naziva dok korisnik kuca. Tu nema šta da se priprema, i dva pokazivača su pravi oblik.</p>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0115_distinct_subsequences", "115. Distinct Subsequences")} pita <b>na koliko načina</b>. Tada najraniji izbor nije dovoljan, jer se broje svi rasporedi, pa je potrebno dinamičko programiranje.</li>
          <li>${problem("0187_repeated_dna_sequences", "187. Repeated DNA Sequences")} traži delove koji su <b>neprekidni</b>. Preskakanje nije dozvoljeno, pa radi prozor stalne dužine.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Najduži zajednički podniz.</b> s je podniz od t kad je njihov najduži zajednički podniz dug koliko s. Tačno je, ali računa O(m · n) polja da bi odgovorio na lakše pitanje.</li>
          <li><b>Rekurzija</b> koja briše prvo slovo iz t, ili iz oba. Isti prolaz, samo što se dubina vezuje za dužinu t.</li>
          <li><b>Metoda <code>find</code> umesto <code>position</code>.</b> ${concept("str-find", "str::find")} za jedan znak pregleda više bajtova odjednom. Pokretanje tog postupka košta, pa se isplati tek kad je slovo daleko. U merenju je zato bila sporija kad su slova česta, a brža kad poslednjeg slova nema u dugačkom t. To je varijanta istog rešenja, a ne novo.</li>
          <li><b>Svi podnizovi od t u heš skupu.</b> Ima ih do 2ⁿ, pa ne dolazi u obzir.</li></ul>`],
      ],
    },
  });
})();
