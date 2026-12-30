// Find Right Interval: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const MAX_N = 6, MAX_SPAN = 24;

  // ---------- račun ----------
  const v = (x) => (x < 0 ? `−${-x}` : String(x));
  const span = (m) => `[${v(m.s)}, ${v(m.e)}]`;
  const low = (ms) => Math.min(...ms.map((m) => m.s)), high = (ms) => Math.max(...ms.map((m) => m.e));
  const byStart = (ms) => [...ms].sort((a, b) => a.s - b.s);
  const byEnd = (ms) => [...ms].sort((a, b) => a.e - b.e || a.i - b.i);
  const right = (ms, m) => byStart(ms).find((o) => o.s >= m.e) ?? null;
  const place = (o) => (o ? o.i : -1);
  const shown = (list) => `[${list.map((x) => v(x)).join(", ")}]`;

  // ---------- crtanje ----------
  const X0 = 124, TOP = 24, LANE = 26;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  /** Intervali redom kao u ulazu; `at` je uspravna linija na kraju koji se upravo gleda. */
  function board(ms, look, at = null) {
    const lo = low(ms), u = 600 / Math.max(1, high(ms) - lo), x = (t) => X0 + (t - lo) * u, base = TOP + ms.length * LANE;
    return [...ms.map((m) => mark.cell("m" + m.i, x(m.s), TOP + m.i * LANE, Math.max(5, (m.e - m.s) * u), 20, "", { over: true, state: look(m) })),
      ...ms.map((m) => label("n" + m.i, 14, TOP + m.i * LANE + 15, `${m.i}: ${span(m)}`, { size: 13 })),
      mark.link("axis", X0 - 4, base + 2, X0 + 610, base + 2, {}),
      ...[...new Set(ms.flatMap((m) => [m.s, m.e]))].map((t) => mark.text("x" + t, x(t), base + 18, v(t), { anchor: "middle", size: 12, cls: "label" })),
      ...(at == null ? [] : [mark.link("line", x(at), TOP - 12, x(at), base, { state: "active" })])];
  }
  const below = (n) => TOP + n * LANE + 28;
  /** Red polja sa imenom levo. */
  const strip = (key, y, name, items, w = 84) => [label(key + "_n", 14, y + 21, name, { size: 13 }), ...items.map((o, i) => mark.cell(key + i, X0 + i * w, y, w - 6, 32, o.t, { size: 16, state: o.state, sub: o.sub }))];
  const answers = (y, ans, now, done) => strip("a", y, "odgovor", ans.map((a, i) => ({ t: a == null ? "" : v(a), sub: `za ${i}`, state: done ? "found" : i === now ? "active" : a == null ? "ghost" : "seen" })));
  const blank = (ms) => ms.map(() => null);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ko prvi počinje kad se ovaj završi", height: 300,
    lead: "Za svaki interval treba naći onaj koji počinje na njegovom kraju ili posle, i to što ranije. Vraća se njegovo mesto na spisku, ili −1 ako takvog nema.",
    frames({ ms }) {
      const f = [], ans = blank(ms), said = new Set();
      const once = (k, t) => (said.has(k) ? "" : (said.add(k), t));
      f.push({ ans: [...ans], say: `Na spisku ${plural(ms.length, "je", "su", "je")} ${ms.length} ${plural(ms.length, "interval", "intervala", "intervala")}, bez ikakvog reda. Broj ispred intervala je njegovo mesto, i baš se ono vraća.` });
      for (const m of ms) {
        const r = right(ms, m); ans[m.i] = place(r);
        const later = ms.filter((o) => o.s >= m.e).length;
        f.push({ ans: [...ans], now: m, r, say: `${span(m)} se završava u ${v(m.e)}. ${!r ? `Od ${v(m.e)} nadalje ne počinje niko, pa je odgovor −1.${once("none", " To je redovan odgovor, a ne greška: poslednji interval ga često ima.")}` : r === m ? `Počinje baš na svom kraju, dakle ispunjava uslov, i ranije od toga ne može niko. Odgovor je <b>on sam</b>, ${m.i}.` : `${later > 1 ? `Od tog mesta počinje njih ${later}, a najranije` : "Od tog mesta počinje samo jedan, i to"} ${span(r)}${r.s === m.e ? ", tačno na kraju, što je dozvoljeno" : ""}. Odgovor je ${r.i}.${m.s > r.s ? "" : once("skip", " Kad se taj drugi završava, uopšte nije važno.")}`}` });
      }
      f.push({ ans: [...ans], done: true, answer: ans, say: `Odgovor je <b>${shown(ans)}</b>. Od svakog intervala su bila potrebna dva broja u različitim ulogama: <b>kraj</b> postavlja pitanje, a <b>početak</b> na njega odgovara.` });
      return f;
    },
    draw: (f, { ms }) => [...board(ms, (m) => (f.now ? (m === f.now && m === f.r ? "found" : m === f.now ? "active" : m === f.r ? "found" : m.s >= f.now.e ? "compare" : "dim") : f.done ? "seen" : "idle"), f.now?.e ?? null), ...answers(below(ms.length) + 12, f.ans, f.now?.i, f.done)],
    article: [
      ["Šta se traži", `
        <p>Za ${code("[[3, 4], [2, 3], [1, 2]]")} odgovor je ${code("[-1, 0, 1]")}: posle 4 ne počinje niko, u 3 počinje interval na mestu 0, a u 2 onaj na mestu 1. Mesta se broje od nule i odnose se na redosled iz ulaza.</p>`],
      ["Kraj pita, početak odgovara", `
        <p>Kraj intervala koji se nađe nije važan, a ni početak onog za koji se traži. Zadatak zato nije o preklapanju, nego o traženju: dat je skup početaka i n pitanja oblika „koji je najmanji početak koji nije manji od x“. To je ista donja granica kao u zadatku ${problem("0035", "search_insert", "", "Search Insert Position")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Intervala je od 1 do 20.000, a vrednosti su od −1.000.000 do 1.000.000.</li>
        <li>Svi počeci su različiti, pa je odgovor uvek jedan. Krajevi smeju da se ponavljaju.</li>
        <li>Početak sme da bude jednak kraju.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Interval bez dužine.</b> Kad su početak i kraj isti, odgovor je on sam. Rešenje koje sebe preskače, ili traži strogo veći početak, tu greši.</li>
        <li><b>Mesto posle uređivanja.</b> Odgovor je mesto u ulazu, a ne u uređenom nizu. Staro mesto zato mora da putuje uz početak.</li>
        <li><b>Nema odgovora.</b> Pretraga tada stane iza poslednjeg elementa, i čitanje sa tog mesta bi prekinulo program.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Prođi sve", name: "Prolaz kroz sve početke", file: "brute_force", technique: ["Brute force"], title: "Za svaki kraj pogledaj svaki početak", height: 300,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki interval se prođe ceo spisak i pamti najmanji početak koji nije pre njegovog kraja.",
    pro: "Bez uređivanja i bez dodatne memorije", con: "Za 20.000 intervala je to 400 miliona provera",
    why: [["Prednost", "Prevod teksta zadatka u kod, dobar kao uzor za proveru ostalih."], ["Mana", "Isti počeci se za svaki interval čitaju ispočetka."]],
    frames({ ms }) {
      const f = [], ans = blank(ms), n = ms.length;
      f.push({ ans: [...ans], seen: 0, hl: ["let mut answer = Vec::with_capacity(intervals.len());"], say: `Za svaki interval se prolazi ceo spisak, dužine ${n}, i on sam uključen.` });
      for (const m of ms) {
        const steps = []; let best = null;
        for (const o of ms) if (o.s >= m.e && (best == null || o.s < best.s)) { best = o; steps.push(v(o.s)); }
        ans[m.i] = place(best);
        f.push({ ans: [...ans], now: m, r: best, seen: (m.i + 1) * n, hl: best ? ["best = Some((j, start));"] : ["answer.push(best.map_or(-1, |(j, _)| j as i32));"], say: `${span(m)}, traži se početak od ${v(m.e)} nadalje. ${!best ? "Nijedan ne odgovara, pa se upisuje −1." : steps.length > 1 ? `Najmanji do sada se menja redom: ${steps.join(", pa ")}. Ostaje mesto ${best.i}.` : `Prvi koji odgovara je ${v(best.s)}, i manjeg posle njega nema. Upisuje se mesto ${best.i}.`}` });
      }
      f.push({ ans: [...ans], seen: n * n, done: true, answer: ans, hl: ["pub fn find_right_interval(intervals: Vec<Vec<i32>>) -> Vec<i32> {"], say: `Odgovor je <b>${shown(ans)}</b>, posle ${n} · ${n} = ${n * n} provera. Prolaz ne sme da stane kod prvog početka koji odgovara, jer spisak nije uređen.` });
      return f;
    },
    draw: (f, { ms }) => [...board(ms, (m) => (f.now ? (m === f.r ? "found" : m === f.now ? "active" : m.s >= f.now.e ? "compare" : "dim") : f.done ? "seen" : "idle"), f.now?.e ?? null), ...answers(below(ms.length) + 4, f.ans, f.now?.i, f.done), label("c", 744, below(ms.length) + 90, `provera: ${f.seen}`, { anchor: "end" })],
    article: [
      ["Ideja", `<p>Traži se najmanji od brojeva koji ispunjavaju uslov, a to je jedan prolaz sa jednom promenljivom. Pošto se pita n puta, prolaza je n.</p>`],
      ["Zašto je tačno", `<p>Pogleda se svaki početak, i pamti se najmanji koji nije pre kraja. Prazno ${code("best")} na kraju znači da takvog nema.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>. <b>Memorija, O(1)</b>, bez odgovora. Za 20.000 intervala je to 400 miliona provera, a svaka čita iz drugog ${code("Vec")}, dakle sa drugog mesta u memoriji.</p>`],
      ["Šta se radi uzalud", `<p>Jedan prolaz odbaci sve početke koji su premali, a sledeći ih opet čita. Kad bi počeci bili uređeni, premali bi stajali zajedno na početku i mogli bi da se preskoče odjednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("best")} je ${code("Option<(usize, i32)>")}, pa nije potreban nijedan izmišljen „beskonačan“ početak.</li>
        <li>${code("is_none_or")} je tačno kad je prazno ili kad uslov važi. To je „ako još nema nijednog, ili je ovaj manji“ u jednom izrazu. Vidi ${concept("is-some-and-i-is-none-or", "is_some_and i is_none_or")}.</li></ul>`],
    ],
  };

  // ---------- 2. uređeni počeci ----------
  const sorted = {
    id: "binarna", tab: "2. Uređeni počeci", name: "Uređeni počeci i binarna pretraga", file: "sorted_starts", best: true, technique: ["Binary search", "Sorting"], title: "Uredi jednom, pa polovi za svaki kraj", height: 310,
    time: "O(n log n)", space: "O(n)",
    lead: "Počeci se urede jednom, svaki sa svojim starim mestom. Za svaki kraj se zatim polovljenjem nađe prvi početak koji nije manji od njega.",
    pro: "Jedno uređivanje, a pitanja su nezavisna i idu redom kao u ulazu", con: "Svako pitanje skače po nizu, umesto da ide redom",
    why: [["Zašto ovo", "Jedno uređivanje, upola manje dodatne memorije od dva pokazivača, i približno ista brzina; ne zavisi od veličine brojeva."], ["Kada ne", "Kad su počeci celi brojevi iz malog raspona (tabela), ili kad su i krajevi već uređeni (dva pokazivača)."]],
    frames({ ms }) {
      const f = [], S = byStart(ms), n = ms.length, ans = blank(ms); let reads = 0;
      const snap = (o) => f.push({ ans: [...ans], ...o });
      snap({ hl: ["starts.sort_unstable_by_key(|&(start, _)| start);"], say: `Počeci su uređeni: ${S.map((m) => v(m.s)).join(", ")}. Ispod svakog je mesto sa kog je došao, jer se u odgovoru traži ono. Krajevi ostaju gde su bili.` });
      ms.forEach((m, k) => {
        let lo = 0, hi = n; const asked = [];
        while (lo < hi) {
          const mid = (lo + hi) >> 1, small = S[mid].s < m.e; reads++; asked.push(`${v(S[mid].s)} ${small ? "je manje" : "nije manje"}`);
          if (small) lo = mid + 1; else hi = mid;
          if (k === 0) snap({ now: m, mid, lo, hi, hl: ["let first = starts.partition_point(|&(start, _)| start < end);"], say: `${asked.length === 1 ? `Prvo pitanje je kraj ${v(m.e)}. ` : ""}Sredina je ${v(S[mid].s)}: ${small ? `manje je od ${v(m.e)}, pa ono i sve levo od njega ispada.` : `nije manje od ${v(m.e)}, pa može da bude odgovor. Sve desno od njega je kasnije i ispada.`} ${lo < hi ? `Ostaje da se proveri ${hi - lo}.` : "Granica je nađena."}` });
        }
        const r = S[lo] ?? null; ans[m.i] = place(r);
        snap({ now: m, lo, hi: lo, pick: lo, hl: ["starts.get(first).map_or(-1, |&(_, place)| place)"], say: `${k === 0 ? "" : `${span(m)}, kraj ${v(m.e)}: ${asked.join(", ")}. `}Pre kraja ${plural(lo, "je", "su", "je")} ${lo} ${plural(lo, "početak", "početka", "početaka")}${r ? `, pa je prvi posle njih ${v(r.s)}. Došao je sa mesta <b>${r.i}</b>${r === m ? ", a to je baš ovaj interval" : ""}.` : ", dakle svi. Iza poslednjeg nema ničega, i upisuje se <b>−1</b>."}` });
      });
      snap({ done: true, answer: ans, hl: ["intervals.iter().map(right_of).collect()"], say: `Odgovor je <b>${shown(ans)}</b>. Pročitano je ${reads} ${plural(reads, "početak", "početka", "početaka")}, a prolaz kroz sve bi čitao ${n * n}.` });
      return f;
    },
    draw(f, { ms }) {
      const S = byStart(ms), y = below(ms.length) + 4, hit = f.pick != null ? S[f.pick] : null;
      const state = (j) => (f.now == null ? (f.done ? "seen" : "idle") : j === f.pick ? "found" : j === f.mid ? "compare" : f.pick != null || j < f.lo || j >= f.hi ? "ghost" : "idle");
      return [...board(ms, (m) => (f.now ? (m === hit ? "found" : m === f.now ? "active" : "dim") : f.done ? "seen" : "idle"), f.now?.e ?? null),
        ...strip("s", y, "počeci", S.map((m, j) => ({ t: v(m.s), sub: `mesto ${m.i}`, state: state(j) }))), ...answers(y + 60, f.ans, f.pick != null ? f.now.i : null, f.done)];
    },
    article: [
      ["Ideja", `<p>Pitanje „koji je najmanji početak koji nije manji od x“ se nad istim počecima postavlja n puta. Kad se isto pita mnogo puta, isplati se podatke pripremiti: urede se jednom, a svaki odgovor posle toga košta log n koraka. To je ${concept("binarna-pretraga", "binarna pretraga")} donje granice.</p>`],
      ["Zašto je tačno", `<p>U uređenom nizu su svi počeci manji od x na početku, a ostali iza njih. ${code("partition_point")} vraća koliko ih je manjih, a to je ujedno i mesto prvog koji nije. Ispred njega su svi premali, a iza njega su svi kasniji, pa je baš on najraniji mogući.</p>`],
      ["Kad je interval odgovor sam sebi", `<p>Poseban uslov ne postoji. Za ${code("[1, 1]")} se traži prvi početak koji nije manji od 1. Njegov je baš 1, a pošto su svi počeci različiti, drugog takvog nema.</p>`],
      ["Koliko se čita", `<p>Animacija polovi na najpoznatiji način. Funkcija iz biblioteke polovi malo drugačije, da bi izbegla grananje, pa može da pročita druga mesta. Granica koju vrati je ista.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: uređivanje i n pretraga. Za 20.000 intervala svaka pretraga ima oko 15 koraka, ukupno 300.000 umesto 400 miliona. <b>Memorija, O(n)</b>: 8 bajtova po početku, najviše 160 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Uslov ${code("<")}, a ne ${code("<=")}.</b> Sa ${code("start <= end")} bi se preskočio početak koji je tačno na kraju, i interval bez dužine ne bi našao sebe.</li>
        <li><b>${code("binary_search")} umesto ${code("partition_point")}.</b> Radi i on, ali vraća ${code("Ok")} ili ${code("Err")}, a oba ovde znače isto mesto.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(0..).zip(&intervals)")} daje mesta kao ${code("i32")}, u tipu odgovora, pa nema pretvaranja. Vidi ${concept("zip", "zip")}.</li>
        <li>${code("get(first)")} iza kraja niza vraća ${code("None")}, a ${code("map_or")} ga pretvara u −1. Vidi ${concept("get", "get")}.</li>
        <li>${concept("partition-point", "partition_point")} traži da uslov važi samo do nekog mesta, i to ne proverava. Nad neuređenim nizom bi vratio besmislen broj bez greške.</li></ul>`],
    ],
  };

  // ---------- 3. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "3. Dva pokazivača", name: "Uređeni počeci i krajevi, dva pokazivača", file: "two_pointers", technique: ["Sorting", "Two pointers"], title: "Krajevi rastu, pa se početak nikad ne vraća", height: 360,
    time: "O(n log n)", space: "O(n)",
    lead: "Urede se i počeci i krajevi, svako sa svojim mestom. Kad se krajevi obilaze od najmanjeg, odgovor se kroz početke pomera samo udesno.",
    pro: "Posle uređivanja samo jedan prolaz kroz oba niza, bez skakanja", con: "Uređuje dva niza umesto jednog, pa za desetak intervala nije najbrže",
    why: [["Prednost", "Odlično kad su oba niza već uređena, ili stižu kao dva toka."], ["Mana", "Drugo uređivanje košta skoro isto što i pretrage koje štedi, i traži sva pitanja unapred."]],
    frames({ ms }) {
      const f = [], S = byStart(ms), E = byEnd(ms), n = ms.length, ans = blank(ms); let next = 0, told = false, moves = 0;
      const snap = (o) => f.push({ ans: [...ans], next, ...o });
      snap({ hl: ["let (starts, ends) = (sorted(0), sorted(1));", "let mut answer = vec![-1; intervals.len()];"], say: `Oba niza su uređena, svaki za sebe. Ispod broja je mesto intervala, jer se početak i kraj na istom mestu na slici više ne moraju odnositi na isti interval. Pokazivač ${code("next")} je na prvom početku.` });
      for (let k = 0; k < n; k++) {
        const m = E[k], from = next; while (next < n && S[next].s < m.e) { next++; moves++; }
        const skipped = S.slice(from, next).map((o) => v(o.s));
        if (next === n) {
          for (const o of E.slice(k)) ans[o.i] = -1;
          snap({ k, stop: true, from, hl: ["let Some(&(_, place)) = starts.get(next) else {", "break;"], say: `Kraj ${v(m.e)}: ${skipped.length ? `${skipped.join(", ")} ${plural(skipped.length, "je premalo", "su premali", "je premalo")}, i početaka više nema` : "početaka više nema"}. ${k < n - 1 ? "Preostali krajevi su bar toliki, pa odgovora nemaju ni oni." : "To je i poslednji kraj."} Upisano −1 je bilo tu od početka, i petlja staje.` });
          break;
        }
        const r = S[next]; ans[m.i] = r.i;
        snap({ k, from, hl: skipped.length ? ["next += 1;", "answer[owner as usize] = place;"] : ["answer[owner as usize] = place;"], say: `Kraj ${v(m.e)}, interval ${m.i}: ${skipped.length ? `${skipped.join(", ")} ${plural(skipped.length, "je premalo", "su premali", "je premalo")}, pa pokazivač staje na ${v(r.s)}` : `pokazivač je već na ${v(r.s)}, i to nije manje`}. Odgovor za ${m.i} je ${r.i}${r === m ? ", on sam" : ""}.${skipped.length && !told ? " Preskočeni su premali i za sve sledeće krajeve, jer su oni veći, pa se na njih ne vraća." : ""}` });
        if (skipped.length) told = true;
      }
      snap({ done: true, answer: ans, hl: ["pub fn find_right_interval(intervals: Vec<Vec<i32>>) -> Vec<i32> {"], say: `Odgovor je <b>${shown(ans)}</b>. Pokazivač se kroz početke pomerio ukupno ${moves} ${plural(moves, "put", "puta", "puta")}, a nikad ne može više od ${n}.` });
      return f;
    },
    draw(f, { ms }) {
      const S = byStart(ms), E = byEnd(ms), y = below(ms.length) + 4, m = f.k != null ? E[f.k] : null, r = m && !f.stop ? S[f.next] : null;
      return [...board(ms, (o) => (m ? (o === r ? "found" : o === m ? "active" : "dim") : f.done ? "seen" : "idle"), m?.e ?? null),
        ...strip("e", y, "krajevi", E.map((o, j) => ({ t: v(o.e), sub: `mesto ${o.i}`, state: j === f.k ? "active" : f.done || j < f.k ? "seen" : "idle" }))),
        ...strip("s", y + 58, "počeci", S.map((o, j) => ({ t: v(o.s), sub: `mesto ${o.i}`, state: f.done ? (j < f.next ? "ghost" : "seen") : j === f.next ? (m ? "found" : "compare") : j < f.next ? (m && j >= f.from ? "compare" : "ghost") : "idle" }))),
        ...answers(y + 116, f.ans, m && !f.stop ? m.i : null, f.done)];
    },
    article: [
      ["Ideja", `<p>Pretrage iz prošlog rešenja su nezavisne, iako pitanja nisu: veći kraj nikad ne traži raniji početak. Ako se krajevi uzmu po veličini, odgovor za sledeći nije levo od odgovora za prethodni. Dovoljna su ${concept("dva-pokazivaca", "dva pokazivača")} koja idu samo napred.</p>`],
      ["Zašto je tačno", `<p>Pre svakog kraja važi: svi počeci levo od ${code("next")} su manji od nekog ranijeg kraja, dakle i od ovog. Zato je prvi početak koji nije manji uvek na mestu ${code("next")} ili desno od njega, i petlja staje baš na njemu.</p>`],
      ["Zašto uz kraj ide mesto", `<p>U zadatku ${problem("0253", "meeting_rooms_2", "dva_niza", "Meeting Rooms II")} su se počeci i krajevi takođe uređivali odvojeno, i tamo je bilo svejedno čiji je koji kraj. Ovde nije: odgovor za kraj se upisuje na mesto intervala kome pripada, pa oba niza nose i staro mesto.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b> zbog dva uređivanja. Sam prolaz je O(n), jer se nijedan pokazivač ne vraća. <b>Memorija, O(n)</b>: dva niza parova.</p>`],
      ["Kad je ovo bolje", `<p>Kad su podaci već uređeni, na primer dva dnevnika po vremenu. Tada otpadaju oba uređivanja i ostaje jedan prolaz, a ni svi podaci ne moraju da budu u memoriji. To je isti postupak kao pri spajanju uređenih spiskova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Zatvaranje ${code("sorted")} pravi oba niza, a ${code("side")} bira da li se uzima početak ili kraj.</li>
        <li>Odgovor je unapred popunjen sa −1, pa ${code("break")} može da ostavi ostatak kakav jeste.</li>
        <li>${concept("let-else", "let else")} daje mesto ako početak postoji, a inače izlazi iz petlje.</li></ul>`],
    ],
  };

  // ---------- 4. tabela ----------
  const table = {
    id: "tabela", tab: "4. Tabela po vrednosti", name: "Tabela po vrednosti početka", file: "start_table", technique: ["Direct addressing"], title: "Odgovor upisan za svako mesto na osi", height: 340,
    time: "O(n + h)", space: "O(h)",
    lead: "Svaka vrednost od najmanjeg do najvećeg početka dobija svoje polje. U njemu piše ko prvi počinje od tog mesta, pa je odgovor za kraj jedno čitanje.",
    pro: "Bez uređivanja i bez pretrage; kad su počeci gusti i ima ih mnogo, najbrže", con: "Za vrednosti do milion prolazi do dva miliona polja, i za jedan jedini interval",
    why: [["Prednost", "Svako pitanje je jedno čitanje iz niza."], ["Mana", "Cena i memorija zavise od raspona brojeva: do 8 MB."]],
    frames({ ms }) {
      const f = [], lo = low(ms), hi = Math.max(...ms.map((m) => m.s)), T = Array(hi - lo + 1).fill(null), ans = blank(ms); let told = false;
      const snap = (o) => f.push({ T: [...T], ans: [...ans], ...o });
      snap({ hl: ["let mut owner = vec![-1; (high - low) as usize + 1];"], say: `Počeci su od ${v(lo)} do ${v(hi)}, pa tabela ima ${T.length} ${plural(T.length, "polje", "polja", "polja")}. Krajevi na njenu veličinu ne utiču.` });
      ms.forEach((m) => T[m.s - lo] = m.i);
      const own = T.map((x) => x != null);
      snap({ own, wrote: true, hl: ["owner[(start - low) as usize] = place;"], say: `Svaki interval upiše svoje mesto na polje svog početka. Pošto su počeci različiti, niko nikog ne prepisuje.` });
      let near = null; for (let j = T.length - 1; j >= 0; j--) { if (T[j] == null) T[j] = near; near = T[j]; }
      snap({ own, filled: true, hl: ["*slot = nearest;"], say: own.every(Boolean) ? "Praznih polja nema, pa prolaz zdesna nalevo ne menja ništa: svako polje je već svoj odgovor." : `Prolaz zdesna nalevo: prazno polje preuzima broj svog desnog suseda. Sada svako polje kaže ko prvi počinje <b>od njega nadalje</b>. Poslednje polje nikad nije prazno, jer je to najveći početak.` });
      ms.forEach((m) => {
        const j = m.e - lo, x = T[j] ?? -1; ans[m.i] = x;
        snap({ own, now: m, j, hl: ["owner.get(at).copied().unwrap_or(-1)"], say: j < T.length ? `${span(m)}: na polju ${v(m.e)} piše ${x}, i to je odgovor${x === m.i ? ", on sam" : ""}.` : `${span(m)}: kraj ${v(m.e)} je iza poslednjeg početka, ${v(hi)}. Polja nema, pa je odgovor −1.${told ? "" : " Tabela zato ne mora da pokriva i krajeve."}` });
        if (j >= T.length) told = true;
      });
      snap({ own, done: true, answer: ans, hl: ["intervals.iter().map(right_of).collect()"], say: `Odgovor je <b>${shown(ans)}</b>. Ništa nije uređivano ni poređeno: ${ms.length} ${plural(ms.length, "upis", "upisa", "upisa")}, jedan prolaz kroz ${T.length} ${plural(T.length, "polje", "polja", "polja")} i ${ms.length} ${plural(ms.length, "čitanje", "čitanja", "čitanja")}.` });
      return f;
    },
    draw(f, { ms }) {
      const lo = low(ms), n = f.T.length, w = Math.min(40, 648 / n), y = below(ms.length) + 10, x = (j) => 92 + j * w, hit = f.now && f.j < n ? ms[f.T[f.j]] : null;
      return [...board(ms, (m) => (f.now ? (m === hit ? "found" : m === f.now ? "active" : "dim") : f.done || f.wrote ? "seen" : "idle"), f.now?.e ?? null),
        label("tn", 14, y + 18, "owner", { size: 13 }), label("ti", 14, y + 42, "početak", { size: 13 }),
        ...f.T.map((t, j) => mark.cell("t" + j, x(j), y, w - 2, 26, t ?? "", { size: 13, state: f.now && j === f.j ? "found" : t == null ? "ghost" : f.own[j] ? (f.wrote ? "active" : "seen") : f.filled ? "compare" : "idle" })),
        ...f.T.map((_, j) => label("i" + j, x(j) + w / 2 - 1, y + 42, v(lo + j), { anchor: "middle", size: 10 })), ...answers(y + 58, f.ans, f.now?.i, f.done)];
    },
    article: [
      ["Ideja", `<p>Umesto da se za svaki kraj traži odgovor, odgovori se izračunaju unapred za <b>svaku</b> vrednost koja može da se pita. To je ${concept("direktno-adresiranje", "direktno adresiranje")}: vrednost je mesto u nizu.</p>`],
      ["Zašto je tačno", `<p>Ako na polju neko počinje, najraniji početak od tog polja je baš on. Ako ne počinje niko, odgovor je isti kao za sledeće polje. Zato je dovoljan jedan prolaz zdesna nalevo, u kom je odgovor desnog suseda već poznat.</p>`],
      ["Zašto indeks nije negativan", `<p>Kraj nije pre svog početka, a početak nije pre najmanjeg početka ${code("low")}. Razlika ${code("kraj - low")} je zato nula ili više. Preko desne ivice može da ode, i to hvata ${code("get")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n + h)</b>, <b>memorija, O(h)</b>, gde je h raspon početaka. Po zadatku je h do 2.000.001, pa tabela ima do 8 MB, i toliko se pročita i upiše i za dva intervala na suprotnim krajevima. Kad je raspon samo nekoliko puta veći od broja intervala, ovo je najbrže za hiljade intervala.</p>`],
      ["Kante umesto polja", `<p>Kad je raspon velik, a početaka malo, osa može da se podeli na n širih kanti, i u svakoj da se čuva spisak početaka. Za ravnomerno raspoređene početke je to u proseku O(n), ali kad svi padnu u jednu kantu, opet se prolazi kroz sve. Zato ovde nije posebna scena.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("iter_mut().rev()")} prolazi kroz niz od kraja i sme da ga menja. Vidi ${concept("rev", "rev")}.</li>
        <li>${code("get(at).copied().unwrap_or(-1)")} spaja proveru granice i podrazumevanu vrednost.</li>
        <li>−1 ovde znači i „prazno“ i „nema odgovora“. Zabune nema, jer je posle prolaza svako polje popunjeno.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 436, title: "Find Right Interval", difficulty: "Srednje", url: "https://leetcode.com/problems/find-right-interval/",
    meta: {
      date: "2026-12-30",
      card: "opseg-u-uredjenom",
      summary: "Za svaki interval mesto onog koji prvi počinje na njegovom kraju ili posle njega.",
      topics: ["Array", "Binary search", "Intervals", "Sorting"],
      techniques: ["Binary search", "Brute force", "Direct addressing", "Sorting", "Two pointers"],
      structures: ["Vec"],
      rust: ["get", "is_some_and and is_none_or", "let else", "partition_point", "rev", "sort_unstable_by_key", "zip"],
    },
    input: {
      fields: [{ id: "m", label: "intervali (početak kraj; …)", size: 48 }],
      presets: [
        { label: "Sam sebi odgovor, dodir i bez odgovora", values: { m: "3 8; -4 1; 1 1; -1 3; 6 9; 9 12" } },
        { label: "LeetCode 1", values: { m: "1 2" } },
        { label: "LeetCode 2", values: { m: "3 4; 2 3; 1 2" } },
        { label: "LeetCode 3", values: { m: "1 4; 2 3; 3 4" } },
        { label: "Svi pitaju za istog", values: { m: "0 7; 2 8; 4 6; 9 9; 1 5" } },
        { label: "Niko nema odgovor", values: { m: "0 9; 2 8; 4 7; 5 6" } },
      ],
      parse(q) {
        const rows = q.m.replace(/−/g, "-").replace(/\]\s*,?\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((t) => t.trim()).filter(Boolean);
        if (!rows.length || rows.length > MAX_N) throw new Error(`intervali: za prikaz treba od 1 do ${MAX_N}.`);
        const ms = rows.map((t, i) => {
          const p = t.split(/[\s,]+/);
          if (p.length !== 2 || p.some((x) => !/^-?\d{1,2}$/.test(x))) throw new Error(`intervali: „${t}“ treba da bude dva cela broja od −99 do 99, početak i kraj.`);
          const [s, e] = p.map(Number);
          if (s > e) throw new Error(`intervali: kod „${t}“ početak ne sme da bude veći od kraja.`);
          return { i, s, e };
        });
        if (new Set(ms.map((m) => m.s)).size < ms.length) throw new Error("intervali: svi počeci moraju da budu različiti.");
        if (high(ms) - low(ms) > MAX_SPAN) throw new Error(`intervali: za prikaz svi moraju da stanu u raspon od ${MAX_SPAN}.`);
        return { ms };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), n = 1 + r(MAX_N), top = n + r(MAX_SPAN - n + 1), long = 1 + r(top), from = -r(top + 1), used = new Set();
        while (used.size < n) used.add(r(top));
        return { ms: [...used].map((s, i) => ({ i, s: from + s, e: from + Math.min(top, s + r(long + 1)) })) };
      },
      /** Nezavisno od scena: odgovor ispunjava uslov, i niko drugi ne počinje između. */
      valid: ({ ms }, ans) => ans.length === ms.length && ms.every((m, i) => (ans[i] === -1 ? ms.every((o) => o.s < m.e) : ms[ans[i]].s >= m.e && !ms.some((o) => o.s >= m.e && o.s < ms[ans[i]].s))),
    },
    scenes: [task, brute, sorted, pointers, table],
    compare: {
      nLabel: "broj intervala",
      layouts: [["wide", "počeci svuda do milion"], ["tight", "gusti počeci, raspon 4 · n"], ["sorted", "svuda do milion, već uređeni"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 11 merenja (gruba sila za n = 10.000 tri), <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija druge intervale, dužine do četvrtine raspona. U vreme ulazi i oslobađanje ulaznog spiska, jednako za sva rešenja. Gruba sila za 20.000 nije merena.",
      verdictTitle: "Izabrano: uređeni počeci i binarna pretraga",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const t = (q) => (q < 1e3 ? `${num(Math.round(q))} ns` : q < 1e6 ? `${num(Math.round(q / 100) / 10)} µs` : `${num(Math.round(q / 1e5) / 10)} ms`);
        const N = 20000, w = at("wide", N), g = at("tight", N), s = at("sorted", N), ten = at("wide", 10), k = at("wide", 10000);
        const names = { brute_force: "gruba sila", two_pointers: "dva pokazivača", start_table: "tabela" }, kinds = { wide: "počeci svuda", tight: "gusti počeci", sorted: "već uređeni" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).map((r) => [l, r, bench[l].filter((b) => b[r] != null && b[r] < b.sorted_starts * 0.9)])).filter(([, , rs]) => rs.length)
          .map(([l, r, rs]) => { const m = rs.reduce((p, q) => (q[r] / q.sorted_starts < p[r] / p.sorted_starts ? q : p)); return `${names[r]}, ${kinds[l]}, za n = ${rs.map((b) => num(b.n)).join(", ")}${rs.length > 1 ? `, a najviše za ${num(m.n)}` : ""}: ${t(m[r])} prema ${t(m.sorted_starts)}`; });
        return `<p>O(n log n) za svaki ulaz, ma koliki bili brojevi. Za najvećih ${num(N)} intervala mu treba ${t(w.sorted_starts)}, a kad su već uređeni po početku ${t(s.sorted_starts)}.</p>
        <ul><li><b>Zašto ne dva pokazivača:</b> prolaz je jeftiniji od pretraga, ali se plaća drugo uređivanje, pa su dva rešenja blizu. Za ${num(N)} intervala je ${t(w.two_pointers)} prema ${t(w.sorted_starts)}, za gustih ${num(N)} ${t(g.two_pointers)} prema ${t(g.sorted_starts)}, a za deset ${t(ten.two_pointers)} prema ${t(ten.sorted_starts)}. Kad je brzina tako blizu, odlučuje to što binarna pretraga pamti jedan uređen niz umesto dva i što na svako pitanje odgovara zasebno.</li>
        <li><b>Zašto ne tabela:</b> prolazi ceo raspon početaka. Kad su svuda do milion, i za deset intervala traje ${t(ten.start_table)}, a izabrano ${t(ten.sorted_starts)}. Kad su gusti, odnos je obrnut: za ${num(N)} intervala ${t(g.start_table)} prema ${t(g.sorted_starts)}.</li>
        <li><b>Zašto ne gruba sila:</b> za ${num(10000)} intervala traje ${t(k.brute_force)}, a izabrano ${t(k.sorted_starts)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Šta koje rešenje priprema unapred", `
          <table><thead><tr><th>rešenje</th><th>priprema</th><th>jedno pitanje</th><th>red pitanja</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>ništa</td><td>n čitanja</td><td>bilo koji</td></tr>
          <tr><td>uređeni počeci</td><td>jedno uređivanje</td><td>log n čitanja</td><td>bilo koji</td></tr>
          <tr><td>dva pokazivača</td><td>dva uređivanja</td><td>u proseku najviše jedan korak</td><td>samo rastući krajevi</td></tr>
          <tr><td>tabela</td><td>prolaz kroz raspon</td><td>jedno čitanje</td><td>bilo koji</td></tr></tbody></table>
          <p>Što je više pripreme, to su pitanja jeftinija. Ovde pitanja ima tačno koliko i podataka, pa se skuplja priprema isplati tek kad ih je mnogo.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Pitanja stižu jedno po jedno, a počeci se ne menjaju:</b> uređeni počeci. Dva pokazivača tada ne mogu, jer traže sva pitanja unapred.</li>
          <li><b>Oba spiska su već uređena:</b> dva pokazivača.</li>
          <li><b>Počeci su dani ili minuti, a pitanja mnogo:</b> tabela.</li>
          <li><b>Počeci se usput dodaju i brišu:</b> ${concept("btreemap", "BTreeMap")} i ${code("range(kraj..).next()")}.</li></ul>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0034", "first_last_position", "", "Find First and Last Position")}: ista granica, tražena dvaput nad istim nizom.</li>
          <li>${problem("0035", "search_insert", "", "Search Insert Position")}: samo granica, bez uređivanja i bez starih mesta.</li>
          <li>${problem("0435", "non_overlapping_intervals", "", "Non-overlapping Intervals")}: tamo se ide sa intervala na sledeći koji mu ne smeta, ali se među njima bira po <b>kraju</b>. Ovaj zadatak bira po početku, i zato ne rešava onaj.</li></ul>`],
        ["Koliko su dva najbolja zaista blizu", `
          <p>Merenje u tabeli pušta rešenja jedno za drugim, pa razlika od desetak procenata ume da promeni stranu. Zato su dva rešenja u probi puštana i naizmenično, na istom rasporedu ulaza. Za 1.000 intervala su bila izjednačena, a za 10.000 i 20.000 su dva pokazivača bila brža, od 3 do 17 %. Ko traži samo brzinu na najvećem ulazu, može mirno da uzme njih.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređena mapa početak → mesto.</b> Isto što i uređeni počeci, sa istom složenošću, ali svaki upis i svako pitanje silaze kroz stablo. Vredi kad se počeci menjaju.</li>
          <li><b>Kante.</b> Između binarne pretrage i tabele: dobre za ravnomerne početke, a u najgorem slučaju kvadratne.</li>
          <li><b>Pretraga samo desno od sopstvenog mesta.</b> Odgovor nikad nije levo od samog intervala, pa može da se traži samo desno od njega. U probnom merenju za 10.000 i 20.000 izmešanih intervala je bilo sporije, jer se tada ulaz čita po redosledu početaka, a ne redom iz memorije.</li></ul>`],
      ],
    },
  });
})();
