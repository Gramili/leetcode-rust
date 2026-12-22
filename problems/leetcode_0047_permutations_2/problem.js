// Permutations II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const ordersN = (n) => `${n} ${plural(n, "redosled", "redosleda", "redosleda")}`;
  const show = (list) => list.join(", ");
  const box = (list) => code(`[${show(list)}]`);
  const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const asc = (list) => [...list].sort((a, b) => a - b);
  const groups = (nums) => [...new Set(asc(nums))].map((v) => [v, nums.filter((x) => x === v).length]);

  // ---------- zajedničko crtanje ----------
  const HEIGHT = 262, CW = 64, STEP = 74, GRID = 204;
  const label = (key, x, y, text, anchor = "start") => mark.text(key, x, y, text, { anchor, cls: "label", size: 15 });
  const left = (n) => (W - n * STEP + STEP - CW) / 2;
  const mid = (i, n) => left(n) + i * STEP + CW / 2;
  /** Brojevi kao komadi: svaki ima svoj ključ, a jednaki i slovo po kom se razlikuju. */
  const pieces = (nums) => nums.map((v, i) => {
    const copies = nums.filter((x) => x === v).length;
    return { v, key: i, tag: copies > 1 ? `${v}${"abcde"[nums.slice(0, i).filter((x) => x === v).length]}` : "" };
  });
  const values = (list) => list.map((p) => p.v);
  const strip = (list, y, state) => list.map((p, i) => mark.cell("v" + p.key, left(list.length) + i * STEP, y, CW, 44, p.v, { state: state(i), sub: p.tag }));
  const swapArc = (a, b, n, y, state = "active") => (a === b ? [] : [mark.arc("sw", mid(a, n), mid(b, n), y - 5, { state, lift: 26 + 8 * Math.abs(a - b) })]);
  /** Nađeni redosledi dole, po šest u redu; hot je redni broj istaknutog, bad znači da je ponovljen. */
  const grid = (found, hot, bad) => [label("gn", 20, GRID - 10, `nađeno: ${found.length}`),
    ...found.map((p, k) => mark.cell("f" + show(p), 20 + (k % 6) * 121, GRID + Math.floor(k / 6) * 25, 115, 21, show(p), { size: 13, state: hot === true || hot === k ? (bad ? "compare" : "found") : "seen" }))];
  const slots = (key, title, y, n, list, state) => [label(key + "l", 20, y + 23, title), ...Array.from({ length: n }, (_, i) => mark.cell(key + "_" + i, 130 + i * 62, y, 56, 34, "", { state: "ghost" })), ...list.map((x, i) => mark.cell(key + i + ":" + x, 130 + i * 62, y, 56, 34, x, { size: 18, state: state(i) }))];
  const cut = (from, n, y) => mark.link("cut", left(n) + from * STEP - 5, y, left(n) + from * STEP - 5, y + 70, { state: "active" });

  /** Nezavisno od scena: koliko još ima svake vrednosti, po veličini. */
  const solve = (nums) => (nums.length ? groups(nums).flatMap(([v]) => { const rest = [...nums]; rest.splice(rest.indexOf(v), 1); return solve(rest).map((r) => [v, ...r]); }) : [[]]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: HEIGHT,
    lead: "Dat je niz u kom brojevi <b>mogu da se ponavljaju</b>. Vrati sve različite redoslede, svaki tačno jednom, bilo kojim redom.",
    frames({ nums }) {
      const n = nums.length, f = [], sols = solve(nums), list = pieces(nums), g = groups(nums), many = g.filter(([, c]) => c > 1);
      f.push({ list, found: [], say: `${n === 1 ? "Dat je 1 broj" : n < 5 ? `Data su ${n} broja` : `Dato je ${n} brojeva`}. ${many.length ? `Ponavlja se ${many.map(([v, c]) => `${v} (${c} puta)`).join(", ")}. Slova ispod su tu samo da bi se jednaki razlikovali na slici; sam zadatak ih ne vidi.` : "Ovde su svi različiti, pa je ovo isti zadatak kao prethodni."}` });
      if (many.length) {
        const v = many[0][0], a = nums.indexOf(v), b = nums.indexOf(v, a + 1), other = [...list];
        [other[a], other[b]] = [other[b], other[a]];
        f.push({ list: other, pair: [a, b], found: [nums], hot: 0, bad: true, say: `Zameni mesta dvama komadima vrednosti ${v}. Brojevi su i dalje ${code(`[${show(nums)}]`)}, dakle to je <b>isti redosled</b>. U rezultat sme samo jednom.` });
      }
      sols.forEach((s, k) => { const pool = [...list]; f.push({ list: s.map((v) => pool.splice(pool.findIndex((p) => p.v === v), 1)[0]), found: sols.slice(0, k + 1), hot: k, say: k ? `${box(s)}.` : `Najmanji redosled: ${box(s)}. Ostali slede po veličini.` }); });
      f.push({ list, found: sols, hot: true, answer: sols, say: many.length ? `Različitih ${plural(sols.length, "je", "su", "je")} ${sols.length}. Računica: ${n}! = ${factorial(n)} redosleda komada, podeljeno sa ${many.map(([, c]) => `${c}!`).join(" · ")}, jer toliko puta se svaki ponovi.` : `Ukupno ${n}! = ${ordersN(sols.length)}.` });
      return f;
    },
    draw: (f) => [...strip(f.list, 80, (i) => (f.pair ? (f.pair.includes(i) ? "compare" : "idle") : f.hot != null ? "found" : "idle")), ...(f.pair ? swapArc(...f.pair, f.list.length, 80, "compare") : []), ...grid(f.found, f.hot, f.bad)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Na koliko načina mogu da se poređaju slova reči ANA? Slova su tri, ali redosleda nije šest. Dva slova A su ista, pa njihova zamena ništa ne menja. Ostaju tri: ANA, AAN i NAA.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums = [1,1,2]  ->  [[1,1,2],[1,2,1],[2,1,1]]
nums = [1,2,3]  ->  [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]</pre>`],
      ["Koliko ih ima", `
        <p>Da su svi komadi različiti, bilo bi ih n!. Ako se neka vrednost javlja c puta, njeni komadi mogu međusobno da se izmešaju na c! načina, a da se ništa ne vidi. Zato se deli sa c! za svaku vrednost. Broj različitih redosleda dalje se zove <b>K</b>.</p>
        <pre>[1,1,2]            3! / 2!         = 3
[1,1,2,2]          4! / (2! · 2!)  = 6
[1,1,2,2,3,3,4,4]  8! / 16         = 2.520
osam jednakih      8! / 8!         = 1</pre>
        <p>Više na stranici <a href="../../concepts/faktorijel.html">Faktorijel</a>.</p>`],
      ["Razlika u odnosu na prethodni zadatak", `
        <p>U zadatku <a href="../leetcode_0046_permutations/index.html">Permutations</a> su brojevi različiti, pa je dovoljno obići sve rasporede komada. Ovde bi takav postupak dao tačne redoslede, ali neke više puta. Za osam jednakih brojeva bi isti redosled izašao 40.320 puta.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojeva je od 1 do 8.</b> Najviše je 40.320 redosleda, i to samo kad su svi različiti.</li>
        <li><b>Vrednosti su od −10 do 10.</b> Nisu sortirane, i jednake ne moraju da budu jedna do druge.</li>
        <li><b>Redosled rezultata nije propisan.</b></li></ul>`],
      ["Pet puta do istog spiska", `
        <ol><li>svi redosledi, pa skup koji odbaci ponovljene;</li>
        <li>oznake uzetih, uz pravilo da se od jednakih uvek prvo troši levi;</li>
        <li>zamene u mestu, gde na jedno mesto svaka vrednost dolazi jednom;</li>
        <li>brojanje: bira se vrednost, a ne komad;</li>
        <li>sledeći redosled po veličini, kom jednaki uopšte ne smetaju.</li></ol>
        <p>Oznaka <b>d</b> u složenosti je broj različitih vrednosti.</p>`],
    ],
  };

  // ---------- 1. svi pa skup ----------
  const CAP = 24, ASK = "if !found.contains(nums) {", ADD = "found.insert(nums.clone());";
  const brute = {
    id: "skup", tab: "1. Svi, pa skup", name: "Svi, pa skup", file: "set_of_all", title: "Napravi sve, odbaci ponovljene", height: HEIGHT,
    time: "O(n · n!)", space: "O(n · K)",
    lead: "Prethodni zadatak bez ikakve izmene: komadi se zamenjuju na sve načine. Pre upisa se pita skup da li je takav redosled već nađen.",
    pro: "Ne treba ni sortiranje ni novo pravilo, pa nema šta da se pogreši", con: "Uradi svih n! i kad je različitih malo, a svaki još prolazi kroz heš",
    why: [["Prednost", "Rešenje za jedan minut, i dobra provera za ostala."], ["Mana", "Ponovljeni se ne izbegavaju, nego se prave pa bacaju."]],
    frames({ nums }) {
      const list = pieces(nums), n = nums.length, f = [], found = [], keys = new Set(), first = tick(), total = factorial(n);
      let made = 0, dups = 0;
      const snap = (o) => f.push({ list: [...list], found: [...found], made, total, ...o });
      snap({ hl: ["arrange(&mut nums, 0, &mut found);"], say: `Komada je ${n}, pa će se napraviti ${n}! = ${ordersN(total)}. Koliko je od toga različitih, ovaj postupak ne zna unapred.` });
      (function arrange(from) {
        if (from + 1 >= n) {
          made++;
          const now = values(list), k = show(now), dup = keys.has(k);
          if (dup) dups++; else { keys.add(k); found.push(now); }
          if (made <= CAP) snap({ hot: found.findIndex((p) => show(p) === k), bad: dup, hl: dup ? [ASK] : [ASK, ADD], say: dup ? `${box(now)} već postoji. ${first("dup") ? "Komadi su na drugim mestima, što pokazuju slova, ali vrednosti su iste. Ceo put do ovog redosleda je bio uzaludan." : "Odbacuje se."}` : `${box(now)} je nov, pa se njegova kopija upisuje.${first("new") ? " Dok se samo pita, kopija nije potrebna." : ""}` });
          return;
        }
        for (let i = from; i < n; i++) { [list[from], list[i]] = [list[i], list[from]]; arrange(from + 1); [list[from], list[i]] = [list[i], list[from]]; }
      })(0);
      snap({ hot: true, answer: found, hl: ["found.into_iter().collect()"], say: `${total > CAP ? `Prikazano je samo prvih ${CAP}. ` : ""}Napravljeno je ${total}, ponovljenih je ${dups}, a različitih ${found.length}. Skup nema poredak, pa u programu rezultat izlazi nasumičnim redom.` });
      return f;
    },
    draw: (f) => [label("cnt", W / 2, 30, `napravljeno: ${f.made} od ${f.total}`, "middle"), ...strip(f.list, 80, () => (f.hot != null ? (f.bad ? "compare" : "found") : "idle")), ...grid(f.found, f.hot, f.bad)],
    article: [
      ["Ideja", `
        <p>Redosledi komada se prave zamenama u mestu, tačno kao u <a href="../leetcode_0046_permutations/index.html#zamene">trećem rešenju zadatka 46</a>. Jedina razlika je na kraju: umesto u spisak, gotov redosled ide u <a href="../../concepts/hashset.html">HashSet</a>.</p>`],
      ["Zašto je tačno", `
        <p>Među svim rasporedima komada je sigurno svaki različit redosled vrednosti, bar jednom. Skup poredi vrednosti, a ne komade, pa od ponovljenih zadrži jedan.</p>`],
      ["Gde se gubi vreme", `
        <p>Za osam brojeva u četiri para različitih redosleda je 2.520, a napravi se 40.320. Šesnaest puta više posla nego što treba. Kad su svi jednaki, napravi se istih 40.320, za jedan jedini redosled.</p>
        <p>I kad ponovljenih nema, skup košta: za svaki redosled se računa heš svih n brojeva, i to dvaput, jednom za pitanje i jednom za upis.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · n!)</b>, bez obzira na to koliko ima jednakih.</p>
        <p><b>Memorija, O(n · K)</b>: skup drži sve različite redoslede pre nego što pređu u rezultat.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>contains(nums)</code> prima <code>&amp;Vec&lt;i32></code>, pa pitanje ne traži kopiju. Samo <code>found.insert(nums.clone())</code> bi bilo kraće, ali bi kopiralo i svaki ponovljen redosled.</li>
        <li><code>into_iter().collect()</code> premesti spiskove iz skupa u <code>Vec</code>. Brojevi se ne prepisuju.</li>
        <li>Redosled iz <code>HashSet</code> se menja od pokretanja do pokretanja. Testovi zato prvo sortiraju rezultat.</li></ul>`],
    ],
  };

  // ---------- 2. oznake ----------
  const SKIP = "if i > 0 && nums[i] == nums[i - 1] && !used[i - 1] {";
  const skip = {
    id: "oznake", tab: "2. Preskakanje", name: "Preskakanje jednakih", file: "skip_equal", title: "Od jednakih prvo onaj levo", height: HEIGHT, fromLeft: true,
    time: "O(n² · K)", space: "O(n)",
    lead: "Vraćanje unazad sa oznakama, uz jedan uslov više: broj se preskače ako je levi sused isti takav, a još slobodan.",
    pro: "Samo jedan uslov više nego bez duplikata, i nema skupa", con: "Uslov je kratak, ali nije očigledno zašto baš takav",
    why: [["Prednost", "Ponovljen redosled se nikad ne započne."], ["Mana", "Petlja pregleda svih n brojeva na svakom mestu, i uzete i preskočene."]],
    frames({ nums: input }) {
      const list = pieces(asc(input)), n = list.length, f = [], used = Array(n).fill(false), chosen = [], found = [], first = tick();
      const snap = (o) => f.push({ list, used: [...used], chosen: values(chosen), found: [...found], ...o });
      const name = (p) => (p.tag ? `${p.v} (komad ${p.tag})` : `${p.v}`);
      f.push({ list: pieces(input), used: [...used], chosen: [], found: [], hl: ["pub fn permute_unique(mut nums: Vec<i32>) -> Vec<Vec<i32>> {"], say: "Brojevi stoje kako su zadati. Jednaki mogu da budu razdvojeni, a pravilo gleda samo levog suseda." });
      snap({ hl: ["nums.sort_unstable();"], say: `Posle sortiranja su jednaki jedan do drugog${String(asc(input)) === String(input) ? " (ovde su već bili)" : ""}. Nijedan još nije uzet.` });
      let undone = [];
      const back = () => { const b = undone; undone = []; return b.length ? `${plural(b.length, "Vraćen je", "Vraćeni su", "Vraćeni su")} ${b.map((p) => p.v).join(", ")}. ` : ""; };
      (function extend() {
        for (let i = 0; i < n; i++) {
          if (used[i]) continue;
          if (i > 0 && list[i].v === list[i - 1].v && !used[i - 1]) {
            snap({ now: i, skip: true, hl: [SKIP], say: `${back()}Na mesto ${chosen.length} bi sada došao ${name(list[i])}, ali levo od njega je isti takav, i slobodan je. ${first("skip") ? `To znači da je vrednost ${list[i].v} na ovom mestu već isprobana, sa levim komadom. Desni bi dao sve iste redoslede, pa se cela grana preskače.` : "Preskače se."}` });
            continue;
          }
          const was = back(), equalUsed = i > 0 && list[i].v === list[i - 1].v;
          used[i] = true; chosen.push(list[i]);
          if (chosen.length < n) {
            snap({ now: i, hl: ["used[i] = true;", "chosen.push(nums[i]);"], say: `${was}Na mesto ${chosen.length - 1} dolazi ${name(list[i])}.${equalUsed && first("ok") ? " Levi sused je isti, ali je <b>već uzet</b>, pa ovo nije ponavljanje: u redosledu su sada oba komada." : ""}` });
            extend();
          } else {
            found.push(values(chosen));
            snap({ now: i, leaf: true, hot: found.length - 1, hl: ["found.push(chosen.clone());"], say: `${was}Poslednji slobodan je ${name(list[i])}. ${box(values(chosen))} je pun i ide u rezultat.${first("leaf") ? " Ne treba ni proveriti da li već postoji: pravilo to garantuje." : ""}` });
          }
          undone.push(chosen.pop()); used[i] = false;
        }
      })();
      snap({ hot: true, answer: found, hl: ["extend(&nums, &mut used, &mut chosen, &mut found);"], say: `Nađeno je ${ordersN(found.length)}, i svaki je napravljen tačno jednom.` });
      return f;
    },
    draw: (f) => [label("nl", 20, 50, "nums"),
      ...f.list.map((p, i) => mark.cell("n" + p.key + "/" + p.v, 130 + i * 70, 24, 64, 40, p.v, { state: i === f.now ? (f.skip ? "compare" : "active") : f.used[i] ? "seen" : "idle", sub: f.used[i] ? "uzet" : p.tag })),
      ...slots("c", "chosen", 112, f.list.length, f.chosen, () => (f.leaf ? "found" : "active")), ...grid(f.found, f.hot)],
    article: [
      ["Ideja", `
        <p>Ponovljeni redosledi nastaju zato što isti izgled može da se postigne sa više komada. Ako se dogovorimo da se jednaki uvek troše <b>sleva nadesno</b>, svaki izgled ima samo jedan dozvoljen način.</p>
        <p>Uslov u kodu je baš taj dogovor. Ako je levi od dva jednaka još slobodan, desni ne sme da se uzme pre njega.</p>`],
      ["Zašto je tačno", `
        <p><b>Ništa se ne ponavlja.</b> U svakom napravljenom redosledu su komadi iste vrednosti poređani 1a, 1b, 1c. Za dati izgled postoji samo jedan takav raspored komada.</p>
        <p><b>Ništa ne nedostaje.</b> Uzmi bilo koji izgled i njegove jednake vrednosti označi sleva nadesno. Taj raspored poštuje dogovor na svakom mestu, pa ga pretraga nikad ne preskoči.</p>`],
      ["Znak uzvika", `
        <p>Najčešće pitanje uz ovaj zadatak je da li treba <code>!used[i - 1]</code> ili <code>used[i - 1]</code>. Iznenađujuće, oba daju tačan rezultat. Sa drugim se jednaki troše zdesna nalevo.</p>
        <p>Razlika je u brzini. Sa uzvikom se suvišna grana odbaci odmah, na mestu gde bi počela. Bez njega se u nju uđe, pa se tek dublje ispostavi da preostali levi komad više nikad ne sme da se uzme, i grana propadne.</p>`],
      ["Zašto je sortiranje obavezno", `
        <p>Uslov poredi samo susede. Za <code>[1, 2, 1]</code> bez sortiranja jedinice nisu jedna do druge, pa bi svaki redosled izašao dvaput. To je isto pravilo kao kod <a href="../../concepts/preskakanje-duplikata.html">preskakanja duplikata</a> u zadatku <a href="../leetcode_0040_combination_sum_2/index.html#vracanje">Combination Sum II</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² · K).</b> Nijedna grana nije uzaludna: svaki poziv vodi bar do jednog redosleda. Na putu do njega je n poziva, a svaki pregleda n brojeva. To je gornja granica, jer susedni redosledi dele veći deo puta.</p>
        <p><b>Memorija, O(n)</b>: oznake, spisak u izradi i rekurzija.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Provera <code>i > 0</code> mora da bude prva. Znak <code>&amp;&amp;</code> staje na prvom netačnom uslovu, pa se <code>nums[i - 1]</code> za i = 0 nikad ne čita.</li>
        <li>Jednaki su ravnopravni, pa je <code>sort_unstable</code> dovoljan.</li></ul>`],
    ],
  };

  // ---------- 3. zamene ----------
  const DOWN = "nums.swap(from, i); // dovedi izabranog", UP = "nums.swap(from, i); // vrati kako je bilo", SEEN = "if nums[from..i].contains(&nums[i]) {";
  const seen = {
    id: "zamene", tab: "3. Zamene", name: "Zamene bez ponavljanja", file: "seen_values", title: "Na jedno mesto svaka vrednost jednom", height: HEIGHT,
    time: "O(n² · K)", space: "O(n)",
    lead: "Zamene u mestu, a pre svake se pogleda da li je ista vrednost već stajala na ovom mestu. Ako jeste, njena grana bi bila ista.",
    pro: "Ne treba ni sortiranje ni oznake", con: "Svaka provera prolazi kroz deo niza",
    why: [["Prednost", "Pravilo je neposredno: isto mesto, ista vrednost, drugi put ne."], ["Mana", "I dalje svaku zamenu mora da poništi."]],
    frames({ nums }) {
      const list = pieces(nums), n = nums.length, f = [], found = [], first = tick();
      const snap = (o) => f.push({ list: [...list], found: [...found], ...o });
      snap({ from: 0, hl: ["arrange(&mut nums, 0, &mut found);"], say: "Ništa još nije izabrano. Niz se ne sortira: pravilo radi i kad su jednaki razdvojeni." });
      (function arrange(from) {
        if (from + 1 >= n) {
          found.push(values(list));
          snap({ from: n, hot: found.length - 1, hl: ["found.push(nums.clone());"], say: `Desno je ostao samo jedan broj, pa je redosled gotov: ${box(values(list))}.` });
          return;
        }
        for (let i = from; i < n; i++) {
          const twin = list.findIndex((p, k) => k >= from && k < i && p.v === list[i].v);
          if (twin >= 0) {
            snap({ from, look: [twin, i], hl: [SEEN], say: `Na mesto ${from} bi sada došao ${list[i].v} sa mesta ${i}. Ali ista vrednost stoji i na mestu ${twin}, između ${from} i ${i}. ${first("skip") ? "Petlja je to mesto već obradila, dakle ta vrednost je na mestu " + from + " već bila. Grana bi dala iste redoslede, pa se preskače." : "Već je bila na redu, preskače se."}` });
            continue;
          }
          [list[from], list[i]] = [list[i], list[from]];
          snap({ from: from + 1, sw: [from, i], hl: [DOWN], say: i === from ? `Na mestu ${from} prvo ostaje ${list[from].v}, koji je već tu.` : `Vrednost ${list[from].v} još nije bila na mestu ${from}. Dolazi sa mesta ${i}, a ${list[i].v} odlazi tamo.` });
          arrange(from + 1);
          [list[from], list[i]] = [list[i], list[from]];
          if (i !== from) snap({ from, sw: [from, i], back: true, hl: [UP], say: `Zamena se poništava: mesta ${from} i ${i} su opet kao pre. ${first("undo") ? "To je ovde dvostruko važno. I provera ponavljanja računa na to da levo od i stoje tačno brojevi koji su već isprobani." : ""}` });
        }
      })(0);
      snap({ from: 0, hot: true, answer: found, hl: ["arrange(&mut nums, 0, &mut found);"], say: `Nađeno je ${ordersN(found.length)}, bez ijednog ponovljenog.` });
      return f;
    },
    draw(f) {
      const n = f.list.length, y = 76;
      return [...strip(f.list, y, (i) => (f.hot != null ? "found" : f.look?.includes(i) ? "compare" : f.sw?.includes(i) ? "active" : i < f.from ? "seen" : "idle")),
        ...(f.sw ? swapArc(...f.sw, n, y, f.back ? "idle" : "active") : f.look ? swapArc(...f.look, n, y, "compare") : []),
        ...(f.hot == null ? [label("lft", mid(0, n) - CW / 2 - 16, y + 28, f.from ? "izabrano" : "", "end"), label("rgt", mid(n - 1, n) + CW / 2 + 16, y + 28, f.from < n ? "čeka" : ""), cut(f.from, n, y - 8)] : []),
        ...grid(f.found, f.hot)];
    },
    article: [
      ["Ideja", `
        <p>Kod zamena se na mesto <code>from</code> redom dovode svi brojevi iz desnog dela. Ako su dva od njih jednaka, posle prve i posle druge zamene desni deo sadrži iste brojeve, samo drugačije poređane. Pošto se ionako obilaze svi njegovi redosledi, rezultat bi bio isti.</p>
        <p>Dovoljno je dakle da na jedno mesto svaka <b>vrednost</b> dođe jednom.</p>`],
      ["Zašto je provera tačna", `
        <p>U krugu i su već obrađena mesta od <code>from</code> do <code>i - 1</code>. Pošto se svaka zamena poništi, na njima opet stoje isti brojevi kao na početku petlje. Zato je <code>nums[from..i]</code> tačno spisak onih koji su već isprobani.</p>`],
      ["Zamka sa sortiranjem", `
        <p>Primamljivo je sortirati niz i porediti samo sa levim susedom, kao u prethodnom rešenju. Ovde to <b>ne radi</b>. Zamene kvare poredak desnog dela, pa jednaki na manjoj dubini više nisu susedi. Na primer, od <code>[1, 1, 2, 3]</code> zamenom krajeva nastaje <code>[3, 1, 2, 1]</code>, i desno od trojke dve jedinice više nisu susedi. Takav program za taj niz vrati 14 redosleda umesto 12.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² · K).</b> Nema uzaludnih grana. Provera u jednoj petlji poredi najviše n · (n − 1) / 2 parova, ali petlja je duga samo na malim dubinama, gde je poziva malo. Na najvećim dubinama, gde ih je najviše, desno su dva ili tri broja.</p>
        <p><b>Memorija, O(n)</b>, za rekurziju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>nums[from..i]</code> je <a href="../../concepts/isecak.html">isečak</a>, a <code>contains</code> traži redom. Za i = from je prazan, pa prvi broj uvek prođe.</li>
        <li>Za ovako kratke delove je to brže od skupa: <code>HashSet</code> bi za svaki poziv zauzimao memoriju i računao heš.</li></ul>`],
    ],
  };

  // ---------- 4. brojanje ----------
  const counts = {
    id: "brojanje", tab: "4. Brojanje", name: "Brojanje vrednosti", file: "counts", title: "Koja vrednost, a ne koji komad", height: HEIGHT, fromLeft: true,
    time: "O(n · d · K)", space: "O(n)",
    lead: "Jednaki brojevi se spoje u par: vrednost i koliko je ima. Na svako mesto dolazi redom svaka vrednost koje još ima, pa duplikat ne može ni da nastane.",
    pro: "Nema pravila o preskakanju: komadi više i ne postoje", con: "Priprema i dva odvojena spiska se ne isplate kad su svi brojevi različiti",
    why: [["Prednost", "Petlja ide kroz različite vrednosti, pa je kratka kad ima mnogo jednakih."], ["Mana", "Kad su svi različiti, isto je što i oznake, sa većim zapisom."]],
    frames({ nums }) {
      const left = groups(nums), n = nums.length, f = [], chosen = [], found = [], first = tick();
      const snap = (o) => f.push({ left: left.map((g) => [...g]), chosen: [...chosen], found: [...found], n, ...o });
      snap({ hl: [".map(|group| (group[0], group.len()))"], say: `Niz se sortira i podeli na grupe jednakih. Od ${n} ${plural(n, "broja", "broja", "brojeva")} ${left.length === 1 ? "ostaje 1 par" : `ostaju ${left.length} ${plural(left.length, "par", "para", "parova")}`}: vrednost, a ispod koliko je još ima.` });
      let undone = [];
      (function extend() {
        for (let k = 0; k < left.length; k++) {
          const b = undone; 
          if (!left[k][1]) { if (first("zero")) { snap({ now: k, empty: true, hl: ["if count == 0 {"], say: `Vrednost ${left[k][0]} je potrošena, pa na mesto ${chosen.length} ne može da dođe.` }); } continue; }
          undone = [];
          const was = b.length ? `${plural(b.length, "Vraćen je", "Vraćeni su", "Vraćeni su")} ${b.join(", ")}. ` : "";
          left[k][1]--; chosen.push(left[k][0]);
          const rest = left[k][1];
          if (chosen.length < n) {
            snap({ now: k, hl: ["left[k].1 -= 1;", "chosen.push(value);"], say: `${was}Na mesto ${chosen.length - 1} dolazi ${left[k][0]}, i ostaje ih još ${rest}. ${first("pick") ? "Koji je to komad, ne pita se: svi su isti." : ""}` });
            extend();
          } else {
            found.push([...chosen]);
            snap({ now: k, leaf: true, hot: found.length - 1, hl: ["found.push(chosen.clone());"], say: `${was}Poslednji je ${left[k][0]}, i sve je potrošeno. ${box(chosen)} ide u rezultat.` });
          }
          undone.push(chosen.pop()); left[k][1]++;
        }
      })();
      snap({ hot: true, answer: found, hl: ["extend(&mut left, nums.len(), &mut chosen, &mut found);"], say: `Nađeno je ${ordersN(found.length)}. Izašli su po veličini, jer su i vrednosti poređane.` });
      return f;
    },
    draw: (f) => [label("ll", 20, 50, "left"), ...f.left.map(([v, c], k) => mark.cell("g" + v, 130 + k * 84, 24, 76, 40, v, { state: k === f.now ? (f.empty ? "compare" : "active") : c ? "idle" : "dim", sub: `još ${c}` })),
      ...slots("c", "chosen", 112, f.n, f.chosen, () => (f.leaf ? "found" : "active")), ...grid(f.found, f.hot)],
    article: [
      ["Ideja", `
        <p>Prethodna rešenja su imala više istih komada, pa pravilo koje jedan od njih zabranjuje. Ovo menja samo pitanje. Umesto „koji broj iz niza dolazi na ovo mesto“, pita „<b>koja vrednost</b>“. Svaka vrednost se u petlji javlja jednom, pa nema šta da se ponovi.</p>
        <p>Jedino se mora pamtiti koliko je koje vrednosti još ostalo.</p>`],
      ["Zašto je tačno", `
        <p>Dva različita puta kroz pretragu se na nekom mestu prvi put razdvoje, i tu su izabrane različite vrednosti. Redosledi im se zato razlikuju. A svaki redosled se dobije tako što se na svakom mestu izabere baš njegova vrednost.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · d · K)</b>, gde je d broj različitih vrednosti. Do svakog redosleda je n poziva, a svaki pregleda d vrednosti. Kad je d mnogo manje od n, to je osetno manje od preskakanja jednakih. Kad su svi različiti, d = n.</p>
        <p><b>Memorija, O(n)</b>: parovi, spisak u izradi i rekurzija.</p>`],
      ["Kada je najbolje", `
        <p>Kad vrednosti ima malo, a komada mnogo. Na primer za redoslede od deset nula i dve jedinice petlja ima dva koraka, a ne dvanaest.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/chunk-by.html">chunk_by</a> deli sortiran niz na grupe jednakih, a <code>(group[0], group.len())</code> je vrednost i broj komada.</li>
        <li><code>let (value, count) = left[k];</code> kopira par. Zato posle toga <code>left[k].1</code> sme da se menja.</li>
        <li><code>left[k].1</code> je drugi član para. Da ih ima više, bolja bi bila struktura sa imenima.</li></ul>`],
    ],
  };

  // ---------- 5. sledeći redosled ----------
  const RISE = "let rise = nums.windows(2).rposition(|pair| pair[0] < pair[1]);";
  const next = {
    id: "sledeci", tab: "5. Sledeći redosled", name: "Sledeći redosled", file: "next_order", title: "Uvek na prvi veći", height: HEIGHT, best: true, technique: ["In-place modification"],
    time: "O(n · K)", space: "O(1)",
    lead: "Niz se sortira, pa se stalno traži prvi veći redosled, kao u zadatku 31. Sledeći je uvek <b>strogo veći</b>, pa isti ne može da se pojavi dvaput.",
    pro: "Nema rekurzije, nema dodatne memorije, i nema nijednog pravila o duplikatima", con: "Korak treba znati ili izvesti; sam kod ne objašnjava zašto radi",
    why: [["Zašto je izabrano", "Najbolja složenost, najmanje memorije i najbrže u merenju."], ["Ključ", "Poredi se sa &lt; i &gt;, pa jednaki brojevi sami ispadnu iz igre."]],
    frames({ nums: input }) {
      const list = pieces(asc(input)), n = list.length, f = [], found = [], first = tick();
      const snap = (o) => f.push({ list: [...list], found: [...found], ...o });
      f.push({ list: pieces(input), found: [], hl: ["pub fn permute_unique(mut nums: Vec<i32>) -> Vec<Vec<i32>> {"], say: "Brojevi stoje kako su zadati. Da se nijedan redosled ne bi propustio, mora da se krene od najmanjeg." });
      for (;;) {
        found.push(values(list));
        let i = n - 2;
        while (i >= 0 && list[i].v >= list[i + 1].v) i--;
        snap({ hot: found.length - 1, hl: found.length === 1 ? ["nums.sort_unstable();", "found.push(nums.clone());"] : ["found.push(nums.clone());"], say: found.length === 1 ? `Sortiran niz ${box(found[0])} je najmanji redosled.` : `${box(found.at(-1))} je prvi veći od prethodnog, pa sigurno nije ponovljen.` });
        if (i < 0) { snap({ hot: true, answer: found, hl: ["return found;"], say: `Nigde ne stoji manji broj ispred većeg, dakle ovo je najveći redosled. Ukupno je nađeno ${found.length}, i poređani su po veličini.` }); return f; }
        const equal = list.some((p, k) => k > i && k + 1 < n && p.v === list[k + 1].v);
        snap({ i, hl: [RISE], say: `Zdesna, prvi broj iza kog stoji veći je ${list[i].v} na mestu ${i}.${equal && first("equal") ? " Dva jednaka suseda desno od njega ne računaju se kao porast, jer uslov traži strogo manje." : first("rise") ? " Sve iza njega nigde ne raste, pa od toga veći redosled ne može da se napravi." : ""}` });
        let j = n - 1; while (list[j].v <= list[i].v) j--;
        const twins = list.slice(i + 1).filter((p) => p.v === list[j].v).length;
        [list[i], list[j]] = [list[j], list[i]];
        snap({ i, j, hl: ["let j = nums.iter().rposition(|&x| x > nums[i]).unwrap();", "nums.swap(i, j);"], say: `Na mesto ${i} dolazi ${list[i].v}, najmanji veći od ${list[j].v}.${twins > 1 && first("twins") ? ` U repu ih ima ${twins}, a uzima se poslednji. Tako rep i posle zamene nigde ne raste.` : ""}` });
        const tail = list.slice(i + 1).reverse(); list.splice(i + 1, tail.length, ...tail);
        if (tail.length > 1) snap({ i, rev: true, hl: ["nums[i + 1..].reverse();"], say: `Rep se obrne, pa iza porasta stoji najmanji mogući ostatak. ${first("rev") ? "Zato se između ovog i prethodnog redosleda ništa nije preskočilo." : ""}` });
      }
    },
    draw(f) {
      const n = f.list.length, y = 76;
      return [...strip(f.list, y, (k) => (f.hot != null ? "found" : k === f.i ? (f.rev ? "seen" : "active") : k === f.j ? "compare" : f.i != null && k > f.i ? (f.rev ? "found" : "idle") : f.i != null ? "seen" : "idle")),
        ...(f.j != null ? swapArc(f.i, f.j, n, y) : []),
        ...(f.i != null ? [label("tail", (mid(f.i + 1, n) + mid(n - 1, n)) / 2, y + 88, f.rev ? "rep, obrnut" : "rep", "middle")] : []),
        ...grid(f.found, f.hot)];
    },
    article: [
      ["Ideja", `
        <p>Različiti redosledi mogu da se poređaju po veličini, kao reči u rečniku. U takvom spisku nema dva ista. Ako se od svakog prelazi pravo na prvi veći, obiđu se svi, i svaki jednom. O jednakim brojevima ne mora da se razmišlja uopšte.</p>
        <p>Korak je rešenje zadatka <a href="../leetcode_0031_next_permutation/index.html#obrtanje">Next Permutation</a>, a kod je isti kao u <a href="../leetcode_0046_permutations/index.html#sledeci">zadatku 46</a>. Nije promenjen nijedan znak osim imena funkcije i rezervisanja memorije.</p>`],
      ["Gde su nestali duplikati", `
        <p>U dva poređenja. Mesto koje raste mora da bude <b>strogo</b> manje od svog desnog suseda, pa dva jednaka suseda nikad ne pokrenu promenu. Broj koji dolazi mora da bude <b>strogo</b> veći, pa se jedinica nikad ne zameni drugom jedinicom.</p>
        <p>Da u prvom poređenju stoji <code>&lt;=</code>, postupak bi na <code>[1, 1]</code> našao mesto koje „raste“, a onda u repu ne bi bilo većeg broja. <code>unwrap</code> bi prekinuo program.</p>`],
      ["Zašto je tačno", `
        <p>Sortiran niz je najmanji redosled, a onaj koji nigde ne raste najveći. Korak između njih uvek daje prvi veći, bez preskakanja. Dokaz je uz zadatak 31, i tamo su jednaki brojevi već uračunati.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · K).</b> Za svaki od K redosleda se uradi najviše jedan prolaz kroz niz, jedna zamena, jedno obrtanje i jedna kopija. To je za ceo red veličine manje od vraćanja unazad, a manje od ovoga ne može: rezultat ima n · K brojeva.</p>
        <p>Kad su svi brojevi jednaki, posao je gotov posle jednog prolaza.</p>
        <p><b>Memorija, O(1)</b> preko samog rezultata.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Ovde se ne rezerviše n! mesta kao u prethodnom zadatku, jer bi za mnogo jednakih to bilo ogromno i prazno. <code>Vec</code> raste sam, udvostručavanjem.</li>
        <li><a href="../../concepts/let-else.html">let else</a> izlazi iz petlje kad nema mesta koje raste. Pošto <code>return</code> predaje <code>found</code>, kopija rezultata se ne pravi.</li>
        <li><a href="../../concepts/rposition.html">rposition</a> bira <b>poslednji</b> veći broj u repu. Kad ih je više jednakih, to je važno za obrtanje.</li></ul>`],
    ],
  };

  LC.start({
    number: 47, title: "Permutations II", difficulty: "Srednje", url: "https://leetcode.com/problems/permutations-ii/",
    meta: {
      date: "2026-12-13",
      card: "sve-kombinacije",
      summary: "Svi različiti redosledi datih brojeva, kad među njima može da bude jednakih.",
      topics: ["Factorial", "Lexicographic order", "Array", "Permutations"],
      techniques: ["Brute force", "In-place modification", "Counting", "Skipping duplicates", "Recursion", "Sorting", "Backtracking"],
      structures: ["HashSet", "Vec"],
      rust: ["chunk_by", "clone", "Slice", "let else", "push and pop", "rposition", "swap and reverse"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 14 }],
      presets: [
        { label: "Dva para, izmešana", values: { nums: "2, 1, 2, 1" } },
        { label: "LeetCode 1", values: { nums: "1, 1, 2" } },
        { label: "LeetCode 2: svi različiti", values: { nums: "1, 2, 3" } },
        { label: "Svi jednaki", values: { nums: "5, 5, 5, 5" } },
        { label: "Jedan par, razdvojen", values: { nums: "1, 2, 3, 1" } },
        { label: "Pet brojeva", values: { nums: "0, 7, 0, 7, 0" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); return +t + 0; });
        if (!nums.length || nums.length > 5) throw new Error("nums: za prikaz treba od 1 do 5 brojeva.");
        if (nums.some((x) => Math.abs(x) > 10)) throw new Error("nums: brojevi su između −10 i 10.");
        if (solve(nums).length > 12) throw new Error("Za prikaz je previše redosleda (najviše 12). Uzmi manje brojeva ili više jednakih.");
        return { nums };
      },
      random(rnd) {
        for (;;) {
          const range = 1 + Math.floor(rnd() * 4), shift = Math.floor(rnd() * 12) - 8;
          const nums = Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => Math.floor(rnd() * range) + shift);
          if (solve(nums).length <= 12) return { nums };
        }
      },
      /** Nezavisno od scena: svi rasporedi komada, pa skup. */
      valid({ nums }, ans) {
        const every = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => every(l.filter((_, k) => k !== i)).map((r) => [x, ...r])));
        const want = new Set(every(nums).map(String)), got = new Set(ans.map(String));
        return got.size === ans.length && got.size === want.size && [...got].every((k) => want.has(k));
      },
    },
    scenes: [task, brute, skip, seen, counts, next],
    compare: {
      nLabel: "broj elemenata",
      race: [4, 5, 6, 7, 8],
      layouts: [["pairs", "svaka vrednost dvaput"], ["distinct", "svi različiti"], ["equal", "svi jednaki"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u krugu dobija drugačiji, izmešan niz, a svako merenje teče u zasebnom procesu. Pravljenje rezultata se meri, a oslobađanje ne. Kod parova sa neparnim n jedna vrednost se javlja jednom. Zadatak dozvoljava najviše 8 brojeva.",
      verdictTitle: "Izabrano: sledeći redosled",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => `${round(v / 1000)} µs`;
        const p = at("pairs", 8), d = at("distinct", 8), e = at("equal", 8), rows = Object.values(bench).flat();
        const span = (f) => { const r = rows.map((x) => x[f] / x.next_order), s = (v) => num(Math.round(v * 10) / 10); return `od ${s(Math.min(...r))} do ${s(Math.max(...r))}`; };
        const layoutName = { pairs: "parova", distinct: "različitih", equal: "jednakih" };
        const lost = Object.entries(bench).flatMap(([l, rs]) => rs.flatMap((r) => { const b = ["set_of_all", "skip_equal", "seen_values", "counts"].reduce((a, k) => (r[k] < r[a] ? k : a)); return r[b] < r.next_order * 0.97 ? [`n = ${r.n} kod ${layoutName[l]}, ${round((r.next_order / r[b] - 1) * 100)} %`] : []; }));
        return `<p>Jedino ima složenost O(n · K), a to je i veličina samog rezultata, pa bolja ne postoji. Ne traži dodatnu memoriju i nema pravilo o duplikatima koje može da se pogreši. Za 8 brojeva u četiri para svih 2.520 redosleda nastane za ${us(p.next_order)}.</p>
        <ul><li><b>Zašto ne svi pa skup:</b> uvek napravi svih n!. Za četiri para traje ${us(p.set_of_all)}, a za osam jednakih ${us(e.set_of_all)}, prema ${round(e.next_order)} ns. I kad su svi različiti, skup ga usporava ${num(Math.round((d.set_of_all / d.next_order) * 10) / 10)} puta.</li>
        <li><b>Zašto ne zamene bez ponavljanja:</b> najbliže je, a trajalo je ${span("seen_values")} puta duže. Dobar izbor ako ne želiš da se sećaš koraka iz zadatka 31.</li>
        <li><b>Zašto ne brojanje vrednosti:</b> ${span("counts")} puta duže. Kratku petlju plaća pripremom grupa i rekurzijom.</li>
        <li><b>Zašto ne preskakanje jednakih:</b> ${span("skip_equal")} puta duže, jer na svakom mestu pregleda svih n oznaka. Ipak je to oblik koji se najlakše menja kad se dodaju novi uslovi.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde, ni sa jednakim ni sa različitim brojevima."}</li></ul>`;
      },
      article: [
        ["Četiri odgovora na isto pitanje", `
          <p>Svako rešenje mora nekako da spreči da isti redosled izađe dvaput:</p>
          <ul><li><b>Ukloni naknadno.</b> Skup odbaci ono što je već napravljeno.</li>
          <li><b>Zabrani višak.</b> Preskakanje i zamene puste samo jedan od jednakih komada na isto mesto.</li>
          <li><b>Promeni pitanje.</b> Brojanje bira vrednosti, pa jednakih komada više nema.</li>
          <li><b>Idi samo naviše.</b> Sledeći redosled je uvek strogo veći od prethodnog.</li></ul>
          <p>Prvi način radi uvek i svuda, ali plaća svaki duplikat. Ostali ga nikad ne naprave.</p>`],
        ["Zašto Hipov algoritam ne dolazi u obzir", `
          <p>U prethodnom zadatku je izabran <a href="../leetcode_0046_permutations/index.html#hip">Hipov algoritam</a>. On menja komade po brojevima mesta i ne gleda vrednosti, pa bi ovde napravio svih n! rasporeda. Nema ni mesta na kom bi se cela grupa ponovljenih preskočila, jer svaki sledeći redosled zavisi od prethodnog.</p>
          <p>Zadaci se razlikuju u jednoj reči, a izbor se promenio. Zato vredi pogledati uslove pre nego što se prepiše poznato rešenje.</p>`],
        ["Kako čitati grafikon", `
          <ul><li><b>Svaka vrednost dvaput:</b> četiri rešenja rastu sa K, a skup sa n!. Razmak između njih se zato širi.</li>
          <li><b>Svi različiti:</b> K = n!, pa su linije paralelne. Razlikuje se samo cena jednog redosleda.</li>
          <li><b>Svi jednaki:</b> K = 1. Četiri linije su skoro ravne, a skup i dalje raste kao n!.</li></ul>`],
        ["Kada koje rešenje", `
          <ul><li><b>Svi različiti redosledi, bez drugih uslova:</b> sledeći redosled.</li>
          <li><b>Postoje uslovi koji odsecaju grane:</b> preskakanje jednakih, ili brojanje kad vrednosti ima malo.</li>
          <li><b>Elementi ne mogu da se porede po veličini</b>, samo po jednakosti: zamene bez ponavljanja. Jedine ne traže poredak, a ni heš.</li>
          <li><b>Treba samo broj redosleda:</b> formula sa faktorijelima, bez ikakvog nabrajanja.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Skup viđenih vrednosti na svakoj dubini</b>, kao <code>HashSet</code> ili kao bitovi jednog broja. To su zamene bez ponavljanja, sa drugačijom proverom. Vrednosti od −10 do 10 bi stale u 21 bit.</li>
          <li><b>Umetanje bez ponavljanja.</b> Novi broj se umeće u kraće redoslede, ali najdalje do prvog sebi jednakog. Tačno je, ali čuva sve kraće redoslede, kao i <a href="../leetcode_0046_permutations/index.html#umetanje">umetanje</a> u zadatku 46.</li>
          <li><b>Svi redosledi, pa sortiranje i <code>dedup</code>.</b> Ista ideja kao skup, a u memoriji bi stajalo svih n! redosleda odjednom.</li></ul>`],
      ],
    },
  });
})();
