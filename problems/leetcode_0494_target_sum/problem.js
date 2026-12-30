// Target Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const ways = (n) => `${n} ${plural(n, "način", "načina", "načina")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const show = (v) => String(v).replace("-", "−");
  const par = (v) => (v < 0 ? `(${show(v)})` : show(v));
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const MAX = 5, MAX_TOTAL = 12;

  // ---------- račun ----------
  /** Svi izbori znakova redom kojim ih daje rekurzija: prvo plus. */
  const choices = (n) => range(2 ** n).map((m) => range(n).map((i) => ((m >> (n - 1 - i)) & 1 ? -1 : 1)));
  const total = (nums, signs) => sum(nums.map((x, i) => signs[i] * x));
  const good = (nums, target) => choices(nums.length).filter((s) => total(nums, s) === target);
  const formula = (nums, signs) => nums.map((x, i) => `${signs[i] > 0 ? "+" : "−"}${x}`).join(" ");

  // ---------- crtanje ----------
  const X0 = 40, CW = 66;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const row = (nums, y, look, text = (i) => nums[i]) => nums.map((_, i) => mark.cell("n" + i, X0 + i * CW, y, CW - 8, 40, text(i), { size: 20, state: look(i) }));
  const signed = (nums, signs) => (i) => `${signs[i] > 0 ? "+" : "−"}${nums[i]}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ispred svakog broja plus ili minus", height: 340,
    lead: "Ispred svakog broja se stavi <b>+</b> ili <b>−</b>, pa se sve sabere. Na koliko različitih načina rezultat može da bude tačno <code>target</code>? Nijedan broj ne sme da se izostavi, a redosled ostaje.",
    frames({ nums, target }) {
      const all = good(nums, target), S = sum(nums), n = nums.length, f = [], zero = nums.indexOf(0);
      f.push({ say: `${plural(n, "Broj je", "Brojevi su", "Brojevi su")} ${nums.join(", ")}, a cilj ${show(target)}. Za svaki broj su dve mogućnosti, pa je ukupno 2 na ${n}, dakle ${ways(2 ** n)} da se stave znakovi.` });
      if (all.length) {
        const s = all[0], plus = nums.filter((_, i) => s[i] > 0), minus = nums.filter((_, i) => s[i] < 0), P = sum(plus), N = sum(minus);
        f.push({ signs: s, say: `Jedan način: ${formula(nums, s)} = ${show(target)}.` });
        f.push({ signs: s, groups: [plus, minus], say: `Isti način, drugačije pročitan: znak samo kaže u koju <b>grupu</b> ide broj. Sa plusom je ukupno ${P}, a sa minusom ${N}. Razlika je ${P} − ${N} = ${show(target)}.` });
        f.push({ signs: s, groups: [plus, minus], law: true, say: `Obe grupe zajedno uvek imaju ${S}, jer svaki broj mora u jednu od njih. Razlika mora da bude ${show(target)}. Dva uslova, dve nepoznate: grupa sa plusom ima (${S} + ${par(target)}) / 2 = <b>${P}</b>, a sa minusom (${S} − ${par(target)}) / 2 = <b>${N}</b>. To važi za <b>svaki</b> uspešan način, pa je dovoljno prebrojati grupe sa tim zbirom.` });
        if (zero >= 0) {
          const flip = s.map((v, i) => (i === zero ? -v : v));
          f.push({ signs: flip, groups: [nums.filter((_, i) => flip[i] > 0), nums.filter((_, i) => flip[i] < 0)], law: true, zero, say: `Nula je prešla u drugu grupu, a zbirovi su ostali isti. Ipak je to <b>drugi način</b>, jer je znak drugačiji. Zato svaka nula udvostruči odgovor.` });
        }
        f.push({ signs: s, done: true, answer: all.length, say: `Takvih načina ima <b>${all.length}</b> od ${2 ** n}. Traži se samo broj, a ne i spisak.` });
      } else {
        const why = Math.abs(target) > S ? `I kad svi brojevi imaju isti znak, stiže se najdalje do ${S}, odnosno do ${show(-S)}. Cilj ${show(target)} je izvan toga.` : (S + target) % 2 ? `Zbir svih brojeva je ${S}. Kad jedan broj promeni znak, rezultat se promeni za <b>dvostruku</b> vrednost, dakle za paran broj. Zato svi mogući rezultati imaju istu parnost kao ${S}, a ${show(target)} je nema.` : `Zbir je ${S}, pa bi grupa sa plusom morala da ima (${S} + ${par(target)}) / 2 = ${(S + target) / 2}. Od ovih brojeva se to ne može sastaviti.`;
        f.push({ signs: nums.map(() => 1), law: true, say: why });
        f.push({ signs: nums.map(() => 1), done: true, answer: 0, say: "Odgovor je <b>0</b>." });
      }
      return f;
    },
    draw(f, { nums, target }) {
      const S = sum(nums), m = [label("t", X0, 24, f.signs ? "nums sa znakovima" : "nums"), mark.text("g", W - X0, 60, `cilj: ${show(target)}`, { anchor: "end", cls: "strong", size: 18 }), label("s", W - X0, 24, `zbir svih: ${S}`, { anchor: "end" }),
        ...row(nums, 36, (i) => (i === f.zero ? "compare" : !f.signs || !f.answer && f.done ? "idle" : f.signs[i] > 0 ? "active" : "seen"), f.signs ? signed(nums, f.signs) : undefined)];
      if (f.groups) f.groups.forEach((g, k) => m.push(label("l" + k, X0, 118 + k * 76, `${k ? "sa minusom" : "sa plusom"}: ${sum(g)}`), ...(g.length ? g.map((x, i) => mark.cell(`${k}b${i}`, X0 + i * CW, 128 + k * 76, CW - 8, 36, x, { size: 18, state: x === 0 && f.zero != null ? "compare" : k ? "seen" : "active" })) : [mark.cell(`${k}none`, X0, 128 + k * 76, 100, 36, "nijedan", { size: 14, state: "ghost" })])));
      if (f.groups && f.law) m.push(label("r1", 430, 150, `zajedno: ${S}`, { size: 16 }), label("r2", 430, 226, `razlika: ${show(target)}`, { size: 16 }));
      if (!f.groups && f.law) m.push(center("w", 150, Math.abs(target) > S ? `najdalje: od ${show(-S)} do ${S}` : (S + target) % 2 ? `${S} i ${show(target)} nemaju istu parnost` : `treba grupa sa zbirom ${(S + target) / 2}`));
      if (f.done) m.push(center("d", f.groups ? 310 : 150, `odgovor: ${f.answer}`, 22));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Na papiru su brojevi u redu, a između njih praznine. U svaku prazninu, i ispred prvog broja, upisuje se plus ili minus. Koliko upisa daje traženi rezultat?</p>
        <pre>nums = [1,1,1,1,1], target = 3  ->  5
nums = [1],         target = 1  ->  1</pre>
        <p>U prvom primeru tačno jedna jedinica mora da dobije minus, a to može biti bilo koja od pet.</p>`],
      ["Svođenje na jednu grupu", `
        <p>Neka je P zbir brojeva sa plusom, N zbir brojeva sa minusom, S zbir svih, a T cilj. Tada je:</p>
        <pre>P + N = S      svaki broj je u tačno jednoj grupi
P − N = T      tako glasi zadatak</pre>
        <p>Sabiranjem se dobija 2P = S + T, dakle <b>P = (S + T) / 2</b>. Oduzimanjem 2N = S − T, dakle <b>N = (S − T) / 2</b>.</p>
        <p>Važi i obrnuto: ako neka grupa ima zbir (S + T) / 2, a svi ostali dobiju minus, rezultat je P − (S − P) = 2P − S = T. Zato izbor znakova i izbor grupe idu jedan na jedan, i broj načina je isti. Pitanje o znakovima je postalo pitanje o ${concept("podskupovi", "podskupovima")}: koliko ih ima zadat zbir.</p>`],
      ["Parnost i domet", `
        <ul><li><b>Neparno S + T.</b> Grupa bi morala da ima polovičan zbir, pa načina nema. Vidi ${concept("parnost", "Parnost")}.</li>
        <li><b>Cilj veći od zbira.</b> I sa svim plusevima se stiže samo do S. Zadatak dozvoljava ciljeve do 1.000 i kad je zbir mali, pa ovo mora da se proveri.</li>
        <li><b>Negativan cilj.</b> Ako se svi znakovi obrnu, rezultat promeni znak. Zato za −T ima tačno onoliko načina koliko i za T.</li></ul>`],
      ["Nule", `
        <p>+0 i −0 daju isti zbir, ali su dva različita upisa. Svaka nula zato udvostruči odgovor: za ${code("[0, 0, 1]")} i cilj 1 ima 4 načina. Rešenje koje nule izbaci mora na kraju da pomnoži sa 2 na broj nula. Nijedno rešenje sa ove stranice ih ne izdvaja; na svakoj sceni se vidi gde se to udvostručavanje desi samo od sebe.</p>`],
      ["Ograničenja", `
        <p>Brojeva ima od 1 do 20, svaki je od 0 do 1.000, a zbir im je najviše 1.000. Cilj je od −1.000 do 1.000. Odgovor je najviše 2<sup>20</sup> = 1.048.576, kad su svi brojevi nule, i staje u 32 bita.</p>`],
    ],
  };

  // ---------- 1. svi znakovi ----------
  const signs = {
    id: "svi_znakovi", tab: "1. Svi znakovi", name: "Proba svih znakova", file: "try_signs", technique: ["Brute force", "Recursion"], title: "Za svaki broj prvo plus, pa minus", height: 330,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Rekurzija za svaki broj proba oba znaka i pamti samo <b>koliko još fali</b> do cilja. Kad brojeva ponestane, način vredi ako ne fali ništa.",
    pro: "Pet redova, bez ijednog zauzimanja memorije; do tri broja je u merenju najbrže", con: "Svaki novi broj udvostruči posao: za 20 brojeva je to preko milion krajeva",
    why: [["Prednost", "Ne zavisi od veličine brojeva, nego samo od toga koliko ih je."], ["Mana", "Do istog međuzbira stiže mnogo puta, i svaki put od njega računa ispočetka."]],
    frames({ nums, target }) {
      const n = nums.length, f = [], first = tick();
      let hits = 0, prev = null;
      f.push({ hits, seen: 0, hl: ["count(&nums, target)"], say: `Na početku fali ceo cilj, ${show(target)}. Broj sa plusom smanji ono što fali, a sa minusom ga poveća.` });
      choices(n).forEach((s, k) => {
        const from = prev ? s.findIndex((v, i) => v !== prev[i]) : 0, need = [target];
        nums.forEach((x, i) => need.push(need[i] - s[i] * x));
        const ok = need[n] === 0;
        if (ok) hits++;
        const base = !prev ? `Svi brojevi dobiju plus, jer se on proba prvi. ` : from === n - 1 ? `Poslednji broj sada dobija minus. ` : `Oba znaka iza broja ${nums[from]} su probana, pa se vraća do njega: on sada ima minus, a svi posle njega opet plus. `;
        const zero = ok && nums[n - 1] === 0 && s[n - 1] < 0 && first("zero") ? " Nula ne menja zbir, a ipak je ovo nov način." : "";
        f.push({ signs: s, from, need, ok, hits, seen: k + 1, hl: ok ? ["count(rest, need - num) + count(rest, need + num)", "return i32::from(need == 0);"] : ["count(rest, need - num) + count(rest, need + num)"], say: `${prev && k > 6 ? (from === n - 1 ? "Poslednji broj: minus. " : `Povratak na ${nums[from]}: minus. `) : base}${formula(nums, s)} = ${show(total(nums, s))}. ${ok ? `Ne fali ništa, pa je ovo ${hits}. način.${zero}` : `Na kraju fali ${show(need[n])}.`}` });
        prev = s;
      });
      f.push({ hits, seen: 2 ** n, done: true, answer: hits, hl: ["count(&nums, target)"], say: `Probano je svih ${2 ** n}, a uspelo ${hits}. Brojanje se ne zaustavlja na prvom uspehu, jer se traže svi.` });
      return f;
    },
    draw(f, { nums, target }) {
      const n = nums.length, m = [label("t", X0, 24, "znakovi"), ...row(nums, 36, (i) => (f.done || !f.signs ? "idle" : i >= f.from ? "active" : "seen"), f.signs ? signed(nums, f.signs) : undefined),
        label("a", 420, 50, `probano: ${f.seen} od ${2 ** n}`, { size: 16 }), label("h", 420, 74, `uspelo: ${f.hits}`, { size: 16 })];
      if (f.need) m.push(label("u", X0, 128, "koliko fali: na početku, pa posle svakog broja"), ...f.need.map((v, i) => mark.cell("u" + i, X0 + i * CW, 140, CW - 8, 40, show(v), { size: 18, state: i === n ? (f.ok ? "found" : "compare") : i > f.from ? "active" : "seen" })));
      else m.push(label("u", X0, 128, f.done ? "sve je probano" : "koliko fali na početku"), ...(f.done ? [] : [mark.cell("u0", X0, 140, CW - 8, 40, show(target), { size: 18, state: "active" })]));
      m.push(center("d", 262, f.done ? `odgovor: ${f.answer}` : f.need ? (f.ok ? "tačno cilj" : "nije cilj") : "još ništa nije probano", f.done ? 22 : 17));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Posle odluke o prvom broju ostaje isti zadatak, sa jednim brojem manje i drugačijim ciljem. To je ${concept("rekurzija", "rekurzija")}. Umesto zbira se prenosi razlika do cilja, pa sam cilj više ne treba.</p>`],
      ["Zašto je tačno", `
        <p>Svaki upis znakova je jedan put kroz pozive, i svaki put je drugačiji upis. Na kraju puta je razlika nula tačno kad je zbir jednak cilju. Zbir obe grane zato broji svaki uspešan upis jednom.</p>`],
      ["Nule bez posebnog reda", `
        <p>Za broj 0 su obe grane isti poziv, ${code("count(rest, need)")}. Oba se izvrše i oba se saberu, pa se broj načina udvostruči kako i treba.</p>`],
      ["Gde se posao ponavlja", `
        <p>Posle brojeva 2, 1 i 3 zbir 0 se dobija i kao +2 +1 −3 i kao −2 −1 +3. Sve što sledi je isto, a računa se dvaput. Što je više brojeva, to više puteva vodi u isti međuzbir: za 20 brojeva ima 2<sup>20</sup> puteva, a međuzbirova najviše 2.001.</p>`],
      ["Može li ranije da se stane", `
        <p>Može: ako ono što fali premašuje zbir svih preostalih brojeva, odatle se ne stiže do nule. To je ${concept("odsecanje", "odsecanje")}. Pomaže kad je cilj daleko od nule, a za cilj blizu nule skoro ništa ne odseče, jer se tada svi putevi kreću oko njega.</p>`],
      ["Složenost", `
        <p>Neka je n broj brojeva. <b>Vreme, O(2ⁿ)</b>: 2<sup>n</sup> krajeva i isto toliko poziva pre njih. <b>Memorija, O(n)</b>: najviše 21 otvoren poziv.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-first", "split_first")} uz ${concept("let-else", "let else")} odvoji prvi broj, a prazan ostatak je kraj rekurzije.</li>
        <li>${code("i32::from(need == 0)")} pretvara da ili ne u 1 ili 0.</li></ul>`],
    ],
  };

  // ---------- tabele po zbiru ----------
  /** Dva reda, pre i posle, sa strelicama između njih. */
  const twoRows = (sums, x, w, f, look, y = 100) => {
    const big = Math.min(17, w * 0.42), m = [];
    sums.forEach((s, i) => {
      m.push(label("r" + s, x(i) + (w - 3) / 2, y - 8, show(s), { anchor: "middle", size: Math.min(13, w * 0.42) }));
      m.push(mark.cell("o" + s, x(i), y, w - 3, 32, f.before.get(s) || "", { size: big, state: f.arrows.some((a) => a.from === s) ? "active" : f.before.get(s) ? "seen" : "ghost" }));
      m.push(mark.cell("w" + s, x(i), y + 92, w - 3, 32, f.after.get(s) || "", { size: big, state: look(s) }));
    });
    f.arrows.forEach((a) => m.push(mark.link(a.key, x(sums.indexOf(a.from)) + (w - 3) / 2, y + 32, x(sums.indexOf(a.to)) + (w - 3) / 2, y + 90, { arrow: true, state: a.state })));
    return m;
  };

  // ---------- 2. mapa zbirova ----------
  const map = {
    id: "mapa_zbirova", tab: "2. Mapa zbirova", name: "Mapa zbirova", file: "sum_map", technique: ["Dynamic programming", "Memoization"], title: "Ne pamti puteve, nego dokle su stigli", height: 340,
    time: "O(n · K)", space: "O(K)",
    lead: "Posle svakog broja se zna do kojih se zbirova stiglo i <b>na koliko načina</b> do svakog. Novi broj svaki zbir pošalje na dve strane, a putevi koji se sretnu se saberu.",
    pro: "Čuva samo zbirove koji se stvarno pojave, i radi i za ogromne ili negativne brojeve", con: "Svaki zbir je heširanje i upis u mapu, a ne običan niz",
    why: [["Prednost", "Zadatak se prati bukvalno, bez ikakvog svođenja: oba znaka, i zbir koji sme ispod nule."], ["Mana", "Računa i zbirove iznad i ispod svega što cilju može da zatreba."]],
    frames({ nums, target }) {
      let now = new Map([[0, 1]]);
      const f = [{ k: -1, before: new Map(), after: new Map(now), arrows: [], hl: ["let mut ways = HashMap::from([(0, 1)]);"], say: "Pre prvog broja zbir je 0, i do njega vodi jedan način: ništa nije ni izabrano. Bez te jedinice bi sve ostalo nula." }], first = tick();
      nums.forEach((x, k) => {
        const next = new Map(), arrows = [];
        for (const [half, state] of [[1, "active"], [-1, "compare"]]) {
          const met = [];
          for (const [s, c] of now) {
            const to = s + half * x;
            if (next.has(to)) met.push(to);
            next.set(to, (next.get(to) ?? 0) + c);
            arrows.push({ key: `a${half}.${s}`, from: s, to, state });
          }
          const mine = arrows.filter((a) => a.state === state);
          const say = half > 0 ? `Broj ${x} sa <b>plusom</b>: ${x ? `svaki zbir ide za ${x} udesno, i nosi svoj broj načina.` : "zbirovi ostaju gde su."}${first("new") ? " Stara mapa se samo čita, a piše se u novu: svaki broj mora da dobije znak, pa stari zbirovi ne ostaju." : ""}`
            : `Isti broj sa <b>minusom</b>: ${x ? `za ${x} ulevo.` : "opet isto mesto. Svaki broj načina se udvostručio, jer nula ima dva znaka."}${x && met.length ? ` ${first("meet") ? `Na zbiru ${show(met[0])} se sreću dva puta, pa se njihovi načini <b>sabiraju</b>: ukupno ${next.get(met[0])}. Od sada idu zajedno, i to je sva ušteda.` : `Susret na: ${met.map(show).join(", ")}.`}` : x && first("nomeet") ? " Ovde se nijedna dva puta još ne sreću." : ""}`;
          f.push({ k, before: new Map(now), after: new Map(next), arrows: mine, hl: [half > 0 ? "*next.entry(sum + num).or_insert(0) += count;" : "*next.entry(sum - num).or_insert(0) += count;"], say });
        }
        now = next;
      });
      const ans = now.get(target) ?? 0;
      f.push({ k: nums.length, before: new Map(), after: now, arrows: [], done: true, answer: ans, hl: ["ways.get(&target).copied().unwrap_or(0)"], say: ans ? `Na zbiru ${show(target)} piše <b>${ans}</b>, i to je odgovor. Različitih zbirova ima ${now.size}, a upisa znakova ${2 ** nums.length}.` : `Zbira ${show(target)} u mapi nema, pa je odgovor <b>0</b>. ${Math.abs(target) > sum(nums) ? "Cilj je dalje od svega do čega se može stići." : "Poseban uslov nije bio potreban."}` });
      return f;
    },
    draw(f, { nums, target }) {
      const S = Math.max(1, sum(nums)), sums = range(2 * S + 1).map((i) => i - S), w = Math.min(44, 730 / sums.length), x0 = (W - sums.length * w + 3) / 2;
      return [...row(nums, 14, (i) => (i === f.k ? "active" : i < f.k ? "seen" : "idle")), label("g", W - X0, 40, `cilj: ${show(target)}`, { anchor: "end", size: 16 }),
        ...twoRows(sums, (i) => x0 + i * w, w, f, (s) => (f.done && s === target ? "found" : f.arrows.some((a) => a.to === s) ? "compare" : f.after.get(s) ? "seen" : "ghost"), 104),
        label("c", X0, 252, `gore: pre ovog broja; dole: posle; različitih zbirova: ${f.after.size}`), center("d", 306, f.done ? `odgovor: ${f.answer}` : f.k < 0 ? "jedan način za zbir 0" : `broj ${nums[f.k]}, znak ${f.arrows[0].state === "active" ? "+" : "−"}`, f.done ? 22 : 17)];
    },
    article: [
      ["Ideja", `
        <p>Za ono što sledi je važno samo koliki je zbir, a ne kojim se znakovima do njega došlo. Zato se svi putevi sa istim zbirom vode kao jedan zapis: zbir i broj načina. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: posle prvih i brojeva, uz svaki zbir stoji koliko upisa njihovih znakova ga daje. Pre prvog je tačna, jer prazan upis daje 0. Upis za i + 1 brojeva je upis za prvih i, i još jedan znak. Zato se svaki stari broj načina prenese tačno na dva mesta, i ništa se ne izgubi i ne udvoji.</p>`],
      ["Rekurzija sa pamćenjem je isto to", `
        <p>Umesto mape po nivou, prvom rešenju može da se doda ${concept("memoizacija", "pamćenje")}: rezultat za svaki par (mesto, zbir) se upiše kad se prvi put izračuna. Parova je isto toliko. Pošto zbir ide od −S do S, uz pomak za S može da bude indeks u običan niz. U poređenju je izmeren i taj oblik, i na najvećem ulazu je brži od mape, jer nema heširanja.</p>`],
      ["Kada je mapa bolja od niza", `
        <p>Kad su brojevi ogromni, a ima ih malo. Za pet brojeva od po milijardu niz bi imao milijarde polja, a mapa najviše 2<sup>5</sup> = 32 zapisa. Broj zapisa je uvek najviše manji od brojeva 2<sup>n</sup> i 2S + 1.</p>`],
      ["Zamka: menjanje iste mape", `
        <p>Kad bi se pisalo u istu mapu kroz koju se prolazi, broj bi mogao da se upotrebi dvaput, a stari zbirovi bi ostali kao da broj nije dobio znak. Rust to i ne dozvoljava: dok traje prolaz, mapa ne može da se menja.</p>`],
      ["Složenost", `
        <p>Neka je n broj brojeva, a K zbir svih. <b>Vreme, O(n · K)</b>: zbirova ima najviše 2K + 1. <b>Memorija, O(K)</b>: dve mape.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("entry", "entry")} nađe mesto jednom, pa ${code("or_insert(0)")} upiše nulu ako ga nije bilo, i odmah se sabere.</li>
        <li>${code("for (sum, count) in ways")} troši staru mapu; posle petlje se na njeno ime veže nova.</li>
        <li>${code("get(...).copied().unwrap_or(0)")} pokriva i cilj izvan dometa, bez posebne provere.</li></ul>`],
    ],
  };

  // ---------- 3. podskup ----------
  const subset = {
    id: "podskup", tab: "3. Podskup", name: "Broj podskupova sa zadatim zbirom", file: "subset_count", best: true, technique: ["Dynamic programming", "Knapsack", "Rolling array", "Parity"], title: "Prebroj samo manju grupu", height: 350,
    time: "O(n · K)", space: "O(K)",
    lead: "Umesto znakova se bira grupa sa zadatim zbirom. Tabela ide samo od 0 do tog zbira, a svaki broj ili uđe u grupu, ili ne. Od dve grupe se broji ona sa <b>manjim</b> zbirom.",
    pro: "Tabela ima najviše 501 polje, bez negativnih zbirova, i ceo red se sabira odjednom", con: "Traži svođenje koje se iz zadatka ne vidi, i provere pre njega",
    why: [["Zašto je izabrano", "Za najveće ulaze je najbrže, a za nedostižan cilj odgovori bez ijedne tabele."], ["Ključ", "Kad se zna zbir jedne grupe, zna se i druga, pa se svaki način broji preko samo jedne."]],
    frames({ nums, target }) {
      const S = sum(nums), twice = S - Math.abs(target), f = [], first = tick();
      f.push({ stage: 0, hl: ["let total: i32 = nums.iter().sum();"], say: `Zbir svih brojeva je ${S}. Od toga jedan deo dobija plus, a ostatak minus.` });
      if (twice < 0 || twice % 2) {
        f.push({ stage: 1, done: true, answer: 0, hl: ["if twice < 0 || twice % 2 != 0 {"], say: twice < 0 ? `Cilj ${show(target)} je dalje od nule nego ceo zbir ${S}. Manja grupa bi imala negativan zbir, a to nije moguće. Odgovor je <b>0</b>.` : `Manja grupa bi imala (${S} − ${Math.abs(target)}) / 2, a ${twice} je neparno. Od celih brojeva se polovina ne može sastaviti, pa je odgovor <b>0</b>.` });
        return f;
      }
      const goal = twice / 2;
      f.push({ stage: 1, goal, hl: ["let twice = total - target.abs();", "let goal = (twice / 2) as usize;"], say: `Grupe imaju zbirove ${S - goal} i ${goal}. ${target < 0 ? `Cilj je negativan, pa je manja ona sa plusom.` : target ? "Manja je ona sa minusom." : "Cilj je 0, pa su jednake."} Broji se koliko izbora brojeva daje <b>${goal}</b>. Svaki takav izbor je tačno jedan način, jer svi ostali brojevi idu u drugu grupu.` });
      let now = range(goal + 1).map((s) => (s ? 0 : 1));
      const toMap = (a) => new Map(a.map((v, s) => [s, v]));
      f.push({ stage: 2, goal, k: -1, before: new Map(), after: toMap(now), arrows: [], hl: ["ways[0] = 1;"], say: "Zbir 0 može na jedan način: grupa je prazna." });
      nums.forEach((x, k) => {
        const next = now.map((v, s) => v + (s >= x ? now[s - x] : 0)), arrows = now.flatMap((v, s) => (v && s + x <= goal ? [{ key: "a" + s, from: s, to: s + x, state: "active" }] : []));
        const say = x > goal ? `Broj ${x} je veći od ${goal}, pa ne može u ovu grupu. ${first("big") ? "Preskakanjem prvih polja petlja ostane bez ijednog koraka, i red se ne menja. Broj time sigurno ide u drugu grupu." : "Red ostaje isti."}`
          : x === 0 ? `Broj 0: svako polje se dodaje <b>samo sebi</b>, pa se udvostruči. Grupa sa nulom i grupa bez nje imaju isti zbir, a to su dva načina.`
            : `Broj ${x}. ${first("how") ? `Bez njega ostaje sve što je bilo. Sa njim, zbir s nastaje iz zbira s − ${x}. Zato se na staro stanje doda isto to stanje, pomereno za ${x}.` : `Staro stanje, plus isto pomereno za ${x}.`}${first("copy") ? " Strelice kreću iz <b>kopije</b> pre ovog broja, pa se isti broj ne može uzeti dvaput." : ""}`;
        f.push({ stage: 2, goal, k, before: toMap(now), after: toMap(next), arrows, hl: x > goal ? ["let shifted = ways.iter_mut().skip(num as usize);"] : ["let shifted = ways.iter_mut().skip(num as usize);", "*now += old;"], say });
        now = next;
      });
      f.push({ stage: 2, goal, k: nums.length, before: new Map(), after: toMap(now), arrows: [], done: true, answer: now[goal], hl: ["let goal = (twice / 2) as usize;"], say: `U poslednjem polju piše <b>${now[goal]}</b>: toliko izbora ima zbir ${goal}, pa toliko ima i upisa znakova koji daju ${show(target)}.` });
      return f;
    },
    draw(f, { nums, target }) {
      const S = sum(nums), m = [...row(nums, 14, (i) => (f.k == null || f.k < i ? "idle" : i === f.k ? "active" : "seen")), label("g", W - X0, 30, `zbir: ${S}, cilj: ${show(target)}`, { anchor: "end", size: 16 })];
      if (f.goal != null) m.push(label("g2", W - X0, 54, `traži se zbir ${f.goal}`, { anchor: "end", size: 16 }));
      if (f.stage === 0) m.push(mark.cell("all", 80, 120, 600, 44, `sve zajedno: ${S}`, { size: 17, state: "idle" }));
      if (f.stage === 1) {
        if (f.goal == null) m.push(mark.cell("all", 80, 120, 600, 44, S - Math.abs(target) < 0 ? `ima samo ${S}, a treba ${Math.abs(target)}` : `(${S} − ${Math.abs(target)}) / 2 nije ceo broj`, { size: 17, state: "compare" }), center("d", 250, "odgovor: 0", 22));
        else {
          const small = S ? Math.max(130, Math.min(300, (600 * f.goal) / S)) : 300;
          m.push(mark.cell("big", 80, 120, 596 - small, 44, `veća grupa: ${S - f.goal}`, { size: 16, state: "seen" }), mark.cell("small", 680 - small, 120, small, 44, `manja: ${f.goal}`, { size: 16, state: "active" }));
          m.push(center("d", 220, `(${S} − ${Math.abs(target)}) / 2 = ${f.goal}`));
        }
      }
      if (f.stage === 2) {
        const n = f.goal + 1, w = Math.min(78, 680 / n), x0 = (W - n * w + 3) / 2;
        m.push(...twoRows(range(n), (i) => x0 + i * w, w, f, (s) => (f.done && s === f.goal ? "found" : f.arrows.some((a) => a.to === s) ? "compare" : f.after.get(s) ? "seen" : "ghost"), 106));
        m.push(label("c", X0, 256, "gore: before, stanje pre ovog broja; dole: ways, posle njega"), center("d", 312, f.done ? `odgovor: ${f.answer}` : f.k < 0 ? "samo prazna grupa" : `broj ${nums[f.k]}`, f.done ? 22 : 17));
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Izvođenje je uz zadatak, u prvom tabu: grupe imaju zbirove (S + T) / 2 i (S − T) / 2, i svaki uspešan upis znakova je jedan izbor jedne od njih. Ostaje obično brojanje podskupova sa zadatim zbirom, dakle ${concept("problem-ranca", "problem ranca")} u kome se broje načini.</p>`],
      ["Zašto manja grupa", `
        <p>Izbor grupe sa plusom određuje i grupu sa minusom, pa obe daju isti broj načina. Tabela je dugačka koliko traženi zbir, zato se uzima manji: (S − |T|) / 2, nikad više od polovine ukupnog zbira. Za T = S je manja grupa prazna, i tabela ima jedno polje, dok bi za (S + T) / 2 imala S + 1.</p>
        <p>Apsolutna vrednost usput reši i negativan cilj: za T i −T su to iste dve grupe, samo sa zamenjenim znakovima.</p>`],
      ["Zašto je tabela tačna", `
        <p>Tvrdnja: posle prvih i brojeva, polje s kaže koliko izbora među njima ima zbir s. Novi broj x deli izbore na one bez njega, kojih je koliko i pre, i one sa njim, a njihov ostatak ima zbir s − x. Zato je novo polje zbir dva stara. Izbori veći od traženog zbira se ne prate: brojevi nisu negativni, pa se iz većeg zbira ne vraća.</p>`],
      ["Kopija ili prolaz unazad", `
        <p>Uobičajen oblik ima samo jedan red i obilazi ga od većeg zbira ka manjem, kao u zadatku ${problem("0416", "partition_equal_subset_sum", "tabela", "Partition Equal Subset Sum")}:</p>
        <pre>for s in (num..=goal).rev() {
    ways[s] += ways[s - num];
}</pre>
        <p>I on je tačan, jer je polje s − num levo, pa još nije menjano. Ali prevodilac ne zna da se polja koja se čitaju i polja koja se pišu ne mešaju, pa sabira jedno po jedno. Kad se čita iz kopije, mešanja nema, i sabira se po više polja jednom naredbom. Kopija je drugi red iste dužine, dakle memorija ostaje O(K). Izmerena razlika je u poređenju.</p>`],
      ["Nula", `
        <p>Za broj 0 se preskače nula polja, pa se svako sabere sa svojom kopijom. To je množenje sa 2, tačno koliko nula vredi. Rešenje koje bi krenulo od „zbir 0 je uvek jedan način“ i to polje ne bi menjalo, ovde bi pogrešilo.</p>`],
      ["Složenost", `
        <p>Neka je n broj brojeva, a K zbir svih. <b>Vreme, O(n · K)</b>: za najveći ulaz 20 prolaza kroz najviše 501 polje. <b>Memorija, O(K)</b>: dva takva reda, oko 4 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("skip(num)")} preskoči polja u koja se ne može stići. Ako je broj veći od cele tabele, ne ostane nijedno, i petlja se ne izvrši. Isečak ${code("ways[num..]")} bi tu prekinuo program.</li>
        <li>${concept("zip", "zip")} staje kod kraćeg niza, pa višak u kopiji ne smeta.</li>
        <li>${concept("copy-from-slice", "copy_from_slice")} osveži kopiju bez novog zauzimanja memorije.</li>
        <li>${code("twice % 2 != 0")} se proverava posle ${code("twice < 0")}, pa se deli samo broj koji nije negativan.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 494, title: "Target Sum", difficulty: "Srednje", url: "https://leetcode.com/problems/target-sum/",
    meta: {
      date: "2026-12-30",
      card: "izbor-do-zbira",
      summary: "Na koliko načina se ispred brojeva mogu staviti plus i minus da ukupno bude target.",
      topics: ["Array", "Dynamic programming", "Subsets"],
      techniques: ["Brute force", "Dynamic programming", "Knapsack", "Memoization", "Parity", "Recursion", "Rolling array"],
      structures: ["HashMap", "Vec"],
      rust: ["copy_from_slice", "entry", "let else", "split_first and split_last", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 16 }, { id: "target", label: "target", size: 6 }],
      presets: [
        { label: "Nula udvostručuje", values: { nums: "2, 1, 3, 1, 0", target: "1" } },
        { label: "LeetCode 1", values: { nums: "1, 1, 1, 1, 1", target: "3" } },
        { label: "LeetCode 2: jedan broj", values: { nums: "1", target: "1" } },
        { label: "Negativan cilj", values: { nums: "1, 2, 3, 2", target: "-4" } },
        { label: "Pogrešna parnost", values: { nums: "1, 2, 3", target: "3" } },
        { label: "Cilj veći od zbira", values: { nums: "2, 1, 1", target: "6" } },
        { label: "Parnost dobra, a ne može", values: { nums: "2, 4, 2", target: "2" } },
        { label: "Same nule", values: { nums: "0, 0, 0", target: "0" } },
      ],
      parse(v) {
        const t = v.nums.split(/[\s,;]+/).filter(Boolean), g = v.target.trim().replace("−", "-");
        if (!t.length || t.length > MAX || t.some((x) => !/^\d{1,4}$/.test(x))) throw new Error(`nums: za prikaz treba od 1 do ${MAX} celih brojeva koji nisu negativni.`);
        const nums = t.map(Number);
        if (sum(nums) > MAX_TOTAL) throw new Error(`nums: za prikaz zbir sme da bude najviše ${MAX_TOTAL} (zadatak dozvoljava do 1.000).`);
        if (!/^-?\d+$/.test(g) || Math.abs(+g) > 1000) throw new Error("target: ceo broj od -1.000 do 1.000.");
        return { nums, target: +g || 0 };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX), most = Math.floor(MAX_TOTAL / n), nums = range(n).map(() => Math.floor(rnd() * (Math.min(most, 6) + 1))), S = sum(nums);
        return { nums, target: rnd() < 0.7 ? S - 2 * Math.floor(rnd() * (S + 1)) || 0 : Math.floor(rnd() * 31) - 15 };
      },
      /** Nezavisno od scena: svaka maska kaže ko ima minus, a zbir se računa iz ukupnog. */
      valid({ nums, target }, got) {
        let count = 0;
        for (let mask = 0; mask < 1 << nums.length; mask++) {
          let left = sum(nums);
          nums.forEach((x, i) => { if ((mask >> i) & 1) left -= 2 * x; });
          count += left === target;
        }
        return got === count;
      },
    },
    scenes: [task, signs, map, subset],
    compare: {
      nLabel: "brojeva",
      race: [5, 10, 20],
      layouts: [["wide", "zbir je 1.000"], ["small", "brojevi od 0 do 5"], ["far", "cilj je ceo zbir"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K; svaki poziv dobija druge brojeve, a sat se čita oko cele serije. Cilj je uvek dostižan. U prvom rasporedu je zbir tačno 1.000, najveći dozvoljen, podeljen slučajno, a cilj je dobijen od slučajnih znakova. U drugom su brojevi od 0 do 5. U trećem je zbir 1.000, a cilj 1.000, pa svi moraju da dobiju plus.",
      verdictTitle: "Izabrano: broj podskupova sa zadatim zbirom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const w = at("wide", 20), s = at("small", 20), a = at("far", 20), names = { try_signs: "svi znakovi", sum_map: "mapa zbirova" }, where = { wide: "zbir 1.000", small: "brojevi do 5", far: "cilj je ceo zbir" };
        const loses = Object.keys(where).flatMap((l) => Object.keys(names).flatMap((k) => {
          const rows = bench[l].filter((r) => r[k] < r.subset_count * 0.9);
          if (!rows.length) return [];
          const most = rows.reduce((p, r) => (r.subset_count / r[k] > p.subset_count / p[k] ? r : p));
          return [`od rešenja „${names[k]}“ (${where[l]}) za n = ${rows.map((r) => r.n).join(", ")}, najviše za n = ${most.n}: ${t(most.subset_count)} prema ${t(most[k])}`];
        }));
        return `<p>Za 20 brojeva sa zbirom 1.000 traje ${t(w.subset_count)}, a kad su brojevi do 5, ${t(s.subset_count)}.</p>
        <ul><li><b>Zašto ne svi znakovi:</b> za 20 brojeva je to ${t(w.try_signs)}, ${x(w.try_signs, w.subset_count)} puta duže. Svaki dodatni broj udvostruči vreme.</li>
        <li><b>Zašto ne mapa zbirova:</b> ista složenost, ali za 20 brojeva sa zbirom 1.000 traje ${t(w.sum_map)}, ${x(w.sum_map, w.subset_count)} puta duže. Rekurzija koja u običnom nizu pamti (mesto, zbir) traje ${t(w.memo)}.</li>
        <li><b>Koliko vredi kopija reda:</b> jedan red obiđen unazad je za 20 brojeva sa zbirom 1.000 trajao ${t(w.one_row)}, ${x(w.one_row, w.subset_count)} puta duže od reda sa kopijom. Kad je tabela kratka, kopija se ne isplati: za 20 brojeva i cilj jednak zbiru jedan red traje ${t(a.one_row)}, a sa kopijom ${t(a.subset_count)}.</li>
        <li><b>Koliko vredi manja grupa:</b> ista tabela za grupu sa plusom, (S + T) / 2, traje ${t(w.plus_group)} za slučajan cilj, a kad je cilj ceo zbir ${t(a.plus_group)} prema ${t(a.subset_count)}.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? loses.join("; ") : "od rešenja sa stranice ni na jednom merenom ulazu"}.</li></ul>`;
      },
      article: [
        ["Tri pogleda na isti zadatak", `
          <table><thead><tr><th>rešenje</th><th>šta je jedno stanje</th><th>koliko ih je najviše</th></tr></thead><tbody>
          <tr><td>svi znakovi</td><td>svaki upis znakova posebno</td><td>2<sup>20</sup>, oko milion krajeva</td></tr>
          <tr><td>mapa zbirova</td><td>zbir od −S do S</td><td>2.001 po broju</td></tr>
          <tr><td>podskup</td><td>zbir manje grupe</td><td>501 po broju</td></tr></tbody></table>`],
        ["Malo brojeva, veliki zbir", `
          <p>Proba svih znakova ne zna koliki su brojevi, a tabela zavisi baš od toga. Za pet brojeva ima 32 upisa, a tabela može da ima petsto polja. Kad je tolika, proba je brža. Isto važi u stvarnim programima: za iznose u parama i nekoliko stavki, isprobavanje je i kraće i brže.</p>
          <p>Između ta dva stoji ${concept("susret-na-sredini", "susret na sredini")}: niz se podeli na dve polovine, izračunaju se svi zbirovi svake, najviše po 1.024, i upare se oni koji zajedno daju cilj. Vreme mu ne zavisi od veličine brojeva. U merenju je kao dodatni oblik ${code("halves")}: za 3 i 5 brojeva sa zbirom 1.000 je bio brži od tabele, a za 20 brojeva sporiji u sva tri rasporeda.</p>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0416", "partition_equal_subset_sum", "", "416. Partition Equal Subset Sum")} je isto svođenje za cilj 0, ali pita samo <b>da li</b> može. Zato tamo polje staje u jedan bit, a ovde mora da bude broj.</li>
          <li>${problem("0474", "ones_and_zeroes", "", "474. Ones and Zeroes")} ima dva ograničenja odjednom, pa tabela ima dve dimenzije.</li>
          <li>${problem("0377", "combination_sum_4", "", "377. Combination Sum IV")} takođe broji načine, ali se broj sme uzeti više puta i redosled je važan. Tamo je zbir u spoljnoj petlji, a ovde su to brojevi.</li>
          <li>${problem("0282", "expression_add_operators", "", "282. Expression Add Operators")} dozvoljava i množenje i spajanje cifara. Tada zbir više nije dovoljan da opiše stanje, ovo svođenje ne važi, i traži se sam spisak izraza.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pamćenje po (mesto, zbir).</b> Ista stanja kao mapa zbirova, samo obiđena od cilja unazad. Izmereno je kao dodatni oblik.</li>
          <li><b>Tabela od −S do S u običnom nizu.</b> Mapa zbirova bez mape, uz pomak indeksa za S. Ima do četiri puta više polja od manje grupe, a isti račun.</li>
          <li><b>Red samo do dostignutog zbira.</b> Posle prva dva broja veći zbirovi od njihovog zbira su sigurno nule, pa ne moraju da se sabiraju. Izmereno kao ${code("capped")}: kad je zbir velik, za 20 brojeva štedi deo posla, a kod ima još jednu granicu na koju treba paziti.</li></ul>`],
      ],
    },
  });
})();
