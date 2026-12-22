// Restore IP Addresses: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const digitsOf = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const addresses = (n) => `${n} ${plural(n, "adresa", "adrese", "adresa")}`;
  const splits = (n) => `${n} ${plural(n, "podela", "podele", "podela")}`;
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  /** Zašto deo nije ispravan; prazan tekst ako jeste. */
  const fault = (p) => (p.length > 1 && p[0] === "0" ? "suvišna nula na početku" : p.length > 3 || +p > 255 ? "veće od 255" : "");
  const list = (a) => (a.length > 4 ? `${a.slice(0, 4).map(code).join(", ")} i još ${a.length - 4}` : a.map(code).join(", "));
  const finish = (out) => (out.length ? `${out.length === 1 ? "Nađena je" : "Nađeno je"} ${addresses(out.length)}: ${list(out)}.` : "Nije nađena nijedna adresa, pa je odgovor prazan spisak.");

  /**
   * Za duže ulaze kadrova ima previše. Ostaju prvih `head`, oni sa nađenom adresom i poslednji, a sledeći
   * prikazani kaže koliko ih je preskočeno.
   */
  function squeeze(f, max = 36, head = 14) {
    if (f.length <= max) return f;
    const out = [];
    let skipped = 0;
    f.forEach((x, i) => {
      if (i >= head && i < f.length - 1 && !x.hit) { skipped++; return; }
      out.push(skipped ? { ...x, say: `<i>Preskočeno sličnih koraka: ${skipped}.</i> ${x.say}` } : x);
      skipped = 0;
    });
    return out;
  }

  // ---------- zajedničko crtanje ----------
  const counter = (t) => mark.text("count", 24, 32, t, { cls: "label", size: 15 });
  const label = (key, y, t, x = 24) => mark.text("l" + key, x, y, t, { cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", 24, y, t, { cls: "strong", size: 16 })] : []);
  /** Cifre u redu, uz levu ivicu kao i sve ostalo, da se i na telefonu vidi početak; između njih tačke. `parts` su već odsečeni delovi redom: [tekst, stanje]. Ostatak je običan. */
  function digits(s, parts, y, rest = "idle") {
    const n = s.length, step = Math.min(56, 700 / n), cw = step - 12, m = [], left = 24;
    let at = 0;
    const put = (i, state) => m.push(mark.cell("d" + i, left + i * step, y, cw, 42, s[i], { size: cw < 28 ? 15 : 19, state }));
    parts.forEach(([p, state], k) => {
      for (let j = 0; j < p.length; j++) put(at + j, state);
      at += p.length;
      if (k < 3 && at < n) m.push(mark.text("dot" + k, left + at * step - 6, y + 38, ".", { anchor: "middle", cls: "strong", size: 30 }));
    });
    for (; at < n; at++) put(at, rest);
    return m;
  }
  /** Spisak nađenih adresa u četiri stupca. */
  const foundList = (out, y, now) => [label("f", y, `nađeno: ${out.length}`), ...out.map((a, i) => mark.text("f" + a, 24 + (i % 4) * 182, y + 26 + Math.floor(i / 4) * 22, a, { cls: a === now ? "strong" : "label", size: 15 }))];
  /** Sve podele na četiri dela dužine od jedan do tri, proverene; nezavisno od scena. */
  function solve(s) {
    const out = [];
    for (let code = 0; code < 81; code++) {
      const len = [27, 9, 3, 1].map((p) => 1 + (Math.floor(code / p) % 3));
      if (sum(len) !== s.length) continue;
      let at = 0;
      const parts = len.map((k) => s.slice(at, (at += k)));
      if (parts.every((p) => String(Number(p)) === p && Number(p) < 256)) out.push(parts.join("."));
    }
    return out;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 320, fromLeft: true,
    lead: "Dat je niz cifara iz kog su ispale tačke. Nađi sve IP adrese koje su mogle da stoje tu. Adresa ima četiri broja od 0 do 255, odvojena tačkama.",
    frames({ s }) {
      const out = solve(s), f = [], n = s.length;
      f.push({ parts: [], out: [], say: `Cifre su ${code(s)}. Treba staviti tačno tri tačke. Redosled cifara se ne menja, i svaka mora da se iskoristi.` });
      if (n >= 4) {
        const naive = [s.slice(0, 1), s.slice(1, 2), s.slice(2, 3), s.slice(3)], bad = naive.map(fault);
        const i = bad.findIndex(Boolean);
        f.push({ parts: naive.map((p, j) => [p, bad[j] ? "compare" : "seen"]), out: [], text: i < 0 ? "sva četiri dela su ispravna" : `${naive[i]}: ${bad[i]}`, say: i < 0 ? `Jedna mogućnost je ${code(naive.join("."))}. Svaki deo je broj od 0 do 255, pa je to ispravna adresa.` : `Pokušaj: tačka iza svake od prve tri cifre. Dobije se ${code(naive.join("."))}, ali ${code(naive[i])} nije dozvoljeno: ${bad[i]}.` });
      }
      const zero = s.match(/0\d/);
      if (zero && n >= 4 && n <= 12) f.push({ parts: [], out: [], text: `${zero[0]}: suvišna nula na početku`, say: `Nula sme da bude deo samo ako je sama. Zato deo ne može da bude ${code(zero[0])}, iako je kao broj u redu. Ovo je najčešća greška u ovom zadatku.` });
      out.slice(0, 5).forEach((a, i) => f.push({ parts: a.split(".").map((p) => [p, "found"]), out: out.slice(0, i + 1), now: a, say: i === 0 ? `${code(a)} je ispravno: sva četiri dela su između 0 i 255, i nijedan nema suvišnu nulu.` : `Ispravno je i ${code(a)}.` }));
      f.push({ parts: [], out, done: true, answer: out, say: n < 4 ? `${digitsOf(n)} ne može da se podeli na četiri dela, jer bar jedan ostane prazan. Odgovor je prazan spisak.` : n > 12 ? `Četiri dela od najviše tri cifre primaju najviše 12 cifara, a ovde ih je ${n}. Odgovor je prazan spisak.` : `${finish(out)} Redosled u odgovoru nije važan.` });
      return f;
    },
    draw: (f, { s }) => [counter(digitsOf(s.length)), ...digits(s, f.parts, 60), ...formula(142, f.text), ...foundList(f.out, 182, f.now)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Neko je prepisao adresu ${code("255.255.11.135")} i zaboravio tačke. Ostalo je ${code("25525511135")}. Tačke mogu da se vrate na više načina, i traže se svi koji daju ispravnu adresu.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>"25525511135"  ->  255.255.11.135, 255.255.111.35
"0000"         ->  0.0.0.0
"101023"       ->  1.0.10.23, 1.0.102.3, 10.1.0.23,
                   10.10.2.3, 101.0.2.3</pre>`],
      ["Šta je ispravan deo", `
        <ul><li>Ceo broj od 0 do 255. Zato ima najviše tri cifre.</li>
        <li>Bez suvišne nule na početku: ${code("0")} je u redu, a ${code("01")}, ${code("00")} i ${code("010")} nisu.</li>
        <li>Nije prazan.</li></ul>
        <p>Nula na početku nije zabranjena bez razloga. Neki programi broj sa vodećom nulom čitaju u osnovi osam, pa bi ${code("010")} bilo osam, a ne deset.</p>`],
      ["Dve granice koje mnogo znače", `
        <p>Četiri dela imaju bar po jednu, a najviše po tri cifre. Dakle, ulaz kraći od 4 ili duži od 12 cifara nema nijednu adresu. Zadatak dozvoljava do 20 cifara, pa ovakvi ulazi sigurno postoje među testovima.</p>
        <p>Ista misao važi i usred posla. Ako su dva dela izabrana, a ostalo je 7 cifara, dalje nema rešenja: dva dela primaju najviše šest.</p>`],
      ["Koliko podela uopšte postoji", `
        <p>Svaki deo ima dužinu 1, 2 ili 3, pa je različitih nizova dužina najviše 3⁴ = 81. Za zadatu ukupnu dužinu ih je još manje. Najviše ih je za osam cifara, 19. Zato se ovde i pored velikog broja tekstova traži vrlo malo.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 20 znakova, i svi su cifre.</li>
        <li>Adrese mogu da se vrate bilo kojim redom.</li>
        <li>Iste dve adrese ne mogu da nastanu od različitih podela, jer svaka tačka stoji na drugom mestu. Duplikate zato ne treba uklanjati.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Sva mesta za tri tačke", height: 320, fromLeft: true,
    time: "O(n³)", space: "O(1)",
    lead: "Tri petlje postavljaju tri tačke na sva moguća mesta. Za svaku podelu se provere sva četiri dela.",
    pro: "Nema šta da se pogreši: svaka podela se zaista pogleda", con: "Gleda i podele u kojima neki deo ima deset cifara",
    why: [["Prednost", "Kratko je, i ne zahteva nikakvo razmišljanje o dužinama."], ["Mana", "Za 20 cifara proveri 969 podela, a ispravne nema nijedne."]],
    frames({ s }) {
      const n = s.length, f = [], out = [];
      let tried = 0;
      const snap = (o) => f.push({ tried, out: [...out], parts: [], ...o });
      snap({ hl: ["for i in 1..n {"], say: n < 4 ? `Za tri tačke između ${n} ${plural(n, "cifre", "cifre", "cifara")} nema dovoljno mesta, pa se unutrašnja petlja neće izvršiti nijednom.` : `Tačka može da stoji iza svake cifre osim poslednje, pa je mesta ${n - 1}. Biraju se tri, a to je ${splits(((n - 1) * (n - 2) * (n - 3)) / 6)}.` });
      for (let i = 1; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = [s.slice(0, i), s.slice(i, j), s.slice(j, k), s.slice(k)], bad = p.findIndex((x) => fault(x)), ok = bad < 0;
        tried++;
        if (ok) out.push(p.join("."));
        snap({ hit: ok, now: ok ? p.join(".") : null, parts: p.map((x, at) => [x, ok ? "found" : at === bad ? "compare" : at < bad ? "seen" : "idle"]), text: ok ? "sva četiri dela su ispravna" : `${p[bad]}: ${fault(p[bad])}`, hl: ok ? ["found.push(parts.join(\".\"));"] : ["if parts.iter().all(|part| valid(part)) {"], say: ok ? `${code(p.join("."))} je ispravno i ulazi u odgovor.` : `${code(p.join("."))} otpada: ${code(p[bad])} je ${fault(p[bad]) === "veće od 255" ? "veće od 255" : "broj sa suvišnom nulom"}.${tried === 1 ? " Delovi iza toga se i ne gledaju, jer <code>all</code> staje na prvom neispravnom." : ""}` });
      }
      snap({ done: true, answer: out, hl: ["let mut found = Vec::new();"], say: `Petlje su gotove, i provereno je ${splits(tried)}. ${finish(out)}` });
      return squeeze(f);
    },
    draw: (f, { s }) => [counter(`provereno podela: ${f.tried}`), ...digits(s, f.parts, 60), ...formula(142, f.text), ...foundList(f.out, 182, f.now)],
    article: [
      ["Ideja", `
        <p>Adresa je određena mestima tri tačke. Dakle, dovoljno je isprobati sva tri mesta, u rastućem redu, i za svaku podelu pitati da li je ispravna. To je ${concept("gruba-sila", "gruba sila")} u najčistijem obliku, a izbor tri mesta od n − 1 je ${concept("kombinacije", "kombinacija")} bez ponavljanja.</p>`],
      ["Zašto je tačno", `
        <p>Petlje prolaze kroz sve trojke i &lt; j &lt; k, svaku tačno jednom. Svaka adresa ima baš jednu takvu trojku. Zato nijedna ne može da se preskoči, niti da se pojavi dvaput.</p>`],
      ["Provera jednog dela", `
        <p>Broj od 0 do 255 je tačno ono što staje u ${code("u8")}. Zato je dovoljno ${code("part.parse::&lt;u8&gt;().is_ok()")}, i broj 255 se u kodu nigde ne pominje. Kad je deo veći, ${concept("parse", "parse")} vrati grešku, umesto da prekorači.</p>
        <p>Vodeću nulu ${code("parse")} ne smatra greškom: ${code('"010".parse::&lt;u8&gt;()')} je 10. Zato je potrebna posebna provera.</p>`],
      ["Gde se gubi vreme", `
        <p>Za 12 cifara postoji 165 podela, a dužine su dobre samo u jednoj: 3, 3, 3, 3. U svim ostalima je neki deo duži od tri cifre, i to se znalo pre nego što je podela napravljena. Ostala rešenja koriste baš to.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³).</b> Podela je (n − 1)(n − 2)(n − 3) / 6. Za 20 cifara to je 969. Provera jednog dela je kratka i kad je deo dugačak, jer ${code("parse")} stane čim broj preraste ${code("u8")}.</p>
        <p><b>Memorija, O(1),</b> ne računajući odgovor. Delovi su isečci ulaza, pa se ništa ne kopira dok se ne nađe ispravna adresa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&amp;s[i..j]")} seče tekst po bajtovima. Cifra je tačno jedan bajt, pa rez nikad ne upadne u sredinu znaka.</li>
        <li>${code("parts.join(\".\")")} radi na nizu od četiri isečka i pravi jedan ${code("String")}. Vidi ${concept("join-i-concat", "join i concat")}.</li>
        <li>${code("for k in j + 1..n")} za j = n − 1 daje prazan opseg, pa kratak ulaz ne treba posebno proveravati.</li></ul>`],
    ],
  };

  // ---------- 2. deo po deo ----------
  const parts = {
    id: "deo_po_deo", tab: "2. Deo po deo", name: "Deo po deo", file: "part_by_part", title: "Sve započete adrese odjednom", height: 350, fromLeft: true,
    time: "O(1)", space: "O(1)",
    lead: "Prvo se nađu svi mogući prvi delovi. Zatim se svakoj započetoj adresi doda svaki mogući drugi deo, pa treći i četvrti. Posle četiri kruga ostaju samo gotove adrese.",
    pro: "Bez rekurzije, i posle svakog kruga se vidi ceo spisak", con: "Za svaku započetu adresu pravi novi tekst, pa i za one koje propadnu",
    why: [["Prednost", "Četiri kruga iste petlje, bez vraćanja i poništavanja."], ["Mana", "Kopira iste cifre u svakom krugu."]],
    frames({ s }) {
      const f = [];
      let started = [["", s]];
      f.push({ round: 0, started, longer: [], at: -1, hl: ["let mut started = vec![(String::new(), s.as_str())];"], say: `Na početku postoji jedna započeta adresa: prazna, sa svih ${digitsOf(s.length)} u ostatku.` });
      for (let missing = 3; missing >= 0; missing--) {
        const longer = [];
        started.forEach(([a, rest], at) => {
          const good = [], notes = [];
          for (let len = 1; len <= Math.min(rest.length, 3); len++) {
            const p = rest.slice(0, len), after = rest.slice(len);
            if (fault(p)) { notes.push(`${code(p)} otpada (${fault(p)})`); break; }
            if (after.length < missing || after.length > 3 * missing) { notes.push(`posle ${code(p)} ${after.length > 3 * missing ? "ostaje previše" : "ostaje premalo"} cifara (${after.length})`); continue; }
            good.push(p);
            longer.push([a ? `${a}.${p}` : p, after]);
          }
          f.push({ round: 4 - missing, started, longer: [...longer], at, fresh: good.length, hl: good.length ? ["longer.push((format!(\"{address}{dot}{part}\"), after));"] : ["if (missing..=3 * missing).contains(&after.len()) {"], say: `${at === 0 ? `<b>${4 - missing}. deo.</b> Posle njega ${missing === 0 ? "ne sme da ostane nijedna cifra" : missing === 1 ? "sme da ostane jedna do tri cifre" : `sme da ostane od ${missing} do ${3 * missing} cifara`}. ` : ""}${a ? `Adresi ${code(a)}` : "Praznoj adresi"} ${good.length ? `se ${good.length === 1 ? "dodaje" : "dodaju"} ${good.map(code).join(", ")}` : "se ne može dodati ništa"}.${notes.length ? ` ${notes.join("; ")}.`.replace(/^ (p)/, " P") : ""}` });
        });
        if (!started.length) break;
        started = longer;
        if (missing) f.push({ round: 4 - missing, started, longer: [], at: -1, hl: ["started = longer;"], say: started.length ? `Krug je gotov. Nove, duže adrese zamene stare, i ima ih ${started.length}.` : "Krug je gotov, a nijedna adresa nije preživela. Preostali krugovi nemaju šta da produže." });
      }
      const out = started.map(([a]) => a);
      f.push({ round: 4, started, longer: [], at: -1, done: true, answer: out, hl: ["started.into_iter().map(|(address, _)| address).collect()"], say: `Posle četiri dela ostatak je svuda prazan, pa se uzimaju samo adrese. ${finish(out)}` });
      return squeeze(f);
    },
    draw(f) {
      const item = (pre, [a, rest], i, x0, state) => mark.text(pre + a, x0 + (i % 2) * 180, 92 + Math.floor(i / 2) * 24, `${a || "(prazna)"}${rest ? " | " + rest : ""}`, { cls: state, size: 13 });
      const m = [counter(f.done ? "gotovo" : f.round ? `${f.round}. deo` : "početak"), label("s", 62, `started: ${f.started.length}`), label("g", 62, `longer: ${f.longer.length}`, 400)];
      f.started.forEach((e, i) => m.push(item("s", e, i, 24, i === f.at || f.done ? "strong" : "label")));
      f.longer.forEach((e, i) => m.push(item("g", e, i, 400, i >= f.longer.length - f.fresh ? "strong" : "label")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Adresa se gradi u četiri kruga. Pre svakog kruga postoji spisak započetih adresa, svaka sa ciframa koje još nije potrošila. U krugu se svaka produži na sve dozvoljene načine, i tako nastane novi spisak.</p>
        <p>To je ${concept("pretraga-u-sirinu", "pretraga u širinu")}: prvo se obrade sve adrese sa jednim delom, pa sve sa dva, i tako dalje. Ista ideja se koristi i za slova na tasterima telefona, u zadatku <a href="../leetcode_0017_letter_combinations/index.html">Letter Combinations</a>.</p>`],
      ["Zašto je tačno", `
        <p>Posle k krugova spisak sadrži sve ispravne početke od k delova kojima ostatak po dužini još može da uspe. To važi pre prvog kruga, kad je početak prazan. Svaki ispravan početak od k + 1 delova nastaje od tačno jednog početka od k delova, pa u sledećem krugu nijedan ne izostane.</p>
        <p>Za četvrti deo uslov traži da ne ostane nijedna cifra. Zato su posle četiri kruga u spisku baš tražene adrese.</p>`],
      ["Provera dužine ostatka", `
        <p>${code("(missing..=3 * missing).contains(&amp;after.len())")} pita da li ostatak staje u preostale delove. Bez toga bi se gradile adrese koje sigurno propadaju. Za 20 cifara ovaj uslov odbaci sve već u prvom krugu.</p>
        <p>Kad deo nije ispravan, petlja se prekida. Ako je ${code("26")} u redu, a ${code("265")} preveliko, nema dužeg. Ako je prva cifra nula, svaki duži deo ima suvišnu nulu.</p>`],
      ["Složenost", `
        <p><b>Vreme i memorija, O(1).</b> Krugova je četiri, a započetih adresa nikad nema više od 19, ma koliko ulaz bio dug. To nije trik sa oznakom: broj koraka zaista ne raste.</p>
        <p>U merenju je ipak najsporije kad adresa ima mnogo. Svako produžavanje pravi novi ${code("String")}, pa se za jednu gotovu adresu memorija zauzme četiri puta.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Započeta adresa je ${code("(String, &amp;str)")}: gotovi deo je nov tekst, a ostatak je samo pogled u ulaz.</li>
        <li>${concept("split-at", "split_at")} vrati i deo i ostatak odjednom, pa ne može da se desi da se jedan završi na jednom mestu, a drugi počne na drugom.</li>
        <li>${code("started = longer")} oslobodi stari spisak i sve tekstove u njemu.</li>
        <li>${code("into_iter()")} na kraju preuzme tekstove iz spiska, pa se ne kopiraju.</li></ul>`],
    ],
  };

  // ---------- 3. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "3. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", title: "Jedna adresa u izradi", height: 340, fromLeft: true,
    time: "O(1)", space: "O(1)",
    lead: "Uzima se jedan deo, pa se isti posao ponovi za ostatak. Kad dalje ne može, poslednji deo se vrati i proba se duži.",
    pro: "Čuva samo jednu započetu adresu, i tekst pravi tek kad je gotova", con: "Poziv i za ostatak koji po dužini ne može da uspe",
    why: [["Prednost", "Isti kod bi radio i za adresu od osam delova."], ["Mana", "Rekurzija i niz delova koštaju više nego same provere."]],
    frames({ s }) {
      const f = [], out = [], parts = [];
      const snap = (o) => f.push({ out: [...out], parts: parts.map((p) => [p, "seen"]), ...o });
      const fits = (rest, missing) => rest.length >= missing && rest.length <= 3 * missing;
      const reason = (rest, missing) => `${digitsOf(rest.length)} za ${missing} ${plural(missing, "deo", "dela", "delova")}: ${rest.length < missing ? "premalo" : "previše"}`;
      const LIMIT = ["if rest.len() < missing || rest.len() > 3 * missing {"];
      snap({ text: reason(s, 4).split(":")[0] + (fits(s, 4) ? ": može" : `: ${s.length < 4 ? "premalo" : "previše"}`), hl: LIMIT, say: fits(s, 4) ? `Prvo pitanje u svakom pozivu: da li ostatak staje u preostale delove? Za četiri dela treba od 4 do 12 cifara, a ima ih ${s.length}.` : `Za četiri dela treba od 4 do 12 cifara, a ima ih ${s.length}. Pretraga se završava već u prvom pozivu.` });
      let firstCut = true, firstBad = true, firstHit = true;
      const go = (rest) => {
        const missing = 4 - parts.length;
        for (let len = 1; len <= Math.min(rest.length, 3); len++) {
          const p = rest.slice(0, len), after = rest.slice(len), no = parts.length + 1;
          if (fault(p)) {
            parts.push(p);
            snap({ text: `${p}: ${fault(p)}`, parts: parts.map((x, i) => [x, i === no - 1 ? "compare" : "seen"]), hl: ["if !valid(part) {"], say: `${code(p)} ne može da bude ${no}. deo: ${fault(p)}.${firstBad ? " Petlja se prekida, jer ni duži deo sa istim početkom ne bi valjao." : ""}` });
            parts.pop(); firstBad = false;
            return;
          }
          parts.push(p);
          const now = parts.map((x, i) => [x, i === no - 1 ? "active" : "seen"]);
          if (!fits(after, missing - 1)) {
            const why = missing === 1 ? `četiri dela su izabrana, a ostalo je još ${digitsOf(after.length)}` : reason(after, missing - 1);
            snap({ parts: now, text: why, hl: LIMIT, say: `${no}. deo je ${code(p)}, ali ${why}.${firstCut ? " Poziv se odmah vraća, i ništa iza ovoga se ne isprobava." : ""}` });
            firstCut = false;
          } else if (missing === 1) {
            out.push(parts.join("."));
            snap({ hit: true, now: parts.join("."), parts: parts.map((x) => [x, "found"]), text: "četiri dela, i sve cifre su potrošene", hl: ["found.push(parts.join(\".\"));"], say: `${code(parts.join("."))}: četiri dela, a cifara više nema. To je adresa.${firstHit ? " Tekst se pravi tek sada, jednom za gotovu adresu." : ""}` });
            firstHit = false;
          } else {
            snap({ parts: now, text: `ostaje ${after}`, hl: ["parts.push(part);", "place(after, parts, found);"], say: `${no}. deo je ${code(p)}. Ostaje ${code(after)}, i za njega se postavlja isto pitanje${f.length === 1 ? ", samo sa jednim delom manje" : ""}.` });
            go(after);
          }
          parts.pop();
        }
      };
      if (fits(s, 4)) go(s);
      snap({ done: true, answer: [...out], hl: ["place(&s, &mut Vec::with_capacity(4), &mut found);"], say: `Svi izbori su isprobani, a niz delova je opet prazan. ${finish(out)}` });
      return squeeze(f, 38, 16);
    },
    draw: (f, { s }) => [counter(f.done ? "gotovo" : `izabrano delova: ${f.parts.length}`), ...digits(s, f.parts, 60), ...formula(142, f.text), ...foundList(f.out, 182, f.now)],
    article: [
      ["Ideja", `
        <p>Umesto celog spiska započetih adresa, u svakom trenutku postoji samo jedna. Ona se produžava dok može. Kad zapne ili kad je gotova, poslednji deo se skine i proba se sledeća dužina. To je ${concept("vracanje-unazad", "vraćanje unazad")}.</p>
        <p>Isti izbori se prolaze i u prethodnom rešenju, samo drugim redom: tamo ide nivo po nivo, a ovde se svaka grana ispita do kraja pre sledeće.</p>`],
      ["Odsecanje po dužini", `
        <p>Uslov na početku funkcije je ${concept("odsecanje", "odsecanje")}. Preostalih ${code("missing")} delova prima najmanje ${code("missing")}, a najviše ${code("3 · missing")} cifara. Van tih granica nema rešenja, pa nema ni smisla tražiti.</p>
        <p>Isti uslov usput rešava i kraj. Za nula preostalih delova on traži da bude i nula cifara. Zato odmah posle njega stoji ${code("if missing == 0")}, bez dodatnog pitanja da li su sve cifre potrošene.</p>`],
      ["Zašto je tačno", `
        <p>Svaki poziv isproba sve dužine od jedan do tri, osim onih koje sigurno ne valjaju. ${code("break")} sme da stoji jer se ispravnost ne može popraviti produžavanjem: broj sa vodećom nulom je i dalje ima, a broj veći od 255 ima već tri cifre. Posle svakog poziva ${code("pop")} vraća niz tačno u stanje pre izbora, pa jedna grana ne utiče na drugu.</p>`],
      ["Poređenje bez pretvaranja u broj", `
        <p>${code('part &lt;= "255"')} poredi tekstove, znak po znak. Za tekstove <b>iste dužine</b> i sastavljene od cifara to je isti redosled kao kod brojeva. Za različite dužine nije: ${code('"9" &gt; "255"')}, jer je prvi znak veći. Zato se ovo poređenje radi samo kad deo ima tri cifre.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1).</b> Dubina je četiri, a izbora je najviše tri, pa je poziva najviše 1 + 3 + 9 + 27 + 81 = 121, i to bez ijednog odsecanja. Dužina ulaza ne menja ništa: za više od 12 cifara je poziv samo jedan.</p>
        <p><b>Memorija, O(1).</b> Četiri dela i pet otvorenih poziva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Oznaka ${code("'a")} kaže da isečci u ${code("parts")} potiču iz ulaznog teksta, a ne iz nečega što nestaje na kraju poziva. Bez nje kompajler ne zna koliko dugo smeju da žive. Vidi ${concept("zivotni-vek", "Životni vek")}.</li>
        <li>${code("&amp;mut Vec::with_capacity(4)")} napravi niz i odmah ga pozajmi. Živi do kraja tog reda, a to je dovoljno. Više od četiri dela nikad nema, pa se niz ne povećava.</li>
        <li>Pomoćne funkcije ne vide promenljive spoljne funkcije, pa im se sve šalje kroz parametre.</li></ul>`],
    ],
  };

  // ---------- 4. tri dužine ----------
  const lengths = {
    id: "tri_duzine", tab: "4. Tri dužine", name: "Tri dužine", file: "three_lengths", best: true, technique: ["Pruning"], title: "Biraj samo dužine koje mogu da uspeju", height: 340, fromLeft: true,
    time: "O(1)", space: "O(1)",
    lead: "Pošto je delova uvek četiri, dovoljne su tri petlje. One ne biraju mesto tačke, nego dužinu dela, i to samo onu posle koje ostatak sigurno staje u preostale delove.",
    pro: "Nijedna podela sa lošim dužinama se ni ne započne", con: "Broj delova je upisan u sam oblik koda",
    why: [["Prednost", "Memorija se zauzima samo za gotove adrese."], ["Zamka", "Granice petlje računa oduzimanje koje ne sme da ode ispod nule."]],
    frames({ s }) {
      const f = [], out = [];
      const span = (digits, later) => [Math.max(1, Math.max(0, digits - 3 * later)), Math.min(3, Math.max(0, digits - later))];
      const show = ([a, b]) => (a > b ? "nijedna" : a === b ? `samo ${a}` : `od ${a} do ${b}`);
      let tried = 0;
      const snap = (o) => f.push({ out: [...out], tried, parts: [], ...o });
      const A = span(s.length, 3), LOOP = ["for a in lengths(s.len(), 3) {", "for b in lengths(rest.len(), 2) {", "for c in lengths(rest.len(), 1) {"], TEST = ["if !valid(first) {", "if !valid(second) {", "if !valid(third) {"];
      snap({ text: `dužina prvog dela: ${show(A)}`, hl: [LOOP[0]], say: A[0] > A[1] ? `Ima ${digitsOf(s.length)}. ${s.length < 4 ? "Posle prvog dela moraju da ostanu bar tri cifre, pa za njega ne ostaje nijedna." : `Tri dela primaju najviše devet cifara, pa bi prvi morao da ima bar ${s.length - 9}, a sme najviše tri.`} Opseg je prazan i petlja se preskače.` : `Ima ${digitsOf(s.length)}. Posle prvog dela mora da ostane od 3 do 9 cifara, pa je njegova dužina ${show(A)}.` });
      let firstBad = true;
      const go = (chosen, rest) => {
        const k = chosen.length, later = 3 - k, [lo, hi] = span(rest.length, later);
        for (let len = lo; len <= hi; len++) {
          const p = rest.slice(0, len), after = rest.slice(len), seen = chosen.map((x) => [x, "seen"]);
          if (fault(p)) {
            snap({ parts: [...seen, [p, "compare"]], text: `${p}: ${fault(p)}`, hl: [TEST[k]], say: `${k + 1}. deo ne može da bude ${code(p)}: ${fault(p)}.${firstBad ? " Duži deo bi imao istu manu, pa se petlja prekida." : ""}` });
            firstBad = false;
            return;
          }
          if (k < 2) {
            const next = span(after.length, later - 1);
            snap({ parts: [...seen, [p, "active"]], text: `dužina ${k + 2}. dela: ${show(next)}`, hl: [LOOP[k + 1]], say: `${k + 1}. deo je ${code(p)}, a ostaje ${code(after)}. Dužina sledećeg dela može da bude ${show(next)}${k === 0 ? `, jer posle njega treba da ostane od ${later - 1} do ${3 * (later - 1)} cifara` : ""}.` });
            go([...chosen, p], after);
          } else {
            tried++;
            const all = [...chosen, p, after], ok = !fault(after);
            if (ok) out.push(all.join("."));
            snap({ hit: ok, now: ok ? all.join(".") : null, parts: all.map((x, i) => [x, ok ? "found" : i === 3 ? "compare" : "seen"]), text: ok ? "sva četiri dela su ispravna" : `${after}: ${fault(after)}`, hl: ok ? ["found.push([first, second, third, fourth].join(\".\"));"] : ["if valid(fourth) {"], say: ok ? `3. deo je ${code(p)}, a četvrti je ono što ostane, ${code(after)}. Dužina mu je sigurno dobra, pa se proverava samo vrednost. ${code(all.join("."))} je adresa.` : `3. deo je ${code(p)}. Za četvrti ostaje ${code(after)}, a to nije ispravno: ${fault(after)}.` });
          }
        }
      };
      go([], s);
      snap({ done: true, answer: [...out], hl: ["let mut found = Vec::new();"], say: `Petlje su gotove. Do četvrtog dela je stiglo ${splits(tried)}. ${finish(out)}` });
      return squeeze(f, 38, 16);
    },
    draw: (f, { s }) => [counter(f.done ? "gotovo" : `potpunih podela: ${f.tried}`), ...digits(s, f.parts, 60), ...formula(142, f.text), ...foundList(f.out, 182, f.now)],
    article: [
      ["Ideja", `
        <p>Gruba sila bira mesta tačaka, pa tek onda vidi da je neki deo predugačak. Ovde se bira <b>dužina</b> dela. Granice petlje su postavljene tako da ostatak uvek može da se podeli na preostale delove. Loša dužina se zato ne odbacuje, nego se nikad ni ne pojavi.</p>`],
      ["Kako se računaju granice", `
        <p>Neka je ostalo d cifara, a posle ovog dela dolazi još p delova. Njima mora da ostane najmanje p, a najviše 3p cifara. Ovaj deo dakle uzima:</p>
        <pre>najmanje  max(1, d − 3p)
najviše   min(3, d − p)</pre>
        <p>Primer: 11 cifara, prvi deo. Posle njega su tri dela, pa d − 3p = 11 − 9 = 2. Dužina je 2 ili 3. Sa dužinom 1 bi ostalo 10 cifara za tri dela, a to ne može.</p>
        <p>Za 20 cifara je najmanje 11, a najviše 3. Opseg ${code("11..=3")} je prazan, i petlja se ne izvrši nijednom. Zato za predugačak ulaz nije potrebna posebna provera.</p>`],
      ["Zašto je tačno", `
        <p>Granice odbacuju samo dužine posle kojih ostatak ne može da se podeli, pa se nijedna adresa ne gubi. Važi i obrnuto: dužina trećeg dela je birana tako da za četvrti ostane od jedne do tri cifre. Zato se četvrtom proverava samo vrednost.</p>`],
      ["Veza sa vraćanjem unazad", `
        <p>Tri ugnježdene petlje rade isto što i tri nivoa rekurzije, ali bez poziva i bez niza izabranih delova. To je moguće samo zato što je broj delova unapred poznat i mali. Za zadatak u kom je broj delova deo ulaza ovaj oblik ne postoji, i tada ostaje rekurzija.</p>
        <p>Druga razlika je gde stoji provera dužine. Rekurzija prvo napravi poziv, pa u njemu otkrije da dužina ne valja. Ovde se to zna pre izbora.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1).</b> Do četvrtog dela stigne najviše 19 podela, i to za osam cifara. Za 12 cifara je samo jedna, a za 13 i više nijedna.</p>
        <p><b>Memorija, O(1),</b> ne računajući odgovor. Svi delovi su isečci ulaza.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("saturating_sub")} pri oduzimanju staje na nuli. Obično ${code("digits - 3 * later")} bi za ${code("usize")} i kratak ulaz prekinulo program ili dalo ogroman broj. O zasićenju piše na stranici ${concept("saturating-mul", "saturating_mul")}.</li>
        <li>Funkcija vraća ${code("RangeInclusive&lt;usize&gt;")}, pravi opseg, kroz koji ${code("for")} može odmah da prođe.</li>
        <li>${concept("split-at", "split_at")} daje deo i ostatak kao par. Ime ${code("rest")} se u unutrašnjoj petlji ponovo uvodi i zaklanja spoljno, pa se ne može greškom uzeti pogrešan ostatak.</li>
        <li>${code("[first, second, third, fourth].join(\".\")")} zna sve dužine unapred, pa memoriju zauzme tačno jednom.</li></ul>`],
    ],
  };

  LC.start({
    number: 93, title: "Restore IP Addresses", difficulty: "Srednje", url: "https://leetcode.com/problems/restore-ip-addresses/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: tekst adrese u praksi već ima tačke, a čita ga IpAddr",
      summary: "Vrati tri tačke u niz cifara tako da nastanu sve ispravne IP adrese.",
      topics: ["Combinations", "Strings"],
      techniques: ["Brute force", "Pruning", "Breadth-first search", "Recursion", "Backtracking"],
      structures: ["String", "Vec"],
      rust: ["any and all", "format!", "join and concat", "match", "parse", "push and pop", "split_at", "with_capacity", "Lifetimes"],
    },
    input: {
      fields: [{ id: "s", label: "cifre", size: 22 }],
      presets: [
        { label: "LeetCode 3", values: { s: "101023" } },
        { label: "LeetCode 1", values: { s: "25525511135" } },
        { label: "LeetCode 2", values: { s: "0000" } },
        { label: "Same nule, jedna viška", values: { s: "00000" } },
        { label: "Najviše podela", values: { s: "11211211" } },
        { label: "Tačno 255", values: { s: "255256" } },
        { label: "Najduži ulaz", values: { s: "12345678901234567890" } },
        { label: "Prekratko", values: { s: "255" } },
      ],
      parse(q) {
        const s = q.s.replace(/["“”„\s]/g, "");
        if (!/^[0-9]+$/.test(s)) throw new Error("Dozvoljene su samo cifre, bar jedna.");
        if (s.length > 20) throw new Error("Najviše 20 cifara, koliko dozvoljava i zadatak.");
        return { s };
      },
      random: (rnd) => {
        const n = rnd() < 0.85 ? 3 + Math.floor(rnd() * 10) : 1 + Math.floor(rnd() * 20), top = rnd() < 0.4 ? 3 : 10;
        return { s: Array.from({ length: n }, () => Math.floor(rnd() * top)).join("") };
      },
      valid: ({ s }, ans) => String([...ans].sort()) === String(solve(s).sort()),
    },
    scenes: [task, brute, parts, back, lengths],
    compare: {
      nLabel: "broj cifara", race: [4, 6, 8, 10, 12, 20],
      layouts: [["small", "cifre 1 i 2"], ["random", "sve cifre"], ["zeros", "pola su nule"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge cifre. Pravljenje tekstova u odgovoru se meri, jer je deo rešenja, a njihovo oslobađanje ne. Sa ciframa 1 i 2 je skoro svaka podela ispravna, pa je odgovor najduži mogući.",
      verdictTitle: "Izabrano: tri dužine",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); }, t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const full = at("small", 8), long = at("random", 20), mid12 = at("random", 12);
        const others = ["brute_force", "part_by_part", "backtracking"];
        const loses = ["small", "random", "zeros"].flatMap((l) => bench[l].filter((r) => others.some((o) => r[o] < r.three_lengths * 0.97)).map((r) => r.n));
        return `<p>Broj koraka ne raste sa dužinom ulaza, a nijedna podela sa lošim dužinama se ne započne. Za osam cifara sa najviše mogućih adresa traje ${t(full.three_lengths)}, a za najduži dozvoljen ulaz ${t(long.three_lengths)}.</p>
        <ul><li><b>Zašto ne gruba sila:</b> proverava i podele koje po dužini ne mogu da uspeju. Za 12 nasumičnih cifara je ${x(mid12.brute_force, mid12.three_lengths)} puta sporija, a za 20 cifara ${x(long.brute_force, long.three_lengths)} puta. Kod kratkih ulaza je blizu: za osam cifara 1 i 2 odnos je ${x(full.brute_force, full.three_lengths)}, jer tu najviše vremena odlazi na pravljenje odgovora.</li>
        <li><b>Zašto ne deo po deo:</b> pravi nov tekst za svaku započetu adresu. Kad adresa ima mnogo, to je ${x(full.part_by_part, full.three_lengths)} puta sporije, pa gubi i od grube sile.</li>
        <li><b>Zašto ne vraćanje unazad:</b> ista ideja i ista složenost, ali plaća pozive i niz izabranih delova. Za osam cifara je odnos ${x(full.backtracking, full.three_lengths)}, a za 20 cifara ${x(long.backtracking, long.three_lengths)}. Izabralo bi se da broj delova nije unapred poznat.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % za n = ${[...new Set(loses)].join(", ")}.` : "ni na jednoj merenoj dužini i rasporedu nije sporije od drugih."}</li></ul>`;
      },
      article: [
        ["Četiri puta kroz iste izbore", `
          <table><thead><tr><th>rešenje</th><th>šta bira</th><th>kada otkrije lošu dužinu</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>mesta tri tačke</td><td>kad je podela gotova</td></tr>
          <tr><td>deo po deo</td><td>sledeći deo, za sve adrese</td><td>pre upisa u spisak</td></tr>
          <tr><td>vraćanje unazad</td><td>sledeći deo, za jednu adresu</td><td>na početku sledećeg poziva</td></tr>
          <tr><td>tri dužine</td><td>dužinu sledećeg dela</td><td>pre izbora</td></tr></tbody></table>
          <p>Što se ranije otkrije da nešto ne može, manje se posla baci.</p>`],
        ["O(1) i O(n³) na istom zadatku", `
          <p>Ulaz ima najviše 20 cifara, pa bi se i za grubu silu moglo reći da je broj koraka ograničen. Razlika je u tome od čega zavisi. Broj koraka grube sile raste sa dužinom ulaza i za hiljadu cifara bi bio preko 160 miliona. Kod ostalih ograničenje dolazi iz same adrese: četiri dela od po najviše tri cifre. Njima je svejedno da li ulaz ima 20 ili hiljadu cifara.</p>`],
        ["Na šta odlazi vreme", `
          <p>Kad adresa ima mnogo, najskuplje je pravljenje tekstova u odgovoru, a to mora da uradi svako rešenje. Zato su kod osam cifara gruba sila i vraćanje unazad blizu jedno drugom. Razlika među postupcima se najbolje vidi na dugim ulazima, gde odgovora nema.</p>`],
        ["Veza sa drugim zadacima", `
          <ul><li><a href="../leetcode_0077_combinations/index.html#vracanje">Combinations</a>: izbor tri mesta od n − 1 je isti zadatak, a odsecanje po preostalom broju je ista misao kao ovde po dužini.</li>
          <li><a href="../leetcode_0017_letter_combinations/index.html">Letter Combinations of a Phone Number</a>: isto građenje odgovora deo po deo, samo bez provere.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sve 81 kombinacija dužina.</b> Četiri petlje od 1 do 3, pa provera da li je zbir jednak n. Isto kao tri dužine, samo bez računanja granica. Vreme je isto stalno, ali se i za neispravan ulaz prođe svih 81.</li>
          <li><b>Dinamičko programiranje.</b> Čuvalo bi adrese po početnom mestu i broju preostalih delova. Isti ostatak se ovde retko ponovi, a odgovori ionako moraju svi da se ispišu, pa se ništa ne uštedi.</li>
          <li><b>Regularni izraz.</b> Može da proveri jednu podelu, ali ne i da nabroji sve.</li>
          <li><b>Gotov tip ${code("Ipv4Addr")}.</b> Standardna biblioteka ume da pročita adresu i odbija suvišne nule. Zamenio bi samo proveru, a za svaku podelu bi prvo morao da se napravi ceo tekst.</li></ul>`],
      ],
    },
  });
})();
