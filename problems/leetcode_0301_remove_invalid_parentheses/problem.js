// Remove Invalid Parentheses: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const MAX_N = 8;
  const brackets = (n) => `${n} ${plural(n, "zagrada", "zagrade", "zagrada")}`;
  const texts = (n) => `${n} ${plural(n, "tekst", "teksta", "tekstova")}`;
  const ways = (n) => `${n} ${plural(n, "način", "načina", "načina")}`;

  // ---------- račun ----------
  const isBracket = (c) => c === "(" || c === ")";
  const valid = (t) => { let open = 0; for (const c of t) { if (c === "(") open++; if (c === ")" && --open < 0) return false; } return open === 0; };
  /** Koliko je zagrada `(` i `)` bez para, i gde se koji višak pokazao. */
  function excess(s) {
    let open = 0; const right = [];
    [...s].forEach((c, i) => { if (c === "(") open++; else if (c === ")") { if (open) open--; else right.push(i); } });
    return { left: open, right };
  }
  const without = (s, gone) => [...s].filter((_, i) => !gone.includes(i)).join("");
  /** Skupovi mesta čijim brisanjem nestaje višak `close`; isti red kao u two_sides.rs. */
  function removals(s, open, close, step) {
    let sets = [[]], balance = 0;
    [...s].forEach((c, i) => {
      if (c === open) balance++;
      else if (c === close && balance) balance--;
      else if (c === close) {
        sets = sets.flatMap((r) => { const last = r.at(-1) ?? -1; return range(last + 1, i + 1).filter((j) => s[j] === close && (s[j - 1] !== close || j - 1 === last)).map((j) => [...r, j]); });
        step?.(i, sets);
      }
    });
    return sets;
  }
  const mirror = (s) => [...s].reverse().join("");
  const flip = (sets, n) => sets.map((r) => r.map((i) => n - 1 - i).sort((a, b) => a - b));
  const sides = (s) => ({ closing: removals(s, "(", ")"), opening: flip(removals(mirror(s), ")", "("), s.length) });
  const answers = (s) => { const { closing, opening } = sides(s); return closing.flatMap((a) => opening.map((b) => without(s, [...a, ...b]))); };
  const listed = (a) => `[${a.map((t) => `"${LC.esc(t)}"`).join(", ")}]`;
  const places = (r) => r.join(", ");

  // ---------- crtanje ----------
  const C = W / 2, STEP = 64, CW = 54;
  const middle = (key, y, t, o = {}) => mark.text(key, C, y, t, { cls: "label", size: 15, anchor: "middle", ...o });
  const X = (i, n) => C - (n * STEP - (STEP - CW)) / 2 + i * STEP;
  /** Znakovi na stalnim mestima, sa rednim brojem ispod. */
  const row = (s, y, look) => [...s].flatMap((c, i) => [mark.cell("c" + i, X(i, s.length), y, CW, 42, c, { size: 21, state: look(i, c) }), mark.text("i" + i, X(i, s.length) + CW / 2, y + 58, i, { cls: "label", size: 12, anchor: "middle" })]);
  /** Rešetka tekstova, najviše 35; `look` daje stanje. */
  function grid(key, list, y, look, cols = 7, w = 98) {
    const top = list.length > 35 ? 34 : list.length, k = Math.min(cols, Math.max(1, list.length)), x0 = C - (k * (w + 6) - 6) / 2;
    const at = (i) => [x0 + (i % cols) * (w + 6), y + Math.floor(i / cols) * 40];
    return [...list.slice(0, top).map((t, i) => mark.cell(key + i, ...at(i), w, 32, t || "prazan", { size: t ? 15 : 13, state: look(t, i) })),
      ...(list.length > top ? [mark.cell(key + "more", ...at(top), w, 32, `još ${list.length - top}`, { size: 13, state: "dim" })] : [])];
  }
  const foundRow = (list, y, fresh) => [middle("fl", y - 10, `nađeno: ${list.length}`), ...grid("f", list, y, (_, i) => (fresh && i === list.length - 1 ? "found" : "seen"), 6, 108)];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koje zagrade nemaju par", height: 330,
    lead: `Dat je tekst sa zagradama ${code("(")} i ${code(")")} i malim slovima. Obriši <b>najmanji mogući broj</b> zagrada tako da ostale budu ispravno uparene, i vrati <b>sve različite</b> tekstove koji tako mogu da nastanu.`,
    frames({ s }) {
      const f = [], e = excess(s), total = e.left + e.right.length, out = answers(s), { closing, opening } = sides(s), n = s.length;
      f.push({ t: "ulaz", say: `Tekst je ${code(s)}. Slova ostaju gde jesu, a brisati se smeju samo zagrade.` });
      const heights = []; let h = 0;
      for (const c of s) { h += c === "(" ? 1 : c === ")" ? -1 : 0; heights.push(h); if (h < 0) h = 0; }
      f.push({ t: "koliko je zagrada otvoreno", heights, say: `Čita se sleva, i broji koliko je zagrada otvoreno. ${e.right.length ? `Kad ${code(")")} spusti broj ispod nule, ona nema šta da zatvori. To se ovde desi na ${plural(e.right.length, "mestu", "mestima", "mestima")} ${places(e.right)}, i brojanje se odatle nastavlja od nule.` : "Nijednom se ne spusti ispod nule, pa svaka zatvorena ima svoj par."} ${e.left ? `Na kraju je ostalo otvoreno: ${e.left}.` : "Na kraju nijedna nije ostala otvorena."}` });
      f.push({ t: `višak: ${e.right.length} × ")" i ${e.left} × "("`, heights, counted: true, say: total ? `Zato mora da se obriše bar ${brackets(total)}: ${e.right.length} ${code(")")} i ${e.left} ${code("(")}. Manje nije dovoljno, jer jedno brisanje popravlja najviše jedan višak. Da je toliko i dovoljno, pokazuju rešenja.` : "Viška nema, pa se ništa ne briše i odgovor je sam ulaz." });
      const naive = closing.map((r) => [...r, ...opening[0]]);
      if (naive.length > 1) naive.slice(0, 2).forEach((gone, k) => f.push({ t: `bez mesta ${places([...gone].sort((a, b) => a - b))}: ${without(s, gone) || "prazan tekst"}`, gone, say: k === 0 ? `Prva zamka: ne mora da se obriše baš ona zagrada na kojoj se višak pokazao. Može i neka ranija ${code(")")}: bez mesta ${places([...gone].sort((a, b) => a - b))} ostaje ${code(without(s, gone) || "prazan tekst")}, i to je ispravno.` : `Ovo je drugi izbor, isto sa ${brackets(total)} manje, a tekst je drugačiji: ${code(without(s, gone) || "prazan tekst")}. Zato zadatak traži sve.` }));
      const twin = e.right.find((i) => s[i - 1] === ")");
      if (twin != null) f.push({ t: `mesta ${twin - 1} i ${twin} daju isti tekst`, twin, say: `Druga zamka: na mestima ${twin - 1} i ${twin} su dve iste zagrade jedna do druge. Koja god da se obriše, ostaje isti tekst, a u odgovoru sme da bude samo jednom.` });
      f.push({ t: `odgovor: ${texts(out.length)}`, out, answer: out, say: `Odgovor: <b>${listed(out)}</b>. Redosled nije važan.` });
      return f;
    },
    draw(f, { s }) {
      const e = excess(s), m = [middle("t", 30, f.t), ...row(s, 54, (i) => (f.gone ? (f.gone.includes(i) ? "ghost" : "found") : f.twin != null ? (i === f.twin || i === f.twin - 1 ? "compare" : "idle") : f.heights && e.right.includes(i) ? "compare" : f.out ? "seen" : "idle"))];
      if (f.heights) f.heights.forEach((h, i) => m.push(mark.cell("h" + i, X(i, s.length) + 9, 128, CW - 18, 30, String(h).replace("-", "−"), { size: 15, round: true, state: h < 0 ? "compare" : f.counted && i === s.length - 1 && e.left ? "active" : "seen" })));
      if (f.out) m.push(...foundRow(f.out, 190));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>s = "()())()"    ->  "(())()", "()()()"
s = "(a)())()"   ->  "(a())()", "(a)()()"
s = ")("         ->  ""</pre>
        <p>U trećem primeru ne ostaje nijedna zagrada. Odgovor je spisak sa jednim, praznim tekstom, a ne prazan spisak.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 25 znakova.</li><li>U njemu su samo mala slova i zagrade ${code("(")} i ${code(")")}.</li><li>Zagrada je najviše 20.</li></ul>
        <p>Podskupova od 20 zagrada ima 2<sup>20</sup>, oko milion. Zato i sporija rešenja završe, ali razlika u vremenu je velika.</p>`],
      ["Koliko mora da se obriše", `
        <p>Jedan prolaz sa brojačem to kaže tačno. Svaka ${code(")")} koja dođe kad je brojač na nuli je višak. Ono što na kraju ostane otvoreno je višak zagrada ${code("(")}. Zbir ta dva broja je najmanji broj brisanja.</p>
        <p>Da li je tekst ispravan, pokriva zadatak ${problem("0020_valid_parentheses", "Valid Parentheses")}. Pošto je ovde vrsta zagrada samo jedna, stek nije potreban i dovoljan je brojač.</p>`],
      ["Tri zamke", `
        <ul><li><b>Više mesta za isti višak.</b> Briše se bilo koja dotadašnja ${code(")")}, a ne nužno poslednja.</li>
        <li><b>Ponavljanje.</b> Brisanje jedne ili druge od dve susedne iste zagrade daje isti tekst.</li>
        <li><b>Dve vrste viška.</b> Višak ${code(")")} se vidi kad se čita sleva, a višak ${code("(")} tek kad se dođe do kraja, ili kad se čita zdesna.</li></ul>`],
      ["Četiri načina", `
        <ol><li><b>Nivo po nivo:</b> obriši jednu zagradu na sve načine, pa dve, dok se ne pojavi ispravan tekst.</li>
        <li><b>Vraćanje unazad:</b> prebroji višak, pa za svaku zagradu biraj da li ostaje.</li>
        <li><b>Prvi višak:</b> briši samo onda kad se višak pojavi, prvo sleva, pa zdesna.</li>
        <li><b>Dve nezavisne strane:</b> načini za ${code(")")} i načini za ${code("(")} nađu se odvojeno, pa se spoji svaki sa svakim.</li></ol>`],
    ],
  };

  // ---------- 1. nivo po nivo ----------
  const levels = {
    id: "nivoi", tab: "1. Nivo po nivo", name: "Nivo po nivo", file: "levels", technique: ["Breadth-first search"], title: "Bez jedne zagrade, pa bez dve", height: 370,
    time: "O(n² · 2ⁿ)", space: "O(n · 2ⁿ)",
    lead: "Nivo k su svi različiti tekstovi iz kojih je obrisano tačno k zagrada. Prvi nivo u kom ima ispravnih daje odgovor: to su svi ispravni iz tog nivoa.",
    pro: "Najmanji broj brisanja ne mora unapred da se računa; prvi pogodak je sigurno najmanji", con: "Čuva i proverava ogroman broj tekstova koji nikad ne postaju ispravni",
    why: [["Prednost", "Kratko i lako za proveru: ispravnost, skup i petlja."], ["Mana", "Broj tekstova raste eksponencijalno sa viškom, a svaki je poseban String."]],
    frames({ s }) {
      const f = [], INS = "next.insert([&text[..i], &text[i + 1..]].concat());", GOOD = "let good = level.iter().filter(|text| valid(text)).cloned();";
      let level = [s], k = 0;
      f.push({ t: "nivo 0: ništa nije obrisano", list: level, k, hl: ["let mut level = HashSet::from([s]);"], say: "Prvi nivo je sam ulaz. Ako je ispravan, ništa ne treba brisati." });
      for (;;) {
        const good = level.filter(valid);
        f.push({ t: `nivo ${k}: ispravnih ${good.length} od ${level.length}`, list: level, k, checked: true, hl: good.length ? [GOOD, "return good;"] : [GOOD], say: good.length ? `${level.length === 1 ? "Tekst je ispravan" : `Ispravnih ima ${good.length} od ${level.length}`}. Ovo je prvi takav nivo, pa manje od ${brackets(k)} nije moglo da se obriše. Dalje se ne ide, jer bi sledeći nivo imao brisanje previše.` : level.length === 1 ? `Provera brojačem: ${code(level[0])} nije ispravan. Mora na sledeći nivo.` : `Od ${texts(level.length)} nijedan nije ispravan. Svi idu dalje.` });
        if (good.length) { f.push({ t: `odgovor: ${texts(good.length)}`, list: good, k, checked: true, done: true, answer: good, hl: ["let good: Vec<String> = good.collect();"], say: `Odgovor: <b>${listed(good)}</b>.` }); return f; }
        const next = []; k++;
        if (k === 1) {
          let told = false;
          [...s].forEach((c, i) => {
            if (!isBracket(c)) return;
            const t = without(s, [i]), old = next.indexOf(t);
            if (old < 0) next.push(t);
            f.push({ t: `nivo 1: bez mesta ${i}`, gone: i, list: [...next], k, hit: old < 0 ? next.length - 1 : old, dup: old >= 0, hl: [INS], say: old < 0 ? `Bez zagrade na mestu ${i}: ${code(t || "prazan tekst")}.${next.length === 1 ? " Iz jednog teksta nastane onoliko novih koliko ima zagrada." : ""}` : `Bez zagrade na mestu ${i} nastane opet ${code(t || "prazan tekst")}.${told ? "" : ` Skup ga već ima, pa ga ne dodaje.`}` });
            told ||= old >= 0;
          });
        } else {
          let made = 0;
          for (const t of level) [...t].forEach((c, i) => { if (isBracket(c)) { made++; const x = without(t, [i]); if (!next.includes(x)) next.push(x); } });
          f.push({ t: `nivo ${k}: ${made} brisanja, ${texts(next.length)}`, list: next, k, hl: ["for text in &level {", INS], say: `Iz svakog teksta prethodnog nivoa se briše još po jedna zagrada. To je ${made} ${plural(made, "brisanje", "brisanja", "brisanja")}, a ${plural(next.length, "različit je", "različita su", "različitih je")} samo ${next.length}: do istog teksta se stiže raznim redosledom.` });
        }
        level = next;
      }
    },
    draw(f, { s }) {
      return [middle("t", 30, f.t), ...row(s, 50, (i, c) => (i === f.gone ? "active" : isBracket(c) ? "idle" : "dim")),
        ...grid(`k${f.done ? "ok" : f.k}_`, f.list, 140, (t, i) => (f.checked ? (valid(t) ? "found" : "dim") : f.hit == null ? "active" : i === f.hit ? (f.dup ? "compare" : "active") : "seen"))];
    },
    article: [
      ["Ideja", `<p>Zadatak traži najmanji broj brisanja, a ${concept("pretraga-u-sirinu", "pretraga u širinu")} sama nalazi najmanji broj koraka. Stanje je tekst, a korak je brisanje jedne zagrade. Prvi ispravan tekst je na najmanjoj udaljenosti od ulaza, i na istoj udaljenosti su i svi ostali odgovori.</p>`],
      ["Zašto je tačno", `<p>Nivo k sadrži <b>svaki</b> tekst koji nastaje brisanjem k zagrada. Do njega se stigne brisanjem jedne po jedne, bilo kojim redom. Ako u nivoima pre k nije bilo ispravnih, k je najmanji broj, a svi ispravni iz tog nivoa su tačno traženi odgovor.</p>
        <p>Petlja se uvek završi: najkasnije kad nestanu sve zagrade, tekst je ispravan.</p>`],
      ["Zašto skup, a ne spisak", `<p>Tekst bez mesta 2 i 5 nastaje na dva načina: prvo 2 pa 5, ili obrnuto. Za k brisanja je tih redosleda k!. Bez skupa bi se svaki od njih dalje širio. ${concept("hashset", "HashSet")} ostavi po jedan primerak, i usput rešava i susedne iste zagrade.</p>`],
      ["Složenost", `<p><b>Vreme, O(n² · 2ⁿ)</b>: različitih tekstova ima najviše 2ⁿ, iz svakog nastaje do n novih, a svaki novi se kopira i heširа u O(n). <b>Dodatna memorija, O(n · 2ⁿ)</b>: dva susedna nivoa. Izbora 10 od 20 zagrada ima 184.756, ali se mnogi poklope: različitih tekstova od 10 zagrada, bez slova, ima najviše 2<sup>10</sup> = 1.024.</p>`],
      ["Šta se uzalud radi", `<p>Kad se zna da višak čine jedna ${code("(")} i jedna ${code(")")}, brisanje dve ${code("(")} nema smisla. Ovo rešenje to ne zna, pa pravi i takve tekstove. Sledeće prvo prebroji višak.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("[&text[..i], &text[i + 1..]].concat()")} pravi nov ${code("String")} od dva isečka, sa jednim zauzimanjem memorije. Vidi ${concept("join-i-concat", "concat")}. Isecanje po bajtovima je bezbedno, jer su svi znakovi ASCII.</li>
        <li>Grana ${code("b')' if open == 0")} je ${concept("match-sa-uslovom", "uslov uz obrazac")}. Mora da stoji pre obične ${code("b')'")}, inače se do nje nikad ne bi stiglo.</li>
        <li>Redosled u skupu je slučajan, pa je i redosled odgovora svaki put drugačiji. Zadatak to dozvoljava, a testovi zato porede uređene spiskove.</li></ul>`],
    ],
  };

  // ---------- 2. vraćanje unazad ----------
  const choose = {
    id: "vracanje", tab: "2. Vraćanje unazad", name: "Vraćanje unazad", file: "keep_or_skip", technique: ["Backtracking"], title: "Za svaku zagradu: briši ili ostavi", height: 330,
    time: "O(2ⁿ + n · K)", space: "O(n)",
    lead: `Prvo se prebroji koliko ${code("(")} i koliko ${code(")")} mora da se obriše. Zatim se tekst čita jednom, i za svaku zagradu se probaju obe mogućnosti, dok ima šta da se briše. K je broj odgovora.`,
    pro: "Tačno se zna koliko se briše, pa nema suvišnih nivoa i nema skupa", con: "Neke grane se tek na kraju pokažu kao pogrešne",
    why: [["Prednost", "Skoro nikakva dodatna memorija, a za vrlo kratke tekstove je najbrže."], ["Mana", "Ulazi i u grane iz kojih nema odgovora, i to se vidi kako tekst raste."]],
    frames({ s }) {
      const f = [], out = [], e = excess(s), n = s.length, look = Array(n).fill("idle"), told = {};
      const once = (k, a, b = "") => { const t = told[k] ? b : a; told[k] = true; return t; };
      const snap = (o) => f.push({ look: [...look], out: [...out], ...o });
      snap({ t: "prebrojavanje viška", open: 0, left: e.left, right: e.right.length, hl: ["search.choose(0, 0, left, right, false);"], say: `Višak je ${e.right.length} ${code(")")} i ${e.left} ${code("(")}. Baš toliko mora da se obriše, ni više ni manje.` });
      const text = () => [...s].filter((_, i) => look[i] !== "ghost").join("");
      const go = (at, open, left, right, skipped) => {
        if (at === n) {
          if (open + left + right === 0) { const old = [...look]; out.push(text()); look.fill("found"); old.forEach((v, i) => { if (v === "ghost") look[i] = "ghost"; }); snap({ t: "nađen odgovor", open, left, right, fresh: true, hl: ["if open + left + right == 0 {", "self.found.push(self.kept.clone());"], say: `Kraj teksta, sve je obrisano i ništa nije ostalo otvoreno: ${code(text() || "prazan tekst")} ide u odgovor.` }); old.forEach((v, i) => (look[i] = v)); }
          else snap({ t: "kraj, a višak je ostao", open, left, right, dead: true, hl: ["if open + left + right == 0 {"], say: `Kraj teksta, a ${left + right ? `još ${left + right} ${plural(left + right, "zagrada nije obrisana", "zagrade nisu obrisane", "zagrada nije obrisano")}` : `${open} je ostalo otvoreno`}. ${once("end", "Ova grana ne daje odgovor, i vraća se na poslednji izbor.", "Nije odgovor.")}` });
          return;
        }
        const c = s[at], same = at > 0 && s[at - 1] === c, can = (skipped || !same) && ((c === "(" && left > 0) || (c === ")" && right > 0));
        if (can) {
          look[at] = "ghost";
          snap({ t: `mesto ${at}: briše se`, open, left: left - (c === "("), right: right - (c === ")"), at, hl: [c === "(" ? "self.choose(at + 1, open, left - 1, right, true);" : "self.choose(at + 1, open, left, right - 1, true);"], say: `Mesto ${at}, ${code(c)}: ${once("skip", "prvo se proba bez nje. Brojač potrebnih brisanja se smanji za jedan.", "obrisana.")}` });
          go(at + 1, open, left - (c === "("), right - (c === ")"), true);
        }
        if (c === ")" && open === 0) { look[at] = "compare"; snap({ t: `mesto ${at}: nema šta da zatvori`, open, left, right, at, hl: ["b')' if open == 0 => return,"], say: `Mesto ${at}: ${code(")")} ne može da ostane, jer nijedna nije otvorena. ${once("shut", "Zato grana ovde prestaje.", "Nazad.")}` }); look[at] = "idle"; return; }
        look[at] = "seen";
        const o = open + (c === "(") - (c === ")");
        if (can) snap({ t: `mesto ${at}: ostaje`, open: o, left, right, at, hl: ["self.choose(at + 1, open, left, right, false);"], say: `Mesto ${at}, ${code(c)}: ${once("keep", "sada druga mogućnost, da ostane. Broj potrebnih brisanja je opet kakav je bio.", "ostaje.")}` });
        else if (isBracket(c) && same && !skipped && !told.same && (c === "(" ? left : right)) snap({ t: `mesto ${at}: ne sme da se briše`, open: o, left, right, at, hl: ["if skipped || !same {"], say: `Mesto ${at}: ista takva zagrada pre nje je ostala. ${once("same", "Brisanje ove dalo bi isti tekst kao brisanje one ranije, a to je već probano.")}` });
        go(at + 1, o, left, right, false);
        look[at] = "idle";
      };
      go(0, 0, e.left, e.right.length, false);
      look.fill("seen");
      f.push({ look: [...look], out, t: "sve grane su obiđene", open: 0, left: e.left, right: e.right.length, done: true, answer: [...out], hl: ["search.found"], say: `Odgovor: <b>${listed(out)}</b>. Nijedan se nije ponovio, pa skup nije ni bio potreban.` });
      return f;
    },
    draw(f, { s }) {
      const counters = [["otvoreno", f.open], ['još "("', f.left], ['još ")"', f.right]];
      return [middle("t", 30, f.t), ...row(s, 50, (i) => f.look[i]),
        ...counters.flatMap(([t, v], i) => [mark.text("ct" + i, 226 + i * 140, 152, t, { cls: "label", size: 14, anchor: "end" }), mark.cell("cv" + i, 236 + i * 140, 132, 40, 30, v, { size: 16, state: f.dead && v ? "compare" : v ? "active" : "seen" })]),
        ...foundRow(f.out, 215, f.fresh)];
    },
    article: [
      ["Ideja", `<p>Za svaku zagradu postoje samo dve mogućnosti: briše se ili ostaje. Bez ikakvog ograničenja to je 2ⁿ grana. Ali pošto se višak zna unapred, brisanje je dozvoljeno samo dok ga ima, i to za svaku vrstu zagrada posebno. To je ${concept("vracanje-unazad", "vraćanje unazad")} sa dva brojača.</p>`],
      ["Kada grana prestaje", `<ul><li>${code(")")} dolazi kad ništa nije otvoreno, a ne sme više da se obriše. Od početka do tu je tekst već pogrešan, i ništa kasnije ga ne popravlja.</li>
        <li>Kraj teksta, a neki brojač nije nula: obrisano je premalo ili je nešto ostalo otvoreno.</li></ul>
        <p>Prvi slučaj se otkrije odmah, a drugi tek na kraju. Takve kasno otkrivene grane su glavni trošak.</p>`],
      ["Kako se izbegava ponavljanje", `<p>U nizu istih zagrada, recimo ${code(")))")}, važno je samo <b>koliko</b> ih je obrisano. Zato je dogovor da se brišu uvek prve. Posle prve koja ostane, ostale iz tog niza moraju da ostanu. To je isto pravilo kao ${concept("preskakanje-duplikata", "preskakanje duplikata")} kod kombinacija, samo što je ovde niz istih već jedan do drugog, bez sortiranja.</p>`],
      ["Zašto se nijedan tekst ne ponovi", `<p>Svaki višak ${code(")")} nestaje najkasnije na mestu gde se višak poslednji put pokazao, a svaki višak ${code("(")} iza njega. U levom delu se zato brišu samo ${code(")")}, a u desnom samo ${code("(")}. Sve ostalo miruje i odvaja nizove istih zagrada, pa se iz odgovora može pročitati koliko je obrisano iz svakog niza.</p>`],
      ["Složenost", `<p><b>Vreme, O(2ⁿ + n · K)</b>: u najgorem slučaju po dve grane za svaku zagradu, a tekst se kopira samo za K odgovora. Stvaran broj grana je mnogo manji, jer brojači ograničavaju brisanje. <b>Dodatna memorija, O(n)</b>: jedan tekst i do n + 1 poziva. Odgovor se ni ovde ni drugde ne računa u dodatnu memoriju.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("kept")} je jedan ${code("String")} za celu pretragu. Posle povratka se poslednji znak skine sa ${concept("push-i-pop", "<code>pop</code>")}.</li>
        <li>${code("let Some(&c) = self.s.get(at) else")}: kraj teksta je slučaj kad ${code("get")} vrati ${code("None")}, pa se dužina nigde ne poredi. Vidi ${concept("let-else", "let else")}.</li>
        <li>Na početku ${code("left")} raste za svaku ${code("(")}, a ${code(")")} ga smanji ili, ako je nula, poveća ${code("right")}. Isti brojač tako na kraju već sadrži višak.</li></ul>`],
    ],
  };

  // ---------- 3. prvi višak ----------
  const first = {
    id: "prvi_visak", tab: "3. Prvi višak", name: "Prvi višak", file: "first_excess", technique: ["Backtracking"], title: "Briši tek kad mora", height: 330,
    time: "O(n² · K)", space: "O(n²)",
    lead: `Čita se sleva dok se ne pojavi ${code(")")} bez para. Tada se obriše jedna od dotadašnjih ${code(")")}, na svaki način, i čita se dalje. Kad u tom smeru više nema viška, isto se uradi zdesna za ${code("(")}.`,
    pro: "Svaka grana sigurno završi odgovorom; ništa se ne radi uzalud", con: "Za svako brisanje pravi nov tekst, a drugi deo ponavlja za svaki prvi",
    why: [["Prednost", "Vreme prati broj odgovora, a ne broj podskupova."], ["Mana", "Isti višak otvorenih se rešava iznova za svaki način na koji su obrisane zatvorene."]],
    frames({ s }) {
      const f = [], out = [], told = {};
      const once = (k, a, b = "") => { const t = told[k] ? b : a; told[k] = true; return t; };
      const str = (ids) => ids.map((i) => s[i]).join("");
      f.push({ ids: [...s].map((_, i) => i), out: [], t: "čita se sleva", hl: ["fix(s.as_bytes(), 0, 0, (b'(', b')'), &mut found);"], say: "Prvo čitanje ide sleva i traži zatvorenu zagradu bez para. Dok je nema, ništa se ne briše." });
      const fix = (ids, scan, last, open, close) => {
        const back = open === ")", dir = back ? "zdesna" : "sleva"; let b = 0;
        for (let i = scan; i < ids.length; i++) {
          const c = s[ids[i]]; b += c === open ? 1 : c === close ? -1 : 0;
          if (b >= 0) continue;
          const picks = range(last, i + 1).filter((j) => s[ids[j]] === close && (j === last || s[ids[j - 1]] !== close));
          f.push({ ids, out: [...out], back, at: i, picks, t: `${dir}: višak ${close}, ${ways(picks.length)}`, hl: ["if balance >= 0 {", "for j in last..=i {"], say: `Čita se ${dir}: ${code(close)} na mestu ${ids[i]} nema par. ${once("pick", `Do tu mora da nestane jedna ${code(close)}, a zbog istih suseda se iz svakog niza gleda samo prva.`)} ${plural(picks.length, "Kandidat je", "Kandidati su", "Kandidata je")} ${picks.length > 1 ? "na mestima" : "na mestu"} ${places(picks.map((j) => ids[j]))}.`.replace("Kandidata je na mestima", "Kandidati su na mestima") });
          for (const j of picks) {
            const shorter = ids.filter((_, k) => k !== j);
            f.push({ ids: shorter, out: [...out], back, t: `${dir}: obrisano mesto ${ids[j]}`, hl: ["let shorter = [&text[..j], &text[j + 1..]].concat();", "fix(&shorter, i, j, (open, close), found);"], say: `Bez mesta ${ids[j]} ostaje ${code(back ? mirror(str(shorter)) : str(shorter)) }. ${once("go", "Deo do viška je sada ispravan, pa se čita dalje odatle, a ne ispočetka. Ranija mesta se više ne brišu, da se isti par brisanja ne bi pojavio dvaput.")}` });
            fix(shorter, i, j, open, close);
          }
          return;
        }
        if (!back) {
          f.push({ ids: [...ids].reverse(), out: [...out], back: true, t: "okrenut tekst: čita se zdesna", hl: ["fix(&turned, 0, 0, (close, open), found);"], say: once("turn", `Sleva više nema viška. Tekst se okrene, a zagrade zamene uloge: sada ${code(")")} otvara, a ${code("(")} zatvara. Ista funkcija tako nalazi i višak otvorenih.`, "Sleva je u redu, pa se tekst opet okreće.") });
          fix([...ids].reverse(), 0, 0, ")", "(");
        } else {
          const good = [...ids].reverse(); out.push(str(good));
          f.push({ ids: good, out: [...out], hit: true, t: "ispravan u oba smera", hl: ["found.push(turned.into_iter().map(char::from).collect());"], say: `Ni zdesna više nema viška. ${code(str(good) || "prazan tekst")} je odgovor.` });
        }
      };
      fix([...s].map((_, i) => i), 0, 0, "(", ")");
      f.push({ ids: [...s].map((_, i) => i), out, done: true, answer: [...out], t: "sve grane su obiđene", hl: ["let mut found = Vec::new();"], say: `Odgovor: <b>${listed(out)}</b>. Svaka grana je dala tačno jedan.` });
      return f;
    },
    draw(f, { s }) {
      const n = f.ids.length, m = [middle("t", 30, f.t)];
      f.ids.forEach((id, i) => m.push(mark.cell("c" + id, X(i, n), 60, CW, 42, s[id], { size: 21, state: f.hit ? "found" : f.done ? "seen" : f.picks?.includes(i) ? "active" : i === f.at ? "compare" : "idle" }), mark.text("i" + id, X(i, n) + CW / 2, 118, id, { cls: "label", size: 12, anchor: "middle" })));
      if (!n) m.push(middle("empty", 88, "prazan tekst"));
      return [...m, ...foundRow(f.out, 185, f.hit)];
    },
    article: [
      ["Ideja", `<p>Vraćanje unazad odlučuje o svakoj zagradi, i kad za to nema razloga. Ovde se ne odlučuje ništa dok se višak stvarno ne pojavi. Tada se zna: među dosad pročitanim zatvorenim zagradama jedna mora da ode, i svaka od njih rešava stvar.</p>`],
      ["Zašto je svaka grana uspešna", `<p>Pre viška je brojač bio na nuli ili iznad nje, a sada je −1. Brisanje bilo koje ranije ${code(")")} podigne brojač za jedan od tog mesta nadalje, pa nigde do viška nije ispod nule. Deo do viška je time u redu, i čitanje se nastavlja. Nijedna grana ne može da zapne, pa svaka da odgovor.</p>`],
      ["Dva pravila protiv ponavljanja", `<ul><li>Od istih suseda se briše samo prva (${code("text[j - 1] != close")}).</li>
        <li>Sledeće brisanje nikad nije levo od prethodnog (${code("last")}). Bez toga bi se brisanja 1 pa 4 i 4 pa 1 računala dvaput.</li></ul>
        <p>Izuzetak ${code("j == last")} dozvoljava da se iz istog niza obriše još jedna. Na mestu ${code("last")} je posle brisanja stigao sledeći znak tog niza.</p>`],
      ["Dva smera, jedna funkcija", `<p>Višak ${code("(")} se sleva vidi tek na kraju, kad više nije jasno gde brisati. Zdesna je isti slučaj kao malopre. Zato se tekst okrene, a ${code("open")} i ${code("close")} zamene uloge. Posle drugog okretanja redosled je opet početni.</p>`],
      ["Složenost", `<p><b>Vreme, O(n² · K)</b>: do svakog od K odgovora vodi najviše n brisanja, a svako pravi nov tekst od n znakova. <b>Dodatna memorija, O(n²)</b>: na putu do odgovora istovremeno postoji do n kraćih tekstova.</p>`],
      ["Šta se ipak ponavlja", `<p>Višak otvorenih ne zavisi od toga koja je zatvorena obrisana. Ovde se on ipak rešava ponovo za svaki način iz prvog čitanja. Kad ih je levo pet, a desno šest, desni deo se rešava pet puta. Poslednje rešenje ga rešava jednom.</p>`],
      ["Detalji u Rustu", `<ul><li>Par ${code("(open, close): (u8, u8)")} se rastavlja odmah u spisku argumenata.</li>
        <li>${code("&mut Vec")} se prosleđuje kroz celu rekurziju, pa odgovori idu pravo na svoje mesto, bez spajanja spiskova.</li>
        <li>Rade se bajtovi (${concept("as-bytes", "<code>as_bytes</code>")}), jer je tekst ASCII, a pristup mestu je tada O(1).</li></ul>`],
    ],
  };

  // ---------- 4. dve strane ----------
  const two = {
    id: "dve_strane", tab: "4. Dve strane", name: "Dve nezavisne strane", file: "two_sides", best: true, technique: ["Bitmask", "Skipping duplicates"], title: "Levo se brišu samo ), desno samo (", height: 440,
    time: "O(n · K)", space: "O(K)",
    lead: `Postoji granica: pre nje se brišu samo ${code(")")}, a iza nje samo ${code("(")}. Te dve strane ne utiču jedna na drugu. Načini za svaku se nađu jednom, kao skupovi mesta, pa se svaki levi spoji sa svakim desnim.`,
    pro: "Svaka strana se rešava jednom, a tekst se piše tek za gotov odgovor", con: "Traži uvid da su strane nezavisne; mesta moraju da stanu u bitove jednog broja",
    why: [["Zašto je izabrano", "Vreme je srazmerno veličini samog odgovora, a manje od toga ne može."], ["Ključ", "Brisanje levo ne menja ništa u brojanju desno, i obrnuto."]],
    frames({ s }) {
      const f = [], n = s.length, e = excess(s), { closing, opening } = sides(s), out = [], cut = e.right.length ? e.right.at(-1) + 1 : 0, back = mirror(s);
      const NEW = "longer.push(removed | (free & free.wrapping_neg()));", HL = { sleva: "let closing = removals(open, close);", zdesna: "let opening = removals(close.reverse_bits(), open.reverse_bits());" };
      f.push({ t: "dva pitanja, odvojeno", A: null, B: null, out: [], hl: ["let (open, close) = (places(b'('), places(b')'));"], say: `Mesta svih ${code("(")} su jedan broj, a mesta svih ${code(")")} drugi: bit i kaže da li je zagrada na mestu i.` });
      f.push({ t: e.right.length ? `granica je iza mesta ${cut - 1}` : "granica je na samom početku", cut, A: null, B: null, out: [], hl: [HL.sleva], say: e.right.length ? `Poslednji višak ${code(")")} se pokazao na mestu ${cut - 1}. Sve ${code(")")} koje treba obrisati su do tu, a sve ${code("(")} koje treba obrisati su iza. ${e.left ? "" : `Desno viška nema.`}` : `Viška ${code(")")} nema, pa je ceo tekst desna strana.` });
      let A = [[]], B = [[]], told = false;
      const grow = (dir, text, open, close, side) => removals(text, open, close, (i, sets) => {
        const now = dir === "sleva" ? sets : flip(sets, n), at = dir === "sleva" ? i : n - 1 - i;
        if (side === "A") A = now; else B = now;
        f.push({ t: `${dir}: višak na mestu ${at}`, cut, at, side, A, B: side === "A" ? null : B, out: [], hl: ["let until = close & (bit | (bit - 1));", NEW], say: `Čita se ${dir}: ${code(close)} na mestu ${at} nema par. Svaki dosadašnji skup dobija još jedno mesto ${dir === "sleva" ? "levo od nje, ili baš nju" : "desno od nje, ili baš nju"}. ${told ? "" : "Od istih suseda se uzima samo prva. "}Sada ${plural(now.length, "postoji", "postoje", "postoji")} ${ways(now.length)}: ${now.map((r) => `{${places(r)}}`).join(", ")}.` });
        told = true;
      });
      grow("sleva", s, "(", ")", "A");
      if (!e.right.length) f.push({ t: "sleva: ništa se ne briše", cut, side: "A", A: [[]], B: null, out: [], hl: ["let (mut ways, mut longer) = (vec![0], Vec::new());"], say: "Levo ostaje jedan jedini način: ne obrisati ništa. To je prazan skup, broj 0." });
      grow("zdesna", back, ")", "(", "B");
      if (!e.left) f.push({ t: "zdesna: ništa se ne briše", cut, side: "B", A, B: [[]], out: [], hl: [HL.zdesna], say: "Zdesna nema viška. Jedini način je prazan skup." });
      f.push({ t: `${closing.length} · ${opening.length} = ${closing.length * opening.length}`, cut, A, B, both: true, out: [], hl: ["let mut found = Vec::with_capacity(closing.len() * opening.len());"], say: `Svaki levi način ide uz svaki desni, pa odgovora ima tačno ${closing.length} · ${opening.length} = ${closing.length * opening.length}. Broj se zna pre nego što je napisan ijedan tekst.` });
      closing.forEach((a, i) => opening.forEach((b, j) => {
        out.push(without(s, [...a, ...b]));
        f.push({ t: `odgovor ${out.length} od ${closing.length * opening.length}`, cut, A, B, i, j, gone: [...a, ...b], out: [...out], hit: true, hl: ["let mut removed = right | left.reverse_bits();", "found.push(text);"], say: `Levo {${places(a)}}, desno {${places(b)}}. ${out.length === 1 ? "Dva skupa se spoje jednom operacijom nad bitovima, a delovi između obrisanih mesta se prepišu: " : "Ostaje "}${code(out.at(-1) || "prazan tekst")}.` });
      }));
      f.push({ t: "svi parovi su spojeni", cut, A, B, out, answer: [...out], hl: ["for &right in &closing {"], say: `Odgovor: <b>${listed(out)}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const m = [middle("t", 30, f.t), ...row(s, 54, (i, c) => (f.gone ? (f.gone.includes(i) ? "ghost" : "found") : i === f.at ? "compare" : f.cut == null ? "idle" : i < f.cut ? (c === ")" && f.side !== "B" ? "active" : "idle") : c === "(" && f.side !== "A" ? "active" : "idle"))];
      if (f.cut != null) { const x = Math.min(W - 6, Math.max(6, X(f.cut, s.length) - 5)); m.push(mark.link("cut", x, 46, x, 120, { state: "compare" })); }
      const list = (key, name, sets, x, pick) => [mark.text(key + "n", x + 155, 156, name, { cls: "label", size: 14, anchor: "middle" }),
        ...(sets ?? []).map((r, i) => mark.cell(key + i, x + (i % 3) * 106, 166 + Math.floor(i / 3) * 36, 100, 30, r.length ? r.join(" ") : "ništa", { size: r.length > 4 ? 10 : 14, state: i === pick ? "found" : f.side === key ? "active" : f.both ? "active" : "seen" }))];
      return [...m, ...list("A", 'levo se briše ")"', f.A, 50, f.i), ...list("B", 'desno se briše "("', f.B, 400, f.j), ...foundRow(f.out, 300, f.hit)];
    },
    article: [
      ["Ideja", `<p>Prethodno rešenje za svaki način sa leve strane ponovo traži sve načine sa desne. A oni su uvek isti. Zato se obe strane reše jednom, a odgovori su svi parovi. Ako levo ima 5 načina, a desno 6, urađen je posao za 11, a napisano 30 tekstova.</p>`],
      ["Zašto postoji granica", `<p>Neka je p mesto gde se višak ${code(")")} pojavio poslednji put, a R njihov broj. U delu do p ima za R više ${code(")")} nego ${code("(")}, pa se bar R njih mora obrisati <b>baš tu</b>. A ukupno se briše tačno R, pa iza p nema nijedne.</p>
        <p>Čitanje zdesna daje isto za ${code("(")}: sve su iza p. Levo se dakle ne briše nijedna ${code("(")}, a desno nijedna ${code(")")}. Posle brisanja je brojač na granici tačno nula, i desna strana ne može da primeti kako je leva rešena.</p>`],
      ["Kako rastu skupovi", `<p>Kreće se od praznog skupa. Svaki višak produži sve skupove za po jedno mesto, desno od poslednjeg, a najdalje do samog viška. Dozvoljena su mesta gde počinje niz istih zagrada, i mesto odmah iza upravo obrisanog. Time se iz niza istih uvek brišu prve, i nijedan tekst se ne ponovi.</p>
        <p>Nijedan skup ne može da zapne: u nizu u kom se višak pokazao uvek ima bar jedno dozvoljeno mesto. Zato broj skupova nikad ne opada, i nema posla koji ne vodi do odgovora.</p>`],
      ["Skup mesta kao broj", `<p>Znakova je najviše 25, pa skup mesta staje u ${code("u32")}. To je ${concept("bitmaska", "bitmaska")}, i sve dobija po jednu naredbu:</p>
        <ul><li>${code("close & !(close << 1)")}: zagrade pre kojih nije ista takva, dakle počeci nizova.</li>
        <li>${code("rest & rest.wrapping_neg()")}: samo najniža jedinica, to jest sledeća zagrada sleva. Vidi ${concept("wrapping-neg", "<code>wrapping_neg</code>")}.</li>
        <li>${code("reverse_bits")}: ceo tekst zdesna. Funkcija je zato samo jedna, kao i u prethodnom rešenju, ali se ništa ne kopira.</li></ul>
        <p>Za duže tekstove trebalo bi uzeti ${code("u64")} ili ${code("u128")}. Preko 32 znaka ova verzija ne radi.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · K)</b>. K odgovora od po n znakova mora da se napiše, a to je već n · K. Traženje skupova je manje od toga: svaki skup se dobija iz prethodnog u stalnom broju koraka, a dužina mu je najviše n. <b>Dodatna memorija, O(K)</b>: dva spiska brojeva od po četiri bajta.</p>
        <p>Koliko je K? Među svim tekstovima od 20 zagrada bez slova najviše odgovora ima ${code("((()(()(()(()(()()()")}, i to 166.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("u32::MAX.checked_shr(gap).unwrap_or(0)")}: za prazan skup je ${code("gap")} 32, a obično pomeranje za 32 mesta je greška. ${code("checked_shr")} tada vrati ${code("None")}. Vidi ${concept("pomeranje-bitova", "pomeranje bitova")}.</li>
        <li>${concept("mem-swap", "<code>mem::swap</code>")} zameni stari i novi spisak, pa se ista memorija koristi za svaki višak.</li>
        <li>Broj odgovora se zna unapred, pa ${concept("with-capacity", "<code>with_capacity</code>")} zauzme spisak tačno jednom.</li>
        <li>${code("&s[from..at]")} prepisuje ceo deo između dva obrisana mesta odjednom, umesto znak po znak.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 301, title: "Remove Invalid Parentheses", difficulty: "Teško", url: "https://leetcode.com/problems/remove-invalid-parentheses/",
    meta: {
      date: "2026-12-25",
      card: "ugnjezdjenost",
      summary: "Obriši najmanji broj zagrada da ostale budu ispravno uparene, i vrati sve različite tekstove.",
      topics: ["Recursion", "Strings"],
      techniques: ["Backtracking", "Bitmask", "Breadth-first search", "Counting", "Skipping duplicates"],
      structures: ["Bitmask", "HashSet", "String", "Vec"],
      rust: ["Bit shifts", "join and concat", "let else", "match guards", "mem::swap", "push and pop", "trailing_zeros and count_ones", "with_capacity", "wrapping_neg"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 14 }],
      presets: [
        { label: "Višak sa obe strane", values: { s: "()a)(b()" } },
        { label: "LeetCode 1", values: { s: "()())()" } },
        { label: "LeetCode 2", values: { s: "(a)())()" } },
        { label: "LeetCode 3", values: { s: ")(" } },
        { label: "Iste zagrade u nizu", values: { s: "(()))a)" } },
        { label: "Samo višak otvorenih", values: { s: "((a)(b)" } },
        { label: "Već ispravno", values: { s: "(a)(b)" } },
      ],
      parse(q) {
        const s = q.s.trim().replace(/^"|"$/g, "");
        if (!/^[a-z()]+$/.test(s)) throw new Error("s: samo mala slova i zagrade ( i ), bar jedan znak.");
        if (s.length > MAX_N) throw new Error(`s: za prikaz najviše ${MAX_N} znakova; rešenja rade do 25.`);
        return { s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), letters = rnd() < 0.5 ? 0 : 0.25;
        return { s: range(0, n).map(() => (rnd() < letters ? "abc"[Math.floor(rnd() * 3)] : rnd() < 0.5 ? "(" : ")")).join("") };
      },
      /** Nezavisno od scena: svi podskupovi zagrada, a ispravnost se proverava brisanjem parova. */
      valid({ s }, ans) {
        const at = [...s].map((c, i) => (isBracket(c) ? i : -1)).filter((i) => i >= 0);
        let least = Infinity, good = new Set();
        for (const mask of range(0, 1 << at.length)) {
          const gone = at.filter((_, k) => (mask >> k) & 1), t = without(s, gone);
          let only = t.replace(/[a-z]/g, "");
          while (only.includes("()")) only = only.replace("()", "");
          if (only || gone.length > least) continue;
          if (gone.length < least) { least = gone.length; good = new Set(); }
          good.add(t);
        }
        return ans.length === good.size && ans.every((t) => good.has(t));
      },
    },
    scenes: [task, levels, choose, first, two],
    compare: {
      nLabel: "dužina teksta", race: [5, 10, 15, 20, 25],
      layouts: [["random", "slučajne zagrade"], ["few", "dve zagrade viška"], ["most", "najviše odgovora"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. „Slučajne zagrade“: svaka je otvorena ili zatvorena sa istom verovatnoćom. „Dve zagrade viška“: ispravan tekst u koji su dve ubačene. „Najviše odgovora“: tekst koji za tu dužinu ima najviše rešenja. Zagrada je najviše 20, pa je za n = 25 dodato pet slova. Oslobađanje odgovora se ne meri.",
      verdictTitle: "Izabrano: dve nezavisne strane",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { random: "slučajne zagrade", few: "dve zagrade viška", most: "najviše odgovora" }, r = at("random", 25), m = at("most", 20);
        const other = (r) => Math.min(r.levels, r.keep_or_skip, r.first_excess);
        const lost = Object.keys(kinds).flatMap((k) => bench[k].filter((r) => r.two_sides > other(r) * 1.05).map((r) => `${kinds[k]}, n = ${r.n} (${t(other(r))} prema ${t(r.two_sides)})`));
        return `<p>Najbolja složenost: posao je srazmeran veličini odgovora. Za 25 znakova sa slučajnim zagradama traje ${t(r.two_sides)}, prvi višak ${t(r.first_excess)}, a vraćanje unazad ${t(r.keep_or_skip)}.</p>
        <ul><li><b>Zašto ne prvi višak:</b> desnu stranu rešava ponovo za svaki levi način, i za svako brisanje pravi nov tekst. Kod teksta sa 166 odgovora traje ${x(m.first_excess, m.two_sides)} puta duže.</li>
        <li><b>Zašto ne vraćanje unazad:</b> ulazi i u grane koje ne daju odgovor. Za 25 slučajnih znakova traje ${x(r.keep_or_skip, r.two_sides)} puta duže, ali je za kratke tekstove sasvim dobro.</li>
        <li><b>Zašto ne nivo po nivo:</b> pravi sve tekstove sa premalo brisanja, i svaki čuva u skupu. Za 25 slučajnih znakova traje ${t(r.levels)}, ${x(r.levels, r.two_sides)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. Kod tako kratkog teksta priprema dva spiska košta više od same pretrage` : "nigde za više od 5 %"}.</li></ul>`;
      },
      article: [
        ["Od čega zavisi vreme", `
          <table><thead><tr><th>rešenje</th><th>šta se množi</th></tr></thead><tbody>
          <tr><td>nivo po nivo</td><td>svi različiti tekstovi sa najviše d brisanja, gde je d višak</td></tr>
          <tr><td>vraćanje unazad</td><td>grane, i one koje na kraju ne daju ništa</td></tr>
          <tr><td>prvi višak</td><td>odgovori, puta brisanja, puta dužina teksta</td></tr>
          <tr><td>dve strane</td><td>odgovori, puta dužina teksta</td></tr></tbody></table>
          <p>Zato je razlika najveća kad je višak veliki, a odgovora malo.</p>`],
        ["Kako su četiri rešenja povezana", `
          <p>Svako izbacuje jednu vrstu suvišnog posla iz prethodnog. Nivoi ne znaju koliko treba obrisati, a vraćanje unazad zna. Vraćanje unazad ne zna gde brisanje ima smisla, a prvi višak zna. Prvi višak ne zna da su strane nezavisne, a poslednje rešenje zna.</p>`],
        ["Šta očekivati na razgovoru za posao", `
          <p>Najčešće se traži nivo po nivo ili vraćanje unazad, a prvi višak je poznato kratko rešenje. Izabrano se najlakše objasni kao njegovo poboljšanje: iste dve strane, samo rešene odvojeno.</p>`],
        ["Kad bi bilo više vrsta zagrada", `
          <p>Sa ${code("[]")} i ${code("{}")} brojač više nije dovoljan, jer ${code("([)]")} ima svaku zagradu u paru, a nije ispravno. Tada nema ni jasne granice između dve strane. Najmanji broj brisanja se traži ${concept("dp-po-intervalima", "dinamičkim programiranjem po intervalima")}, u O(n³).</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Vraćanje unazad sa skupom odgovora</b> umesto pravila o istim susedima. Ista ideja, a svaki ponovljen tekst se napravi pa odbaci.</li>
          <li><b>Svi podskupovi zagrada redom</b>, sa proverom svakog. Isto kao nivoi, ali bez zaustavljanja na najmanjem broju. Testovi ga koriste kao proveru.</li>
          <li><b>Nivoi sa zapamćenim poslednjim mestom brisanja</b>, bez skupa. Time nestaju ponavljanja, ali i dalje se prolazi kroz sve tekstove sa premalo brisanja.</li></ul>`],
      ],
    },
  });
})();
