// Frog Jump: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 9, MAX = 2147483647;
  /** „1, 2 i 3“ ili „1, 2 ili 3“. */
  const list = (a, last = "i") => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} ${last} ${a.at(-1)}`);

  // ---------- račun ----------
  const nexts = (k) => [k - 1, k, k + 1].filter((d) => d > 0);
  /** Nezavisno od scena: širenje skupa stanja (mesto, skok). Vraća put ili null. */
  function solve(s) {
    const from = new Map([["0,0", null]]), open = [[0, 0]];
    for (const [p, k] of open) {
      if (p === s.at(-1)) { const path = []; for (let q = `${p},${k}`; q; q = from.get(q)) path.unshift(s.indexOf(+q.split(",")[0])); return path; }
      for (const d of nexts(k)) if (s.includes(p + d) && !from.has(`${p + d},${d}`)) { from.set(`${p + d},${d}`, `${p},${k}`); open.push([p + d, d]); }
    }
    return null;
  }
  /** Uvek najduži mogući skok. */
  function greedy(s) {
    const path = [0];
    for (let k = 0; ;) { const p = s[path.at(-1)], d = nexts(k).reverse().find((x) => s.includes(p + x)); if (!d) return path; path.push(s.indexOf(p + d)); k = d; }
  }
  /** Rekurzija kao u Rustu, sa zapisom svakog poziva. */
  function trace(s, memo) {
    const events = [], seen = new Set();
    let calls = 0, repeats = 0;
    const go = (path, k) => {
      const at = path.at(-1), key = `${at},${k}`, again = seen.has(key), last = at === s.length - 1;
      calls++; if (again) repeats++;
      const to = nexts(k).map((d) => [d, s.indexOf(s[at] + d)]).filter(([, j]) => j > 0);
      if (memo) to.reverse();
      seen.add(key);
      events.push({ path: [...path], k, again, last, to, calls, repeats, tried: [...seen] });
      if (last) return true;
      if (memo && again) return false;
      return to.some(([d, j]) => go([...path, j], d));
    };
    const ok = go([0], 0);
    return { events, ok, calls, repeats, states: seen.size };
  }

  // ---------- crtanje ----------
  const CW = 78, S = 70, R = 108, G = 190, RH = 22;
  const left = (n) => Math.max(56, (W - (n * CW - 8)) / 2), X = (i, n) => left(n) + i * CW, mid = (i, n) => X(i, n) + S / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const foot = (y, t, o = {}) => mark.text("foot", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  const fit = (v) => (String(v).length > 7 ? 11 : String(v).length > 4 ? 14 : 18);
  const river = (s, look, under = (i) => i) => s.flatMap((v, i) => [mark.cell("s" + i, X(i, s.length), R, S, 36, v, { size: fit(v), state: look(i) }), label("i" + i, mid(i, s.length), R + 54, under(i), { anchor: "middle", size: 12 })]);
  const hop = (a, b, n, state, key = `h${a}-${b}`) => mark.arc(key, mid(a, n), mid(b, n), R - 6, { state });
  const hops = (path, n, state) => path.slice(1).map((b, i) => hop(path[i], b, n, state));
  /** Tabela skok × kamen; polja sa skokom dužim od rednog broja kamena ne postoje. */
  function grid(n, cell) {
    const out = [label("gk", 40, G - 10, "skok", { anchor: "end", size: 13 })];
    for (let k = 0; k < n; k++) {
      out.push(label("g" + k, 40, G + k * RH + 16, k, { anchor: "end", size: 13 }));
      for (let i = k; i < n; i++) {
        if (k === 0 && i > 0) break;
        const [state, text] = cell(i, k);
        out.push(mark.cell(`g${k}-${i}`, X(i, n), G + k * RH, S, RH - 2, text ?? "", { size: 13, state }));
      }
    }
    return out;
  }
  const HG = G + MAX_N * RH + 40;
  const footY = (n) => G + n * RH + 26;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Brzina se menja najviše za jedan", height: 220,
    lead: "Žaba prelazi reku preko kamenova. Skače samo napred, i svaki skok je za jedan kraći, isti ili za jedan duži od prethodnog. Prvi mora da bude dužine 1. Može li da stane na poslednji kamen?",
    frames({ s }) {
      const n = s.length, f = [], path = solve(s), g = greedy(s), first = s[1] === 1;
      f.push({ say: `Brojevi su mesta kamenova u reci, a ispod je redni broj kamena. Žaba je na mestu 0, a cilj je mesto ${s.at(-1)}.`, foot: `kamenova: ${n}` });
      if (!first) f.push({ at: [0], say: `Prvi skok mora da bude dužine 1, a na mestu 1 nema kamena. Najbliži je na mestu ${s[1]}. Tu je kraj, šta god da je dalje.`, foot: "prvi skok mora da bude 1" });
      else {
        const d = nexts(1).filter((x) => s.includes(1 + x));
        f.push({ at: [0, 1], arcs: [[0, 1]], say: "Prvi skok mora da bude dužine 1. Zato je drugi kamen upotrebljiv samo ako je na mestu 1, i ovde jeste.", foot: "skok 1" });
        if (n > 2) f.push({ at: [1], arcs: d.map((x) => [1, s.indexOf(1 + x)]), say: `Posle skoka 1 smeju 1 ili 2 (nula bi bila stajanje u mestu), dakle do mesta 2 ili 3. ${d.length ? `Kamen postoji na mestu ${list(d.map((x) => 1 + x))}.` : "Ni na jednom nema kamena."}`, foot: "posle skoka 1: skok 1 ili 2" });
        if (g.length > 2) f.push({ at: g, arcs: g.slice(1).map((b, i) => [g[i], b]), bad: g.at(-1) !== n - 1, say: g.at(-1) === n - 1 ? `Šta ako se uvek skoči najduže što može? Ovde to uspeva: ${g.map((i) => s[i]).join(", ")}. U opštem slučaju nije sigurno, jer velika brzina ume da odvede na mesto bez nastavka.` : `Šta ako se uvek skoči najduže što može? Mesta su ${g.map((i) => s[i]).join(", ")}, i tu je kraj: poslednji skok je bio ${s[g.at(-1)] - s[g.at(-2)]}, a na dozvoljenoj daljini nema kamena. ${path ? "Put ipak postoji, pa <b>jedan izbor nije dovoljan</b>." : "To samo po sebi još ne znači da puta nema."}`, foot: "uvek najduži skok" });
      }
      f.push({ bound: true, say: `Koliko brzo žaba uopšte može da skače? Svaki skok je najviše za jedan duži od prethodnog, i svaki pređe bar na sledeći kamen. Zato <b>na kamen sa rednim brojem i ne može da se stigne skokom dužim od i</b>. Ispod kamenova sada piše ta granica.`, foot: "najduži skok do svakog kamena" });
      const gap = s.findIndex((v, i) => i && v - s[i - 1] > i);
      f.push(path ? { at: path, arcs: path.slice(1).map((b, i) => [path[i], b]), done: true, answer: true, say: `Može, na primer preko mesta ${path.map((i) => s[i]).join(", ")}. Skokovi su ${path.slice(1).map((b, i) => s[b] - s[path[i]]).join(", ")}, i susedni se razlikuju najviše za jedan. Vraća se samo ${code("true")}, bez puta.`, foot: "true" }
        : { at: gap > 0 ? [gap - 1, gap] : [n - 1], stuck: true, answer: false, say: gap > 0 ? `Ne može. Između mesta ${s[gap - 1]} i ${s[gap]} je razmak ${s[gap] - s[gap - 1]}, a do kamena broj ${gap} se skače najviše ${gap}. Preko tako velikog razmaka ne pomaže ništa što je pre njega.` : `Ne može, iako je svaki razmak sam za sebe dovoljno mali. Nijedan redosled skokova ne stiže do mesta ${s.at(-1)}.`, foot: "false" });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, state = f.done ? "found" : f.bad || f.stuck ? "compare" : "active";
      return [...river(s, (i) => (f.at?.includes(i) ? state : "idle"), (i) => (f.bound ? `≤ ${i}` : i)), ...(f.arcs ?? []).map(([a, b]) => hop(a, b, n, state)), foot(202, f.foot)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zadata su mesta kamenova, od najbližeg ka najdaljem. Žaba stoji na prvom. Ako je poslednji skok bio dužine k, sledeći sme da bude k − 1, k ili k + 1. Mora da padne tačno na kamen, i ne sme nazad.</p>
        <p>Za ${code("[0, 1, 3, 5, 6, 8, 12, 17]")} može, skokovima 1, 2, 2, 3, 4, 5. Za ${code("[0, 1, 2, 3, 4, 8, 9, 11]")} ne može: razmak od 4 do 8 je prevelik za brzinu koja se do tada stekne.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Kamenova je od 2 do 2000.</li>
        <li>Mesta su od 0 do 2<sup>31</sup> − 1, strogo rastu, i prvo je 0.</li>
        <li>Prvi skok mora da bude dužine 1. Lako se previdi: za ${code("[0, 2]")} je odgovor ${code("false")}.</li></ul>`],
      ["Zašto mesto nije dovoljno", `
        <p>U zadatku ${problem("0055", "jump_game", "zadatak", "Jump Game")} se za svako polje pamtilo samo da li se do njega stiže. Ovde to ne radi. Dva puta do istog kamena, jedan skokom 2 a drugi skokom 5, imaju različite nastavke. Stanje je zato <b>par: kamen i dužina poslednjeg skoka</b>.</p>
        <p>Par je i dovoljan. Kako se do njega došlo ne utiče ni na jedan sledeći skok.</p>`],
      ["Najduži skok do kamena i", `
        <p>Tvrdnja: na kamen sa rednim brojem i se stiže skokom od najviše i. Prvi skok je 1, a svaki sledeći je duži najviše za 1, pa je t-ti skok najviše t. Svaki skok pređe bar jedan kamen, pa je do kamena i bilo najviše i skokova. Dakle, poslednji od njih je najviše i.</p>
        <p>Iz toga slede dve korisne stvari. Mogućih parova ima najviše oko n² / 2, a za 2000 kamenova to je dva miliona. I drugo, ako je negde razmak između kamena i − 1 i kamena i <b>veći od i</b>, odgovor je odmah ${code("false")}. Skok preko tog razmaka kreće sa kamena j koji je najdalje i − 1, a odatle je dužine najviše j + 1, dakle najviše i. To je premalo.</p>`],
      ["Ogromni brojevi", `
        <p>Mesta idu skoro do granice za ${code("i32")}. <b>Razlika</b> dva mesta uvek staje, jer su oba nenegativna. <b>Zbir</b> mesta i skoka ne mora: 2.147.483.647 + 1 više ne staje, i program u razvojnoj verziji pukne.</p>
        <p>Ipak, žaba do takvih mesta ne stiže. Sa 2000 kamenova pređe najviše 1 + 2 + … + 1999 = 1.999.000. Zato je sabiranje bezbedno kad se radi samo sa <b>dostignutih</b> kamenova. Opasno je tek kad kod računa „mesto + skok“ za svaki kamen redom, i za one do kojih se ne stiže.</p>`],
    ],
  };

  // ---------- 1 i 2: rekurzija ----------
  const jumpOf = (e, s) => { const [a, b] = e.path.slice(-2); return `Skok ${e.k} sa mesta ${s[a]} na ${s[b]}.`; };
  const backTo = (e, prev, s) => (prev && e.path.length > 1 && prev.path.at(-1) !== e.path.at(-2) ? `Nazad na mesto ${s[e.path.at(-2)]}. ` : "");
  const stuck = (e, s) => `Odavde smeju skokovi ${list(nexts(e.k))}, do ${nexts(e.k).map((d) => s[e.path.at(-1)] + d).join(", ")}, a tamo nema kamena.`;

  const plain = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "plain_recursion", technique: ["Recursion", "Brute force"], title: "Probaj svaki dozvoljen skok, do kraja", height: 250,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Funkcija dobije kamen i dužinu skoka kojim se na njega stiglo. Proba svaki dozvoljen sledeći skok, i za svaki pozove samu sebe.",
    pro: "Doslovno prepisana pravila; kad prvi pokušaji uspeju, u merenju je najbrža", con: "Isti par kamena i skoka ispituje iznova, pa već za četrdesetak gustih kamenova traje predugo",
    why: [["Prednost", "Ne traži nikakvu dodatnu strukturu."], ["Mana", "Broj poziva na gustom kamenju raste oko 1,67 puta za svaki novi kamen."]],
    frames({ s }) {
      const { events, ok, calls, repeats, states } = trace(s, false), f = [], n = s.length;
      let told = false;
      events.forEach((e, i) => {
        let say, hl = ["if gap >= jump - 1 && cross(next, gap, stones) {"];
        if (i === 0) { say = `Kreće se sa mesta 0, kao da se na njega stiglo skokom 0. Tada smeju −1, 0 i 1, a napred vodi samo 1. Tako prvi skok ne traži poseban slučaj.${e.to.length ? "" : " Na mestu 1 nema kamena, pa je sve gotovo."}`; hl = ["cross(0, 0, &stones)"]; }
        else if (e.last) { say = `${backTo(e, events[i - 1], s)}${jumpOf(e, s)} To je poslednji kamen, i svi pozivi redom vraćaju ${code("true")}.`; hl = ["if at == stones.len() - 1 {"]; }
        else if (e.again) { say = `${backTo(e, events[i - 1], s)}${jumpOf(e, s)} ${told ? "I ovaj par je već ispitan." : `Na mesto ${s[e.path.at(-1)]} se skokom ${e.k} <b>već stiglo ranije</b>, drugim putem, i nije uspelo. Funkcija to ne pamti, pa ponovo ispituje sve ispod.`}`; told = true; }
        else if (!e.to.length) { say = `${backTo(e, events[i - 1], s)}${jumpOf(e, s)} ${stuck(e, s)}`; hl = ["break; // svi dalji"]; }
        else say = `${backTo(e, events[i - 1], s)}${jumpOf(e, s)} Odavde smeju ${list(nexts(e.k), "ili")}, a kamen postoji za ${list(e.to.map(([d]) => d))}.${i === 1 ? " Prvo se proba najkraći." : ""}`;
        f.push({ ...e, say, hl });
      });
      f.push({ path: ok ? events.at(-1).path : [], over: true, ok, calls, repeats, answer: ok, hl: ["pub fn can_cross"], say: `Odgovor je <b>${ok}</b>. Poziva je bilo ${calls}, a različitih parova kamena i skoka samo ${states}. ${repeats ? `Ostalo, ${repeats} ${plural(repeats, "poziv", "poziva", "poziva")}, je ponavljanje.` : "Ovde se ništa nije ponovilo, ali ulaz je mali."}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, at = f.path.at(-1), state = f.over ? "found" : f.again ? "compare" : "active";
      return [...river(s, (i) => (f.over ? (f.path.includes(i) ? "found" : "dim") : i === at ? (f.last ? "found" : state) : f.path.includes(i) ? "seen" : "idle")), ...hops(f.path, n, f.over ? "found" : "active"),
        foot(200, f.over ? String(f.ok) : f.path.length > 1 ? `skokovi: ${f.path.slice(1).map((b, i) => s[b] - s[f.path[i]]).join(", ")}` : "još nije skočila"),
        label("c", W / 2, 232, `poziva: ${f.calls}, od toga ponovljenih: ${f.repeats}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `<p>Pitanje „može li se odavde do kraja“ zavisi od dva broja: na kom je kamenu žaba i koliki je bio poslednji skok. Odgovor je potvrdan ako je to poslednji kamen, ili ako bar jedan dozvoljen skok vodi na kamen odakle može.</p>`],
      ["Prvi skok bez posebnog slučaja", `<p>Poziv ${code("cross(0, 0, …)")} se pravi da je žaba na prvi kamen stigla skokom 0. Pravilo „za jedan manje, isto ili za jedan više“ tada daje −1, 0 i 1. Svi kamenovi su strogo ispred, pa ostaje samo 1. Isti potez koriste i ostala rešenja.</p>`],
      ["Zašto je tačno", `<p>Petlja ide redom kroz kamenove ispred i računa razmak. Kad razmak pređe ${code("jump + 1")}, svi dalji su još dalje, pa se staje. Između ${code("jump - 1")} i ${code("jump + 1")} je skok dozvoljen. Tako je svaki dozvoljen niz skokova ispitan, sve dok jedan ne uspe.</p>
        <p>Rekurzija se završava, jer svaki poziv ide na kamen sa većim rednim brojem.</p>`],
      ["Kako naterati da eksplodira", `<p>Treba joj mnogo puteva, a da nijedan ne uspe. Kamenovi na 0, 1, 2, … daju puteve, jer je skoro svaki skok dozvoljen. Poslednji kamen se zatim odmakne, na n − 1 mesta od prethodnog. Taj razmak je po gornjoj granici još dozvoljen, pa ga <b>brza provera razmaka ne otkriva</b>, a žaba toliku brzinu ne stigne da postigne.</p>
        <p>Na takvom ulazu za 20 kamenova ima 10.065 poziva, za 30 oko 1,7 miliona, a za 40 tačno 280.765.599. Različitih parova je za 40 kamenova samo 193. Za 2000 kamenova program ne bi stigao da završi.</p>`],
      ["Složenost", `<p><b>Vreme, O(2ⁿ)</b>: svaki poziv odgovara jednom putu, a put je izbor kamenova, pa ih nema više od podskupova. To je gornja granica. Izbrojano na gustom kamenju, svaki novi kamen povećava broj poziva oko 1,67 puta. <b>Memorija, O(n)</b>: dubina rekurzije je najviše broj kamenova.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("cross")} je unutar ${code("can_cross")}, pa se kopira zajedno sa njom. Unutrašnja funkcija ne vidi promenljive spoljašnje, i zato kamenove dobija kao ${concept("isecak", "isečak")}.</li>
        <li>Razmak je ${code("stones[next] - stones[at]")}. Oduzimanje dva nenegativna broja ne može da pređe opseg, pa ni razmak od dve milijarde nije problem.</li></ul>`],
    ],
  };

  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Pamćenje parova", file: "memo", technique: ["Memoization", "Depth-first search"], title: "Svaki par kamena i skoka ispitaj samo jednom", height: HG,
    time: "O(n²)", space: "O(n²)",
    lead: "Ista rekurzija, uz skup već ispitanih parova. Kad se na isti kamen ponovo stigne istim skokom, odgovor je poznat: ranije nije uspelo.",
    pro: "Kad put postoji i lako se nađe, pregleda mali deo mogućnosti", con: "Kad puta nema, mora da ispita sve parove, a svaki traži nekoliko heš pretraga",
    why: [["Prednost", "Dva dodata reda uklanjaju eksponencijalni rast."], ["Mana", "Dve heš tabele su mnogo sporije od običnog niza."]],
    frames({ s }) {
      const { events, ok, calls, repeats } = trace(s, true), f = [], n = s.length;
      let told = false;
      f.push({ path: [], k: 0, tried: [], calls: 0, hl: ["let index = stones"], say: "Prvo se napravi mapa: za svako mesto u reci, koji je to kamen po redu. Tako se za bilo koji skok jednom pretragom vidi da li na cilju ima kamena." });
      events.forEach((e, i) => {
        let say, hl = [".is_some_and(|&to| cross(to, next, stones, index, tried))"];
        if (i === 0) { say = `Kreće se sa mesta 0, uz „stiglo se skokom 0“.${e.to.length ? " Jedini mogući sledeći skok je 1." : " Smeo bi samo skok 1, a na mestu 1 nema kamena."}`; hl = ["cross(0, 0, &stones, &index, &mut HashSet::new())"]; }
        else if (e.last) { say = `${backTo(e, events[i - 1], s)}${jumpOf(e, s)} Poslednji kamen je dostignut.`; hl = ["if at == stones.len() - 1 {"]; }
        else if (e.again) { say = `${backTo(e, events[i - 1], s)}${jumpOf(e, s)} ${told ? "I ovaj par je već u skupu, pa se odmah vraća." : `Par (mesto ${s[e.path.at(-1)]}, skok ${e.k}) je <b>već u skupu</b>. Ako je ranije ispitan a pretraga još traje, znači da nije uspeo. Vraća se ${code("false")}, bez ijednog novog skoka.`}`; hl = ["if !tried.insert((at, jump)) {"]; told = true; }
        else if (!e.to.length) { say = `${backTo(e, events[i - 1], s)}${jumpOf(e, s)} ${stuck(e, s)} Par ostaje zapisan kao neuspešan.`; hl = ["let place = stones[at] + next;"]; }
        else say = `${backTo(e, events[i - 1], s)}${jumpOf(e, s)} Mogući sledeći skokovi: ${e.to.map(([d]) => d).join(", ")}.${i === 1 ? " Ovde se prvo proba najduži skok, jer se tako pre stiže do kraja kad put postoji." : ""}`;
        f.push({ ...e, say, hl });
      });
      f.push({ path: ok ? events.at(-1).path : [], over: true, ok, k: null, calls, tried: events.at(-1).tried, answer: ok, hl: ["pub fn can_cross"], say: `Odgovor je <b>${ok}</b>, posle ${calls} ${plural(calls, "poziva", "poziva", "poziva")}. ${repeats ? `Od njih se ${repeats} ${plural(repeats, "završio", "završila", "završilo")} odmah, na već ispitanom paru.` : "Nijedan par se nije ponovio, pa skup ovde nije ništa uštedeo."} Više od jednog ispitivanja po paru ne može da bude, ma kakvi bili kamenovi.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, at = f.path.at(-1), tried = new Set(f.tried), jumps = f.path.map((b, i) => (i ? s[b] - s[f.path[i - 1]] : 0));
      const open = new Set(f.again ? [] : f.path.map((b, i) => `${b},${jumps[i]}`));
      return [...river(s, (i) => (f.over ? (f.path.includes(i) ? "found" : "dim") : i === at ? (f.last ? "found" : f.again ? "compare" : "active") : f.path.includes(i) ? "seen" : "idle")), ...hops(f.path, n, f.over ? "found" : "active"),
        ...grid(n, (i, k) => { const q = `${i},${k}`; return f.again && i === at && k === f.k ? ["compare", "ne"] : open.has(q) ? (f.over || f.last ? ["found", "da"] : ["active", "?"]) : tried.has(q) ? ["seen", "ne"] : ["ghost"]; }),
        foot(footY(n), f.over ? String(f.ok) : `ispitanih parova: ${tried.size}`)];
    },
    article: [
      ["Ideja", `<p>Rekurzija bez pamćenja je spora samo zato što isto pitanje postavlja mnogo puta. Odgovor zavisi od kamena i poslednjeg skoka, pa je dovoljno zapamtiti te parove. To je ${concept("memoizacija", "memoizacija")}.</p>`],
      ["Zašto se pamte samo neuspesi", `<p>Čim jedan poziv uspe, svi iznad njega odmah vraćaju ${code("true")} i pretraga je gotova. Ako pretraga još traje, nijedan završen par nije uspeo. Zato nije potrebna mapa sa odgovorom, nego samo skup: „ovaj par je već bio“.</p>
        <p>Par se upisuje <b>pre</b> ispitivanja. To ne smeta, jer se iz njega skače samo napred, pa se u isti par ne može vratiti dok je još otvoren.</p>`],
      ["Zašto najduži skok prvo", `<p>Redosled ne utiče na tačnost ni na najgori slučaj. Utiče na slučaj kad put postoji: sa većim skokovima se do kraja dođe u manje poziva. Za 2000 uzastopnih kamenova put ima šezdesetak skokova, a ne dve hiljade.</p>`],
      ["Skup skokova za svaki kamen", `<p>Isto pamćenje se često piše bez rekurzije: uz svaki kamen stoji skup dužina kojima se do njega stiže, a kamenovi se obrađuju redom. Prednost je što nema dubine rekurzije, a mana što uvek obradi sve, i kad put postoji. Taj oblik je izmeren, i brojke su u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: parova je najviše oko n² / 2, jer skok do kamena i nije duži od i, a svaki traži najviše tri pretrage. <b>Memorija, O(n²)</b> u najgorem slučaju. Na gustom kamenju je parova znatno manje: za 2000 kamenova izbrojano je 82.275. Rekurzija je duboka najviše n, dakle 2000 poziva.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("insert")} kod ${concept("hashset", "HashSet")}-a vraća ${code("false")} kad je član već tu. Provera i upis su jedna pretraga.</li>
        <li>${concept("is-some-and-i-is-none-or", "is_some_and")} spaja dva pitanja: ima li kamena na tom mestu, i može li se odande do kraja. Ako kamena nema, rekurzija se i ne poziva.</li>
        <li>${code("stones[at] + next")} ne može da pređe opseg, jer je ${code("at")} uvek dostignut kamen. Vidi „Ogromni brojevi“ kod zadatka.</li></ul>`],
    ],
  };

  // ---------- 3. tabela ----------
  const table = {
    id: "tabela", tab: "3. Tabela", name: "Tabela kamen × skok", file: "table", technique: ["Dynamic programming"], title: "Za svaki kamen: odakle se do njega stiže", height: HG,
    time: "O(n²)", space: "O(n²)",
    lead: "Kamenovi se obrađuju redom. Za svaki se gledaju oni iza njega: razmak do njih je dužina skoka, a u tabeli već piše da li se odande tolikim skokom sme.",
    pro: "Dve petlje i tabela, bez rekurzije i bez heš pretraga", con: "Gleda i kamenove do kojih se ne stiže, a tabela ima n · (n + 1) polja",
    why: [["Prednost", "Svako polje zavisi samo od ranijih kolona, pa redosled računanja nije pitanje."], ["Mana", "Kod gustih kamenova za svaki pregleda oko polovine prethodnih."]],
    frames({ s }) {
      const n = s.length, f = [], yes = new Set(["0,0"]), snap = (o) => f.push({ yes: [...yes], pairs, ...o });
      let pairs = 0, toldNo = false, toldYes = false, toldStop = false;
      snap({ hl: ["reached[0][0] = true;"], say: "Kolona je kamen, a red dužina skoka kojim se na njega stiže. Polja za skok duži od rednog broja kamena ne mogu da budu tačna, i nisu nacrtana. Na početku važi samo: prvi kamen, skok 0." });
      for (let to = 1; to < n; to++) for (let from = to - 1; from >= 0; from--) {
        const gap = s[to] - s[from];
        pairs++;
        if (gap > from + 1) { snap({ to, from, gap, stop: true, hl: ["if gap > from + 1 {"], say: `Mesto ${s[to]}, sa mesta ${s[from]}: razmak je ${gap}, a sa kamena broj ${from} se skače najviše ${from + 1}. ${toldStop ? "Dalje unazad se ne gleda." : from ? "Kamenovi pre njega su <b>još dalje, a sa njih se skače još kraće</b>, pa se dalje unazad ne gleda." : "Iza nema više kamenova."}` }); toldStop ||= from > 0; break; }
        const before = [gap - 1, gap, gap + 1].filter((k) => yes.has(`${from},${k}`));
        if (before.length) { yes.add(`${to},${gap}`); snap({ to, from, gap, hit: true, hl: ["reached[to][gap] = true;"], say: `Mesto ${s[to]}, sa mesta ${s[from]}: razmak ${gap}. ${from ? `Na mesto ${s[from]} se stiže skokom ${list(before)}` : "Polazak se vodi kao skok 0"}, pa skok ${gap} sme.${toldYes ? "" : ` U kolonu ${to} se upisuje „da“ u red ${gap}.`}` }); toldYes = true; }
        else { snap({ to, from, gap, hl: ["if before.contains(&true) {"], say: `Mesto ${s[to]}, sa mesta ${s[from]}: razmak ${gap}. Trebalo bi da se tamo stiglo skokom ${list([gap - 1, gap, gap + 1].filter((k) => k <= from && (k || !from)), "ili")}, a nije.${toldNo ? "" : " Skok te dužine odande nije dozvoljen, iako je kamen dovoljno blizu."}` }); toldNo = true; }
      }
      const got = range(n).filter((k) => yes.has(`${n - 1},${k}`));
      snap({ over: true, ok: got.length > 0, answer: got.length > 0, hl: ["reached[n - 1].contains(&true)"], say: got.length ? `U poslednjoj koloni ima „da“: na kraj se stiže skokom ${list(got, "ili")}. Odgovor je <b>true</b>. Pogledano je ${pairs} ${plural(pairs, "par", "para", "parova")} kamenova.` : `Poslednja kolona je prazna, pa je odgovor <b>false</b>. Pogledano je ${pairs} ${plural(pairs, "par", "para", "parova")} kamenova.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, yes = new Set(f.yes);
      return [...river(s, (i) => (f.over ? (i === n - 1 ? (f.ok ? "found" : "compare") : "idle") : i === f.to ? "active" : i === f.from ? "compare" : "idle")), ...(f.to && !f.stop ? [hop(f.from, f.to, n, f.hit ? "found" : "compare", "h")] : []),
        ...grid(n, (i, k) => {
          const on = yes.has(`${i},${k}`), t = on ? "da" : "";
          if (f.over) return [i === n - 1 ? (on ? "found" : "compare") : on ? "seen" : "ghost", t];
          if (i === f.to && k === f.gap && !f.stop) return [f.hit ? "found" : "active", t];
          if (i === f.from && !f.stop && Math.abs(k - f.gap) < 2) return ["compare", t];
          return [on ? "seen" : "ghost", t];
        }),
        foot(footY(n), f.over ? String(f.ok) : f.to ? `razmak ${f.gap}${f.stop ? `, a dozvoljeno je do ${f.from + 1}` : ""}` : "stiglo se skokom 0")];
    },
    article: [
      ["Ideja", `<p>Umesto „dokle mogu odavde“ pita se „odakle se stiže ovamo“. Za kamen ${code("to")} i raniji kamen ${code("from")} dužina skoka nije izbor, nego je zadata razmakom. Ostaje jedno pitanje: da li se na ${code("from")} stiže skokom koji je za jedan kraći, isti ili za jedan duži.</p>`],
      ["Zašto je tačno", `<p>${code("reached[to][gap]")} treba da bude tačno kad postoji ispravan niz skokova čiji je poslednji sa ${code("from")} na ${code("to")}. Takav niz bez poslednjeg skoka je ispravan niz do ${code("from")}, a njegov poslednji skok je ${code("gap - 1")}, ${code("gap")} ili ${code("gap + 1")}. Kolona ${code("from")} je već gotova, jer se kamenovi obrađuju redom.</p>
        <p>Za svaki par kamenova razmak je drugačiji, pa se u svako polje upisuje najviše jednom.</p>`],
      ["Rani prekid", `<p>Kad se ide unazad, razmak raste, a najduži dozvoljen skok ${code("from + 1")} opada. Čim razmak pređe tu granicu, prelazi je i za sve ranije kamenove. Zato je ${code("break")} ispravan, a ne samo ${code("continue")}.</p>
        <p>Isti uslov čuva i indekse: ${code("gap")} je tada najviše ${code("from + 1")}, dakle manji od širine reda. Bez njega bi razmak od dve milijarde bio korišćen kao indeks, i program bi se prekinuo.</p>`],
      ["Šta radi uzalud", `<p>Granica ${code("from + 1")} je tačna samo za najbrže moguće ubrzavanje. Na uzastopnim kamenovima žaba do kamena 2000 ne postigne ni skok 70, a petlja ipak za svaki kamen gleda oko polovinu ranijih. Za 2000 gustih kamenova je to oko milion parova.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: najviše n² / 2 parova, a za svaki tri polja. <b>Memorija, O(n²)</b>: 2000 · 2001 polja od po jednog bajta, oko 4 MB.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("rev", "rev")} obrće opseg, pa se ide od najbližeg kamena ka početku.</li>
        <li>${code("reached[from][gap - 1..=(gap + 1).min(n)]")} je ${concept("isecak", "isečak")} od dva ili tri polja, a ${code("contains(&true)")} pita da li je bar jedno tačno. ${code("gap")} je bar 1, pa ${code("gap - 1")} ne ide ispod nule.</li></ul>`],
    ],
  };

  // ---------- 4. unapred, bitovi ----------
  const bits = {
    id: "unapred", tab: "4. Unapred, u bitovima", name: "Unapred, u bitovima", file: "forward_bits", best: true, technique: ["Dynamic programming", "Bitmask"], title: "Samo sa dostignutih kamenova, i samo dokle skok doseže", height: HG,
    time: "O(n²)", space: "O(n²)",
    lead: "Svaki kamen pamti kojim se sve skokovima do njega stiže, kao bitove, i koliki je najduži. Zatim se gleda samo napred, i samo do najdužeg dozvoljenog skoka.",
    pro: "Pogleda samo kamenove na dohvat skoka, a dozvoljene skokove dobije pomeranjem bitova, svih odjednom", con: "Kad put postoji i lako se nađe, ipak obradi sve kamenove do kraja",
    why: [["Zašto je izabrano", "Kad puta nema, a to je najgori slučaj, u merenju je najbrže od 20 kamenova naviše."], ["Ključ", "Domet je stvarno najduži skok do tog kamena, a ne granica koja važi za svaku reku."]],
    frames({ s }) {
      const n = s.length, f = [], came = range(n).map(() => new Set()), snap = (o) => f.push({ came: came.map((c) => [...c]), farthest, ...o });
      let farthest = 0, tests = 0, toldBits = false, toldHit = false;
      came[0].add(0);
      snap({ hl: ["came[0] = 1;"], say: "Svaka kolona je sada red bitova: bit k je uključen ako se na taj kamen stiže skokom k. Kod prvog kamena je uključen bit 0, pa će pravilo samo dati da je prvi skok 1." });
      for (let from = 0; from < n - 1; from++) {
        if (from > farthest) { snap({ from, over: true, ok: false, answer: false, hl: ["if from > farthest {"], say: `Na redu je kamen broj ${from}, na mestu ${s[from]}, a najdalji dostignut je broj ${farthest}, na mestu ${s[farthest]}. Svi raniji su obrađeni, i nijedan skok ne prelazi ovo mesto. Odgovor je <b>false</b>, i ostatak reke se ne gleda.` }); return f; }
        const has = [...came[from]].sort((a, b) => a - b), top = Math.max(0, ...has) + 1, ok = range(top + 1).filter((k) => k && [k - 1, k, k + 1].some((x) => came[from].has(x)));
        const near = range(n).filter((i) => i > from && s[i] - s[from] <= top);
        snap({ from, ok, hl: has.length ? ["allowed[w] = row[w] | row[w] << 1 | row[w] >> 1;"] : ["let top = longest[from] + 1;"], say: !has.length ? `Do mesta ${s[from]} se ne stiže, pa nijedan bit nije uključen, i odavde nema skokova.` : from === 0 ? "Prvi kamen: uključen je bit 0. Red se pomeri za jedno mesto na obe strane i spoji sa sobom. Od dozvoljenih napred vodi samo skok 1." : `Mesto ${s[from]}: ovamo se stiže skokom ${list(has)}, pa odavde smeju ${list(ok)}.${toldBits ? "" : " Dva pomeranja i dva „ili“ daju dozvoljene skokove <b>za ceo red odjednom</b>."}${near.length ? "" : ` Do ${s[from] + top} nema nijednog kamena.`}` });
        if (has.length && from) toldBits = true;
        if (has.length && near.length) {
          const hit = near.filter((i) => ok.includes(s[i] - s[from])), miss = near.filter((i) => !hit.includes(i));
          tests += near.length;
          for (const i of hit) { came[i].add(s[i] - s[from]); farthest = Math.max(farthest, i); }
          snap({ from, ok, hit, miss, hl: hit.length ? ["came[to * words + gap / 64] |= 1 << (gap % 64);", "farthest = farthest.max(to);"] : ["if allowed[gap / 64] >> (gap % 64) & 1 == 1 {"], say: `${hit.length ? `${hit.length > 1 ? "Skokovi" : "Skok"} ${list(hit.map((i) => s[i] - s[from]))} ${hit.length > 1 ? "vode" : "vodi"} na ${hit.length > 1 ? "mesta" : "mesto"} ${list(hit.map((i) => s[i]))}, i tamo se uključuje bit te dužine.` : ""}${miss.length ? ` ${hit.length ? "Kamen" : "Kamen"} na mestu ${list(miss.map((i) => s[i]))} jeste blizu, ali skok ${list(miss.map((i) => s[i] - s[from]))} nije među dozvoljenima.` : ""}${toldHit || !hit.length ? "" : ` Najduži skok odavde je ${top}, pa se dalje od mesta ${s[from] + top} i ne gleda.`}`.trim() });
          if (hit.length) toldHit = true;
        }
        if (farthest === n - 1) { snap({ from, over: true, ok: true, answer: true, hl: ["if farthest == n - 1 {"], say: `Dostignut je i poslednji kamen, pa je odgovor <b>true</b>. Ostali kamenovi se ne obrađuju. Provereno je ${tests} ${plural(tests, "kamen", "kamena", "kamenova")} na dohvat skoka.` }); return f; }
      }
      snap({ from: n - 1, over: true, ok: false, answer: false, hl: ["pub fn can_cross"], say: `Svi kamenovi osim poslednjeg su obrađeni, a on nije dostignut. Odgovor je <b>false</b>.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, came = f.came.map((c) => new Set(c)), hit = f.hit ?? [], miss = f.miss ?? [];
      return [...river(s, (i) => (f.over ? (f.ok ? (i === n - 1 ? "found" : came[i].size ? "seen" : "idle") : i > f.farthest ? "compare" : came[i].size ? "seen" : "idle") : i === f.from ? "active" : hit.includes(i) ? "found" : miss.includes(i) ? "compare" : came[i].size ? "seen" : "idle")),
        ...hit.map((i) => hop(f.from, i, n, "found")), ...miss.map((i) => hop(f.from, i, n, "compare")),
        ...grid(n, (i, k) => { const on = came[i].has(k); return [f.over ? (on ? (f.ok && i === n - 1 ? "found" : "seen") : "ghost") : on && hit.includes(i) && s[i] - s[f.from] === k ? "found" : on && i === f.from ? "active" : on ? "seen" : "ghost", on ? "1" : ""]; }),
        foot(footY(n), f.over ? String(f.ok) : f.ok ? (f.ok.length ? `smeju skokovi: ${f.ok.join(", ")}` : "nema dozvoljenih skokova") : "bit 0 na prvom kamenu")];
    },
    article: [
      ["Ideja", `<p>Tabela iz prethodnog rešenja je uglavnom prazna. Zato se ovde kreće od onoga što je u njoj uključeno: sa kamena do kog se stiže gleda se napred, dokle doseže najduži dozvoljen skok. Kamen do kog se ne stiže ne pravi nikakav posao.</p>`],
      ["Dozvoljeni skokovi pomeranjem bitova", `<p>Skup dužina je red bitova, kao ${concept("bitmaska", "bitmaska")}, samo duža od jedne reči. Bit k znači „stiglo se skokom k“. Isti red pomeren ulevo znači „za jedan duži“, a pomeren udesno „za jedan kraći“. „Ili“ sva tri daje sve što sme odavde, po 64 dužine odjednom.</p>
        <p>Pošto je red sastavljen iz više reči od 64 bita, bit sa ivice mora da pređe u susednu. Zato se uzima i najviši bit prethodne reči i najniži bit sledeće. Greška na tom mestu se ne vidi dok se skokovi ne približe dužini 64, pa testovi namerno prave reke sa takvim skokovima.</p>`],
      ["Zašto je tačno", `<p>Kad petlja stigne do kamena ${code("from")}, njegovi bitovi su konačni, jer se do njega stiže samo sa ranijih kamenova, a oni su obrađeni. Svaki kamen ispred, do razmaka ${code("top")}, se proveri: ako je razmak među dozvoljenim skokovima, tamo se uključi bit. Dalji od ${code("top")} sigurno nisu dozvoljeni.</p>`],
      ["Rano odustajanje", `<p>${code("farthest")} je najdalji kamen do kog se stiglo. Ako je na redu kamen iza njega, svi ispred su već obrađeni i niko nije preskočio ovo mesto. Dalje nema ko da skoči.</p>
        <p>Time je pokriven i preveliki razmak iz teksta zadatka: ispred razmaka od dve milijarde petlja stane sama. Isto pravilo u jednostavnijem obliku ima ${problem("0055", "jump_game", "najdalje", "Jump Game")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b> u najgorem slučaju. Stvaran posao je zbir dometa po kamenovima. Na 2000 uzastopnih kamenova najduži skok raste otprilike kao √(2i), jer je za skok k potrebno bar 1 + 2 + … + k mesta. To je oko 82.000 provera, prema milion parova u tabeli.</p>
        <p><b>Memorija, O(n²)</b>, ali u bitovima: 2000 redova po 32 reči, oko 512 KB umesto 4 MB.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("came")} je jedan ${code("Vec<u64>")}, a red kamena i počinje na ${code("i * words")}. Jedno zauzimanje memorije, umesto dve hiljade.</li>
        <li>Najduži skok sa kamena ${code("from")} je najviše ${code("from + 1")}, dakle najviše n − 1, pa ${code("n / 64 + 1")} reči uvek stane.</li>
        <li>${concept("pomeranje-bitova", "Pomeranje")} za 63 ili manje je uvek dozvoljeno. ${code("gap % 64")} to obezbeđuje.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 403, title: "Frog Jump", difficulty: "Teško", url: "https://leetcode.com/problems/frog-jump/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: kretanje po zadatim mestima uz pravilo o dužini poslednjeg skoka se u stvarnim programima ne sreće u ovom obliku; opšta pouka, da u stanje ulazi i poslednji korak, važi za svaku pretragu stanja",
      summary: "Žaba skače s kamena na kamen, a svaki skok sme da se razlikuje od prethodnog najviše za jedan. Može li do poslednjeg kamena?",
      topics: ["Array", "Dynamic programming"],
      techniques: ["Bitmask", "Brute force", "Depth-first search", "Dynamic programming", "Memoization", "Recursion"],
      structures: ["HashMap", "HashSet", "Matrix", "Vec"],
      rust: ["Bit shifts", "is_some_and and is_none_or", "rev", "Slice"],
    },
    input: {
      fields: [{ id: "s", label: "kamenovi", size: 44 }],
      presets: [
        { label: "Najduži skokovi zapnu, a put postoji", values: { s: "0, 1, 2, 3, 4, 5, 7, 10, 11" } },
        { label: "LeetCode 1", values: { s: "0, 1, 3, 5, 6, 8, 12, 17" } },
        { label: "LeetCode 2: ne može", values: { s: "0, 1, 2, 3, 4, 8, 9, 11" } },
        { label: "Zamka: razmaci su dozvoljeni, a kraj nedostižan", values: { s: "0, 1, 2, 3, 4, 5, 6, 7, 15" } },
        { label: "Prvi skok nije 1", values: { s: "0, 2, 3, 4" } },
        { label: "Ogroman razmak", values: { s: "0, 1, 2, 4, 2147483646, 2147483647" } },
        { label: "Najbrže ubrzavanje", values: { s: "0, 1, 3, 6, 10, 15, 21, 28, 36" } },
      ],
      parse(q) {
        const items = q.s.split(/[\s,]+/).filter(Boolean);
        if (items.length < 2 || items.length > MAX_N) throw new Error(`kamenovi: za prikaz treba od 2 do ${MAX_N} mesta, razdvojenih zarezom.`);
        if (items.some((t) => !/^\d{1,10}$/.test(t) || +t > MAX)) throw new Error("kamenovi: mesta su celi brojevi od 0 do 2147483647.");
        const s = items.map(Number);
        if (s[0] !== 0) throw new Error("kamenovi: prvi kamen je uvek na mestu 0.");
        if (s.some((v, i) => i && v <= s[i - 1])) throw new Error("kamenovi: mesta moraju strogo da rastu.");
        return { s };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), n = 2 + r(MAX_N - 1), wide = 1 + r(4), s = [0, r(12) ? 1 : 2];
        while (s.length < n) s.push(s.at(-1) + 1 + r(wide));
        if (!r(8)) s[n - 1] = Math.max(s[n - 1], MAX - r(3));
        return { s };
      },
      /** Nezavisno od scena: širenje skupa stanja. */
      valid: ({ s }, ans) => ans === (solve(s) !== null),
    },
    scenes: [task, plain, memo, table, bits],
    compare: {
      nLabel: "broj kamenova",
      race: [10, 20, 30, 40],
      layouts: [["dense", "gusto, bez puta"], ["ramp", "ubrzanje pa gusto, bez puta"], ["yes", "put postoji"], ["line", "0, 1, 2, …"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Kod prva tri rasporeda se smenjuju 64 različite reke, a četvrti ima samo jednu. U vreme ulaze i kopiranje i oslobađanje ulaznog niza, jednako za sva rešenja. Rekurzija bez pamćenja za više od 40 kamenova nije merena, osim kod poslednjeg rasporeda.",
      verdictTitle: "Izabrano: unapred, u bitovima",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 2000, d = at("dense", N), r = at("ramp", N), y = at("yes", N), e = at("dense", 40);
        const names = { plain_recursion: "rekurzija", memo: "pamćenje", table: "tabela" }, kinds = { dense: "gusto, bez puta", ramp: "ubrzanje pa gusto", yes: "put postoji", line: "0, 1, 2, …" };
        const loses = Object.keys(kinds).map((k) => {
          const worse = bench[k].flatMap((q) => Object.keys(names).filter((a) => q[a] != null && q[a] < q.forward_bits * 0.95).map((a) => `n = ${num(q.n)}, ${names[a]} ${t(q[a])} prema ${t(q.forward_bits)}`));
          return worse.length ? `<li>${kinds[k]}: ${worse.join("; ")}</li>` : "";
        }).join("");
        return `<p>Kad puta nema, mora da se isključi svaka mogućnost, i to je najgori slučaj za sva rešenja. Za ${num(N)} gustih kamenova izabranom treba ${t(d.forward_bits)}.</p>
        <ul><li><b>Zašto ne rekurzija bez pamćenja:</b> za samo 40 kamenova traje ${t(e.plain_recursion)}, a izabrano ${t(e.forward_bits)}.</li>
        <li><b>Zašto ne pamćenje parova:</b> ista složenost, ali na istom ulazu ${t(d.memo)}, ${x(d.memo, d.forward_bits)} puta duže. Oblik sa heš skupom skokova uz svaki kamen traje ${t(d.sets)}.</li>
        <li><b>Zašto ne tabela:</b> ${t(d.table)}, ${x(d.table, d.forward_bits)} puta duže. Kad se prvo ubrza, razlika je ${x(r.table, r.forward_bits)} puta, a kad put postoji ${x(y.table, y.forward_bits)} puta.</li>
        <li><b>Gde izabrano gubi</b> za više od 5 %:${loses ? `<ul>${loses}</ul>Kad put postoji, rekurzija ovde do njega dođe iz prvih nekoliko pokušaja, a pamćenje kreće od najdužih skokova. Izabrano obrađuje kamenove redom, sve dok ne dostigne poslednji.` : " nigde."}</li></ul>`;
      },
      article: [
        ["Šta svako rešenje obiđe", `
          <table><thead><tr><th>rešenje</th><th>na šta troši vreme</th><th>2000 gustih kamenova, bez puta</th><th>memorija</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>svaki put posebno</td><td>ne završava se</td><td>dubina rekurzije</td></tr>
          <tr><td>pamćenje</td><td>svaki par kamena i skoka, uz heš pretrage</td><td>82.275 parova</td><td>dve heš tabele</td></tr>
          <tr><td>tabela</td><td>svaki par kamenova na dozvoljenom razmaku</td><td>oko 1.000.000 parova</td><td>oko 4 MB</td></tr>
          <tr><td>unapred</td><td>kamenove na dohvat stvarno najdužeg skoka</td><td>oko 82.000 provera</td><td>oko 512 KB</td></tr></tbody></table>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Ulaz može da bude bilo kakav:</b> izabrano rešenje. Nijedan ulaz ga ne dovodi do eksponencijalnog posla.</li>
          <li><b>Put skoro uvek postoji, a kamenovi su uzastopni i ima ih bar nekoliko stotina:</b> pamćenje parova od najdužeg skoka. U najgorem slučaju je i dalje O(n²).</li>
          <li><b>Treba i sam put, a ne samo „može“:</b> pamćenje parova, jer su kamenovi na putu upravo otvoreni pozivi. Kod tabele i bitova put mora da se rekonstruiše unazad.</li></ul>`],
        ["Dve zamke koje prolaze kroz primere", `
          <ul><li><b>Pamti se samo kamen.</b> Ako se zapiše „kamen 5 nije uspeo“ bez dužine skoka, drugi put do istog kamena se odbaci iako bi uspeo.</li>
          <li><b>Oslanjanje na proveru razmaka.</b> Provera „razmak do kamena i veći od i“ odmah reši mnoge ulaze bez puta, pa i spora rekurzija deluje brzo. Ulaz sa poslednjim kamenom na tačno dozvoljenom razmaku je zaobilazi.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0055", "jump_game", "zadatak", "Jump Game")} i ${problem("0045", "jump_game_2", "zadatak", "Jump Game II")} imaju istu traku, ali tamo dužina skoka zavisi samo od polja, pa je dovoljno pamtiti polje. Ovde zavisi i od načina na koji se stiglo.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Skup skokova uz svaki kamen, u heš tabelama.</b> Najčešći zapis ovog zadatka. Ista ideja kao pamćenje, bez rekurzije. Izmeren je i naveden gore.</li>
          <li><b>Pretraga u širinu po parovima.</b> Obilazi iste parove kao pamćenje, drugim redom. Najmanji broj skokova se ovde ne traži, pa red ne donosi ništa.</li>
          <li><b>Tabela od kraja ka početku.</b> Pita „može li se odavde tolikim skokom do kraja“. Isti broj polja, ali računa i ona do kojih se od početka ne stiže.</li>
          <li><b>Posebna provera razmaka na početku.</b> Izabranom rešenju nije potrebna, jer ispred prevelikog razmaka stane samo. Kod rekurzije bi pomogla na nekim ulazima, a ne i na najgorem.</li></ul>`],
      ],
    },
  });
})();
