// Heaters: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const MAX = 8, MAX_SPAN = 30, FAR = 1e9;

  // ---------- račun ----------
  const up = (list) => [...list].sort((a, b) => a - b);
  const uniq = (list) => [...new Set(list)];
  const gap = (h, G) => Math.min(...G.map((g) => Math.abs(g - h)));
  const near = (h, G) => up(G).find((g) => Math.abs(g - h) === gap(h, G));
  const radius = ({ H, G }) => Math.max(...H.map((h) => gap(h, G)));
  const times = (n) => `${n} ${plural(n, "poređenje", "poređenja", "poređenja")}`;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18, ...o });
  /** Mesto na pravoj -> x na slici. Pojas od najmanjeg do najvećeg mesta je uvek na sredini. */
  function scale({ H, G }) {
    const lo = Math.min(...H, ...G), span = Math.max(...H, ...G) - lo, u = Math.min(44, 690 / Math.max(1, span));
    return { lo, span, u, x: (p) => (W - span * u) / 2 + (p - lo) * u };
  }
  /** Kuće gore, grejalice dole, a crte između njih su rastojanja koja se upravo gledaju. */
  function street(input, { house = () => "idle", heater = () => "idle", links = [] } = {}) {
    const { x, u } = scale(input), w = Math.min(26, u - 2), at = (row, p, y, state, round) => mark.cell(row + p, x(p) - w / 2, y, w, 26, p, { size: 12, state, round });
    return [label("hn", 14, 16, "kuće"), ...uniq(input.H).map((h) => at("h", h, 24, house(h), false)),
      ...links.map((l) => mark.link(`l${l.h}_${l.g}`, x(l.h), 53, x(l.g), 93, { state: l.state })),
      ...uniq(input.G).map((g) => at("g", g, 96, heater(g), true)), label("gn", 14, 142, "grejalice")];
  }
  /** Traka ispod ulice: koja su mesta zagrejana uz poluprečnik r. */
  function warm(input, r, y) {
    const { lo, span, u, x } = scale(input);
    return [label("wn", 14, y - 8, `zagrejano uz poluprečnik ${fmt(r)}`), ...Array.from({ length: span + 1 }, (_, i) => lo + i).map((p) => mark.cell("w" + p, x(p) - u / 2 + 1, y, u - 2, 14, "", { state: gap(p, input.G) <= r ? "found" : "ghost" }))];
  }
  const X0 = 110, CW = 66;
  /** Red polja sa imenom levo. */
  const strip = (key, y, name, items) => [label(key + "_n", 14, y + 21, name, { size: 13 }), ...items.map((o, i) => mark.cell(key + i, X0 + i * CW, y, CW - 6, 32, o.t, { size: 16, state: o.state, sub: o.sub }))];
  const results = (y, name, H, got, now, top) => strip("r", y, name, H.map((h, i) => ({ t: got[i] ?? "", sub: `kuća ${h}`, state: got[i] == null ? "ghost" : top != null && got[i] === top ? "found" : i === now ? "active" : "seen" })));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najmanji poluprečnik koji zagreje sve kuće", height: 290,
    lead: "Kuće i grejalice stoje duž iste ulice. Sve grejalice rade istom jačinom, dakle sa istim poluprečnikom. Koliki najmanje mora da bude, da nijedna kuća ne ostane hladna?",
    frames(input) {
      const { H, G } = input, f = [], got = H.map(() => null), R = radius(input), told = new Set();
      const once = (k, t) => (told.has(k) ? "" : (told.add(k), t));
      f.push({ got: [...got], say: `${H.length} ${plural(H.length, "kuća", "kuće", "kuća")} i ${G.length} ${plural(G.length, "grejalica", "grejalice", "grejalica")}. Brojevi su mesta na ulici. U ulazu ne moraju da budu uređeni, a ovde su nacrtani tamo gde stoje.` });
      H.forEach((h, i) => {
        const g = near(h, G), d = gap(h, G); got[i] = d;
        const right = up(G).find((q) => q >= h), left = up(G).findLast((q) => q < h), trap = right != null && left != null && h - left < right - h;
        f.push({ got: [...got], now: i, link: { h, g }, say: `Kuća ${h}: ${d === 0 ? "grejalica je baš na njenom mestu, i dovoljan joj je poluprečnik 0." : `najbliža grejalica je na ${g}, na rastojanju <b>${d}</b>.`}${i === 0 && d > 0 ? " Manji poluprečnik je ne bi zagrejao, jer su sve ostale grejalice još dalje ili jednako daleko." : ""}${trap ? once("left", ` Prva desno od nje je na ${right}, i ona je dalje. Zato se moraju pogledati obe strane.`) : ""}` });
      });
      if (R > 0) {
        const cold = uniq(H.filter((h) => gap(h, G) > R - 1));
        f.push({ got: [...got], r: R - 1, cold, say: `Može li poluprečnik ${R - 1}? ${cold.length === 1 ? `Kuća ${cold[0]} ostaje hladna: njoj je najbliža grejalica na rastojanju ${R}` : `Kuće ${cold.join(", ")} ostaju hladne: njima je najbliža grejalica na rastojanju ${R}`}${G.length > 1 ? ". Ne pomaže ni neka druga grejalica, jer je svaka druga bar toliko daleko" : ""}.` });
      }
      f.push({ got: [...got], r: R, cold: [], done: true, answer: R, say: `Uz poluprečnik ${R} je svaka kuća pokrivena, jer nijedno rastojanje u redu nije veće od toga. Odgovor je <b>${R}</b>: najveće među najmanjim rastojanjima.` });
      return f;
    },
    draw(f, input) {
      const h0 = f.link?.h, m = street(input, { house: (h) => (f.link ? (h === h0 ? "active" : "idle") : f.r != null ? (f.cold.includes(h) ? "compare" : "found") : "idle"), heater: (g) => (f.link && g === f.link.g ? "found" : "idle"), links: f.link ? [{ ...f.link, state: "active" }] : [] });
      if (f.r != null) m.push(...warm(input, f.r, 176));
      return [...m, ...results(218, "najbliža na", input.H, f.got, f.now, f.r != null ? radius(input) : null)];
    },
    article: [
      ["Šta se traži", `
        <p>Za kuće ${code("[1, 2, 3]")} i grejalicu ${code("[2]")} odgovor je 1. Za kuće ${code("[1, 2, 3, 4]")} i grejalice ${code("[1, 4]")} je takođe 1, a za kuće ${code("[1, 5]")} i grejalicu ${code("[2]")} je 3. Grejalice se ne pomeraju i ne dodaju; bira se samo jedan broj, zajednički za sve.</p>`],
      ["Zašto je odgovor najveće od najmanjih rastojanja", `
        <p>Neka je d(k) rastojanje kuće k do njoj najbliže grejalice. Dokaz ide u dva smera:</p>
        <ul><li><b>Manje ne može.</b> Uzmi kuću sa najvećim d. Ako je poluprečnik manji od njenog d, ne dobacuje joj ni najbliža grejalica, pa ni bilo koja druga. Ona ostaje hladna.</li>
        <li><b>Toliko je dovoljno.</b> Ako je poluprečnik jednak najvećem d, svakoj drugoj kući je d najviše toliki, pa je njena najbliža grejalica zagreje.</li></ul>
        <p>Kraće: poluprečnik r je dovoljan tačno kad je d(k) ≤ r za <b>svaku</b> kuću, a najmanji takav r je najveći d(k).</p>`],
      ["Zašto najmanje, pa najveće, a ne obrnuto", `
        <p>Kuća bira: dovoljna joj je <b>jedna</b> grejalica, pa uzima najmanje rastojanje. Poluprečnik ne bira: mora da zadovolji <b>svaku</b> kuću, pa uzima najveće. „Bar jedna“ daje minimum, a „svaka“ maksimum. Isti oblik se javlja kad god se pita koliko je najgore usluženi korisnik daleko od najbližeg mesta.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>I kuća i grejalica ima od 1 do 30.000, a mesta su od 1 do 1.000.000.000.</li>
        <li>Nizovi <b>nisu</b> nužno uređeni, iako u svim primerima jesu.</li>
        <li>Mesta smeju da se ponavljaju, i u jednom nizu i između njih.</li></ul>
        <p>Pošto su mesta pozitivna i do 10<sup>9</sup>, razlika dva mesta staje u ${code("i32")}. Staje i zbir mesta i poluprečnika, jer je najviše 2 · 10<sup>9</sup>, a granica je 2.147.483.647. Sa negativnim mestima ovo više ne bi važilo, i trebalo bi ${concept("abs-diff", "abs_diff")} ili ${concept("i64-from", "i64")}.</p>`],
      ["Zamke", `
        <ul><li><b>Samo desni sused.</b> Najbliža grejalica može da bude i levo, i jednom ili drugom suseda uopšte nema.</li>
        <li><b>Razmaci između grejalica.</b> „Pola najvećeg razmaka“ je pogrešno: u najvećem razmaku možda nema nijedne kuće.</li>
        <li><b>Kuće van grejalica.</b> Levo od prve i desno od poslednje grejalice postoji samo jedna strana, a baš tu često nastaje najveće rastojanje.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Svaka sa svakom", name: "Svaka kuća sa svakom grejalicom", file: "brute_force", technique: ["Brute force"], title: "Za svaku kuću izmeri rastojanje do svake grejalice", height: 270,
    time: "O(m · n)", space: "O(1)",
    lead: "Dokaz iz zadatka, prepisan u dve petlje: unutrašnja traži najmanje rastojanje jedne kuće, a spoljna pamti najveće od njih.",
    pro: "Bez uređivanja i bez menjanja ulaza; uz desetak grejalica najbrže", con: "Za 30.000 kuća i 30.000 grejalica je to 900 miliona rastojanja",
    why: [["Prednost", "Kad je grejalica malo, prolaz kroz sve njih je jeftiniji od pametnijeg traženja."], ["Mana", "Kuća na kraju ulice se poredi i sa grejalicama na početku."]],
    frames(input) {
      const { H, G } = input, f = [], got = H.map(() => null), n = G.length; let top = 0;
      f.push({ got: [...got], count: 0, top, hl: ["let mut radius = 0;"], say: `Poluprečnik kreće od nule i samo raste. Ovde ${code("m")} označava broj kuća, ${H.length}, a ${code("n")} broj grejalica, ${n}.` });
      G.slice(0, 3).forEach((g, k) => {
        const best = gap(H[0], G.slice(0, k + 1));
        f.push({ got: [...got], count: k + 1, top, links: [{ h: H[0], g }], h: H[0], g, k, hl: ["nearest = nearest.min((house - heater).abs());"], say: `Kuća ${H[0]}, grejalica ${g}: rastojanje je ${Math.abs(H[0] - g)}. ${k === 0 ? "Prvo rastojanje je ujedno i najmanje do sada." : `Najmanje do sada je ${best}.`}` });
      });
      H.forEach((h, i) => {
        const d = gap(h, G), old = top; got[i] = d; top = Math.max(top, d);
        f.push({ got: [...got], count: (i + 1) * n, top, now: i, h, links: uniq(G).map((g) => ({ h, g })), best: near(h, G), hl: ["radius = radius.max(nearest);"], say: `${i === 0 ? `Izmerene su sve grejalice, a najbliža kući ${h} je na rastojanju ${d}.` : `Kuća ${h}, opet sve grejalice redom: najmanje rastojanje je ${d}.`} ${d > old ? `To je više od ${old}, pa poluprečnik raste na ${d}.` : d === old ? `Poluprečnik ${old} je tačno dovoljan i ostaje.` : `Poluprečnik ${old} joj je dovoljan, i ne menja se.`}` });
      });
      f.push({ got: [...got], count: H.length * n, top, done: true, answer: top, hl: ["pub fn find_radius"], say: `Odgovor je <b>${top}</b>, posle ${H.length} · ${n} = ${H.length * n} rastojanja.` });
      return f;
    },
    draw: (f, input) => [...street(input, { house: (h) => (f.h === h ? "active" : f.done ? "seen" : "idle"), heater: (g) => (f.g === g ? "compare" : f.best === g ? "found" : "idle"), links: (f.links ?? []).map((l) => ({ ...l, state: l.g === f.best ? "active" : "idle" })) }),
      ...results(166, "nearest", input.H, f.got, f.now, f.done ? f.top : null), center("c", 250, `radius = ${f.top}`), label("n", 746, 250, `rastojanja: ${f.count}`, { anchor: "end" })],
    article: [
      ["Ideja", `<p>Dve petlje, jedna u drugoj. Unutrašnja za jednu kuću nađe najmanje rastojanje, spoljna od tih brojeva zadrži najveći. Nijedan niz ne mora da bude uređen.</p>`],
      ["Zašto je tačno", `<p>${code("nearest")} posle unutrašnje petlje je najmanje od svih rastojanja te kuće, a ${code("radius")} je najveće od njih do sada. Na kraju je to tačno izraz iz dokaza u zadatku.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n)</b>: za najveći ulaz 900 miliona oduzimanja. <b>Memorija, O(1).</b></p>`],
      ["Šta se radi uzalud", `<p>Za kuću na mestu 1.000 grejalica na mestu 900 pobeđuje sve koje su levo od nje. Gruba sila ih ipak meri, jer ne zna da su levo. Kad bi grejalice bile uređene, sve bi one otpale odjednom.</p>`],
      ["Kad je ovo dobar izbor", `<p>Kad je jedan spisak kratak. Unutrašnja petlja nema nijedno grananje koje zavisi od podataka, čita susedne brojeve, i ne mora ništa da se uredi. Uz deset grejalica je u merenju bila najbrža od svih rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("i32::MAX")} je početna vrednost veća od svakog rastojanja, a pošto uvek postoji bar jedna grejalica, ne može da ostane. Vidi ${concept("min-max", "i32::MIN and i32::MAX")}.</li>
        <li>${code("(house - heater).abs()")} je ovde bezbedno, jer su oba broja pozitivna. Za bilo kakve ${code("i32")} bi razlika mogla da se prelije.</li></ul>`],
    ],
  };

  // ---------- 2. uređene grejalice ----------
  const sorted = {
    id: "binarna", tab: "2. Uređene grejalice", name: "Uređene grejalice i binarna pretraga", file: "sorted_heaters", best: true, technique: ["Binary search", "Sorting"], title: "Uredi grejalice, pa za svaku kuću pogledaj dva suseda", height: 320,
    time: "O((m + n) log n)", space: "O(1)",
    lead: "Uređuju se samo grejalice. Za kuću se polovljenjem nađe gde bi među njima stajala, i tada su kandidati samo dve: prva levo i prva desno.",
    pro: "Uređuje samo grejalice; najbolja složenost, i kad je kuća mnogo a grejalica malo", con: "Kad su oba niza već uređena, od hiljadu kuća naviše su dva pokazivača brža",
    why: [["Zašto ovo", "Jedino od brzih rešenja ne uređuje kuće. Zato cena po kući zavisi samo od broja grejalica."], ["Kada ne", "Kad su oba niza već uređena, ili kad je grejalica samo desetak."]],
    frames(input) {
      const { H, G } = input, S = up(G), n = S.length, f = [], got = H.map(() => null); let top = 0, reads = 0, toldEdge = false, toldLeft = false;
      const snap = (o) => f.push({ got: [...got], top, ...o });
      snap({ hl: ["heaters.sort_unstable();"], say: `Grejalice su uređene: ${S.join(", ")}. Kuće ostaju u redosledu iz ulaza, jer se o svakoj odlučuje posebno.` });
      H.forEach((h, i) => {
        let lo = 0, hi = n; const asked = [];
        while (lo < hi) {
          const mid = (lo + hi) >> 1, small = S[mid] < h; reads++; asked.push(S[mid]);
          if (small) lo = mid + 1; else hi = mid;
          if (i === 0) snap({ h, mid, lo, hi, hl: ["heaters.partition_point(|&heater| heater < house);"], say: `${asked.length === 1 ? `Kuća ${h}. Koliko je grejalica levo od nje? ` : ""}Srednja od preostalih je ${S[mid]}: ${small ? "levo je od kuće, pa su levo i sve pre nje." : `nije levo od kuće, pa nije ni nijedna posle nje.`} ${lo < hi ? `Neodlučenih je još ${hi - lo}.` : "Granica je nađena."}` });
        }
        const before = lo ? h - S[lo - 1] : null, after = lo < n ? S[lo] - h : null, d = Math.min(before ?? FAR, after ?? FAR), old = top;
        got[i] = d; top = Math.max(top, d);
        const both = before != null && after != null;
        let say = `${i ? `Kuća ${h}: ` : ""}${both ? `levo je ${S[lo - 1]}, udaljena ${before}, a desno ${S[lo]}, udaljena ${after}. ${before === after ? "Jednako su daleko" : `Bliža je ${before < after ? "leva" : "desna"}`}, dakle ${d}.` : before == null ? `levo nema nijedne, pa ostaje ${S[lo]}, udaljena ${after}.` : `desno nema nijedne, pa ostaje ${S[lo - 1]}, udaljena ${before}.`}`;
        if (both && before < after && !toldLeft) { toldLeft = true; say += " Pretraga je stala na desnoj, i ko pogleda samo nju dobije pogrešan broj."; }
        if (!both && !toldEdge) { toldEdge = true; say += ` Umesto rastojanja do grejalice koje nema stoji ${code("i32::MAX")}, i ono nikad ne pobedi.`; }
        if (i === 0) say = say[0].toUpperCase() + say.slice(1);
        snap({ h, now: i, cut: lo, links: [...(before != null ? [S[lo - 1]] : []), ...(after != null && S[lo] !== S[lo - 1] ? [S[lo]] : [])].map((g) => ({ h, g })), best: before != null && before <= (after ?? FAR) ? lo - 1 : lo, hl: ["after.min(before)"], say: `${say} ${top > old ? `Najveće do sada je ${top}.` : ""}`.trim() });
      });
      const least = got.indexOf(top);
      snap({ done: true, answer: top, hl: ["houses.iter().map(nearest).max().unwrap_or(0)"], say: `Najveće rastojanje u redu je <b>${top}</b>, kod kuće ${H[least]}. Pretrage su pročitale ${reads} ${plural(reads, "grejalicu", "grejalice", "grejalica")}, a svaka sa svakom bi ih čitala ${H.length * n}.` });
      return f;
    },
    draw(f, input) {
      const S = up(input.G), state = (j) => (f.cut != null ? (j === f.best ? "found" : j === f.cut || j === f.cut - 1 ? "compare" : "ghost") : f.mid != null ? (j === f.mid ? "compare" : j < f.lo || j >= f.hi ? "ghost" : "idle") : f.done ? "seen" : "idle");
      return [...street(input, { house: (h) => (f.h === h ? "active" : f.done ? "seen" : "idle"), heater: (g) => (f.best != null && S[f.best] === g ? "found" : f.mid != null && S[f.mid] === g ? "compare" : "idle"), links: (f.links ?? []).map((l) => ({ ...l, state: S[f.best] === l.g ? "active" : "compare" })) }),
        ...strip("s", 162, "heaters", S.map((g, j) => ({ t: g, sub: `mesto ${j}`, state: state(j) }))), ...results(222, "nearest", input.H, f.got, f.now, f.done ? f.top : null), center("c", 306, f.done ? `odgovor: ${f.top}` : `najveće do sada: ${f.top}`)];
    },
    article: [
      ["Ideja", `<p>Kad su grejalice uređene, pitanje „koja je najbliža“ postaje „gde bih stao“. Sve grejalice levo od kuće su utoliko dalje što su više levo, a sve desno utoliko dalje što su više desno. Kandidati su zato samo dva suseda tog mesta, a mesto nalazi ${concept("binarna-pretraga", "binarna pretraga")}.</p>`],
      ["Zašto su dovoljna dva suseda", `<p>${code("partition_point")} vraća broj grejalica strogo levo od kuće, nazovi ga k. Od grejalica 0 … k − 1 najbliža je poslednja, jer je najveća od onih koje su manje od kuće. Od grejalica k … n − 1 najbliža je prva, iz istog razloga. Najbliža od svih je bliža od te dve.</p>`],
      ["Zašto kuće ne moraju da se uređuju", `<p>Pretraga za jednu kuću ne koristi ništa iz pretrage za prethodnu. Maksimum ne zavisi od redosleda. Uređivanje kuća bi zato bilo čist trošak, i to baš tamo gde ih je mnogo: za 30.000 kuća i deset grejalica cena po kući je oko četiri koraka.</p>`],
      ["Složenost", `<p><b>Vreme, O((m + n) log n)</b>: uređivanje n grejalica i m pretraga po log n koraka. Za 30.000 grejalica je pretraga oko 15 koraka. <b>Memorija, O(1)</b>: ${code("sort_unstable")} uređuje u mestu, a niz je ionako predat funkciji. Rekurzija u uređivanju koristi još O(log n) stack-a.</p>`],
      ["Zamke", `
        <ul><li><b>Prvi i poslednji.</b> Za k = 0 nema levog suseda, i ${code("heaters[left - 1]")} bi prekinuo program. Za k = n nema desnog.</li>
        <li><b>Kuća na mestu grejalice.</b> Ona nije strogo levo, pa je na mestu k, i desno rastojanje je 0. Poseban uslov ne treba.</li>
        <li><b>Ponovljena mesta</b> ne smetaju: pretraga stane na prvoj od jednakih.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("partition-point", "partition_point")} je kraći od ${code("binary_search")}, koji bi ovde tražio obradu i za ${code("Ok")} i za ${code("Err")}.</li>
        <li>${concept("get", "get")} iza kraja niza vraća ${code("None")}, pa desni rub nema poseban uslov sa dužinom.</li>
        <li>Zatvaranje ${code("nearest")} samo čita ${code("heaters")}. Zato mora da bude napravljeno posle uređivanja, i prevodilac to proverava.</li>
        <li>${code("max()")} nad praznim nizom vraća ${code("None")}. Kuća uvek ima, pa ${code("unwrap_or(0)")} samo zatvara taj slučaj.</li></ul>`],
    ],
  };

  // ---------- 3. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "3. Dva pokazivača", name: "Oba niza uređena, dva pokazivača", file: "two_pointers", technique: ["Sorting", "Two pointers"], title: "Idi kroz kuće i grejalice u istom smeru", height: 390,
    time: "O((m + n) log(m + n))", space: "O(1)",
    lead: "Kad se kuće obilaze sleva nadesno, i njihova najbliža grejalica se pomera samo udesno. Zato pokazivač na grejalicu nikad ne kreće ispočetka.",
    pro: "Kad su nizovi već uređeni, uređivanje je skoro besplatno i ostaje jedan prolaz; od hiljadu kuća naviše tada najbrže", con: "Mora da uredi i kuće, i kad je grejalica samo nekoliko",
    why: [["Prednost", "Najbolje kad podaci već stižu po redu, na primer dva dnevnika po vremenu."], ["Mana", "Sa malo grejalica skoro sve vreme ode na uređivanje kuća, koje pretrazi nije potrebno."]],
    frames(input) {
      const S = up(input.H), Q = up(input.G), n = Q.length, f = [], got = S.map(() => null), d = (h, j) => Math.abs(h - Q[j]); let at = 0, top = 0, moves = 0, told = false, toldSame = false;
      const snap = (o) => f.push({ got: [...got], at, top, ...o });
      snap({ hl: ["houses.sort_unstable();", "heaters.sort_unstable();"], say: `Oba niza su uređena. Pokazivač ${code("at")} stoji na prvoj grejalici, na mestu ${Q[0]}.` });
      S.forEach((h, i) => {
        const from = at, path = [];
        while (at + 1 < n && d(h, at + 1) <= d(h, at)) { at++; moves++; path.push(Q[at]); }
        const old = top; got[i] = d(h, at); top = Math.max(top, got[i]);
        const same = path.length && Q.slice(from, at).some((q, j) => q === Q[from + j + 1]);
        let say = `Kuća ${h}, a pokazivač je na grejalici ${Q[from]}, na rastojanju ${d(h, from)}. `;
        if (path.length) say += `Pomera se na ${path.join(", pa na ")}, jer ${path.length === 1 ? "ona nije dalja" : "nijedna od njih nije dalja od prethodne"}. `;
        say += at + 1 < n ? `Sledeća, ${Q[at + 1]}, bi bila na rastojanju ${d(h, at + 1)}, dakle dalja, i tu se staje. ` : "Sledeće nema. ";
        say += `Rastojanje je ${got[i]}${top > old ? `, i to je najveće do sada.` : "."}`;
        if (path.length && !told) { told = true; say += " Na preskočene se više ne vraća: svaka sledeća kuća je desnije, i njoj su još dalje."; }
        if (same && !toldSame) { toldSame = true; say += ` Dve grejalice su na istom mestu, dakle jednako daleko. Uslov ${code("<=")} preko njih prelazi, a ${code("<")} bi tu ostao zauvek.`; }
        snap({ h, now: i, from, links: [{ h, g: Q[at], best: true }, ...(at + 1 < n && Q[at + 1] !== Q[at] ? [{ h, g: Q[at + 1] }] : [])], hl: path.length ? ["at += 1;", "radius = radius.max("] : ["radius = radius.max("], say });
      });
      snap({ done: true, answer: top, hl: ["pub fn find_radius"], say: `Odgovor je <b>${top}</b>. Kroz grejalice je pokazivač prešao ${moves} ${plural(moves, "korak", "koraka", "koraka")}, a nikad ne može više od ${n - 1}, ma koliko kuća bilo.` });
      return f;
    },
    draw(f, input) {
      const S = up(input.H), Q = up(input.G);
      return [...street(input, { house: (h) => (f.h === h ? "active" : f.done ? "seen" : "idle"), heater: (g) => (f.done ? "seen" : Q[f.at] === g ? "found" : "idle"), links: (f.links ?? []).map((l) => ({ ...l, state: l.best ? "active" : "compare" })) }),
        ...strip("a", 162, "houses", S.map((h, i) => ({ t: h, state: i === f.now ? "active" : f.done || i < f.now ? "seen" : "idle" }))),
        ...strip("s", 210, "heaters", Q.map((g, j) => ({ t: g, state: f.done ? "seen" : j === f.at ? "found" : j < f.at ? "ghost" : "idle" }))),
        ...(f.done ? [] : [mark.pointer("p", X0 + f.at * CW + (CW - 6) / 2, 246, "at")]),
        ...results(290, "rastojanje", S, f.got, f.now, f.done ? f.top : null), center("c", 374, f.done ? `odgovor: ${f.top}` : `radius = ${f.top}`)];
    },
    article: [
      ["Ideja", `<p>U prošlom rešenju svaka kuća pretražuje sve grejalice. Ali susedne kuće imaju susedne odgovore. Ako su i kuće uređene, traženje može da nastavi tamo gde je prethodno stalo. To su ${concept("dva-pokazivaca", "dva pokazivača")} koja idu u istom smeru.</p>`],
      ["Zašto se pokazivač ne vraća", `<p>Neka je grejalica a levo od grejalice b, i neka kući h nije dalja b nego a. Tada je h desno od sredine između njih, ili tačno na njoj. Svaka kuća desno od h je takođe desno od te sredine, pa ni njoj a nije bliža. Zato se a sme zauvek napustiti.</p>`],
      ["Zašto sme da stane kod prve dalje", `<p>Za jednu kuću rastojanja kroz uređene grejalice prvo opadaju, pa rastu. Kad je sledeća strogo dalja, i sve iza nje su. Jednaka rastojanja postoje samo na dnu, ili kad su dve grejalice na istom mestu. Preko oba slučaja se prelazi.</p>`],
      ["Zamka: znak jednakosti", `<p>Neka su grejalice ${code("[1, 1, 5]")}, a kuća na 5. Sa prve jedinice je rastojanje 4, a sa druge isto 4. Uslov sa ${code("<")} se tu zaustavi i vrati 4, a tačan odgovor je 0. Taj primer je među ponuđenim ulazima.</p>`],
      ["Složenost", `<p><b>Vreme, O((m + n) log(m + n))</b> zbog dva uređivanja, tačnije m log m + n log n. Sam prolaz je O(m + n). <b>Memorija, O(1)</b>, uz O(log) stack-a za uređivanje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("for house in houses")} troši niz kuća, a grejalice se samo čitaju po mestu, kroz zatvaranje ${code("far")}.</li>
        <li>${code("sort_unstable")} nad već uređenim nizom prepozna da je uređen i završi posle jednog prolaza. Otuda dobar rezultat u rasporedu „već uređeni“.</li>
        <li>${code("heaters.len() - 1")} je bezbedno samo zato što zadatak obećava bar jednu grejalicu. Za prazan niz bi oduzimanje prekinulo program.</li></ul>`],
    ],
  };

  // ---------- 4. pretraga po poluprečniku ----------
  const search = {
    id: "po_odgovoru", tab: "4. Pogodi poluprečnik", name: "Binarna pretraga po poluprečniku", file: "radius_search", technique: ["Binary search on the answer", "Sorting", "Two pointers"], title: "Polovi moguće odgovore, i proveravaj da li su dovoljni", height: 330,
    time: "O((m + n) log((m + n) · C))", space: "O(1)",
    lead: "Rastojanja se uopšte ne računaju. Umesto toga se poluprečnik pogađa: za svaki se u jednom prolazu proveri da li zagreje sve kuće, pa se raspon prepolovi.",
    pro: "Radi i kad se dovoljnost lako proverava, a tačan broj ne ume da se izračuna", con: "Trideset prolaza kroz oba niza, i za najmanji ulaz",
    why: [["Prednost", "Isti oblik rešava i teže varijante, na primer kad svaka grejalica sme da se malo pomeri."], ["Mana", "Ovde se odgovor može izračunati neposredno, pa su ponovljene provere čist višak."]],
    frames(input) {
      const S = up(input.H), G = input.G, { span } = scale(input), f = []; let low = 0, high = FAR, rounds = 0;
      const snap = (o) => f.push({ low, high, ...o });
      snap({ hl: ["let (mut low, mut high) = (0, 1_000_000_000);"], say: "Odgovor je sigurno između 0 i milijarde. Ako je neki poluprečnik dovoljan, dovoljan je i svaki veći. Zato se u tom rasponu odgovor na pitanje „da li je dovoljno“ menja samo jednom, sa ne na da." });
      let skipped = 0;
      while (low + ((high - low) >> 1) > Math.max(span, 1)) { high = low + ((high - low) >> 1); skipped++; rounds++; }
      if (skipped) snap({ middle: high, cold: null, hl: ["high = middle;"], say: `Prvih ${skipped} ${plural(skipped, "polovljenje", "polovljenja", "polovljenja")}: svaki isprobani poluprečnik je veći od cele nacrtane ulice, pa jedna grejalica zagreje sve. Raspon se spustio sa milijarde na ${fmt(high)}.` });
      let no = false, yes = false;
      while (low < high) {
        const middle = low + ((high - low) >> 1), cold = S.find((h) => gap(h, G) > middle) ?? null; rounds++;
        if (cold == null) high = middle; else low = middle + 1;
        const why = cold == null ? `svaka kuća je zagrejana. Manji možda takođe može, pa ${middle} postaje gornja granica.${yes ? "" : " Ne odbacuje se, jer može baš on da bude odgovor."}` : `kuća ${cold} je hladna${no ? "" : ", i provera se tu prekida"}. Nijedan manji ne može, pa donja granica postaje ${low}.`;
        if (cold == null) yes = true; else no = true;
        snap({ middle, cold, hl: [cold == null ? "high = middle;" : "low = middle + 1;"], say: `Poluprečnik ${middle}: ${why}` });
      }
      snap({ done: true, answer: low, middle: low, cold: null, hl: ["pub fn find_radius"], say: `Raspon se sveo na jedan broj: <b>${low}</b>. Provera je bilo ${rounds}, a svaka je najviše jednom prošla kroz ${S.length} ${plural(S.length, "kuću", "kuće", "kuća")} i ${G.length} ${plural(G.length, "grejalicu", "grejalice", "grejalica")}.` });
      return f;
    },
    draw(f, input) {
      const box = (key, x, name, v, state) => [label(key + "l", x, 226, name), mark.cell(key, x, 234, 190, 38, v == null ? "" : fmt(v), { size: 18, state })];
      const cold = f.cold, S = up(input.H);
      return [...street(input, { house: (h) => (f.middle == null ? "idle" : h === cold ? "compare" : cold != null && h > cold ? "dim" : "found") }), ...(f.middle == null ? [] : warm(input, f.middle, 176)),
        ...box("lo", 70, "low", f.low, f.done ? "found" : "idle"), ...box("mi", 285, "middle", f.done ? null : f.middle, f.middle == null || f.done ? "ghost" : cold == null ? "active" : "compare"), ...box("hi", 500, "high", f.high, f.done ? "found" : "idle"),
        center("c", 312, f.done ? `odgovor: ${f.low}` : f.middle == null ? `kuća: ${S.length}, grejalica: ${input.G.length}` : cold == null ? "dovoljno, traži se manji" : "nije dovoljno, traži se veći", { size: 17 })];
    },
    article: [
      ["Ideja", `<p>Izračunati odgovor i proveriti ponuđen odgovor su dva različita posla, a drugi je često lakši. Ovde je provera pitanje sa „da“ ili „ne“: ima li svaka kuća grejalicu na najviše r. Pošto se odgovor menja samo jednom, granica se nalazi polovljenjem. To je ${concept("pretraga-po-odgovoru", "pretraga po odgovoru")}.</p>`],
      ["Zašto se odgovor menja samo jednom", `<p>Veći poluprečnik pokriva sve što i manji, i još nešto. Zato „dovoljno“ nikad ne pređe nazad u „nedovoljno“. Bez toga polovljenje ne bi smelo da odbaci celu polovinu.</p>`],
      ["Kako radi jedna provera", `<p>Kuće i grejalice su uređene. Grejalica koja je levo od ${code("house - radius")} ne dobacuje do ove kuće, a ni do sledećih, i preskače se zauvek. Prva preostala je najlevlja koja može da pomogne. Ako je i ona predaleko desno, desno su i sve posle nje, i kuća je hladna.</p>`],
      ["Složenost", `<p><b>Vreme, O((m + n) log((m + n) · C))</b>, gde je C raspon mesta: uređivanje, i log C provera, svaka u jednom prolazu. Za C = 10<sup>9</sup> provera ima najviše 30. Za najveći ulaz je to do 30 · 60.000 = 1,8 miliona koraka. <b>Memorija, O(1).</b></p>`],
      ["Zamka: prelivanje", `<p>${code("house + radius")} je najviše 10<sup>9</sup> + 5 · 10<sup>8</sup>, i staje u ${code("i32")}. Isto važi za ${code("house - radius")}, koje sme da bude negativno. Sredina se računa kao ${code("low + (high - low) / 2")}; ovde bi stao i zbir, ali za raspon do kraja tipa ne bi.</p>`],
      ["Kada je ovo pravi izbor", `<p>Kad se dovoljnost proverava lako, a tačan odgovor ne ume da se izrazi. Primer: „zagrej bar 90 % kuća“ ili „svaka grejalica zagreva najviše 50 kuća“. Tada najveće od najmanjih rastojanja više nije odgovor, a provera se samo malo promeni. Sličan zadatak je ${problem("0410", "split_array_largest_sum", "po_odgovoru", "Split Array Largest Sum")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("all")} staje kod prve hladne kuće, pa su neuspele provere kraće. Vidi ${concept("any-i-all", "any and all")}.</li>
        <li>Zatvaranje unutar ${code("all")} menja ${code("at")} iz okoline, i zato pozicija ostaje sačuvana između kuća, a na početku svake provere kreće od nule.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 475, title: "Heaters", difficulty: "Srednje", url: "https://leetcode.com/problems/heaters/",
    meta: {
      date: "2026-12-30",
      card: "najblizi-dogadjaj",
      summary: "Najmanji zajednički poluprečnik grejalica uz koji nijedna kuća nije hladna.",
      topics: ["Array", "Binary search", "Sorting"],
      techniques: ["Binary search", "Binary search on the answer", "Brute force", "Sorting", "Two pointers"],
      structures: ["Vec"],
      rust: ["any and all", "get", "i32::MIN and i32::MAX", "match", "partition_point"],
    },
    input: {
      fields: [{ id: "h", label: "kuće", size: 24 }, { id: "g", label: "grejalice", size: 20 }],
      presets: [
        { label: "Levi, desni i rubni", values: { h: "9, 1, 14, 5, 22, 16", g: "17, 3, 8, 28" } },
        { label: "LeetCode 1", values: { h: "1, 2, 3", g: "2" } },
        { label: "LeetCode 2", values: { h: "1, 2, 3, 4", g: "1, 4" } },
        { label: "LeetCode 3", values: { h: "1, 5", g: "2" } },
        { label: "Zamka: dve grejalice na istom mestu", values: { h: "1, 5", g: "1, 1, 5" } },
        { label: "Veliki razmak bez kuća", values: { h: "2, 4, 27, 29", g: "3, 28" } },
        { label: "Sve grejalice sa iste strane", values: { h: "20, 25, 29", g: "2, 6, 11" } },
      ],
      parse(q) {
        const read = (text, name) => {
          const items = text.replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean);
          if (!items.length || items.length > MAX) throw new Error(`${name}: za prikaz treba od 1 do ${MAX} mesta.`);
          if (items.some((t) => !/^\d{1,2}$/.test(t) || +t < 1)) throw new Error(`${name}: mesta su celi brojevi od 1 do 99.`);
          return items.map(Number);
        };
        const H = read(q.h, "kuće"), G = read(q.g, "grejalice");
        if (scale({ H, G }).span > MAX_SPAN) throw new Error(`za prikaz sva mesta moraju da stanu u raspon od ${MAX_SPAN}.`);
        return { H, G };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), span = 1 + r(MAX_SPAN + 1), from = 1 + r(99 - span + 1), list = () => Array.from({ length: 1 + r(MAX) }, () => from + r(span));
        return { H: list(), G: list() };
      },
      /** Nezavisno od scena: dovoljno za sve kuće, a za jedan manje više nije. */
      valid({ H, G }, ans) {
        const enough = (r) => H.every((h) => G.some((g) => h >= g - r && h <= g + r));
        return enough(ans) && (ans === 0 || !enough(ans - 1));
      },
    },
    scenes: [task, brute, sorted, pointers, search],
    compare: {
      nLabel: "broj kuća",
      layouts: [["even", "isto toliko grejalica"], ["few", "deset grejalica"], ["many", "30.000 grejalica"], ["sorted", "isto toliko, već uređeno"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 11 merenja (gruba sila za velike ulaze tri), <code>cargo run --release</code>, Intel i7-3930K. Mesta su slučajna, od 1 do 10<sup>9</sup>. Svako rešenje se meri u novom procesu, a svaki poziv dobija druge nizove. U vreme ulazi i oslobađanje ulaza, jednako za sva rešenja. Gruba sila nije merena tamo gde bi imala preko 100 miliona poređenja.",
      verdictTitle: "Izabrano: uređene grejalice i binarna pretraga",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const t = (q) => (q < 1e3 ? `${num(Math.round(q))} ns` : q < 1e6 ? `${num(Math.round(q / 100) / 10)} µs` : `${num(Math.round(q / 1e5) / 10)} ms`);
        const N = 30000, e = at("even", N), w = at("few", N), s = at("sorted", N), k = at("even", 10000), m = at("many", N);
        const names = { brute_force: "svaka sa svakom", two_pointers: "dva pokazivača", radius_search: "pretraga po poluprečniku" }, kinds = { even: "isto toliko grejalica", few: "deset grejalica", many: "30.000 grejalica", sorted: "već uređeno" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).map((r) => [l, r, bench[l].filter((b) => b[r] != null && b[r] < b.sorted_heaters * 0.9)])).filter(([, , rs]) => rs.length)
          .map(([l, r, rs]) => { const y = rs.reduce((p, q) => (q[r] / q.sorted_heaters < p[r] / p.sorted_heaters ? q : p)); return `<li>${names[r]}, ${kinds[l]}, za n = ${rs.map((b) => num(b.n)).join(", ")}${rs.length > 1 ? `, a najviše za ${num(y.n)}` : ""}: ${t(y[r])} prema ${t(y.sorted_heaters)}</li>`; });
        return `<p>Najbolja složenost: jedino od bržih rešenja ne uređuje kuće. Za ${num(N)} kuća i isto toliko grejalica mu treba ${t(e.sorted_heaters)}, a za ${num(N)} kuća i deset grejalica ${t(w.sorted_heaters)}.</p>
        <ul><li><b>Zašto ne dva pokazivača:</b> kad kuća i grejalica ima podjednako mnogo, dva rešenja su blizu: ${t(e.two_pointers)} prema ${t(e.sorted_heaters)} za po ${num(N)}. Razliku pravi ostatak. Sa ${num(N)} kuća i deset grejalica dva pokazivača, zbog uređivanja kuća, traju ${t(w.two_pointers)}, ${x(w.two_pointers, w.sorted_heaters)} puta više od izabranog. Kad je sve već uređeno, odnos je obrnut: ${t(s.two_pointers)} prema ${t(s.sorted_heaters)}.</li>
        <li><b>Zašto ne pretraga po poluprečniku:</b> uređuje oba niza, pa ih još do 30 puta prođe. Za ${num(N)} i ${num(N)} traje ${t(m.radius_search)}, ${x(m.radius_search, m.sorted_heaters)} puta duže.</li>
        <li><b>Zašto ne svaka sa svakom:</b> za po 10.000 traje ${t(k.brute_force)}, a izabrano ${t(k.sorted_heaters)}.</li></ul>
        ${loses.length ? `<p><b>Gde izabrano gubi za više od 10 %:</b></p><ul>${loses.join("")}</ul>` : "<p>Izabrano ni na jednom merenom ulazu ne gubi više od 10 %.</p>"}`;
      },
      article: [
        ["Dva načina da se dođe do istog broja", `
          <table><thead><tr><th>rešenje</th><th>šta uređuje</th><th>posao po kući</th><th>šta računa</th></tr></thead><tbody>
          <tr><td>svaka sa svakom</td><td>ništa</td><td>n rastojanja</td><td>rastojanje svake kuće</td></tr>
          <tr><td>uređene grejalice</td><td>grejalice</td><td>log n čitanja</td><td>rastojanje svake kuće</td></tr>
          <tr><td>dva pokazivača</td><td>kuće i grejalice</td><td>ukupno najviše n pomeranja</td><td>rastojanje svake kuće</td></tr>
          <tr><td>pogađanje poluprečnika</td><td>kuće i grejalice</td><td>do 30 provera</td><td>samo „dovoljno“ ili „nije“</td></tr></tbody></table>`],
        ["Kako izabrati u svom programu", `
          <ul><li><b>Jedan spisak je mali</b> (desetak skladišta, mnogo kupaca): običan prolaz kroz mali spisak.</li>
          <li><b>Mali se retko menja, a pitanja stalno stižu:</b> uredi ga jednom, pa binarna pretraga za svako pitanje.</li>
          <li><b>Oba su već po redu</b> (dva dnevnika po vremenu): dva pokazivača.</li>
          <li><b>Uslov je složeniji od „najbliži“:</b> pogađanje odgovora i provera.</li></ul>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0436", "find_right_interval", "binarna", "Find Right Interval")}: isto uređivanje i ista granica, ali se gleda samo desni sused.</li>
          <li>${problem("0244", "shortest_word_distance_2", "dva_pokazivaca", "Shortest Word Distance II")}: isti dva pokazivača nad dva uređena spiska, ali se traži najmanje od svih rastojanja, a ne najveće od najmanjih.</li>
          <li>${problem("0274", "h_index", "zadatak", "H-Index")}: takođe najveći ili najmanji broj koji ispunjava uslov, i uslov se menja samo jednom.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela po mestu</b>, kao u ${problem("0436", "find_right_interval", "tabela", "zadatku 436")}: za svako mesto ulice najbliža grejalica. Ulica ima do 10<sup>9</sup> mesta, pa bi tabela zauzela gigabajte.</li>
          <li><b>Uređena mapa.</b> ${concept("btreemap", "BTreeMap")} ili ${concept("btreeset", "BTreeSet")} daje ista dva suseda. Vredi kad se grejalice usput dodaju i sklanjaju; ovde su stalne.</li>
          <li><b>Dva prolaza kroz uređene kuće</b>, jedan sleva za levog suseda i drugi zdesna za desnog. Isti posao kao dva pokazivača, uz dodatni niz.</li></ul>`],
      ],
    },
  });
})();
