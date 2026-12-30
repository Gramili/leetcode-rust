// Split Array Largest Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const deo = (n) => `${n} ${plural(n, "deo", "dela", "delova")}`;
  const first = (n) => (n === 1 ? "prvi broj" : `${plural(n, "prvi", "prva", "prvih")} ${n} ${plural(n, "broj", "broja", "brojeva")}`);
  const MAX_N = 8, MAX_K = 5;

  // ---------- račun ----------
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  /** Delovi [od, do) iz spiska rezova. */
  const partsOf = (n, cuts) => [0, ...cuts].map((c, i) => [c, cuts[i] ?? n]);
  const worst = (a, parts) => Math.max(...parts.map(([x, y]) => sum(a.slice(x, y))));
  /** Nezavisno od scena: svi rasporedi rezova. Vraća najbolji. */
  function best(a, k) {
    let out = null;
    for (let m = 0; m < 1 << (a.length - 1); m++) {
      const cuts = range(a.length - 1).filter((i) => (m >> i) & 1).map((i) => i + 1);
      if (cuts.length !== k - 1) continue;
      const parts = partsOf(a.length, cuts), w = worst(a, parts);
      if (!out || w < out.w) out = { w, parts };
    }
    return out;
  }
  const evenCuts = (n, k) => range(k - 1).map((i) => Math.ceil(((i + 1) * n) / k)).map((c, i) => Math.max(c, i + 1));
  /** Punjenje redom do granice, sa zapisom delova, kao u Rustu. */
  function fill(a, k, limit) {
    const parts = [];
    let from = 0, s = 0, needed = Infinity;
    for (let i = 0; i < a.length; i++) {
      if (s + a[i] > limit) {
        parts.push([from, i]); needed = Math.min(needed, s + a[i]);
        if (parts.length === k) return { parts, needed, ok: false };
        from = i; s = 0;
      }
      s += a[i];
    }
    parts.push([from, a.length]);
    return { parts, ok: true, heaviest: worst(a, parts) };
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const foot = (y, t) => mark.text("foot", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  const CW = 76, S = 68, Y = 40, AX = (i, n) => (W - n * CW + CW - S) / 2 + i * CW;
  /** Niz, a ispod svakog dela crta i zbir. `state(i)` boji brojeve, `tone(p)` crtu dela. */
  function row(a, parts, state, tone = () => "idle") {
    const n = a.length, heavy = parts.length ? worst(a, parts) : null;
    return [...a.map((v, i) => mark.cell("a" + i, AX(i, n), Y, S, 42, v, { size: 20, state: state(i) })),
      ...parts.flatMap(([x, y], p) => (y > x ? [mark.link("p" + p, AX(x, n) + 4, Y + 54, AX(y - 1, n) + S - 4, Y + 54, { state: tone(p) }), mark.text("z" + p, (AX(x, n) + AX(y - 1, n) + S) / 2, Y + 76, sum(a.slice(x, y)), { anchor: "middle", size: 17, cls: sum(a.slice(x, y)) === heavy ? "strong" : "" })] : []))];
  }
  const partAt = (parts, i) => parts.findIndex(([x, y]) => i >= x && i < y);
  const stripes = (parts) => (i) => { const p = partAt(parts, i); return p < 0 ? "dim" : p % 2 ? "compare" : "active"; };

  // tabela: red je broj delova, kolona je koliko je brojeva obuhvaćeno
  const TX = 74, TC = 74, TR = 32, TY = 172;
  function grid(n, k, cell) {
    const out = [label("tk", 64, TY - 10, "delova", { anchor: "end", size: 13 })];
    for (let e = 1; e <= n; e++) out.push(label("te" + e, TX + (e - 1) * TC + 34, TY - 10, `prvih ${e}`, { anchor: "middle", size: 13 }));
    for (let p = 1; p <= k; p++) {
      out.push(label("tp" + p, 64, TY + (p - 1) * TR + 20, p, { anchor: "end" }));
      for (let e = p; e <= n; e++) { const [state, v] = cell(p, e); out.push(mark.cell(`t${p}-${e}`, TX + (e - 1) * TC, TY + (p - 1) * TR, 68, TR - 4, v ?? "", { size: 16, state })); }
    }
    return out;
  }
  const FT = (k) => TY + k * TR + 24, HT = TY + MAX_K * TR + 42;
  /** Cela tabela: T[p][e]. */
  function solveTable(a, k) {
    const n = a.length, T = [null, [0, ...range(n).map((i) => sum(a.slice(0, i + 1)))]];
    for (let p = 2; p <= k; p++) { T[p] = []; for (let e = p; e <= n; e++) T[p][e] = Math.min(...range(e).filter((c) => c >= p - 1).map((c) => Math.max(T[p - 1][c], sum(a.slice(c, e))))); }
    return T;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najteži deo neka bude što lakši", height: 210,
    lead: "Niz treba iseći na tačno k uzastopnih delova, a da nijedan ne bude prazan. Redosled brojeva se ne menja. Meri se samo zbir najtežeg dela, i on treba da bude što manji.",
    frames({ a, k }) {
      const n = a.length, total = sum(a), share = Math.ceil(total / k), b = best(a, k), even = partsOf(n, evenCuts(n, k)), we = worst(a, even), f = [], top = Math.max(...a), g = fill(a, k, share);
      f.push({ parts: [], say: `${n === 1 ? "U nizu je jedan broj" : `Brojeva je ${n}`}, i treba da ${plural(k, "nastane", "nastanu", "nastane")} ${deo(k)}. ${k === 1 ? "Tu nema šta da se bira: jedini deo je ceo niz." : k === n ? "Koliko brojeva, toliko i delova, pa je svaki broj deo za sebe." : `${k === 2 ? "Rez je jedan, a može" : `Rezova je ${k - 1}, a mogu`} da ${k === 2 ? "padne" : "padnu"} između bilo koja dva susedna broja.`}`, foot: `k = ${k}` });
      if (k > 1 && k < n) {
        f.push({ parts: even, say: `Prvi pokušaj: delovi sa približno jednako <b>brojeva</b>. Zbirovi su ${even.map(([x, y]) => sum(a.slice(x, y))).join(", ")}, a računa se samo najveći, ${we}. ${we === b.w ? "Ovde je to slučajno i najbolje moguće." : "Može i bolje."}`, foot: `najteži deo: ${we}` });
        if (top > share) f.push({ parts: [], big: true, say: `Drugi pokušaj: ukupno je ${total}, pa bi u savršenoj podeli svaki deo imao ${total % k ? "oko " : ""}${share}. Ali broj ${top} je sam teži od toga, a brojevi ne mogu da se cepaju.`, foot: `prosek ${share}, a najveći broj ${top}` });
        else f.push({ parts: g.parts, say: `Drugi pokušaj: ukupno je ${total}, pa bi u savršenoj podeli svaki deo imao ${total % k ? "oko " : ""}${share}. ${g.ok ? `Kad se puni redom do ${share}, delova ima najviše ${k}, pa je to i odgovor.` : `Kad se puni redom do ${share}, ${deo(k)} ne ${plural(k, "stigne", "stignu", "stigne")} do kraja. Brojevi ne mogu da se cepaju, pa prosek obično ne može da se pogodi.`}`, foot: `granica ${share}` });
      }
      f.push({ parts: b.parts, bounds: true, say: `Odgovor ima granice. Nije manji od najvećeg broja, ${top}, jer on mora da bude u nekom delu. Nije ni manji od proseka, ${share}. Nije veći od ukupnog zbira, ${total}.`, foot: `između ${Math.max(top, share)} i ${total}` });
      f.push({ parts: b.parts, done: true, answer: b.w, say: k === 1 ? `Jedini deo ima zbir <b>${b.w}</b>, i to se vraća.` : `Najbolja podela daje zbirove ${b.parts.map(([x, y]) => sum(a.slice(x, y))).join(", ")}. Najveći je <b>${b.w}</b>, i vraća se samo taj broj, a ne i podela.`, foot: `odgovor: ${b.w}` });
      return f;
    },
    draw(f, { a }) {
      const heavy = f.parts.length ? worst(a, f.parts) : null, is = (p) => p >= 0 && sum(a.slice(...f.parts[p])) === heavy;
      return [...row(a, f.bounds ? [] : f.parts, f.bounds || f.big ? (i) => (a[i] === Math.max(...a) ? "compare" : "idle") : f.done ? (i) => (is(partAt(f.parts, i)) ? "found" : "seen") : f.parts.length ? stripes(f.parts) : () => "idle"), foot(172, f.foot)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Radni nalozi stižu određenim redom, a deli ih k radnika. Prvi uzima početak spiska, drugi nastavlja gde je prvi stao, i tako redom. Gotovo je kad završi najopterećeniji, pa njegov posao treba da bude što manji.</p>
        <p>Za ${code("[7, 2, 5, 10, 8]")} i k = 2 odgovor je 18: delovi su 7, 2, 5 i 10, 8. Za ${code("[1, 2, 3, 4, 5]")} i k = 2 je 9.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Brojeva je od 1 do 1000, svaki od 0 do 1.000.000. Zbir je najviše milijarda, i staje u ${code("i32")}.</li>
        <li>k je od 1 do 50, i nije veće od broja brojeva. Zato podela uvek postoji.</li>
        <li><b>Negativnih brojeva nema.</b> Na tome počivaju i drugo i treće rešenje.</li></ul>`],
      ["Najviše k umesto tačno k", `
        <p>Lakše je tražiti „najviše k delova“. Rezultat je isti. Ako podela ima manje od k delova, neki deo ima bar dva broja, jer je k ≤ n. Taj deo se preseče. Pošto nema negativnih, obe polovine su lakše ili jednake celini, pa se najteži deo ne poveća. To se ponavlja dok delova ne bude tačno k.</p>`],
      ["Dve krajnosti", `
        <ul><li><b>k = 1:</b> ceo niz je jedan deo, i odgovor je ukupan zbir.</li>
        <li><b>k = n:</b> svaki broj je sam, i odgovor je najveći broj.</li></ul>
        <p>Sve ostalo je između ta dva broja. Što je k veće, odgovor je manji ili isti.</p>`],
      ["Nule", `
        <p>Nula ne menja nijedan zbir, ali se broji kao broj: deo sastavljen samo od nule nije prazan. Za ${code("[0, 0, 9, 0, 0]")} i k = 5 je odgovor 9. Kad su sve nule, odgovor je 0, i pretraga mora da podnese i to.</p>`],
    ],
  };

  // ---------- 1. tabela ----------
  const table = {
    id: "tabela", tab: "1. Tabela", name: "Tabela po broju delova", file: "table", technique: ["DP over prefixes"], title: "Poslednji rez: probaj sva mesta", height: HT,
    time: "O(k · n²)", space: "O(n)",
    lead: "Kad se zna gde je poslednji rez, sve ispred njega je isti zadatak, sa kraćim nizom i jednim delom manje. Zato se rešenja računaju od jednog dela naviše, za svaki početak niza.",
    pro: "Ne oslanja se na to da su brojevi nenegativni; isti oblik radi i za druge ocene podele", con: "Za 1000 brojeva i 50 delova ima oko 25 miliona pokušaja reza",
    why: [["Prednost", "Radi i kad cena dela nije zbir, na primer kvadrat zbira ili kazna za prazan prostor."], ["Mana", "Za svako polje iznova proba sve rezove."]],
    frames({ a, k }) {
      const n = a.length, T = solveTable(a, k), f = [], done = [], snap = (o) => f.push({ done: [...done], ...o });
      for (let e = 1; e <= n; e++) done.push(`1,${e}`);
      snap({ parts: [], hl: ["let mut best = sums.clone();"], say: `Red je broj delova, a kolona koliko je brojeva sa početka obuhvaćeno. Sa jednim delom nema izbora: to su zbirovi od početka. ${k > 1 ? "Program čuva samo jedan red i prepisuje ga; ovde su nacrtani svi." : ""}` });
      for (let p = 2; p <= k; p++) for (let e = n; e >= p; e--) {
        const cuts = range(e).filter((c) => c >= p - 1), at = cuts.find((c) => Math.max(T[p - 1][c], sum(a.slice(c, e))) === T[p][e]);
        if (p === 2 && e === n) {
          let least = Infinity;
          cuts.forEach((c, i) => {
            const l = T[1][c], r = sum(a.slice(c, e)), w = Math.max(l, r), better = w < least; least = Math.min(least, w);
            snap({ p, e, c, parts: [[0, c], [c, e]], now: least, hl: ["let worst = best[cut].max(sums[end] - sums[cut]);"], say: `${i === 0 ? `Dva dela, svih ${e}. Proba se svako mesto za rez. ` : ""}Rez posle ${c}. broja: ispred je ${l}, a poslednji deo je ${r}. Teži je ${w}${better ? (i ? ", najbolje do sada." : ".") : `, a već postoji ${least}.`}` });
          });
          done.push(`${p},${e}`);
          snap({ p, e, c: at, parts: [[0, at], [at, e]], final: true, hl: ["best[end] = least;"], say: `Najmanji od ${cuts.length === 1 ? "jednog pokušaja" : `svih ${cuts.length}`} je ${T[p][e]}, i upisuje se. ${p === k ? "To je već poslednje polje koje treba, ali petlja popunjava i ostala." : "Ide se od poslednje kolone ka prvoj, jer levo moraju da ostanu vrednosti za jedan deo manje."}` });
        } else {
          done.push(`${p},${e}`);
          snap({ p, e, c: at, parts: [[0, at], [at, e]], final: true, hl: ["best[end] = least;"], say: `${deo(p)[0].toUpperCase()}${deo(p).slice(1)}, ${first(e)}: najbolji poslednji rez je posle ${at}. broja. Ispred je ${T[p - 1][at]}${p > 2 ? ` (najbolje za ${deo(p - 1)})` : ""}, poslednji deo je ${sum(a.slice(at, e))}, pa se upisuje ${T[p][e]}.` });
        }
      }
      snap({ over: true, parts: best(a, k).parts, answer: T[k][n], hl: ["pub fn split_array"], say: `Odgovor je u redu ${k}, u poslednjoj koloni: <b>${T[k][n]}</b>. Iznad je jedna podela koja ga postiže.` });
      return f;
    },
    draw(f, { a, k }) {
      const n = a.length, T = solveTable(a, k), done = new Set(f.done);
      return [...row(a, f.parts, (i) => (f.over ? stripes(f.parts)(i) : f.e == null ? "idle" : i >= f.e ? "dim" : i >= f.c ? "active" : "compare")),
        ...grid(n, k, (p, e) => { const v = done.has(`${p},${e}`) ? T[p][e] : null; return [f.over ? (p === k && e === n ? "found" : "seen") : p === f.p && e === f.e ? (f.final ? "found" : "active") : p === f.p - 1 && e === f.c ? "compare" : v == null ? "ghost" : "seen", p === f.p && e === f.e && !f.final ? f.now : v]; }),
        foot(FT(k), f.over ? `odgovor: ${T[k][n]}` : f.e == null ? "jedan deo: zbir od početka" : `veći od ${T[f.p - 1][f.c]} i ${sum(a.slice(f.c, f.e))}`)];
    },
    article: [
      ["Ideja", `<p>${code("best[end]")} za p delova je najmanji mogući najteži deo kad se u p delova dele prvih ${code("end")} brojeva. Poslednji deo počinje na nekom mestu ${code("cut")}. Njegov zbir je razlika dva ${concept("prefiksni-zbirovi", "prefiksna zbira")}, a za sve ispred njega najbolji rezultat je već izračunat, sa jednim delom manje. To je ${concept("dp-nad-prefiksima", "DP nad prefiksima")}.</p>`],
      ["Zašto je tačno", `<p>Za zadati poslednji rez, deo ispred sme da se deli bilo kako, nezavisno od poslednjeg dela. Zato je tu najbolje uzeti najbolju podelu. Veći od dva broja je cena tog reza, a petlja proba svaki rez.</p>`],
      ["Jedan red umesto cele tabele", `<p>Red za p delova zavisi samo od reda za p − 1, i to od kolona levo. Kad se kolone popunjavaju <b>zdesna nalevo</b>, levo još stoje stare vrednosti, pa je dovoljan jedan niz. Obrnuti smer bi čitao već prepisane vrednosti i dozvolio više delova nego što sme. Vidi ${concept("jedan-red-tabele", "Rolling array")}.</p>`],
      ["Nijedan deo nije prazan", `<p>Rez kreće od ${code("parts - 1")}, da ispred njega stane bar po jedan broj za svaki raniji deo, a staje pre ${code("end")}, da poslednji deo ne bude prazan. Zato ova tabela računa tačno k delova, a ne najviše k.</p>`],
      ["Složenost", `<p><b>Vreme, O(k · n²)</b>: za svaki broj delova oko n² / 2 rezova. Za n = 1000 i k = 50 to je oko 25 miliona. <b>Memorija, O(n)</b>: dva niza od n + 1 brojeva.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("(parts..=n).rev()")} uključuje i n. Za ${code("parts")} veće od n opseg je prazan, ali zadatak to ne dozvoljava. Vidi ${concept("rev", "rev")}.</li>
        <li>${code("least")} kreće od ${concept("min-max", "i32::MAX")}, pa prvi rez uvek pobedi.</li></ul>`],
    ],
  };

  // ---------- 2. klizeći rez ----------
  const moving = {
    id: "klizeci_rez", tab: "2. Klizeći rez", name: "Tabela sa klizećim rezom", file: "moving_cut", technique: ["DP over prefixes", "Two pointers"], title: "Rez se nikad ne vraća ulevo", height: HT,
    time: "O(k · n)", space: "O(n)",
    lead: "Ista tabela. Kad se niz produži za jedan broj, poslednji deo je teži, pa najbolji rez može samo da ostane ili da ode udesno. Zato jedan pokazivač posluži ceo red.",
    pro: "Vreme linearno po nizu za svaki deo, i ne zavisi od veličine brojeva", con: "Traži nenegativne brojeve, a uslov za pomeranje reza lako se pogreši za jedno mesto",
    why: [["Prednost", "Radi i kad brojevi nisu celi ili su ogromni, jer se vrednosti ne polove."], ["Mana", "Za 50 delova prođe kroz niz 49 puta, bez obzira na brojeve."]],
    frames({ a, k }) {
      const n = a.length, T = solveTable(a, k), f = [], done = [], snap = (o) => f.push({ done: [...done], ...o });
      let steps = 0, toldMove = false, toldStay = false;
      for (let e = 1; e <= n; e++) done.push(`1,${e}`);
      snap({ parts: [], hl: ["let mut best = sums.clone();"], say: `Prvi red je isti: zbirovi od početka.${k > 1 ? " Vrednosti u redu rastu ili ostaju iste, jer duži početak ne može da bude lakši za podelu." : " Pošto je k = 1, ništa više ne treba."}` });
      for (let p = 2; p <= k; p++) {
        let cut = p - 1;
        for (let e = p; e <= n; e++) {
          const from = cut;
          while (T[p - 1][cut] < sum(a.slice(cut, e))) { cut++; steps++; }
          const here = T[p - 1][cut], before = cut > p - 1 ? sum(a.slice(cut - 1, e)) : null, value = before == null ? here : Math.min(here, before), show = before != null && before < here ? cut - 1 : cut;
          done.push(`${p},${e}`);
          const moved = cut > from;
          let say = `${e === p ? `Red za ${deo(p)}, ${first(e)}. ` : `Još jedan broj, ${a[e - 1]}. `}`;
          if (moved) say += `Dok je ono ispred reza lakše od poslednjeg dela, rez ide udesno: sa ${from} na ${cut}. ${toldMove ? "" : "Vraćanje nema smisla, jer je poslednji deo sada samo teži nego ranije. "}`;
          else say += `Ispred reza je ${here}, što nije lakše od poslednjeg dela (${sum(a.slice(cut, e))}), pa rez ostaje posle ${cut}. broja. ${toldStay ? "" : "Rez još desnije bi samo otežao ono ispred. "}`;
          say += before == null ? `Upisuje se ${value}.` : `Ovde je teže ono ispred, ${here}, a jedno mesto ranije poslednji deo, ${before}. ${here === before ? `Isto je, i upisuje se ${value}.` : `Manje je ${value}, i to se upisuje.`}`;
          if (moved) toldMove = true; else toldStay = true;
          snap({ p, e, c: cut, parts: [[0, show], [show, e]], show, hl: [moved ? "while best[cut] < sums[end] - sums[cut] {" : "next[end] = best[cut];", ...(before == null ? [] : ["next[end] = next[end].min(sums[end] - sums[cut - 1]);"])], say });
        }
      }
      snap({ over: true, parts: best(a, k).parts, answer: T[k][n], hl: ["pub fn split_array"], say: `Odgovor je <b>${T[k][n]}</b>.${k > 1 ? ` Rez se u svim redovima zajedno pomerio ${steps} ${plural(steps, "put", "puta", "puta")}.` : " To je ceo zbir."}` });
      return f;
    },
    draw(f, { a, k }) {
      const n = a.length, T = solveTable(a, k), done = new Set(f.done);
      return [...row(a, f.parts, (i) => (f.over ? stripes(f.parts)(i) : f.e == null ? "idle" : i >= f.e ? "dim" : i >= f.show ? "active" : "compare")),
        ...grid(n, k, (p, e) => { const v = done.has(`${p},${e}`) ? T[p][e] : null; return [f.over ? (p === k && e === n ? "found" : "seen") : p === f.p && e === f.e ? "found" : p === f.p - 1 && (e === f.c || (e === f.c - 1 && f.c > f.p - 1)) ? "compare" : v == null ? "ghost" : "seen", v]; }),
        foot(FT(k), f.over ? `odgovor: ${T[k][n]}` : f.e == null ? "jedan deo: zbir od početka" : `rez je stao posle ${f.c}. broja`)];
    },
    article: [
      ["Ideja", `<p>Za zadat ${code("end")} dva broja zavise od reza. Ono ispred, ${code("best[cut]")}, raste ili ostaje isto kad rez ide udesno. Poslednji deo, ${code("sums[end] - sums[cut]")}, opada ili ostaje isti. Veći od njih je zato najmanji tamo gde se ukrste: na prvom mestu gde ono ispred više nije lakše, ili jedno mesto pre njega.</p>`],
      ["Zašto se rez ne vraća", `<p>Sa većim ${code("end")} poslednji deo je za isti rez teži ili jednak. Svako mesto na kom je ono ispred bilo lakše ostaje takvo i dalje. Mesto ukrštanja zato ne može da ode ulevo, i ${code("cut")} se nikad ne smanjuje. To su ${concept("dva-pokazivaca", "dva pokazivača")} koja oba idu samo napred.</p>`],
      ["Zašto se gledaju dva mesta", `<p>Na mestu ukrštanja je veći deo ispred, dakle cena je ${code("best[cut]")}. Mesto pre njega je još na strani gde je teži poslednji deo, i cena je ${code("sums[end] - sums[cut - 1]")}. Bilo koja od te dve cene može da bude manja. Sve levo i sve desno od njih je jednako ili skuplje. Ko uzme samo jedno mesto, na nekim ulazima dobije prevelik broj.</p>
        <p>Kad je poslednji broj veoma velik, ${code("cut")} stigne do samog ${code("end")}. Tada bi poslednji deo bio prazan, ali to ne kvari rezultat: ono ispred sadrži i taj broj, pa nije jeftinije od reza neposredno pre njega.</p>`],
      ["Zašto jedan red ovde ne može", `<p>Kolone se popunjavaju sleva nadesno, a ${code("cut")} čita stare vrednosti i levo i na samom ${code("end")}. Zato su potrebna dva niza, koji se posle svakog reda samo zamene.</p>`],
      ["Složenost", `<p><b>Vreme, O(k · n)</b>: u jednom redu se rez pomeri najviše n puta. Za n = 1000 i k = 50 to je najviše oko 100.000 koraka, prema 25 miliona u prvoj tabeli. <b>Memorija, O(n)</b>.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("mem-swap", "mem::swap")} zameni dva ${code("Vec")}-a tako što zameni samo pokazivače, dužine i kapacitete. Brojevi se ne prepisuju.</li>
        <li>U ${code("next")} ostanu vrednosti od pre dva reda na mestima manjim od ${code("parts")}. Nikad se ne čitaju, jer rez u sledećem redu kreće od ${code("parts")}.</li></ul>`],
    ],
  };

  // ---------- 3. pretraga po odgovoru ----------
  const BY = 160, box = (key, i, name, v, state) => [label(key + "l", 230 + i * 150, BY, name, { anchor: "middle" }), mark.cell(key, 175 + i * 150, BY + 10, 110, 40, v, { size: 20, state })];
  const search = {
    id: "po_odgovoru", tab: "3. Pretraga po odgovoru", name: "Pretraga po odgovoru", file: "answer_search", best: true, technique: ["Binary search on the answer", "Greedy"], title: "Pogodi granicu, pa proveri punjenjem redom", height: 270,
    time: "O(n log W)", space: "O(1)",
    lead: "Umesto podele traži se broj. Za zadatu granicu je lako proveriti da li je k delova dovoljno: svaki se puni dokle može. Sa većom granicom to može samo da postane lakše, pa se raspon granica polovi.",
    pro: "Krugova je najviše dvadesetak, ma koliko bilo k, a dodatne memorije nema", con: "Traži da nijedan broj nije negativan",
    why: [["Zašto je izabrano", "Najbrže u svim merenim slučajevima, i jedino bez dodatnog niza."], ["Ključ", "Provera uz odgovor vraća i broj na koji granica sme odmah da skoči."]],
    frames({ a, k }) {
      const n = a.length, total = sum(a), top = Math.max(...a), share = Math.ceil(total / k), f = [];
      let low = Math.max(top, share), high = Math.min(total, share + top), rounds = 0, toldOk = false, toldNo = false;
      f.push({ parts: [], low, high, fresh: "both", hl: ["let mut low = largest.max(share);", "let mut high = total.min(share + largest);"], foot: `ukupno ${total}, najveći ${top}, prosek naviše ${share}`, say: `Odgovor nije manji od najvećeg broja (${top}) ni od proseka (${share}), pa je donja granica ${low}. Gornja je ${high === total ? `ceo zbir, ${high}` : `prosek i još jedan najveći broj, ${high}: punjenje do te granice sigurno ne pređe ${deo(k)}`}.${low === high ? " Već su iste, i pretraga nije potrebna." : ""}` });
      while (low < high) {
        const middle = low + Math.floor((high - low) / 2), r = fill(a, k, middle), base = { low, high, middle };
        rounds++;
        const mid = "let middle = low + (high - low) / 2;";
        if (rounds === 1) {
          f.push({ ...base, parts: [], fresh: "middle", hl: [mid], foot: `da li je ${middle} dovoljno?`, say: `Sredina je ${middle}. Pitanje: ako nijedan deo ne sme da bude teži od ${middle}, da li ${plural(k, "je dovoljan", "su dovoljna", "je dovoljno")} ${deo(k)}?` });
          r.parts.forEach(([x, y], i) => {
            const last = y === n, s = sum(a.slice(x, y));
            f.push({ ...base, parts: r.parts.slice(0, i + 1), fresh: "middle", hl: last ? ["sum += x;"] : ["if sum + x > limit {", "parts += 1;"], foot: last ? "niz je potrošen" : `${s} + ${a[y]} = ${s + a[y]}, više od ${middle}`, say: `${i + 1}. deo se puni dok može: zbir je ${s}. ${last ? "Tu je kraj niza." : `Sledeći broj, ${a[y]}, bi dao ${s + a[y]}, i ne staje. ${i === 0 ? "Zatvoriti deo ranije nikad ne pomaže, jer bi sledećem ostalo samo više." : ""}`}`.trim() });
          });
        } else f.push({ ...base, parts: r.parts, fresh: "middle", hl: [mid], foot: r.ok ? `dovoljno: ${deo(r.parts.length)}` : `${deo(k)} nije dovoljno`, say: `Sredina između ${low} i ${high} je ${middle}. Punjenje daje ${r.parts.map(([x, y]) => sum(a.slice(x, y))).join(", ")}${r.ok ? ", i niz je potrošen." : ", a brojeva još ima."}` });
        if (r.ok) {
          f.push({ parts: r.parts, low, high: r.heaviest, fresh: "high", hl: ["Ok(heaviest) => high = heaviest,"], foot: `najteži deo: ${r.heaviest}`, say: `Granica ${middle} je dovoljna. ${r.heaviest < middle ? `Najteži deo ima samo ${r.heaviest}, pa je i ta granica dovoljna, i gornja silazi pravo na nju.` : `Najteži deo ima baš toliko, pa je to nova gornja granica.`}${toldOk ? "" : " Sama ova podela je dokaz."}` });
          high = r.heaviest; toldOk = true;
        } else {
          f.push({ parts: r.parts, low: r.needed, high, fresh: "low", hl: ["Err(needed) => low = needed,"], foot: `najmanji zbir koji nije stao: ${r.needed}`, say: `Granica ${middle} nije dovoljna. ${toldNo ? `Najmanji zbir koji nije stao je ${r.needed}, i to je nova donja granica.` : `Najmanji zbir koji nije stao je ${r.needed}. <b>Sa svakom granicom ispod toga bi punjenje stalo na istim mestima</b>, pa je donja granica odmah ${r.needed}.`}` });
          low = r.needed; toldNo = true;
        }
      }
      const end = fill(a, k, low);
      f.push({ parts: end.parts, low, high: low, fresh: "done", answer: low, hl: ["while low < high {"], foot: `odgovor: ${low}`, say: `Granice su se srele, i odgovor je <b>${low}</b>. ${rounds ? `${rounds === 1 ? "Bio je potreban jedan krug" : `Krugova je bilo ${rounds}`}.` : "Nijedan krug nije bio potreban."}${end.parts.length < k ? ` Punjenje je potrošilo samo ${deo(end.parts.length)}; bilo koji duži deo sme još da se preseče, a da najteži ne poraste.` : ""}` });
      return f;
    },
    draw(f, { a }) {
      const on = (name) => (f.fresh === "done" ? "found" : f.fresh === name || f.fresh === "both" ? "active" : "idle"), heavy = f.parts.length ? worst(a, f.parts) : null;
      return [...row(a, f.parts, f.parts.length ? (f.fresh === "done" ? (i) => { const p = partAt(f.parts, i); return p >= 0 && sum(a.slice(...f.parts[p])) === heavy ? "found" : "seen"; } : stripes(f.parts)) : () => "idle"),
        ...box("low", 0, "low", f.low, on("low")), ...(f.middle == null ? [] : box("mid", 1, "middle", f.middle, "active")), ...box("high", 2, "high", f.high, on("high")), foot(248, f.foot)];
    },
    article: [
      ["Ideja", `<p>Najbolju podelu je teško naći direktno, a proveriti jednu granicu je lako. Tako se teško pitanje zameni sa nekoliko lakih. To je ${concept("pretraga-po-odgovoru", "binarna pretraga po odgovoru")}.</p>`],
      ["Zašto punjenje redom daje najmanje delova", `<p>Neka neka druga podela poštuje istu granicu. Prvi deo kod punjenja se završava na istom mestu ili dalje, jer je pun do kraja. Ako to važi za prvih i delova, važi i za sledeći: punjenje ga počinje na istom mestu ili dalje, ima ispred sebe manje brojeva, i zato stiže bar dotle. Punjenje nikad ne zaostaje, pa ne može da potroši više delova. To je ${concept("pohlepni-izbor", "pohlepni izbor")} koji je ovde dokazano tačan.</p>`],
      ["Zašto se odgovor menja samo jednom", `<p>Ako je granica L dovoljna, postoji podela u najviše k delova u kojoj nijedan nije teži od L. Ista podela poštuje i svaku veću granicu. Zato posle prvog „dovoljno“ više nema „nije dovoljno“, i polovljenje ne može da promaši.</p>`],
      ["Zašto je nađeni broj zbir nekog dela", `<p>Neka je v najmanja dovoljna granica, i neka je M najteži deo u podeli koju daje punjenje do v. Tada je M ≤ v. Ista podela poštuje i granicu M, pa je i M dovoljno. Pošto je v najmanje, mora da bude M = v. Dakle, v je zbir stvarnog uzastopnog dela, iako sredina raspona obično nije.</p>`],
      ["Skok umesto koraka za jedan", `<p>Isti dokaz se koristi i tokom pretrage. Kad je granica dovoljna, gornja silazi na M, a ne samo na sredinu.</p>
        <p>Kad nije dovoljna, pamti se najmanji zbir koji nije stao, ${code("needed")}. Za svaku granicu ispod njega bi svako poređenje „staje ili ne staje“ ispalo isto, pa bi i ishod bio isti. Zato donja granica skoči na ${code("needed")}, umesto na sredinu plus jedan. Važi i kad se punjenje prekine ranije: dotle je izbrojano više od k delova, a ta mesta se ne menjaju.</p>
        <p>Zbirova je mnogo manje nego celih brojeva u rasponu, pa krugova bude manje. Koliko to donosi, piše u poređenju.</p>`],
      ["Početne granice", `<p>Obično se kreće od najvećeg broja do ukupnog zbira. Može uže. Neka je P prosek zaokružen naviše. Punjenje do P + najveći broj zatvara deo samo kad sledeći broj ne staje, dakle kad deo već ima više od P. Kad bi se zatvorilo k takvih, imali bi više od k · P, a to je bar ceo zbir. Zato je ta granica uvek dovoljna, i raspon nikad nije širi od najvećeg broja.</p>
        <p>Za k = 1 je prosek ceo zbir, granice su odmah iste, i nema nijednog kruga.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log W)</b>, gde je W najveći broj. Pošto je W najviše milion, krugova ima najviše dvadesetak, a svaki je jedan prolaz kroz niz. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("fill")} vraća ${code("Result<i32, i32>")}: oba ishoda nose broj, a ${concept("match", "match")} ne dozvoljava da se jedan zaboravi.</li>
        <li>${code("total + k - 1")} je najviše milijarda i 49, pa staje u ${code("i32")}. Isto važi za ${code("sum + x")}, jer je ${code("sum")} uvek najviše granica.</li>
        <li>Kad su sve nule, obe granice su 0 i petlja se ne izvrši. Uslov ${code("sum + x > limit")} ne sme da bude ${code(">=")}: tada ni jedan broj jednak granici ne bi stao.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 410, title: "Split Array Largest Sum", difficulty: "Teško", url: "https://leetcode.com/problems/split-array-largest-sum/",
    meta: {
      date: "2026-12-30",
      card: "prva-promena-odgovora",
      summary: "Iseci niz na k uzastopnih delova tako da najveći zbir dela bude što manji.",
      topics: ["Array", "Binary search", "Dynamic programming"],
      techniques: ["Binary search on the answer", "DP over prefixes", "Greedy", "Prefix sums", "Rolling array", "Two pointers"],
      structures: ["Vec"],
      rust: ["i32::MIN and i32::MAX", "match", "mem::swap", "rev", "sum and product"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }, { id: "k", label: "k", size: 4 }],
      presets: [
        { label: "Jednako brojeva nije jednako posla", values: { a: "11, 2, 2, 0, 23, 21, 14, 2", k: "3" } },
        { label: "LeetCode 1", values: { a: "7, 2, 5, 10, 8", k: "2" } },
        { label: "LeetCode 2", values: { a: "1, 2, 3, 4, 5", k: "2" } },
        { label: "Jedan deo", values: { a: "3, 1, 4, 1, 5", k: "1" } },
        { label: "Svaki broj za sebe", values: { a: "3, 1, 4, 1, 5", k: "5" } },
        { label: "Nule, i manje delova od k", values: { a: "0, 0, 9, 0, 0", k: "4" } },
        { label: "Sve nule", values: { a: "0, 0, 0, 0", k: "2" } },
      ],
      parse(q) {
        const items = q.a.split(/[\s,]+/).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((t) => !/^\d{1,3}$/.test(t))) throw new Error("niz: brojevi su celi, od 0 do 999.");
        const a = items.map(Number), k = +q.k, top = Math.min(MAX_K, a.length);
        if (!/^\d+$/.test(q.k.trim()) || k < 1 || k > top) throw new Error(`k: za prikaz ceo broj od 1 do ${top}; ne sme da bude veći od broja brojeva.`);
        return { a, k };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), n = 1 + r(MAX_N), top = [2, 5, 30, 1000][r(4)];
        return { a: Array.from({ length: n }, () => (r(5) ? r(top) : 0)), k: 1 + r(Math.min(MAX_K, n)) };
      },
      /** Nezavisno od scena: svi rasporedi rezova. */
      valid: ({ a, k }, ans) => ans === best(a, k).w,
    },
    scenes: [task, table, moving, search],
    compare: {
      nLabel: "dužina niza",
      layouts: [["one", "k = 1"], ["two", "k = 2"], ["ten", "k = 10"], ["many", "k = 50 (za n = 10, k = 10)"], ["zeros", "k = 10, devet desetina nula"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz slučajnih brojeva od 0 do 1.000.000. U vreme ulaze i kopiranje i oslobađanje ulaznog niza, jednako za sva rešenja.",
      verdictTitle: "Izabrano: pretraga po odgovoru",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 1000, m = at("many", N), two = at("two", N), ten = at("ten", N);
        const names = { table: "tabela", moving_cut: "klizeći rez" }, kinds = { one: "k = 1", two: "k = 2", ten: "k = 10", many: "k = 50", zeros: "mnogo nula" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((a) => r[a] < r.answer_search * 0.97).map((a) => `${names[a]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[a])} prema ${t(r.answer_search)}`)));
        const jumps = Object.keys(kinds).flatMap((l) => bench[l].filter((r) => r.jumps < r.answer_search * 0.97).map((r) => `${kinds[l]}, n = ${num(r.n)}: ${t(r.jumps)} prema ${t(r.answer_search)}`));
        return `<p>Za ${num(N)} brojeva i 50 delova treba mu ${t(m.answer_search)}, bez ijednog dodatnog niza.</p>
        <ul><li><b>Zašto ne tabela:</b> na istom ulazu ${t(m.table)}, dakle ${x(m.table, m.answer_search)} puta duže.</li>
        <li><b>Zašto ne klizeći rez:</b> ${t(m.moving_cut)}, ${x(m.moving_cut, m.answer_search)} puta duže. Njegovo vreme raste sa k, pa je razlika za k = 2 manja: ${t(two.moving_cut)} prema ${t(two.answer_search)}.</li>
        <li><b>Koliko donose uže granice i skok:</b> uobičajen oblik, od najvećeg broja do ukupnog zbira i sa ${code("low = middle + 1")}, za ${num(N)} brojeva traje ${t(two.wide)} za k = 2, ${t(ten.wide)} za k = 10 i ${t(m.wide)} za k = 50. Izabrani traje ${t(two.answer_search)}, ${t(ten.answer_search)} i ${t(m.answer_search)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."} ${jumps.length ? `Njegov oblik koji kraj dela traži polovljenjem u zbirovima, opisan ispod, brži je ovde: ${jumps.join("; ")}.` : ""}</li></ul>`;
      },
      article: [
        ["Od čega zavisi posao", `
          <table><thead><tr><th>rešenje</th><th>koraka za n = 1000, k = 50</th><th>zavisi od veličine brojeva</th><th>traži nenegativne brojeve</th></tr></thead><tbody>
          <tr><td>tabela</td><td>oko 25 miliona rezova</td><td>ne</td><td>ne</td></tr>
          <tr><td>klizeći rez</td><td>najviše oko 100.000</td><td>ne</td><td>da</td></tr>
          <tr><td>pretraga po odgovoru</td><td>najviše dvadesetak prolaza kroz niz</td><td>da, logaritamski</td><td>da</td></tr></tbody></table>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Podela spiska poslova redom</b>, uz najmanje najveće opterećenje: pretraga po odgovoru. Ista provera radi i za „najmanji kapacitet broda“, „najmanju brzinu“ i slična pitanja; menja se samo punjenje.</li>
          <li><b>Potreban je odgovor za svako k od 1 do K:</b> klizeći rez. Usput izračuna sve redove, pa su svi odgovori već tu.</li>
          <li><b>Cena dela nije zbir</b>, na primer kvadrat praznog prostora u redu teksta: tabela. Za nju nije potrebno da se cene ukrste na jednom mestu. Srodan primer je ${concept("prelamanje-teksta", "prelamanje teksta")}.</li>
          <li><b>Redosled nije bitan:</b> ovo nije pravi zadatak. Raspodela poslova bez zadatog redosleda je mnogo teža, i za nju se u praksi koriste približna rešenja.</li></ul>`],
        ["Kad ima negativnih brojeva", `
          <p>Zadatak ih ne dozvoljava, i to nije sitnica. Uz njih duži deo može da bude lakši, pa punjenje redom više ne kaže da li je k delova dovoljno, a rez u drugoj tabeli bi morao i da se vraća. Prva tabela i dalje radi.</p>`],
        ["Srodni zadaci", `
          <p>${problem("0378", "kth_smallest_element_in_a_sorted_matrix", "po_vrednosti", "Kth Smallest Element in a Sorted Matrix")} isto polovi vrednosti i skače na postojeće brojeve, a provera je prebrojavanje. ${problem("0209", "minimum_size_subarray_sum", "zadatak", "Minimum Size Subarray Sum")} se takođe oslanja na to da nema negativnih, ali je tamo dovoljan klizni prozor.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Kraj dela polovljenjem u prefiksnim zbirovima.</b> Umesto prolaza kroz niz, za svaki deo se binarno traži dokle staje. Provera je tada O(k log n), pa se na dugačkom nizu sa malo delova isplati. Potreban je niz zbirova. Izmeren je, i brojke su gore.</li>
          <li><b>Svi rasporedi rezova.</b> Za n = 1000 i k = 50 ih je nezamislivo mnogo. Koristi se samo u testovima, na kratkim nizovima.</li>
          <li><b>Tabela sa binarnom pretragom reza.</b> Koristi isto ukrštanje kao klizeći rez, ali rez za svako polje traži ispočetka, za O(k · n log n). Klizeći rez je i jednostavniji i ima bolju složenost.</li>
          <li><b>Rekurzija sa pamćenjem.</b> Ista polja kao prva tabela, uz trošak poziva.</li></ul>`],
      ],
    },
  });
})();
