// Shortest Palindrome: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const code = (t) => `<code>${esc(t)}</code>`;

  // ---------- račun ----------
  const back = (t) => [...t].reverse().join("");
  const isPal = (t) => t === back(t);
  const keptOf = (s) => { let len = s.length; while (!isPal(s.slice(0, len))) len--; return len; };
  const result = (s, kept) => back(s.slice(kept)) + s;
  function bordersOf(s) {
    const b = [0];
    for (let i = 1, len = 0; i < s.length; i++) { while (len && s[i] !== s[len]) len = b[len - 1]; if (s[i] === s[len]) len++; b[i] = len; }
    return b;
  }
  /** Najduži palindrom bilo gde: [početak, kraj). */
  function inner(s) {
    let best = [0, 1];
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (j - i > best[1] - best[0] && isPal(s.slice(i, j))) best = [i, j];
    return best;
  }

  // ---------- zajedničko crtanje ----------
  const C = 36, S = 33; // korak i širina polja
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const note = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", size: 17, ...o });
  const answerText = (t) => mark.text("answer", W / 2, 300, `odgovor: ${t}`, { anchor: "middle", cls: "strong", size: 20 });
  /** Prva kolona kad se crta `cols` kolona, na sredini scene. */
  const left = (cols) => (W - cols * C) / 2;
  const row = (key, x, y, text, state, o = () => ({})) => [...text].map((c, i) => mark.cell(key + i, x + i * C, y, S, S, c, { size: 17, state: state(i), ...o(i) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko slova mora ispred", height: 320,
    lead: "Ispred teksta sme da se dopiše koliko god slova. Treba dobiti palindrom, i to najkraći mogući. Iza teksta i u njegovu sredinu ne sme ništa.",
    article: [
      ["Zadatak svojim rečima", `
        <p>${concept("palindrom", "Palindrom")} je tekst koji se isto čita s obe strane. Dat je tekst s, i sme da mu se dopiše nešto <b>samo ispred</b>. Vrati najkraći palindrom koji tako može da nastane. Za <code>aacecaaa</code> je to <code>aaacecaaa</code>, jedno slovo više, a za <code>abcd</code> je <code>dcbabcd</code>.</p>`],
      ["Rešenje uvek postoji", `
        <p>Dopiše se ceo tekst unazad, i rezultat je sigurno palindrom, dug 2n. Zadatak je zato samo pitanje koliko od toga može da se uštedi.</p>`],
      ["Zašto je dodatak obrnut ostatak", `
        <p>Neka je dopisano k slova. Rezultat je palindrom, pa prvih k slova mora da bude ogledalo poslednjih k. Poslednjih k su slova teksta s, i njih ne biramo. Dodatak je dakle potpuno određen: to je <b>kraj teksta s dužine k, unazad</b>. Bira se samo k.</p>
        <p>Kad se sa oba kraja skine po k slova, ostane početak teksta s, dug n − k. I on mora da bude palindrom, jer se i u njemu slova gledaju kao u ogledalu. Obrnuto, kad god je taj početak palindrom, dodatak od k slova radi.</p>`],
      ["Na šta se zadatak svodi", `
        <p>Najkraći rezultat znači najmanje k, a to znači <b>najduži početak teksta koji je palindrom</b>. U rešenjima se zove <code>kept</code>, jer je to deo koji ostaje kakav jeste. Postoji uvek, jer je i jedno slovo palindrom.</p>`],
      ["Zamke", `
        <ul><li><b>Najduži palindrom bilo gde nije ono što se traži.</b> To je <a href="../leetcode_0005_longest_palindrome/index.html#zadatak">zadatak 5</a>. Ovde ispred palindroma ne sme da ostane nijedno slovo, jer bi njegov par morao da dođe iza.</li>
        <li><b>Ni palindrom na kraju ne pomaže.</b> Za <code>abb</code> je <code>bb</code> na kraju beskorisno, i rezultat je <code>bbabb</code>.</li>
        <li><b>Dopisati ostatak bez obrtanja.</b> Za <code>abcd</code> bi izašlo <code>bcdabcd</code>. Kad je ostatak slučajno i sam palindrom, greška se ne primeti.</li></ul>`],
      ["Šta zadatak garantuje", `
        <p>Od 0 do 50.000 malih engleskih slova. Prazan tekst je dozvoljen, i odgovor je prazan. Sa 50.000 slova kvadratno rešenje može da traje i stotine milisekundi, pa se isplati linearno.</p>`],
    ],
    frames({ s }) {
      const n = s.length, kept = keptOf(s), k = n - kept, [a, b] = inner(s), f = [], ans = result(s, kept);
      f.push({ k: 0, say: `Tekst ${code(s)} ostaje kakav jeste. Slova smeju da se dopisuju samo ispred, na prazna mesta levo.` });
      f.push({ k: n, show: "all", say: `Jedno rešenje uvek postoji: ispred se dopiše ceo tekst unazad. Rezultat je palindrom od ${2 * n} slova. Može li kraće?` });
      if (k > 0) {
        f.push({ k, show: "pair", say: `Neka je dopisano samo ${letters(k)}. Da bi celo bilo palindrom, prvo slovo mora da bude isto kao poslednje, drugo kao pretposlednje, i tako redom. Zato dodatak ne biramo: on je <b>kraj teksta, unazad</b>, ${code(s.slice(kept))} → ${code(back(s.slice(kept)))}.` });
        f.push({ k, show: "middle", say: `Kad se ti parovi skinu sa oba kraja, ostane ${code(s.slice(0, kept))}, i to je <b>početak</b> teksta. Pošto je celo palindrom, mora da bude i on. Duži takav početak znači kraći dodatak.` });
        if (b - a > kept) f.push({ k: 0, show: "inner", span: [a, b], say: `Zamka: ${code(s.slice(a, b))} je palindrom od ${b - a} slova, duži od početnog. Ipak ne pomaže, jer ispred njega stoji ${code(s.slice(0, a))}. Par za ta slova bi morao da dođe iza teksta, a tamo se ne sme.` });
        f.push({ k: 0, show: "next", span: [0, kept + 1], say: `Može li početak duži od ${kept}? ${kept + 1 === n ? "Ceo tekst" : `Već prvih ${kept + 1}, ${code(s.slice(0, kept + 1))},`} nije palindrom${kept + 2 <= n ? ", a nije ni nijedan duži" : ""}. Dakle, ostaje ${letters(kept)}, a dopisuje se ${k}.` });
      } else f.push({ k: 0, show: "middle", say: `Može, i to bez ijednog slova: ceo tekst je već palindrom.` });
      f.push({ k, show: "done", answer: ans, say: `Odgovor je ${code(ans)}, ${letters(ans.length)}. Ceo zadatak je jedno pitanje: koliko je dug <b>najduži početak koji je palindrom</b>?` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, kept = n - f.k, x = left(2 * n), at = x + n * C, m = [];
      const state = (i) => (f.show === "all" ? "seen" : f.show === "pair" ? (i >= kept ? "compare" : "dim") : f.show === "middle" ? (i < kept ? "found" : "dim") : f.show === "inner" || f.show === "next" ? (i >= f.span[0] && i < f.span[1] ? "compare" : "dim") : f.show === "done" ? (i < kept ? "found" : "seen") : "idle");
      m.push(label("sl", at, 92, "tekst s"), ...row("s", at, 104, s, state));
      if (f.k) {
        const add = back(s.slice(kept));
        m.push(label("al", at - f.k * C, 70, "dopisano"), ...[...add].map((c, i) => mark.cell("a" + (f.k - 1 - i), at - f.k * C + i * C, 104, S, S, c, { size: 17, state: f.show === "middle" ? "dim" : f.show === "pair" ? "compare" : f.show === "done" ? "active" : "seen" })));
        if (f.show === "pair" || f.show === "middle") for (let i = 0; i < f.k; i++) m.push(mark.arc("arc" + i, at - f.k * C + i * C + S / 2, at + (n - 1 - i) * C + S / 2, 60, { lift: 24, state: f.show === "pair" ? "compare" : "dim" }));
      }
      if (f.show === "middle") m.push(note("t", 190, `početak koji je palindrom: ${kept} od ${n}`));
      if (f.show === "pair") m.push(note("t", 190, `dopisano ${f.k}, i isto toliko slova na kraju`));
      if (f.show === "all") m.push(note("t", 190, `dužina: ${2 * n}`));
      if (f.show === "inner") m.push(note("t", 190, "palindrom, ali ne od prvog slova"));
      if (f.show === "next") m.push(note("t", 190, `prvih ${kept - n + f.span[1]}: nije palindrom`));
      if (f.answer != null) m.push(note("t", 190, `dužina: ${f.answer.length}`), answerText(f.answer));
      return m;
    },
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Probaj početke, od najdužeg", height: 320,
    time: "O(n²)", space: "O(1)",
    lead: "Uzme se ceo tekst i proveri da li je palindrom. Ako nije, skrati se za jedno slovo i proba opet. Prvi koji uspe je najduži.",
    pro: "Nekoliko redova i bez dodatne memorije; na običnom tekstu brza, jer provera stane odmah", con: "Na tekstu sa mnogo istih slova svaka provera traje dugo: za 50.000 slova stotine milisekundi",
    why: [["Prednost", "Jednostavna je, i za kratak ili raznovrstan tekst sasvim dobra."], ["Mana", "Vreme zavisi od sadržaja, a najgori ulaz je vrlo lako napraviti."]],
    article: [
      ["Ideja", `
        <p>Pravo prevođenje zapažanja iz scene „Zadatak“. Početaka ima n + 1, i idu od najdužeg ka najkraćem, pa je prvi palindrom ujedno i najduži. Prazan početak je palindrom, pa pretraga uvek nešto nađe.</p>`],
      ["Kako se proverava palindrom", `
        <p>Porede se prvo i poslednje slovo, pa drugo i pretposlednje, sve do sredine. Čim se jedan par razlikuje, provera staje. Detaljnije na stranici ${concept("palindrom", "Palindrom")}.</p>`],
      ["Zašto je često brza", `
        <p>U slučajnom tekstu se već prvi par razlikuje u 25 od 26 slučajeva. Svaki početak tada košta oko jednog poređenja, pa je ceo posao praktično linearan. I kad su <b>sva</b> slova ista je brza: prvi pokušaj, ceo tekst, odmah uspe.</p>`],
      ["Kada je spora", `
        <p>Najgori je tekst od samih slova a, sa jednim b odmah iza sredine. Svaki početak koji sadrži to b počinje i završava se dugim nizom istih slova, pa se razlika otkrije tek kad provera stigne do b. Takvih početaka je oko n / 2, i poređenja je ukupno oko n² / 8. Za 50.000 slova to je preko 300 miliona.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju. <b>Memorija, O(1)</b>, ne računajući rezultat.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-at", "split_at")} podeli deo na dve polovine, a <code>eq</code> poredi levu sa desnom pročitanom unazad. Kod neparne dužine desna ima slovo više, pa je potreban <code>take</code>: bez njega bi dužine bile različite i nijedan neparan palindrom ne bi prošao.</li>
        <li>Poredi se po bajtovima, jer zadatak daje samo engleska slova. Za tekst sa č, ć ili š bi obrtanje bajtova pokvarilo zapis.</li>
        <li><code>with_capacity</code> zauzme tačno potrebno mesto, pa se rezultat ne premešta dok raste.</li></ul>`],
    ],
    frames({ s }) {
      const n = s.length, f = [];
      let count = 0;
      f.push({ len: n, count, hl: ["let kept = (0..=bytes.len())"], say: `Počinje se od celog teksta, ${letters(n)}, i skraćuje se sa desne strane.` });
      for (let len = n; ; len--) {
        let bad = null, pairs = 0;
        for (let i = 0; i < len >> 1; i++) { count++; pairs++; if (s[i] !== s[len - 1 - i]) { bad = i; break; } }
        const ok = bad == null;
        f.push({ len, count, bad, ok, pairs, hl: ok ? ["left.iter().eq(right.iter().rev().take(left.len()))"] : [".find(|&len| is_palindrome(&bytes[..len]))"], say: ok
          ? `Prvih ${len}: ${code(s.slice(0, len))}. ${len < 2 ? "Jedno slovo je uvek palindrom." : pairs === 1 ? "Jedini par je jednak, pa je ovo palindrom." : `Svi parovi, njih ${pairs}, su jednaki, pa je ovo palindrom.`} Duži su već odbijeni, dakle ovo je najduži.`
          : `Prvih ${len}: ${bad ? `${bad === 1 ? "prvi par je jednak" : `${bad} ${plural(bad, "par je jednak", "para su jednaka", "parova je jednako")}`}, a onda ${code(s[bad])} i ${code(s[len - 1 - bad])} nisu. ${bad > 1 ? "To su poređenja bačena uzalud: sledeći početak kreće iz početka." : ""}` : `već prvo i poslednje slovo, ${code(s[0])} i ${code(s[len - 1])}, se razlikuju.`}` });
        if (!ok) continue;
        f.push({ len, count, ok, done: true, answer: result(s, len), hl: ["result.extend(bytes[kept..].iter().rev());"], say: `${n - len ? `Ostatak ${code(s.slice(len))} se dopisuje unazad ispred teksta` : "Ostatka nema, pa se ništa ne dopisuje"}: ${code(result(s, len))}. Poređenja je bilo ${count}.` });
        return f;
      }
    },
    draw(f, { s }) {
      const n = s.length, x = left(2 * n) + n * C, m = [label("sl", x, 92, f.bad == null && !f.ok ? "tekst s" : `prvih ${f.len}`)];
      m.push(...row("s", x, 104, s, (i) => {
        if (i >= f.len) return f.done ? "seen" : "dim";
        const p = Math.min(i, f.len - 1 - i);
        return f.ok ? "found" : f.bad == null ? "idle" : p < f.bad ? "seen" : p === f.bad ? "compare" : "idle";
      }));
      if (f.bad != null) m.push(mark.arc("pair", x + f.bad * C + S / 2, x + (f.len - 1 - f.bad) * C + S / 2, 70, { lift: 22, state: "compare" }));
      if (f.done) [...back(s.slice(f.len))].forEach((c, i, a) => m.push(mark.cell("a" + i, x - (a.length - i) * C, 104, S, S, c, { size: 17, state: "active" })));
      m.push(note("cnt", 190, `poređenja slova: ${f.count}`));
      if (f.done) m.push(answerText(f.answer));
      return m;
    },
  };

  // ---------- 2. kotrljajući heš ----------
  const BASE = 10, MOD = 101; // samo za sliku; u programu je modul 2⁶¹ − 1
  function hashes(s) {
    let f = 0, r = 0, p = 1, longest = 0;
    return [...s].map((c, i) => {
      const x = c.charCodeAt(0) - 96;
      f = (f * BASE + x) % MOD; r = (r + x * p) % MOD; p = (p * BASE) % MOD;
      if (f === r) longest = i + 1;
      return { f, r, longest };
    });
  }
  const hash = {
    id: "hes", tab: "2. Heš", name: "Kotrljajući heš", file: "rolling_hash", technique: ["Rolling hash"], title: "Početak i njegova slika u ogledalu kao dva broja", height: 320,
    time: "O(n²)", space: "O(1)",
    lead: "Umesto da se slova porede, svaki početak se sažme u dva broja: čitan unapred i čitan unazad. Oba se produže jednim računom po slovu. Jednaki brojevi znače verovatno palindrom, pa se na kraju proverava slovima.",
    pro: "Jedan prolaz i nekoliko brojeva, bez ijedne tabele; brzina ne zavisi od sadržaja teksta", con: "Bez provere nije siguran, a posle sudara nastavlja kao gruba sila",
    why: [["Prednost", "Jedino brzo rešenje koje pored rezultata ne pamti ništa."], ["Mana", "Složenost O(n) je samo očekivana, a ne zagarantovana."]],
    article: [
      ["Ideja", `
        <p>Tekst se čita kao broj: svako slovo je jedna cifra. Početak <code>aba</code> sa osnovom 10 i a = 1, b = 2 je 121. Unazad je opet 121, jer je palindrom. Za <code>ab</code> su to 12 i 21. Vidi ${concept("kotrljajuci-hes", "Kotrljajući heš")}.</p>`],
      ["Oba broja se lako produže", `
        <ul><li><b>Unapred:</b> novo slovo je poslednje, pa se stari broj pomnoži osnovom i slovo doda. Od 12 nastaje 121.</li>
        <li><b>Unazad:</b> novo slovo je prvo, pa se doda pomnoženo najvećim stepenom. Od 21 nastaje 1 · 100 + 21.</li></ul>
        <p>Brojevi bi brzo postali predugački, pa se pamti samo ostatak pri deljenju prostim brojem.</p>`],
      ["Sudar: jednaki brojevi, različit tekst", `
        <p>Ostataka ima konačno mnogo, a tekstova beskonačno. Zato dva različita teksta nekad imaju isti ostatak. Na slici je modul namerno mali, 101, da bi se to videlo: u početnom primeru se početak od 9 slova lažno prijavi. I osnova je loše izabrana, opet namerno: 10 · 10 pri deljenju sa 101 daje isti ostatak kao −1, pa se sudari množe. U programu je modul 2⁶¹ − 1, i slučajan sudar je gotovo nemoguć. Ali „gotovo“ nije dokaz, a ko zna osnovu i modul može da ga namesti.</p>`],
      ["Kako je rešenje ipak tačno", `
        <p>Greška ide samo na jednu stranu. Pravi palindrom <b>uvek</b> daje jednake brojeve, pa je najduži kandidat bar toliko dug koliko i najduži pravi. Duži od njega ne treba ni gledati, a on sam se proveri slovima:</p>
        <ul><li>ako jeste palindrom, on je najduži, i gotovo je;</li><li>ako nije, bio je sudar, i skraćuje se slovo po slovo, kao kod grube sile, dok provera ne uspe.</li></ul>
        <p>Bez provere bi rešenje skoro uvek radilo, i baš zato bi greška bila opasna: pojavila bi se jednom, na tuđem ulazu. Provera košta najviše n / 2 poređenja.</p>`],
      ["Složenost", `
        <p><b>Vreme, očekivano O(n):</b> jedan krug od po tri množenja na slovo, i jedna provera. <b>Najgori slučaj, O(n²):</b> ako se sudar desi na dugačkom početku, dalje radi gruba sila. Kad tekst šalje neko ko bi to namerno izazvao, osnova se bira nasumično pri svakom pokretanju. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Proizvod dva broja do 2⁶¹ ne staje u <code>u64</code>, pa se množi u <code>u128</code>.</li>
        <li>Ostatak pri deljenju sa 2⁶¹ − 1 se dobija bez deljenja: 2⁶¹ daje ostatak 1, pa se gornji bitovi samo saberu sa donjim. Sa običnim <code>%</code> nad <code>u128</code> je isto rešenje u okvirnoj probi bilo više od deset puta sporije.</li>
        <li><code>(0..=longest).rev().find(…)</code> je u istom redu i provera i skraćivanje. Bez sudara se izvrši samo jednom.</li></ul>`],
    ],
    frames({ s }) {
      const n = s.length, f = [], steps = hashes(s), longest = steps[n - 1].longest;
      const num = (t) => [...t].reduce((a, c) => a * BASE + c.charCodeAt(0) - 96, 0);
      f.push({ i: -1, longest: 0, hl: ["const BASE: u64 = 131;", "let (mut forward, mut backward, mut power) = (0, 0, 1);"], say: `Slovo postaje cifra: a je 1, b je 2, i tako dalje. Na slici je osnova ${BASE}, a pamti se ostatak pri deljenju sa ${MOD}. Brojevi su namerno mali; u programu je osnova 131, a modul 2⁶¹ − 1.` });
      let told = false, lied = false;
      steps.forEach((h, i) => {
        const same = h.f === h.r, t = s.slice(0, i + 1), sure = isPal(t);
        f.push({ i, ...h, same, hl: same ? ["if forward == backward {", "longest = i + 1;"] : ["forward = plus(times(forward, BASE), letter);", "backward = plus(backward, times(letter, power));"], say: i === 0 ? `Prvo slovo je isti broj sa obe strane, ${h.f}.`
          : `Prvih ${i + 1}: unapred ${num(t)}, ostatak ${h.f}; unazad ${num(back(t))}, ostatak ${h.r}. ${same ? (sure ? `Jednaki su, pa je kandidat ${letters(i + 1)}.` : lied ? "Opet isti ostatak za različite brojeve." : "Ostaci su jednaki, iako brojevi nisu. Program vidi samo ostatke, pa i ovo prijavljuje kao kandidata.") : told ? "Ostaci su različiti, pa sigurno nije palindrom." : "Različiti ostaci znače sigurno različit tekst, dakle nije palindrom."}` });
        if (!same) told = true;
        if (same && !sure) lied = true;
      });
      for (let len = longest; ; len--) {
        const t = s.slice(0, len), ok = isPal(t), h = steps[len - 1];
        f.push({ i: len - 1, ...h, check: true, ok, hl: ["let kept = (0..=longest)", ".find(|&len| is_palindrome(&bytes[..len]))"], say: len === longest ? (ok ? `Najduži kandidat, ${code(t)}, se proverava slovima, i jeste palindrom. Duži ne postoji, jer bi i njegovi ostaci bili jednaki.` : `Najduži kandidat, ${code(t)}, se proverava slovima. Nije palindrom: to je bio <b>sudar</b>. Bez ove provere bi rezultat bio pogrešan. Dalje se skraćuje slovo po slovo.`) : ok ? `Prvih ${len}: ${code(t)} jeste palindrom. Ništa duže nije propušteno, jer je svaka dužina od kandidata naniže proverena.` : `Prvih ${len}: ${code(t)} nije palindrom.` });
        if (!ok) continue;
        f.push({ i: len - 1, ...h, done: true, ok, answer: result(s, len), hl: ["result.extend(bytes[kept..].iter().rev());"], say: `Ostaje ${letters(len)}, a ispred ide ostatak unazad: ${code(result(s, len))}.${len < longest ? " Sa modulom iz programa se sudar praktično ne dešava, pa je dovoljna jedna provera." : ""}` });
        return f;
      }
    },
    draw(f, { s }) {
      const n = s.length, len = f.i + 1, x = left(n) - 20, m = [];
      const on = f.ok ? "found" : f.check ? "compare" : f.same ? "active" : "seen";
      m.push(label("sl", x, 24, "tekst s"), ...row("s", x, 34, s, (i) => (i < len ? on : "idle")));
      if (f.i >= 0 && !f.done) {
        const t = s.slice(0, len), u = back(t), bad = (i) => f.check && !f.ok && t[i] !== u[i];
        const state = (i) => (bad(i) ? "compare" : f.ok ? "found" : f.same ? "active" : "idle");
        m.push(label("fl", x, 104, "početak unapred"), ...row("f", x, 112, t, state), label("bl", x, 178, "početak unazad"), ...row("b", x, 186, u, state));
        m.push(mark.text("fn", x + n * C + 16, 135, `ostatak ${f.f}`, { size: 17, cls: "strong" }), mark.text("bn", x + n * C + 16, 209, `ostatak ${f.r}`, { size: 17, cls: "strong" }));
      }
      if (f.done) m.push(label("fl", W / 2, 140, "ostatak unazad, pa ceo tekst", { anchor: "middle" }), ...row("r", left(f.answer.length), 152, f.answer, (i) => (i < f.answer.length - n ? "active" : i < f.answer.length - n + len ? "found" : "seen")), answerText(f.answer));
      else m.push(note("lg", 262, f.check ? (f.ok ? "provera slovima: jeste palindrom" : "provera slovima: nije palindrom") : `najduži kandidat: ${f.longest}`));
      return m;
    },
  };

  // ---------- 3. Manacher ----------
  const manacher = {
    id: "manacher", tab: "3. Manacher", name: "Manacherov algoritam", file: "manacher", technique: ["Manacher's algorithm"], title: "Koja sredina doseže do prvog slova", height: 320,
    time: "O(n)", space: "O(n)",
    lead: "Svaki palindrom ima sredinu. Za svaku se odredi koliko daleko doseže, a traže se samo one čiji palindrom dodiruje početak teksta. Poslednja takva daje najduži početak.",
    pro: "Linearan u najgorem slučaju, a uz odgovor daje i sve ostale palindrome", con: "Računa dužine koje ovde nikom ne trebaju; na raznovrsnom tekstu sporiji od izabranog",
    why: [["Prednost", "Ako je već napisan za zadatak 5, ovde treba samo drugačije pročitati rezultat."], ["Mana", "Proširen tekst i tabela traže više memorije nego što pitanje zahteva."]],
    article: [
      ["Ideja", `
        <p>${concept("manacherov-algoritam", "Manacherov algoritam")} za svaku sredinu nađe poluprečnik najdužeg palindroma. Kako radi, korak po korak, pokazuje <a href="../leetcode_0005_longest_palindrome/index.html#manacher">zadatak 5</a>. Ovde je novo samo pitanje koje se na kraju postavi: ne koji je poluprečnik najveći, nego <b>koji doseže do početka</b>.</p>`],
      ["Kada palindrom dodiruje početak", `
        <p>U proširenom tekstu, sa razdvajačima, sredina na mestu i ima levo od sebe tačno i mesta. Ako je poluprečnik jednak i, palindrom ih pokriva sva, dakle počinje prvim slovom. Njegova dužina u polaznom tekstu je takođe i. Zato je najveće takvo i odmah i odgovor.</p>`],
      ["Dovoljna je polovina", `
        <p>Palindrom koji počinje prvim slovom i staje u tekst ima sredinu najdalje na polovini. Sredine iza toga se zato ne obilaze. Iz istog razloga u petlji nema provere desnog kraja: kad sredina nije iza polovine, leva strana se uvek potroši prva.</p>`],
      ["Ogledalo", `
        <p>Pamti se palindrom koji do sada seže najdalje udesno. Sredina i unutar njega ima levo od njegove sredine svoju sliku, čiji je poluprečnik poznat. On se prepiše, ali najviše do desnog kraja, jer se iza njega ništa ne zna. Odatle se nastavlja običnim poređenjem.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> svako uspešno poređenje pomera najdalji desni kraj, a on se nikad ne vraća. <b>Memorija, O(n):</b> prošireni tekst od 2n + 1 bajta i n + 1 poluprečnik.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Za prazan tekst je <code>t</code> samo <code>#</code>, a jedina sredina je mesto 0. Petlja <code>while</code> se ne izvrši, i odgovor je prazan.</li>
        <li><code>radius[i] = r</code> se upisuje pre nego što ogledalo počne da koristi to mesto, jer je slika uvek levo od trenutne sredine.</li></ul>`],
    ],
    frames({ s }) {
      const n = s.length, t = `#${[...s].join("#")}#`, rad = [], f = [];
      let center = 0, right = 0, kept = 0, told = false;
      f.push({ i: null, rad: [], kept, hl: ["let centers = s.len() + 1;"], say: `Između slova se stavi ${code("#")}, pa i paran palindrom dobije sredinu. Obilaze se samo mesta od 0 do ${n}: sredina iza polovine ne može da dosegne prvo slovo.` });
      for (let i = 0; i <= n; i++) {
        const known = i < right ? Math.min(rad[2 * center - i], right - i) : 0, image = i < right ? 2 * center - i : null;
        let r = known;
        while (r < i && t[i - r - 1] === t[i + r + 1]) r++;
        rad[i] = r;
        if (i + r > right) [center, right] = [i, i + r];
        const hit = r === i;
        if (hit) kept = r;
        const start = i - r - 1 >= 0 ? `${code(t[i - r - 1])} i ${code(t[i + r + 1])}` : "";
        f.push({ i, r, image, hit, kept, rad: [...rad], hl: hit ? ["if r == i {", "kept = r;"] : image != null ? ["radius[2 * center - i].min(right - i)"] : ["while r < i && t[i - r - 1] == t[i + r + 1] {"], say: `Sredina ${i}${t[i] === "#" ? ", između slova" : `, slovo ${code(t[i])}`}. ${image != null ? `Slika u ogledalu je mesto ${image}, pa je bar ${known} već poznato. ` : ""}${hit ? (i === 0 ? "Levo nema ničega, pa je to prazan početak." : `Poluprečnik je ${r}, koliko ima i mesta levo. Palindrom ${code(s.slice(0, r))} <b>dodiruje početak</b>.`) : `Poluprečnik je ${r}, jer su ${start} različiti.${told ? "" : " Do prvog slova se nije stiglo, pa ova sredina ne dolazi u obzir."}`}` });
        if (!hit) told = true;
      }
      f.push({ i: kept, r: kept, kept, hit: true, done: true, rad: [...rad], answer: result(s, kept), hl: ["let mut result = Vec::with_capacity(2 * s.len() - kept);"], say: `Poslednja sredina koja dodiruje početak je ${kept}, pa ostaje ${letters(kept)}. Ispred ide ostatak unazad: ${code(result(s, kept))}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, t = `#${[...s].join("#")}#`, step = 35, w = 31, x = (W - t.length * step) / 2, m = [];
      const cell = (key, i, y, v, state, size = 16) => mark.cell(key + i, x + i * step, y, w, w, v, { size, state });
      m.push(label("tl", x, 28, "prošireni tekst"), ...[...t].map((c, i) => cell("t", i, 40, c, f.i == null ? (i <= n ? "idle" : "dim") : i === f.i ? "active" : Math.abs(i - f.i) <= f.r ? (f.hit ? "found" : "seen") : i <= n ? "idle" : "dim")));
      m.push(label("rl", x, 104, "poluprečnik; popunjeno je ono što dodiruje početak"), ...Array.from({ length: n + 1 }, (_, i) => cell("r", i, 114, f.rad[i] ?? "", i === f.image ? "compare" : i === f.i && !f.done ? "active" : f.rad[i] != null && f.rad[i] === i ? "found" : f.rad[i] != null ? "seen" : "idle")));
      m.push(...Array.from({ length: n + 1 }, (_, i) => label("i" + i, x + i * step + w / 2, 164, i, { anchor: "middle", size: 12 })));
      if (f.done) m.push(...row("a", left(f.answer.length), 200, f.answer, (i) => (i < f.answer.length - n ? "active" : i < f.answer.length - n + f.kept ? "found" : "seen")), answerText(f.answer));
      else m.push(note("k", 220, `najduži početak do sada: ${f.kept}`));
      return m;
    },
  };

  // ---------- 4. KMP ----------
  const kmp = {
    id: "kmp", tab: "4. KMP", name: "Knut-Moris-Prat", file: "kmp", best: true, technique: ["Knuth-Morris-Pratt"], title: "Obrnut tekst se završava onim čime s počinje", height: 320,
    time: "O(n)", space: "O(n)",
    lead: "Palindrom na početku teksta s stoji, neizmenjen, i na kraju obrnutog s. Zato je dovoljno čitati obrnut tekst i pratiti koliko se njegov kraj poklapa sa početkom teksta s. Baš to broji KMP.",
    pro: "Linearno i u najgorem slučaju, a na dužem tekstu u merenju brže i od heša i od Manachera", con: "Traži tabelu od n brojeva, i poznavanje KMP-a",
    why: [["Zašto je izabrano", "Najbolja zagarantovana složenost, a na dužem tekstu je među takvim rešenjima u merenju najbrže."], ["Kada ne", "Za kratak ili raznovrstan tekst je gruba sila jednostavnija i nešto brža."]],
    article: [
      ["Ideja", `
        <p>Neka je P početak teksta s koji je palindrom. Kad se ceo s obrne, P ode na kraj. Ali P unazad je opet P. Zato se u obrnutom tekstu na kraju nalazi baš ono čime s počinje.</p>
        <p>Važi i obrnuto: ako se početak od k slova poklapa sa poslednjih k slova obrnutog teksta, tih k slova se isto čita s obe strane. Traži se, dakle, <b>najduži kraj obrnutog s koji je početak teksta s</b>.</p>`],
      ["Zašto baš KMP", `
        <p>${concept("kmp", "KMP")} čita tekst slovo po slovo i posle svakog zna najduži početak tražene reči kojim se pročitano završava. Kod <a href="../leetcode_0028_first_occurrence/index.html#kmp">obične pretrage</a> se čeka da taj broj dostigne dužinu reči. Ovde se samo pročita vrednost <b>posle poslednjeg slova</b>.</p>`],
      ["Tabela granica", `
        <p>Kad sledeće slovo ne odgovara, ne počinje se od nule. Pročitano se završava sa <code>kept</code> slova teksta s, i pitanje je koji kraći početak i dalje stoji na kraju. To zavisi samo od s: broj u tabeli <code>border</code> je najduži deo koji je i početak i kraj prvih <code>kept</code> slova. Na slici su ti brojevi ispod slova.</p>
        <p>Nijedan početak se tako ne preskoči: uvek se proba <b>sledeći najduži</b>.</p>`],
      ["Poznatiji zapis: s + # + obrnuto s", `
        <p>Isto rešenje se često piše tako što se tekstovi spoje, pa se napravi jedna tabela za ceo spoj. Poslednji broj u njoj je odgovor. Tu je <b>razdvajač</b> obavezan, i mora da bude znak kog u tekstu nema. Bez njega granica sme da pređe preko spoja:</p>
        <table><thead><tr><th>spoj za s = aa</th><th>tabela</th><th>odgovor</th></tr></thead><tbody>
        <tr><td><code>aaaa</code></td><td>0 1 2 3</td><td>3, više nego što s ima slova</td></tr>
        <tr><td><code>aa#aa</code></td><td>0 1 0 1 2</td><td>2, tačno</td></tr></tbody></table>
        <p>Ovde se tekstovi ne spajaju, pa razdvajač ne treba: obrnut tekst ima tačno n slova, i <code>kept</code> može da stigne do n tek na poslednjem. Uštede se i kopija i tabela za drugu polovinu spoja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svako slovo poveća broj poklopljenih najviše za jedan, a svaki povratak kroz tabelu ga smanji bar za jedan. Smanjenja zato ima najviše koliko i slova. Isto važi i za pravljenje tabele. Za 50.000 slova je to najviše oko 200.000 poređenja, prema preko 300 miliona kod grube sile. <b>Memorija, O(n)</b>, za tabelu.</p>`],
      ["Zamke i detalji u Rustu", `
        <ul><li><b>Pretraga bi stala na prvom pogotku.</b> Ovde se čita do kraja, jer je važno samo poslednje stanje.</li>
        <li><b>Provera <code>len == 0</code> mora pre čitanja tabele</b>, inače bi <code>len - 1</code> otišlo ispod nule.</li>
        <li>Oba čitanja, za tabelu i za obrnut tekst, rade isti korak. Zato je on jedna funkcija, <code>step</code>.</li>
        <li>U petlji se slovo poredi samo jednom po krugu. Uobičajen zapis, <code>while</code> pa <code>if</code>, na uspehu poredi dvaput, i u okvirnoj probi je na istim slovima bio više od dva puta sporiji.</li>
        <li><code>word.iter().rev()</code> čita tekst unazad bez pravljenja obrnute kopije.</li>
        <li>${concept("from-utf8", "String::from_utf8")} preuzme bajtove bez kopiranja i samo ih pregleda. Brže je od slaganja teksta slovo po slovo.</li></ul>`],
    ],
    frames({ s }) {
      const n = s.length, u = back(s), b = bordersOf(s), f = [], kept = keptOf(s);
      f.push({ phase: 0, i: n - 1, at: n - kept, len: kept, subs: 0, hl: ["let word = s.as_bytes();"], say: `Gore je s unazad, a dole s. Palindrom sa početka, ${code(s.slice(0, kept))}, stoji i na <b>kraju</b> gornjeg reda, neizmenjen. Koliko je dug, program još ne zna. Zna se samo šta treba naći: najduži kraj gornjeg reda koji je početak donjeg.` });
      if (n > 1) f.push({ phase: 1, i: 0, at: n, len: 0, subs: 1, hl: ["border.push(0);"], say: `Prvo tabela, samo iz teksta s. Za svaki njegov početak: koliko slova mu je isto na početku i na kraju? Za jedno slovo je 0, jer se ceo deo ne računa.` });
      for (let i = 1, len = 0; i < n; i++) {
        const chain = [];
        while (len && s[i] !== s[len]) { chain.push(len); len = b[len - 1]; }
        const ok = s[i] === s[len];
        if (ok) len++;
        f.push({ phase: 1, i, at: ok ? i + 1 - len : n, len, miss: !ok, subs: i + 1, hl: chain.length ? ["len = border[len - 1];", "border.push(len);"] : ["len = step(word, &border, len, letter);", "border.push(len);"], say: `${chain.length ? `Slovo ${code(s[i])} ne produžava ${chain[0]}${chain.length > 1 ? `, ni ${chain.slice(1).join(", ni ")}` : ""}. ` : ""}${len ? `Deo ${code(s.slice(0, i + 1))} počinje i završava se sa ${code(s.slice(0, len))}, pa se upisuje ${len}.` : `Deo ${code(s.slice(0, i + 1))} nema ništa isto na početku i kraju: 0.`}` });
      }
      f.push({ phase: 2, i: -1, at: 0, len: 0, subs: n, hl: ["let mut kept = 0;"], say: `${n > 1 ? "Tabela je gotova. " : ""}Sada se čita obrnut tekst, sleva nadesno. Donji red klizi tako da njegov početak stalno stoji ispod kraja pročitanog.` });
      let k = 0, told = false;
      for (let i = 0; i < n; i++) {
        while (k && u[i] !== s[k]) {
          const next = b[k - 1];
          f.push({ phase: 2, i, at: i - k, len: k, bad: true, use: k - 1, subs: n, hl: ["len = border[len - 1];"], say: `Stiže ${code(u[i])}, a posle ${code(s.slice(0, k))} u tekstu s ide ${code(s[k])}. ${told ? "" : "Pročitano nije propalo. "}Ispod poslednjeg poklopljenog slova piše ${next}: ${next ? `kraj od ${next} slova, ${code(s.slice(0, next))}, je i dalje početak, pa s klizne za ${k - next}` : "nijedan kraći početak ne odgovara"}.` });
          told = true; k = next;
        }
        const ok = u[i] === s[k];
        if (ok) k++;
        f.push({ phase: 2, i, at: i + 1 - k, len: k, miss: !ok, subs: n, hl: ok ? ["kept = step(word, &border, kept, letter);", "return len + 1;"] : ["return 0;"], say: ok ? `Slovo ${code(u[i])} odgovara. Pročitano se završava sa ${k} ${plural(k, "slovom", "slova", "slova")} sa početka: ${code(s.slice(0, k))}.` : `Slovo ${code(u[i])} nije ni prvo slovo teksta s, pa je poklopljeno 0.` });
      }
      f.push({ phase: 3, i: n - 1, at: n - k, len: k, subs: 0, answer: result(s, k), hl: ["result.extend(word[kept..].iter().rev());", "result.extend(word);"], say: `Gornji red je pročitan, a na kraju je poklopljeno ${letters(k)}. Slika je već odgovor: ${n - k ? `ono što gore viri levo, ${code(u.slice(0, n - k))}, je tačno ostatak unazad, a za njim stoji ceo s` : "ništa ne viri levo, pa se ništa ne dopisuje"}. Rezultat je ${code(result(s, k))}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, top = f.phase === 1 ? s : back(s), x = left(2 * n), m = [];
      const over = (i) => i >= f.at && i <= f.i && i - f.at < f.len;
      m.push(label("tl", x, 50, f.phase === 1 ? "pravljenje tabele: tekst s" : "obrnut s"));
      m.push(...row(f.phase === 1 ? "w" : "u", x, 62, top, (i) => (f.phase === 3 ? (i < f.at ? "active" : "found") : over(i) ? "found" : i === f.i && f.phase ? "compare" : i < f.i || f.phase === 0 ? "dim" : "idle"), (i) => (f.phase === 1 && i < f.subs ? { sub: String(bordersOf(s)[i]) } : {})));
      const y = f.phase === 1 ? 150 : 104;
      const shift = f.phase === 1 && !f.len ? null : f.at;
      if (shift != null) {
        m.push(label("bl", x + shift * C, y + (f.phase === 1 ? 50 : 76), f.phase === 1 ? "isti tekst, pomeren" : f.phase === 2 ? "s, sa tabelom" : "s"));
        m.push(...row("s", x + shift * C, y, s, (j) => (f.phase === 3 ? (j < f.len ? "found" : "seen") : j < f.len ? "found" : f.bad && j === f.len ? "compare" : "idle"), (j) => (f.phase === 2 ? { sub: String(bordersOf(s)[j]) } : {})));
      }
      if (f.phase === 1) m.push(note("t", 250, `najduže isto na početku i kraju: ${f.len}`));
      if (f.phase === 2) m.push(note("t", 250, f.bad ? `${f.len} → ${bordersOf(s)[f.len - 1]}` : `poklopljeno: ${f.len}`));
      if (f.answer != null) m.push(note("t", 250, `ostaje ${f.len}, dopisuje se ${n - f.len}`), answerText(f.answer));
      return m;
    },
  };

  LC.start({
    strict: true,
    number: 214, title: "Shortest Palindrome", difficulty: "Teško", url: "https://leetcode.com/problems/shortest-palindrome/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: tekst se u programima ne dopunjava do palindroma, a KMP, koji ga rešava, za običnu pretragu teksta menja gotova funkcija",
      summary: "Najkraći palindrom koji nastaje kad se ispred teksta dopišu slova.",
      topics: ["Palindrome", "Strings"],
      techniques: ["Brute force", "Knuth-Morris-Pratt", "Rolling hash", "Manacher's algorithm"],
      structures: ["String", "Vec"],
      rust: ["as_bytes", "extend", "Slice", "rev", "split_at", "String::from_utf8", "take", "with_capacity"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 14 }],
      presets: [
        { label: "Duži palindrom nije na početku", values: { s: "ababaabac" } },
        { label: "LeetCode 1", values: { s: "aacecaaa" } },
        { label: "LeetCode 2", values: { s: "abcd" } },
        { label: "Najgore za grubu silu", values: { s: "aaaaabaaa" } },
        { label: "Paran početak", values: { s: "abbacd" } },
        { label: "Palindrom na kraju", values: { s: "abb" } },
        { label: "Već je palindrom", values: { s: "olimilo" } },
        { label: "Jedno slovo", values: { s: "a" } },
      ],
      parse(v) {
        const s = v.s.trim().toLowerCase();
        if (!/^[a-z]{1,10}$/.test(s)) throw new Error("s: za prikaz treba od 1 do 10 engleskih slova, bez razmaka.");
        return { s };
      },
      random(rnd) { const r = (k) => Math.floor(rnd() * k), abc = "abcz".slice(0, 1 + r(4)); return { s: Array.from({ length: 1 + r(10) }, () => abc[r(abc.length)]).join("") }; },
      /** Nezavisno od scena: dopisuje se 0, 1, 2... slova, dok ne nastane palindrom. */
      valid({ s }, ans) {
        for (let k = 0; ; k++) {
          const t = [...s].slice(s.length - k).reverse().join("") + s;
          if ([...t].every((c, i) => c === t[t.length - 1 - i])) return ans === t;
        }
      },
    },
    scenes: [task, brute, hash, manacher, kmp],
    compare: {
      nLabel: "dužina teksta",
      race: [10, 100, 1000, 10000, 50000],
      layouts: [["middle", "ista slova, jedno drugačije iza sredine"], ["random", "slučajna slova od a do z"], ["same", "sva slova ista"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Najduži tekst je 50.000 slova, koliko zadatak dozvoljava. Pravljenje ulaza i oslobađanje memorije se ne mere, a pravljenje rezultata se meri, i jednako je za sva rešenja.",
      verdictTitle: "Izabrano: Knut-Moris-Prat",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 50000, r = at("random", N), w = at("middle", N), s = at("same", N), names = { brute_force: "gruba sila", rolling_hash: "heš", manacher: "Manacher" }, kinds = { middle: "jedno drugačije slovo", random: "slučajna slova", same: "sva slova ista" };
        const loses = Object.keys(kinds).flatMap((l) => { const b = at(l, N); return Object.keys(names).filter((k) => b[k] < b.kmp).map((k) => `${names[k]}, ${kinds[l]}: ${t(b[k])} prema ${t(b.kmp)}`); });
        return `<p>Linearno u najgorem slučaju, i bez ijedne pretpostavke o tekstu. Najduži dozvoljen ulaz, 50.000 slova, reši za ${t(Math.min(r.kmp, s.kmp, w.kmp))} do ${t(Math.max(r.kmp, s.kmp, w.kmp))}, zavisno od sadržaja.</p>
        <ul><li><b>Zašto ne gruba sila:</b> na slučajnom tekstu joj treba ${t(r.brute_force)}, prema ${t(r.kmp)}, dakle nema velike razlike. Ali kad su skoro sva slova ista traje ${t(w.brute_force)}, ${x(w.brute_force, w.kmp)} puta više od izabranog.</li>
        <li><b>Zašto ne heš:</b> za slučajan tekst traje ${t(r.rolling_hash)}, ${x(r.rolling_hash, r.kmp)} puta više, a njegova linearna složenost je samo očekivana. Prednost mu je što ne pravi nikakvu tabelu.</li>
        <li><b>Zašto ne Manacher:</b> ista složenost. Za slučajan tekst traje ${t(r.manacher)}, ${x(r.manacher, r.kmp)} puta više, jer najpre pravi dvostruko duži tekst.</li>
        <li><b>Gde izabrano gubi, za 50.000 slova:</b> ${loses.length ? `${loses.join("; ")}. Gruba sila je na istim slovima brza jer joj već prvi pokušaj uspe.` : "nigde."}</li></ul>`;
      },
      article: [
        ["Isto pitanje, četiri odgovora", `
          <table><thead><tr><th>rešenje</th><th>kako zna da je početak palindrom</th><th>najgori slučaj</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>poredi slova, svaki put iz početka</td><td>O(n²)</td><td>ništa</td></tr>
          <tr><td>heš</td><td>poredi dva broja, pa proveri pobednika</td><td>O(n) očekivano</td><td>ništa</td></tr>
          <tr><td>Manacher</td><td>poluprečnik doseže do početka</td><td>O(n)</td><td>prošireni tekst i tabela</td></tr>
          <tr><td>KMP</td><td>početak je i kraj obrnutog teksta</td><td>O(n)</td><td>tabela</td></tr></tbody></table>`],
        ["Kada je gruba sila dovoljna", `
          <p>Skoro uvek, ako je tekst pisao čovek. Reči i rečenice nemaju duge nizove istih slova, i provera staje posle jednog ili dva para. Ali kad tekst stiže spolja, neko može namerno da pošalje najgori. Tada razlika između linearnog i kvadratnog nije teorijska: vidi se golim okom.</p>`],
        ["Veza sa zadacima 5 i 28", `
          <ul><li><a href="../leetcode_0005_longest_palindrome/index.html#manacher">Zadatak 5</a> traži najduži palindrom bilo gde, i tamo su potrebne sve sredine. Ovde je prvo slovo obavezno, pa je pitanje uže i KMP postaje dovoljan.</li>
          <li><a href="../leetcode_0028_first_occurrence/index.html#kmp">Zadatak 28</a> koristi istu tabelu da nađe celu reč. Ovde se cela reč traži u tekstu iste dužine, i gotovo nikad se ne nađe. Koristi se ono što bi pretraga bacila: koliko se poklopilo na samom kraju.</li></ul>`],
        ["Gde se isti račun sreće", `
          <p>Pitanje „koliko se kraj jednog niza poklapa sa početkom drugog“ postoji i van palindroma. Dva izvoda iz istog dnevnika koja se delimično preklapaju spajaju se bez ponavljanja tek kad se nađe najduži takav deo. Račun je isti kao ovde: tabela za drugi, pa čitanje prvog, i gleda se stanje posle poslednjeg reda.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Spojen tekst s + # + obrnuto s.</b> Isti KMP u poznatijem zapisu, sa dvostruko dužom tabelom. Objašnjen je u sceni.</li>
          <li><b>Dva pokazivača i rekurzija.</b> Jedan prolaz zdesna nalevo poredi slova sa početkom i broji pogotke. Početak te dužine sigurno sadrži traženi palindrom, pa se isto ponovi nad njim. Kratak je i obično brz, ali u najgorem slučaju opet kvadratan: svaki prolaz može da skine samo po nekoliko slova.</li>
          <li><b>Širenje iz svake sredine.</b> Gruba sila iz drugog ugla, isto O(n²).</li>
          <li><b>Poređenje sa obrnutom kopijom.</b> <code>s.starts_with(&amp;reversed[k..])</code> za k = 0, 1, 2... Ista gruba sila, uz celu kopiju teksta.</li></ul>`],
      ],
    },
  });
})();
