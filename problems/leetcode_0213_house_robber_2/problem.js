// House Robber II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const old = (scene, t) => `<a href="../leetcode_0198_house_robber/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const houses = (n) => `${n} ${plural(n, "kuća", "kuće", "kuća")}`;

  // ---------- račun ----------
  const total = (nums, plan) => plan.reduce((s, i) => s + nums[i], 0);
  const spell = (nums, plan) => (plan.length ? `${plan.map((i) => nums[i]).join(" + ")}${plan.length > 1 ? ` = ${total(nums, plan)}` : ""}` : "0");
  /** Najbolji plan za pravu ulicu koja redom ide kroz kuće iz `order`. Kad je svejedno, kuća se preskače. */
  function straight(nums, order) {
    let before = [], best = [];
    for (const i of order) { const take = [...before, i]; [before, best] = [best, total(nums, take) > total(nums, best) ? take : best]; }
    return best;
  }
  const range = (from, to) => Array.from({ length: Math.max(0, to - from) }, (_, k) => from + k);
  /** Kuće iza preskočene, redom ukrug do nje. */
  const around = (n, skipped) => [...range(skipped + 1, n), ...range(0, skipped)];
  const bestPlan = (nums) => {
    const n = nums.length;
    if (n === 1) return [0];
    const a = straight(nums, range(0, n - 1)), b = straight(nums, range(1, n));
    return total(nums, b) > total(nums, a) ? b : a;
  };
  /** best posle svake kuće, u ulici od kuće `from`. Pre nje je null. */
  function sums(nums, from) {
    let before = 0, best = 0;
    return nums.map((v, i) => { if (i < from) return null; [before, best] = [best, Math.max(best, before + v)]; return best; });
  }

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const CX = 165, CY = 168, R = 100, S = 42;
  const spot = (i, n, r = R) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
  /** Krug kuća. state(i) je stanje kuće, edge(i) stanje veze između i i sledeće, ili null kad je presečena. */
  function ring(nums, state, edge = () => "idle") {
    const n = nums.length, m = [];
    for (let i = 0; i < (n === 2 ? 1 : n === 1 ? 0 : n); i++) {
      const on = edge(i);
      if (on == null) continue;
      const [x1, y1] = spot(i, n), [x2, y2] = spot((i + 1) % n, n), a = Math.atan2(y2 - y1, x2 - x1), r = S / 2 + 1;
      m.push(mark.link("e" + i, x1 + r * Math.cos(a), y1 + r * Math.sin(a), x2 - r * Math.cos(a), y2 - r * Math.sin(a), { state: on }));
    }
    nums.forEach((v, i) => {
      const [x, y] = spot(i, n), [lx, ly] = spot(i, n, R + 34);
      m.push(mark.cell("h" + i, x - S / 2, y - S / 2, S, S, v, { round: true, size: 15, state: state(i) }), label("i" + i, lx, ly + 5, i, { anchor: "middle", size: 13 }));
    });
    return m;
  }
  const SX = 335, SW = 42, SUM = SX + 8 * SW + 12;
  /** Ispravljena ulica: natpis iznad, kuće `order` redom, i zbir desno. */
  const row = (key, y, name, nums, order, state, sum) => [
    label(key + "l", SX, y, name), ...order.map((i, k) => mark.cell(`${key}c${i}`, SX + k * SW, y + 8, SW - 4, 30, nums[i], { size: 15, state: state(i) })),
    ...(sum != null ? [mark.text(key + "s", SUM, y + 29, `= ${sum}`, { size: 17, cls: "strong" })] : [])];
  const verdict = (t) => mark.text("answer", W / 2, 340, t, { anchor: "middle", cls: "strong", size: 20 });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ista ulica, ali savijena u krug", height: 355,
    lead: "Kuće stoje u krugu, pa su prva i poslednja susedi. Dve susedne ne smeju da se uzmu iste noći. Koliki je najveći ukupan iznos?",
    article: [
      ["Zadatak svojim rečima", `
        <p>Iz niza brojeva izaberi neke, tako da nijedna dva nisu jedan pored drugog i da zbir bude najveći. Za razliku od ${old("zadatak", "zadatka 198")}, i prvi i poslednji broj se računaju kao susedi. Za 2, 3, 2 odgovor je 3, a ne 4: dve dvojke se dodiruju. Za 1, 2, 3, 1 je 4, kao i u pravoj ulici.</p>`],
      ["Šta krug pokvari", `
        <p>U pravoj ulici se kreće od kraja: poslednja kuća ima samo jednog suseda, pa se odluka o njoj lako svede na kraću ulicu. Krug nema kraj. Odluka o kući 0 utiče na kuću 1, ona na sledeću, i tako redom dok se uticaj ne vrati odakle je krenuo.</p>`],
      ["Zašto se ne može samo oduzeti", `
        <p>Prva pomisao je: reši kao pravu ulicu, pa ako su uzete i prva i poslednja, izbaci manju. Zbir koji tako ostane je dostižan, ali ne mora da bude najveći. Plan je pravljen pod pretpostavkom da obe ivične kuće smeju. Kad jedna otpadne, i <b>u sredini</b> može da se isplati drugačiji izbor. U početnom primeru ulica daje 30, bez manje ivične kuće ostane 23, a odgovor je 29.</p>`],
      ["Ključno zapažanje", `
        <p>Kuće 0 i n − 1 su susedi. Zato u svakom dozvoljenom planu <b>bar jedna od njih nije uzeta</b>. Kuća koja nije uzeta može da se izbriše, a krug bez jedne kuće je obična ulica. Dakle:</p>
        <ul><li>ako poslednja nije uzeta, plan je plan za ulicu od kuće 0 do n − 2;</li><li>ako prva nije uzeta, plan je plan za ulicu od kuće 1 do n − 1.</li></ul>
        <p>Ako nije uzeta nijedna, plan se broji u obe ulice, i to ne smeta: traži se najveći zbir, a ne broj planova. Obrnuto, svaki plan za jednu od te dve ulice je dozvoljen i u krugu, jer par koji se u krugu dodiruje nikad nije ceo u njoj.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 100 kuća, iznosi od 0 do 1000. Zbir je najviše 50.000.</li>
        <li><b>Jedna kuća je dozvoljena</b>, i to je glavna zamka. Ona je i prva i poslednja, ali nije sama sebi sused, pa sme da se uzme. Zapažanje iznad za nju ne važi: kad se izbriše „prva“, ne ostane ništa, i odgovor bi bio 0.</li>
        <li>Dve kuće su susedi sa obe strane, pa se uzima veća. Za njih pravilo radi bez posebnog slučaja.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, f = [], ans = total(nums, bestPlan(nums));
      f.push({ rows: [], say: n === 1 ? "Jedna kuća. Ona je i prva i poslednja, ali nema nijednog suseda." : `${houses(n)} u krugu. ${n === 2 ? "Susedi su jedna drugoj, i to sa obe strane." : `Kuće ${n - 1} i 0 su susedi, isto kao bilo koje dve jedna do druge.`}` });
      if (n === 1) {
        f.push({ rows: [], plan: [0], on: "found", answer: ans, say: `Sme da se uzme, pa je odgovor <b>${ans}</b>. Ko bi ovde izbrisao „jednu od dve ivične kuće“, dobio bi 0.` });
        return f;
      }
      f.push({ rows: [], seam: "active", say: `Razlika u odnosu na pravu ulicu je samo ova jedna veza, između kuće ${n - 1} i kuće 0. Zvaćemo je <b>šav</b>.` });
      const line = straight(nums, range(0, n)), both = line.includes(0) && line.includes(n - 1), street = { key: "u", name: "kao prava ulica", order: range(0, n), plan: line, on: "compare" };
      f.push({ rows: [street], plan: line, on: "compare", seam: both ? "compare" : "idle", say: `Kad bi ulica bila prava, najbolji plan bi bio ${spell(nums, line)}. ${both ? `Ali on uzima i kuću 0 i kuću ${n - 1}, a one se u krugu dodiruju.` : "Ovaj plan ne uzima oba kraja, pa slučajno važi i u krugu. To ne mora uvek da bude tako."}` });
      if (both) {
        const drop = nums[0] <= nums[n - 1] ? 0 : n - 1, less = line.filter((i) => i !== drop), sum = total(nums, less);
        f.push({ rows: [street, { key: "m", name: "bez manje ivične kuće", order: range(0, n), plan: less, on: "compare" }], plan: less, on: "compare", say: `Može li se samo izbaciti manja od te dve, kuća ${drop}? Ostane ${sum}. ${sum < ans ? `Dozvoljeno je, ali nije najviše: kad jedna ivična kuća otpadne, i u sredini se isplati drugačiji izbor.` : "Ovde je to slučajno i najbolje. Za 8, 1, 9, 12, 6, 9, 7 ne bi bilo."}` });
      }
      const a = straight(nums, range(0, n - 1)), b = straight(nums, range(1, n)), sa = total(nums, a), sb = total(nums, b);
      const ra = { key: "a", name: `bez kuće ${n - 1}`, order: range(0, n - 1), plan: a, on: "seen" }, rb = { key: "b", name: "bez kuće 0", order: range(1, n), plan: b, on: "seen" };
      f.push({ rows: [ra], plan: a, on: "seen", gone: n - 1, say: `Ključno zapažanje: pošto su kuće ${n - 1} i 0 susedi, bar jedna od njih nije uzeta. Neka to bude kuća ${n - 1}. Tada može da se izbriše, krug se prekine, i ostaje prava ulica. Najviše iz nje je ${sa}.` });
      f.push({ rows: [ra, rb], plan: b, on: "seen", gone: 0, say: `Ako je neuzeta kuća 0, izbriše se ona. Ostaje druga prava ulica, i iz nje najviše ${sb}.` });
      const win = sb > sa ? b : a, gone = sb > sa ? 0 : n - 1;
      f.push({ rows: [{ ...ra, on: gone ? "found" : "seen" }, { ...rb, on: gone ? "seen" : "found" }], plan: win, on: "found", gone, answer: ans, say: `Treće mogućnosti nema, pa je odgovor veći od ta dva broja: <b>${ans}</b>. Krug od ${n} ${plural(n, "kuće", "kuće", "kuća")} se sveo na dve prave ulice od ${n - 1}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, plan = f.plan;
      const m = ring(nums, (i) => (i === f.gone ? "ghost" : !plan ? "idle" : plan.includes(i) ? f.on : "dim"), (i) => (f.gone != null && (i === f.gone || (i + 1) % n === f.gone) ? null : (n === 2 ? i === 0 : i === n - 1) ? f.seam ?? "idle" : "idle"));
      f.rows.forEach((r, k) => m.push(...row(r.key, 70 + k * 78, r.name, nums, r.order, (i) => (r.plan.includes(i) ? r.on : "dim"), total(nums, r.plan))));
      if (f.answer != null) m.push(verdict(`odgovor: ${f.answer}`));
      return m;
    },
  };

  // ---------- 1. svi izbori ----------
  const every = {
    id: "svi_izbori", tab: "1. Svi izbori", name: "Svi izbori", file: "every_subset", technique: ["Brute force", "Bitmask"], title: "Svaki skup kuća, pa provera da li su neke susedi", height: 355,
    time: "O(n · 2ⁿ)", space: "O(1)",
    lead: "Ne treba nikakvo zapažanje: isproba se svaki skup kuća. Krug se vidi samo u jednom dodatnom uslovu, da prva i poslednja ne smeju zajedno.",
    pro: "Pravilo kruga je jedan red, pa je ovo dobar uzor za proveru ostalih", con: "Već za 20 kuća traje milisekunde, a za dozvoljenih 100 ne bi završilo nikad",
    why: [["Prednost", "Prepisan tekst zadatka. Nema šta da se pogreši."], ["Mana", "Većinu skupova pravi samo da bi ih odbacio."]],
    article: [
      ["Ideja", `
        <p>Svaki skup od n kuća je jedan broj od n bitova: bit i kaže da li je kuća i uzeta. Brojevi od 0 do 2ⁿ − 1 su zato tačno svi skupovi. Takav zapis se zove ${concept("bitmaska", "bitmaska")}.</p>`],
      ["Provera suseda jednim potezom", `
        <p>Kad se broj pomeri za jedno mesto, bit kuće i dođe na mesto kuće i + 1. Zajednički bitovi broja i pomerenog broja su zato baš parovi suseda. Ako ih nema, u pravoj ulici je sve u redu.</p>
        <p>Pomeranje ne vidi šav: bit poslednje kuće izađe napred, a ne vrati se na početak. Zato za krug postoji poseban uslov <code>over_the_seam</code>.</p>`],
      ["Koliko izbora preživi", `
        <p>Za 7 kuća ima 128 skupova, a dozvoljenih je 29. Za 20 kuća ih je 1.048.576, a dozvoljenih 15.127. Udeo dobrih brzo opada, a pregledaju se svi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2ⁿ):</b> svih 2ⁿ skupova, a za dozvoljene još i sabiranje do n iznosa. Za 100 kuća to je preko 10<sup>30</sup> skupova. <b>Memorija, O(1):</b> pamti se samo najveći zbir.</p>`],
      ["Zamke", `
        <ul><li><b>Jedna kuća.</b> Njen bit je i prvi i poslednji, pa bi uslov za šav bez <code>n &gt; 1</code> zabranio jedini dobar izbor.</li>
        <li><b>Prazan skup.</b> Dozvoljen je i daje 0. To je odgovor kad su svi iznosi 0.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>u128</code> je potreban da bi <code>1 &lt;&lt; n</code> postojao i za 100 kuća. Sa <code>u64</code> bi od 64 kuće program pukao, odnosno u izdanju za korisnike tiho računao pogrešno.</li>
        <li>Opseg <code>0..1 &lt;&lt; n</code>, pa <code>filter</code>, <code>map</code> i <code>max</code>: skupovi nastaju jedan po jedan i nigde se ne čuvaju.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, f = [], all = 1 << n;
      const set = (s) => range(0, n).filter((i) => (s >> i) & 1);
      const beside = (s) => (s & (s << 1)) !== 0, seam = (s) => n > 1 && (s & 1) && (s >> (n - 1)) & 1;
      let good = 0, most = -1, won = 0, seen = { beside: false, seam: false };
      for (let s = 0; s < all; s++) {
        const base = { set: set(s), tried: s + 1 };
        if (beside(s)) {
          if (!seen.beside) f.push({ ...base, good, most, bad: "side", hl: ["let side_by_side = set & (set << 1) != 0;"], say: `Izbor ${set(s).join(", ")}: kuće ${set(s)[0]} i ${set(s)[1]} su jedna do druge. Broj i taj isti broj pomeren za jedno mesto imaju zajednički bit, i izbor otpada. Ostali ovakvi se dalje ne prikazuju.` });
          seen.beside = true;
        } else if (seam(s)) {
          if (!seen.seam) f.push({ ...base, good, most, bad: "seam", hl: ["let over_the_seam = n > 1"], say: `Izbor ${set(s).join(", ")}: u pravoj ulici bi važio, ali se kuće 0 i ${n - 1} dodiruju preko šava. Za to postoji poseban uslov, jer pomeranje bitova ne ide ukrug.` });
          seen.seam = true;
        } else {
          good++;
          const sum = total(nums, set(s));
          if (sum > most) {
            most = sum; won = s;
            f.push({ ...base, good, most, hl: s === 0 ? ["(0..1_u128 << n)", "allowed_sums.max()"] : ["allowed_sums.max()"], say: s === 0 ? `Prvi izbor je prazan, sa zbirom 0. Ima ih ukupno 2 na ${n}, dakle ${all}. Prikazuju se samo oni koji podignu najveći zbir, i po jedan primer odbijenih.` : `Izbor ${set(s).join(", ")} je dozvoljen i daje ${spell(nums, set(s))}, više od svega do sada.` });
          }
        }
      }
      f.push({ set: set(won), tried: all, good, most, answer: most, hl: ["allowed_sums.max()"], say: `Pregledano je svih ${all} izbora, a pravilo poštuje ${good}. Najveći zbir je <b>${most}</b>${won ? `, za ${set(won).length === 1 ? "kuću" : "kuće"} ${set(won).join(", ")}` : ""}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, on = f.bad ? "compare" : f.answer != null ? "found" : "active";
      const m = ring(nums, (i) => (f.set.includes(i) ? on : "dim"), (i) => (f.bad === "seam" && (n === 2 || i === n - 1) ? "compare" : f.bad === "side" && f.set.includes(i) && f.set.includes(i + 1) ? "compare" : "idle"));
      m.push(label("bl", SX, 60, "izbor kao bitovi, kuća 0 je prva"), ...nums.map((_, i) => mark.cell("b" + i, SX + i * SW, 70, SW - 4, 34, f.set.includes(i) ? 1 : 0, { size: 17, state: f.set.includes(i) ? on : "idle" })));
      m.push(mark.text("t", SX, 150, `pregledano: ${f.tried} od ${1 << n}`), mark.text("g", SX, 180, `dozvoljeno: ${f.good}`), mark.text("mo", SX, 210, `najveći zbir: ${f.most}`, { cls: "strong" }));
      if (f.bad) m.push(mark.text("no", SX, 250, f.bad === "seam" ? "odbijeno: susedi preko šava" : "odbijeno: susedi", { cls: "strong" }));
      if (f.answer != null) m.push(verdict(`odgovor: ${f.answer}`));
      return m;
    },
  };

  // ---------- 2. svi rezovi ----------
  const cuts = {
    id: "svi_rezovi", tab: "2. Svi rezovi", name: "Svi rezovi", file: "every_cut", technique: ["DP over prefixes"], title: "Preseci krug na svakoj kući", height: 355,
    time: "O(n²)", space: "O(1)",
    lead: "Neka kuća mora da ostane neuzeta, jer se inače sve dodiruju. Na njoj krug sme da se preseče, i ostaje prava ulica. Ne zna se koja je, pa se probaju sve.",
    pro: "Svodi krug na već rešen zadatak, bez ikakvog razmišljanja o tome koja je kuća preskočena", con: "Istu ulicu, samo drugačije započetu, rešava n puta",
    why: [["Prednost", "Isti postupak radi i kad su „zabranjena“ druga pravila, sve dok se zna da neka kuća ostaje prazna."], ["Mana", "Skoro svi rezovi su nepotrebni: dovoljna su dva."]],
    article: [
      ["Ideja", `
        <p>Prava ulica je rešena u ${old("dva_zbira", "zadatku 198")}: jedan prolaz i dva zbira. Ovde je jedina teškoća to što krug nema kraj. Ali čim se zna makar jedna kuća koja <b>nije</b> uzeta, ona može da se izbaci, i krug postane ulica.</p>`],
      ["Zašto takva kuća postoji", `
        <p>U krugu od bar dve kuće ne mogu da budu uzete sve, jer su neke od njih susedi. Dakle, najbolji plan neku preskače. Kad se krug preseče baš na njoj, plan ostane ceo, a ulica bez nje ne može da da više od kruga. Znači da je rezultat tog reza tačan odgovor.</p>`],
      ["Šta kaže rez na pogrešnoj kući", `
        <p>Ako se krug preseče na kući koju najbolji plan uzima, dobije se <b>manje ili jednako</b>, nikad više. Svaki plan za presečenu ulicu je dozvoljen i u krugu, samo što je jedna kuća unapred zabranjena. Zato je bezbedno uzeti najveći od svih rezultata.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²):</b> n rezova, i za svaki prolaz kroz n − 1 kuću. Za 100 kuća to je 9900 koraka, i program završi za dvadesetak mikrosekundi. Zadatak bi i ovo prihvatio. <b>Memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Jedna kuća.</b> Rečenica „neka mora da ostane neuzeta“ za nju ne važi. Rez bi dao praznu ulicu i odgovor 0. Zato postoji poseban slučaj na početku.</li>
        <li><b>Redosled posle reza.</b> Ulica kreće <b>iza</b> preskočene kuće i obiđe krug. Ako se uzmu prvo kuće pre nje, pa one posle nje, susedi postanu kuće koje to nisu, a šav se izgubi.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("chain", "chain")} spoji dva ${concept("isecak", "isečka")} u jedan prolaz. Ne pravi se novi niz za svaki rez.</li>
        <li><code>if let [only] = nums[..]</code> je ${concept("sabloni-isecaka", "šablon isečka")}: uspe samo kad je dužina tačno jedan.</li>
        <li><code>street</code> prima <code>impl Iterator</code>, pa ne zna ni da li su kuće iz jednog ili iz dva komada.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, f = [], ONLY = ["if let [only] = nums[..] {"];
      if (n === 1) return [{ results: [], hl: ONLY, say: "Pre svega: koliko ima kuća? Samo jedna. Nju niko ne zabranjuje." }, { results: [], plan: [0], answer: nums[0], hl: ["return only;"], say: `Uzima se, i odgovor je <b>${nums[0]}</b>. Bez ovog slučaja bi jedini rez dao praznu ulicu i nulu.` }];
      const plans = range(0, n).map((i) => straight(nums, around(n, i))), res = plans.map((p) => total(nums, p)), ans = Math.max(...res);
      f.push({ results: [], hl: ONLY, say: `${houses(n)}, i bar jedna neće biti uzeta. Ne zna se koja, pa se krug preseče redom na svakoj.` });
      let most = -1;
      range(0, n).forEach((i) => {
        const up = res[i] > most;
        f.push({ cut: i, plan: plans[i], results: res.slice(0, i + 1), hl: i === 0 ? ["let after = &nums[skipped + 1..];", "let around = &nums[..skipped];"] : ["street(after.iter().chain(around))"], say: `Rez na kući ${i}. ${i === 0 ? "Ona se izbaci, a sa njom i obe veze. " : ""}Ulica ${n === 2 ? `je samo kuća ${1 - i}` : `kreće od kuće ${(i + 1) % n} i završava se kod kuće ${(i + n - 1) % n}`}. Najviše je ${spell(nums, plans[i])}.${res[i] < ans ? ` To je manje od najboljeg, jer svaki najbolji plan uzima baš kuću ${i}.` : up ? " To je za sada najviše." : ""}` });
        most = Math.max(most, res[i]);
      });
      f.push({ pair: true, results: res, hl: ["let cuts = (0..nums.len()).map(|skipped| {"], say: `Od ${n} ${plural(n, "rezultata", "rezultata", "rezultata")} pogledaj samo prvi i poslednji, ${res[0]} i ${res[n - 1]}. Kuće 0 i ${n - 1} su susedi, pa plan ne može da uzme obe. Bar jedan od ta dva reza zato mora da bude pogodan, a isto važi za svake dve susedne kuće.` });
      const win = res.indexOf(ans);
      f.push({ results: res, plan: plans[win], win: res.map((r, i) => (r === ans ? i : -1)), answer: ans, hl: ["cuts.max().unwrap_or(0)"], say: `Najveći rezultat je odgovor: <b>${ans}</b>. ${n > 2 ? `${n === 3 ? "Preostali rez nije doneo" : `Ostalih ${n - 2} ${plural(n - 2, "rez nije doneo", "reza nisu donela", "rezova nije donelo")}`} ništa novo, i to koristi sledeće rešenje.` : "Za dve kuće su oba reza potrebna."}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, on = f.answer != null ? "found" : "active";
      const m = ring(nums, (i) => (i === f.cut ? "ghost" : f.plan ? (f.plan.includes(i) ? on : "dim") : f.pair && (i === 0 || i === n - 1) ? "compare" : "idle"), (i) => (f.cut != null && (i === f.cut || (i + 1) % n === f.cut) ? null : f.pair && (n === 2 || i === n - 1) ? "compare" : "idle"));
      if (f.cut != null) m.push(...row("r", 70, `ulica od kuće ${(f.cut + 1) % n}`, nums, around(n, f.cut), (i) => (f.plan.includes(i) ? "active" : "dim"), total(nums, f.plan)));
      if (n > 1 && f.results.length) {
        m.push(label("resl", SX, 190, "najviše kad je presečeno na kući"));
        f.results.forEach((r, i) => m.push(mark.cell("res" + i, SX + i * SW, 200, SW - 4, 34, r, { size: String(r).length > 3 ? 14 : 15, sub: String(i), state: f.win?.includes(i) ? "found" : f.win ? "dim" : i === f.cut ? "active" : f.pair && (i === 0 || i === n - 1) ? "compare" : "seen" })));
      }
      if (f.answer != null) m.push(verdict(`odgovor: ${f.answer}`));
      return m;
    },
  };

  // ---------- 3. dva reza ----------
  const two = {
    id: "dva_reza", tab: "3. Dva reza", name: "Dva reza", file: "two_cuts", technique: ["DP over prefixes"], title: "Dovoljno je izostaviti prvu, pa poslednju", height: 355,
    time: "O(n)", space: "O(1)",
    lead: "Prva i poslednja kuća su susedi, pa bar jedna nije uzeta. Dovoljna su zato dva reza: ulica bez prve i ulica bez poslednje kuće.",
    pro: "Već poznato rešenje za ulicu, pozvano dvaput; najlakše se objašnjava i pamti", con: "Kuće između dva kraja se čitaju dvaput",
    why: [["Prednost", "Ako postoji proveren postupak za ulicu, ne mora da se menja."], ["Mana", "Dva prolaza tamo gde može jedan, pa je na dužim krugovima sporije od izabranog."]],
    article: [
      ["Ideja", `
        <p>Rezovi iz prethodne scene su bili sigurni, ali ih je bilo previše. Ne treba pogoditi preskočenu kuću među njih n. Dovoljno je uzeti <b>dve susedne</b>: u svakom planu je bar jedna od njih preskočena. Kuće 0 i n − 1 su najzgodnije, jer ono što ostane posle reza stoji u nizu u jednom komadu.</p>`],
      ["Zašto je tačno", `
        <p>Neka je P najbolji plan za krug. Ako P ne uzima poslednju kuću, on je plan za ulicu od 0 do n − 2, pa prvi poziv vraća bar toliko. Ako je uzima, ne uzima prvu, pa drugi poziv vraća bar toliko. Veći od dva broja je zato bar koliko P. Više ne može da bude, jer je svaki plan za bilo koju od te dve ulice dozvoljen i u krugu.</p>`],
      ["Ulice se preklapaju, i to je u redu", `
        <p>Kuće od 1 do n − 2 su u obe. Plan koji ne uzima nijedan kraj biće razmotren dvaput. Pri traženju najvećeg to ne smeta. Kad bi se pitalo <b>koliko</b> planova ima, ovakvo sabiranje bi bilo pogrešno, i preklop bi morao da se oduzme.</p>`],
      ["Dve, tri i jedna kuća", `
        <ul><li><b>Dve kuće:</b> svaka ulica ima po jednu kuću, pa je odgovor veća od njih.</li>
        <li><b>Tri kuće:</b> svake dve su susedi. Ulice imaju po dve kuće, i iz svake se uzima jedna. Odgovor je najveća od tri.</li>
        <li><b>Jedna kuća:</b> obe ulice su prazne, i bez posebnog slučaja bi odgovor bio 0.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> dva prolaza po n − 1 kuću, za 100 kuća 198 koraka. <b>Memorija, O(1):</b> dva zbira u svakom prolazu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>match &amp;nums[..]</code> sa tri ${concept("sabloni-isecaka", "šablona")}: prazno, tačno jedna, i bar dve. Šablon <code>[_, without_first @ ..]</code> odmah daje ulicu bez prve kuće.</li>
        <li><code>street</code> prima ${concept("isecak", "isečak")}, pogled na deo niza. Nijedna ulica se ne kopira.</li>
        <li>Za prazan niz bi <code>nums.len() - 1</code> otišlo ispod nule i prekinulo program. Zadatak ga ne daje, ali šablon to rešava usput.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, f = [];
      if (n === 1) return [{ step: 0, hl: ["match &nums[..] {"], say: "Prvo se gleda koliko ima kuća. Ovde je jedna." }, { step: 0, answer: nums[0], hl: ["[only] => *only,"], say: `Ona je i prva i poslednja, i sme da se uzme. Odgovor je <b>${nums[0]}</b>.` }];
      const a = straight(nums, range(0, n - 1)), b = straight(nums, range(1, n)), sa = total(nums, a), sb = total(nums, b), ans = Math.max(sa, sb);
      f.push({ step: 0, hl: ["match &nums[..] {"], say: `Kuće ${n - 1} i 0 se dodiruju preko šava. U svakom planu je bar jedna od njih preskočena.` });
      f.push({ step: 1, gone: n - 1, hl: ["let without_last = &nums[..nums.len() - 1];"], say: `Prvi rez: poslednja kuća, ${n - 1}, izlazi. Nestaju i njene veze, i krug postaje ulica od kuće 0 do ${n - 2}.` });
      f.push({ step: 2, gone: n - 1, plan: a, hl: ["street(without_last)"], say: `Isti postupak kao u zadatku 198 daje ${spell(nums, a)}. ${a.includes(0) ? "Kuća 0 je uzeta, i sme, jer njen sused preko šava nije tu." : "Kuća 0 nije uzeta, iako bi smela."}` });
      f.push({ step: 3, gone: 0, hl: ["[_, without_first @ ..] => {"], say: `Drugi rez: izlazi kuća 0, a poslednja se vraća. Ulica je od kuće 1 do ${n - 1}.${n > 2 ? ` ${n === 3 ? "Kuća 1 se čita" : `Kuće od 1 do ${n - 2} se čitaju`} po drugi put.` : ""}` });
      f.push({ step: 4, gone: 0, plan: b, hl: ["street(without_first)"], say: `Iz nje se dobije ${spell(nums, b)}.${b.includes(n - 1) ? ` Sada je uzeta poslednja kuća.` : ` Ni sa dozvolom se poslednja kuća ne isplati.`}` });
      f.push({ step: 5, gone: sb > sa ? 0 : n - 1, plan: sb > sa ? b : a, win: sb > sa ? "b" : "a", answer: ans, hl: ["street(without_last).max("], say: `Veći od ${sa} i ${sb} je odgovor: <b>${ans}</b>. ${sa !== sb ? `Da je urađen samo drugi od dva reza, onaj sa rezultatom ${Math.min(sa, sb)}, odgovor bi bio pogrešan.` : "Oba reza ovde daju isto, ali se to unapred ne zna."}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      const m = ring(nums, (i) => (i === f.gone ? "ghost" : f.answer != null && n === 1 ? "found" : f.plan ? (f.plan.includes(i) ? (f.win ? "found" : "active") : "dim") : f.step === 0 && n > 1 && (i === 0 || i === n - 1) ? "compare" : "idle"), (i) => (f.gone != null && (i === f.gone || (i + 1) % n === f.gone) ? null : f.step === 0 && (n === 2 || i === n - 1) ? "compare" : "idle"));
      if (n === 1) return f.answer != null ? [...m, verdict(`odgovor: ${f.answer}`)] : m;
      const a = straight(nums, range(0, n - 1)), b = straight(nums, range(1, n));
      const state = (plan, at, key) => (i) => (f.step < at ? "idle" : !plan.includes(i) ? "dim" : f.win === key ? "found" : f.step === at ? "active" : "seen");
      if (f.step >= 1) m.push(...row("a", 80, "bez poslednje kuće", nums, range(0, n - 1), state(a, 2, "a"), f.step >= 2 ? total(nums, a) : null));
      if (f.step >= 3) m.push(...row("b", 170, "bez prve kuće", nums, range(1, n), state(b, 4, "b"), f.step >= 4 ? total(nums, b) : null));
      if (f.answer != null) m.push(verdict(`odgovor: ${f.answer}`));
      return m;
    },
  };

  // ---------- 4. jedan prolaz ----------
  const X = (i) => 190 + i * 62, CW = 54, MID = CW / 2;
  const one = {
    id: "jedan_prolaz", tab: "4. Jedan prolaz", name: "Jedan prolaz", file: "one_pass", best: true, technique: ["DP over prefixes", "State machine DP"], title: "Obe ulice odjednom, uz četiri broja", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "Dve ulice iz prethodnog rešenja se razlikuju samo na krajevima. Zato jedan prolaz može da nosi dva para zbirova: jedan zna za prvu kuću, a drugi se pravi da ona ne postoji.",
    pro: "Svaka kuća se čita jednom; najbrže u merenju čim krug nije sasvim kratak", con: "Odgovor se čita iz <code>before</code>, a ne iz <code>best</code>, i to treba objasniti",
    why: [["Zašto je izabrano", "Ista složenost kao dva reza, a jedan prolaz manje."], ["Kada ne", "Kad funkcija za pravu ulicu već postoji: tada je jednostavnije pozvati je dvaput."]],
    article: [
      ["Ideja", `
        <p>Dva reza rade isti posao nad istim kućama, samo što jedan vidi kuću 0, a drugi kuću n − 1. Dok se ide redom, to su dva nezavisna računa, i mogu da teku uporedo. Umesto jednog para (<code>before</code>, <code>best</code>) iz ${old("dva_zbira", "zadatka 198")} nose se dva:</p>
        <ul><li><code>before</code>, <code>best</code>: prva kuća postoji;</li><li><code>free_before</code>, <code>free_best</code>: prva kuća ne postoji, pa je kraj kruga slobodan.</li></ul>
        <p>Ono što se zna o početku postaje deo stanja. To je ${concept("dp-sa-stanjima", "DP sa stanjima")}, ovde u najmanjem obliku.</p>`],
      ["Gde je ulica bez poslednje kuće", `
        <p>Nigde ne piše da se poslednja kuća izostavlja iz prvog para. Ne mora: <code>before</code> uvek kasni za jednu kuću, dakle sadrži najbolji zbir <b>bez poslednje pročitane</b>. Posle poslednje kuće to je tačno ulica od 0 do n − 2.</p>
        <p><code>best</code> iz prvog para je tada odgovor za pravu ulicu, i on se namerno baca: možda uzima oba kraja. U početnom primeru je to 30.</p>`],
      ["Zašto je tačno", `
        <p>Na kraju stoje dva broja: <code>before</code> je najviše iz kuća 0 do n − 2, a <code>free_best</code> najviše iz kuća 1 do n − 1. To su ista dva broja kao u prethodnoj sceni, pa važi isti dokaz: bar jedan kraj je preskočen.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> za 100 kuća 99 krugova, i u svakom po dva sabiranja i dva poređenja. Operacija je koliko i kod dva reza, ali se petlja i čitanje iz niza plaćaju jednom, a procesor može oba para da računa istovremeno, jer ne zavise jedan od drugog. <b>Memorija, O(1):</b> četiri broja.</p>`],
      ["Zamke", `
        <ul><li><b>Vratiti <code>best</code></b> umesto <code>before</code>. Program i dalje prolazi mnoge primere, sve dok ulica ne uzme oba kraja.</li>
        <li><b>Jedna kuća.</b> Petlja se ne izvrši, <code>before</code> je 0 i <code>free_best</code> je 0. Zato se taj slučaj vraća ranije.</li>
        <li><b>Početno stanje.</b> Prvi par kreće kao da je kuća 0 već pročitana: <code>(0, first)</code>. Sa dve nule bi oba para računala isto.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-first", "split_first")} odvoji prvu kuću od ostatka, a ${concept("let-else", "let else")} reši prazan niz u istom redu.</li>
        <li>Dodela para prvo izračuna desnu stranu. Bez toga bi <code>before</code> bio prepisan pre nego što se iskoristi.</li>
        <li><code>i32::max</code> se prevodi bez skoka, pa vreme ne zavisi od toga da li se kuće uzimaju ili preskaču.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, f = [];
      if (n === 1) return [{ i: 0, hl: ["nums.split_first()"], say: "Prva kuća se odvoji od ostatka. Ostatak je prazan." }, { i: 0, answer: nums[0], hl: ["return first;"], say: `Nema drugog kraja sa kojim bi se sudarila, pa se uzima: <b>${nums[0]}</b>.` }];
      const A = sums(nums, 0), B = sums(nums, 1), at = (s, i) => s[i] ?? 0;
      f.push({ i: 0, hl: ["let (mut before, mut best) = (0, first);", "let (mut free_before, mut free_best) = (0, 0);"], say: `Dva računa, dva reda. U gornjem je kuća 0 već pročitana i vredi ${nums[0]}. U donjem ona ne postoji, pa je zbir 0. U svakoj koloni je <code>best</code> posle te kuće, a <code>before</code> je broj levo od njega.` });
      for (let i = 1; i < n; i++) {
        const pa = at(A, i - 2), pb = at(B, i - 2), ta = pa + nums[i], tb = pb + nums[i];
        f.push({ i, hl: ["(before, best) = (best, best.max(before + value));", "(free_before, free_best)"], calc: [[A[i - 1], pa, nums[i], A[i]], [at(B, i - 1), pb, nums[i], B[i]]], say: i === 1
          ? `Kuća 1, iznos ${nums[1]}. Gore je sused kuća 0, pa je izbor ${A[0]} ili 0 + ${nums[1]}: ostaje ${A[1]}. Dole tog suseda nema, i kuća se slobodno uzima: ${B[1]}.`
          : `Kuća ${i}, iznos ${nums[i]}. Gore: preskok ${A[i - 1]}, uzimanje ${pa} + ${nums[i]} = ${ta}, dakle ${A[i]}. Dole: ${at(B, i - 1)} ili ${pb} + ${nums[i]} = ${tb}, dakle ${B[i]}.${A[i] === B[i] ? " Ovde oba računa daju isto." : ""}` });
      }
      const a = A[n - 2], b = B[n - 1], whole = straight(nums, range(0, n)), both = whole.includes(0) && whole.includes(n - 1);
      f.push({ i: n - 1, drop: true, hl: ["before.max(free_best)"], say: `Poslednji broj gore, ${A[n - 1]}, zna i za prvu i za poslednju kuću. ${both ? "Ovde baš i uzima obe, a one se dodiruju, pa je pogrešan." : "Ovde slučajno ne uzima obe, ali se to iz broja ne vidi, pa se ne koristi."} Upotrebljava se broj pre njega, <code>before</code> = ${a}, jer ne zna za poslednju kuću.` });
      f.push({ i: n - 1, drop: true, end: a >= b ? "a" : "b", answer: Math.max(a, b), hl: ["before.max(free_best)"], say: `Dole je poslednji broj dobar, jer prva kuća tamo ne postoji: ${b}. Odgovor je veći od ${a} i ${b}, dakle <b>${Math.max(a, b)}</b>, posle jednog prolaza.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = nums.map((_, i) => label("i" + i, X(i) + MID, 58, i, { anchor: "middle", size: 13 }));
      if (n > 1) m.push(mark.arc("seam", X(0) + MID, X(n - 1) + MID, 44, { lift: 26, state: f.drop ? "compare" : "idle" }));
      m.push(label("vl", 20, 91, "iznosi"), ...nums.map((v, i) => mark.cell("v" + i, X(i), 66, CW, 38, v, { size: 17, state: n === 1 && f.answer != null ? "found" : f.drop ? "idle" : i === f.i ? "active" : i < f.i ? "seen" : "idle" })));
      if (n === 1) return f.answer != null ? [...m, mark.text("answer", W / 2, 336, `odgovor: ${f.answer}`, { anchor: "middle", cls: "strong", size: 20 })] : m;
      const A = sums(nums, 0), B = sums(nums, 1);
      const line = (key, y, name, s, good) => [label(key + "l", 20, y + 25, name), ...s.map((v, i) => {
        const known = i <= f.i && v != null, state = v == null ? "ghost" : f.drop ? (i === good ? (f.end ? (f.end === key ? "found" : "seen") : "compare") : key === "a" && i === n - 1 ? "ghost" : "dim") : i === f.i ? "active" : i === f.i - 1 || i === f.i - 2 ? "compare" : "idle";
        return mark.cell(key + i, X(i), y, CW, 38, known ? v : "", { size: 17, state: known || v == null ? state : "idle" });
      })];
      m.push(...line("a", 128, "sa prvom kućom", A, n - 2), ...line("b", 184, "bez prve kuće", B, n - 1));
      if (f.calc) f.calc.forEach(([skip, before, value, best], k) => m.push(mark.text("c" + k, 190, 262 + k * 28, `${k ? "dole" : "gore"}: max(${skip}, ${before} + ${value}) = ${best}`, { size: 16 })));
      if (f.drop) m.push(mark.text("c0", 190, 262, `before = ${A[n - 2]}, free_best = ${B[n - 1]}`, { size: 16 }));
      if (f.answer != null) m.push(mark.text("answer", W / 2, 336, `odgovor: ${f.answer}`, { anchor: "middle", cls: "strong", size: 20 }));
      return m;
    },
  };

  LC.start({
    strict: true,
    number: 213, title: "House Robber II", difficulty: "Srednje", url: "https://leetcode.com/problems/house-robber-ii/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: zabrana susednih mesta u krugu se u programima gotovo ne sreće, a kružni raspored termina zavisi od njihovog trajanja, što ovde ne postoji",
      summary: "Najveći zbir brojeva postavljenih u krug, a da nijedna dva izabrana nisu susedna.",
      topics: ["Dynamic programming", "Array"],
      techniques: ["Bitmask", "DP over prefixes", "State machine DP", "Brute force"],
      structures: ["Vec"],
      rust: ["chain", "if let", "impl Iterator", "Slice", "let else", "match", "split_first and split_last", "Slice patterns"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 28 }],
      presets: [
        { label: "Oduzimanje greši", values: { nums: "8 1 9 12 6 9 7" } },
        { label: "LeetCode 1", values: { nums: "2 3 2" } },
        { label: "LeetCode 2", values: { nums: "1 2 3 1" } },
        { label: "Bolje bez prve kuće", values: { nums: "7 9 6 12 9 1 8" } },
        { label: "Neparan krug, sve jednako", values: { nums: "5 5 5 5 5" } },
        { label: "Dve kuće", values: { nums: "5 9" } },
        { label: "Jedna kuća", values: { nums: "7" } },
        { label: "Same nule", values: { nums: "0 0 0 0" } },
      ],
      parse(v) {
        const nums = v.nums.replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t) || +t > 1000) throw new Error(`nums: „${t}“ nije ceo broj od 0 do 1000.`); return +t; });
        if (!nums.length || nums.length > 8) throw new Error("nums: za prikaz treba od 1 do 8 kuća.");
        return { nums };
      },
      random(rnd) { const r = (k) => Math.floor(rnd() * k), top = [3, 13, 1001][r(3)]; return { nums: Array.from({ length: 1 + r(8) }, () => r(top)) }; },
      /** Nezavisno od scena: svaki skup kuća, uz proveru svakog para susednih mesta ukrug. */
      valid({ nums }, ans) {
        const n = nums.length;
        let most = 0;
        for (let set = 0; set < 1 << n; set++) {
          const taken = nums.map((_, i) => (set >> i) % 2 === 1);
          if (n > 1 && taken.some((t, i) => t && taken[(i + 1) % n])) continue;
          most = Math.max(most, nums.reduce((s, v, i) => s + (taken[i] ? v : 0), 0));
        }
        return ans === most;
      },
    },
    scenes: [task, every, cuts, two, one],
    compare: {
      nLabel: "broj kuća",
      race: [5, 10, 20],
      layouts: [["random", "slučajni iznosi od 0 do 1000"], ["zigzag", "naizmenično veliki i mali"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačije iznose. Pravljenje ulaza i oslobađanje memorije se ne mere. Svi izbori su mereni do 20 kuća, a ostala rešenja do 100, koliko zadatak dozvoljava.",
      verdictTitle: "Izabrano: jedan prolaz",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const r = at("random", 100), s = at("random", 20), names = { every_subset: "svi izbori", every_cut: "svi rezovi", two_cuts: "dva reza" }, kinds = { random: "slučajni iznosi", zigzag: "naizmenični iznosi" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((k) => b[k] != null && b[k] < b.one_pass).map((k) => `${names[k]}, ${kinds[l]}, n = ${b.n}: ${num(b[k])} ns prema ${num(b.one_pass)} ns`)));
        return `<p>Isti broj odluka kao dva reza, ali svaka kuća se čita jednom. Najduži krug, 100 kuća, reši za ${t(r.one_pass)}.</p>
        <ul><li><b>Zašto ne svi izbori:</b> za 20 kuća im treba ${t(s.every_subset)}, a izabranom ${t(s.one_pass)}. Za 100 kuća ne bi završili.</li>
        <li><b>Zašto ne svi rezovi:</b> za 100 kuća rešavaju sto ulica i traju ${t(r.every_cut)}, ${x(r.every_cut, r.one_pass)} puta više.</li>
        <li><b>Zašto ne dva reza:</b> ista složenost i skoro isti kod. Za 100 kuća traju ${t(r.two_cuts)}, ${x(r.two_cuts, r.one_pass)} puta više. Razlika se u stvarnom programu ne bi osetila, pa je i to dobar izbor kad funkcija za ulicu već postoji.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Na tako kratkom krugu je razlika oko granice merenja.` : "ni na jednoj merenoj veličini. Ipak se teže čita od dva reza."}</li></ul>`;
      },
      article: [
        ["Put od kruga do ulice", `
          <table><thead><tr><th>rešenje</th><th>šta zna o krugu</th><th>koliko ulica reši</th></tr></thead><tbody>
          <tr><td>svi izbori</td><td>samo pravilo</td><td>nijednu, pregleda skupove</td></tr>
          <tr><td>svi rezovi</td><td>neka kuća je preskočena</td><td>n</td></tr>
          <tr><td>dva reza</td><td>jedna od dve susedne je preskočena</td><td>2</td></tr>
          <tr><td>jedan prolaz</td><td>isto, a ulice se razlikuju samo na krajevima</td><td>2, uporedo</td></tr></tbody></table>
          <p>Složenost pada svaki put kad se o krugu zna nešto tačnije, a ne kad se petlja bolje napiše.</p>`],
        ["Šta je novo u odnosu na zadatak 198", `
          <p>Samo račun za ulicu je isti, i objašnjen je ${old("dva_zbira", "tamo")}. Novo je svođenje: kako se oblik koji nema kraj pretvori u oblik koji ga ima. Isti trik radi i kod drugih kružnih zadataka. Izabere se mesto na kom se krug seče, i za svaku mogućnost na tom mestu reši se prav zadatak. Dobro je mesto na kom je mogućnosti malo.</p>`],
        ["Zašto ne tri reza, ili jedan", `
          <p>Jedan rez nije dovoljan: ako najbolji plan uzima baš tu kuću, izgubi se. Početni primer to pokazuje rezom na kući 0. Tri su suvišna, jer su već dva uzeta na susednim kućama dovoljna za svaki plan. Dva reza na kućama koje <b>nisu</b> susedi opet nisu dovoljna, jer plan sme da uzme obe.</p>`],
        ["Kad treba i spisak kuća", `
          <p>Uz dva reza je lako: svaki prolaz zapisuje svoje odluke, pa se plan pročita unazad iz onog koji je pobedio. U jednom prolazu se zapisuju dva niza odluka, a iz gornjeg se čitanje počinje od pretposlednje kuće.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prva uzeta ili prva nije uzeta.</b> Ako jeste, kuće 1 i n − 1 otpadaju i rešava se ulica od 2 do n − 2. Ako nije, rešava se ulica od 1 do n − 1. Takođe dve ulice, ali sa više posebnih slučajeva za kratke krugove.</li>
          <li><b>Polovine.</b> ${old("polovine", "Podela iz zadatka 198")} za svaki deo već pamti zbirove sa dozvolom i bez dozvole na ivicama. Za krug je dovoljno na kraju pročitati drugo polje: umesto <code>sums[1][1]</code> veći od <code>sums[0][1]</code> i <code>sums[1][0]</code>. Šav kruga je samo još jedan šav. Sporije je, jer je takvo i za pravu ulicu.</li>
          <li><b>Rekurzija sa pamćenjem.</b> Isti dva reza, uz tabelu i pozive koji ovde ne donose ništa.</li>
          <li><b>Udvostručen niz.</b> Kod kružnih zadataka se često niz zalepi sam na sebe. Ovde ne pomaže: prozor od n − 1 kuće bi se i dalje rešavao iz početka za svako mesto.</li></ul>`],
      ],
    },
  });
})();
