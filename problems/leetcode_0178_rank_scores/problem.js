// Rank Scores: kadrovi i crtanje. SQL zadatak; motor u shared/lc.js, provera u scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql } = LC;
  const schema = { Scores: [["id", "int"], ["score", "int"]] };
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  /** Oblik imenice uz broj: 1 red, 2 reda, 5 redova. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const count = (n, one, few, many) => `${n} ${noun(n, one, few, many)}`;
  const rowsWord = (n) => count(n, "red", "reda", "redova");

  /** Redovi kao { id, score }, i isti ti redovi od najveće ocene; izjednačeni ostaju po redu unosa. */
  const rowsOf = (input) => input.tables.Scores.map(([id, score]) => ({ id, score }));
  const sorted = (rows) => [...rows].sort((a, b) => b.score - a.score);
  const distinct = (rows) => [...new Set(rows.map((r) => r.score))];

  /** Nezavisno od scena, iz definicije: mesto ocene među različitim ocenama od najveće. */
  function reference(input) {
    const rows = rowsOf(input), scale = distinct(rows).sort((a, b) => b - a);
    return sorted(rows).map((r) => ({ score: r.score, rank: scale.indexOf(r.score) + 1 }));
  }

  /**
   * Tabela sa kolonama različite širine: cols je [[ime, širina], ...], rows je [{ id, v: [...] }].
   * Ključ polja sadrži id reda, pa red koji promeni mesto putuje. Vrednost undefined je prazno polje.
   */
  const RH = 30;
  const grid = (key, x, y, title, cols, rows, look = () => "idle") => {
    const left = cols.map((_, k) => x + cols.slice(0, k).reduce((s, c) => s + c[1], 0));
    return [
      ...(title ? [mark.text(`${key}t`, x, y, title, { cls: "label", size: 14 })] : []),
      ...cols.map(([name, w], k) => mark.text(`${key}h${k}`, left[k] + (w - 4) / 2, y + 22, name, { anchor: "middle", cls: "label", size: 12 })),
      ...rows.flatMap((r, i) => r.v.map((v, k) => mark.cell(`${key}${r.id}_${k}`, left[k], y + 30 + i * RH, cols[k][1] - 4, RH - 4, v === undefined ? "" : String(v), { size: 13, state: v === undefined ? "ghost" : look(r, k, i) }))),
    ];
  };
  const label = (key, x, y, t) => mark.text(key, x, y, t, { cls: "label", size: 13 });
  const note = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });
  const IN = [["id", 50], ["score", 62]];
  const source = (rows, look) => grid("s", 16, 34, "Scores", IN, rows.map((r) => ({ id: r.id, v: [r.id, r.score] })), look);
  const EMPTY = [
    { blank: true, say: "Tabela je prazna: nema nijedne ocene." },
    { blank: true, out: true, answer: [], say: "Izlaz ima po jedan red za svaku ocenu, pa je i on prazan. To nije greška, nego tabela bez redova." },
  ];
  const drawEmpty = (f) => [...source([]), ...(f.out ? grid("o", 260, 34, "izlaz", [["score", 80], ["rank", 80]], []) : [])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koji broj dobija red posle izjednačenih", height: 320,
    lead: "Svakoj oceni treba dodeliti rang od najveće ka najmanjoj. Jednake ocene dele rang, a posle njih ide <b>sledeći ceo broj</b>, bez preskakanja.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela ${code("Scores")} ima kolone ${code("id")} i ${code("score")}. Treba vratiti ocenu i njen rang za <b>svaki red</b>, od najveće ocene ka najmanjoj. Ako dva reda imaju istu ocenu, oba ostaju u izlazu i oba imaju isti rang. Prva manja ocena dobija rang koji je veći tačno za jedan. Takav rang se zove <i>gusti</i>, jer u njemu nema rupa.</p>
        <p>Na LeetCode-u su ocene sa dve decimale, na primer 3.65. Ovde su pomnožene sa 100, pa 365 znači 3.65. Poredak ocena je time isti, pa su isti i rangovi.</p>`],
      ["Ključno zapažanje", `
        <p>Gusti rang ne zavisi od broja <i>redova</i> iznad, nego od broja <i>različitih ocena</i> iznad. Zato može da se kaže i ovako: <b>rang ocene je njeno mesto u spisku različitih ocena</b>, uređenom od najveće. Ocena koja se javi sto puta u tom spisku zauzima jedno mesto.</p>
        <p>Sva rešenja na ovoj stranici računaju baš to. Prvo broji promene dok ide kroz uređene ocene, drugo za svaki red prebroji različite ocene koje nisu manje, a treće pravi parove sa njima.</p>`],
      ["Tri funkcije koje liče", `
        <table><thead><tr><th>funkcija</th><th>šta broji</th><th>400, 400, 385</th></tr></thead><tbody>
        <tr><td>${code("ROW_NUMBER")}</td><td>redove do ovog, zajedno sa njim</td><td>1, 2, 3</td></tr>
        <tr><td>${code("RANK")}</td><td>redove sa većom ocenom, plus jedan</td><td>1, 1, 3</td></tr>
        <tr><td>${code("DENSE_RANK")}</td><td>različite veće ocene, plus jedan</td><td>1, 1, 2</td></tr></tbody></table>
        <p>${code("RANK")} nije pogrešan sam po sebi: tako se dodeljuju mesta na trci, gde posle dva prva nema drugog. Ovaj zadatak traži drugo pravilo.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Proba na primeru koji ništa ne otkriva.</b> Bez izjednačenih ocena sve tri funkcije daju isto. Ako su izjednačene samo najniže, ${code("RANK")} i ${code("DENSE_RANK")} daju isto, jer posle njih nema nikoga. Oba takva ulaza su među primerima gore.</li>
        <li><b>Izgubljen red.</b> ${code("DISTINCT")} ili ${code("GROUP BY score")} u glavnom upitu ostavlja po jedan red za svaku ocenu, a zadatak traži sve redove.</li>
        <li><b>Ime kolone.</b> ${code("rank")} je u MySQL-u 8 rezervisana reč, pa ide u obrnute navodnike: ${code("`rank`")}. SQLite ih takođe prihvata.</li></ul>`],
      ["Kako se ovde proverava", `
        <p>Svaki upit sa ove stranice je pušten u SQLite-u nad svim primerima i nad slučajnim tabelama, i rezultat je upoređen sa animacijom, zajedno sa redosledom redova. Na LeetCode nije poslat nijedan. Brzina nije merena: zavisi od baze, indeksa i količine podataka.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), S = sorted(rows), n = S.length, answer = reference(input);
      if (!n) return EMPTY;
      const dense = answer.map((r) => r.rank), rank = S.map((r) => S.filter((x) => x.score > r.score).length + 1), d = Math.max(...dense);
      const tie = S.findIndex((r, i) => i && r.score === S[i - 1].score), gap = S.findIndex((_, i) => rank[i] !== dense[i]);
      const tied = S.map((r) => S.filter((x) => x.score === r.score).length > 1);
      const base = { S, rank, dense };
      return [
        { ...base, cols: 0, say: `Tabela kako je uneta, broj redova: ${n}. Rang od redosleda unosa ne sme da zavisi: važno je samo kolika je ocena.` },
        { ...base, cols: 1, say: `Te ocene se sada uređuju od najveće. ${tie > 0 ? "Sada jednake stoje jedna do druge, pa se vidi o čemu zadatak govori: koji broj dobijaju one, a koji prva posle njih." : "Ovde nema jednakih ocena, pa će sva tri načina brojanja dati isto."}` },
        { ...base, cols: 2, mark: 1, bad: tied, say: tie > 0 ? `${code("ROW_NUMBER")} prosto broji redove. Dva reda sa ocenom ${S[tie].score} dobila su ${tie} i ${tie + 1}, a za istu ocenu rang mora da bude isti. Uz to nije ni određeno koji od njih dobija manji broj. Ovo otpada.` : `${code("ROW_NUMBER")} broji redove. Dok nema jednakih ocena, to je ispravan rang.` },
        { ...base, cols: 3, mark: 2, bad: rank.map((r, i) => r !== dense[i]), say: tie < 0 ? `${code("RANK")} gleda koliko redova ima veću ocenu. Bez jednakih ocena to je isti broj kao i redni, pa ovakav primer ne može da otkrije pogrešno izabranu funkciju.` : gap > 0 ? `${code("RANK")} jednakima daje isti broj, ali sledeći određuje po broju <b>redova</b> ispred. Ocena ${S[gap].score} tako dobija ${rank[gap]}, iako je tek ${dense[gap]}. različita ocena po veličini. Nastala je rupa, pa i ovo otpada.` : `${code("RANK")} gleda koliko redova ima veću ocenu. U ovom primeru nema rupe, jer posle jednakih ocena ne dolazi nijedna manja, pa se greška ne bi ni primetila.` },
        { ...base, cols: 4, mark: 3, say: `${code("DENSE_RANK")} se povećava samo kad se <b>ocena promeni</b>, i to za jedan. Zato jednake dele rang, ${d > 1 ? `a brojevi idu od 1 do ${d} bez rupe` : "i ovde je svuda 1"}. Ovo je pravilo iz zadatka.` },
        { ...base, cols: 4, mark: 3, scale: true, say: `Evo zašto: izdvoji različite ocene i poređaj ih. Ima ih ${d}, i rang svake ocene je njeno mesto u tom spisku. Koliko puta se ocena ponavlja uopšte nije važno.` },
        { ...base, cols: 4, mark: 3, only: true, answer, say: `Odgovor su ocena i njen rang, po jedan red za svaki red ulaza: ${rowsWord(n)} unutra, ${rowsWord(n)} napolju. Nijedan se ne spaja i ne izbacuje.` },
      ];
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f);
      const m = source(rowsOf(input), () => (f.cols ? "seen" : "idle"));
      if (f.only) return [...m, ...grid("o", 170, 34, "izlaz", [["score", 80], ["rank", 80]], f.S.map((r, i) => ({ id: r.id, v: [r.score, f.dense[i]] })), () => "found")];
      if (f.cols) {
        const heads = [["score", 70], ["ROW_NUMBER", 112], ["RANK", 80], ["DENSE_RANK", 112]].slice(0, f.cols);
        m.push(...grid("o", 170, 34, "od najveće ocene", heads, f.S.map((r, i) => ({ id: r.id, v: [r.score, i + 1, f.rank[i], f.dense[i]].slice(0, f.cols) })),
          (_, k, i) => (k === 0 ? "idle" : k !== f.mark ? "dim" : k === 3 ? "found" : f.bad[i] ? "compare" : "active")));
      }
      if (f.scale) m.push(...grid("d", 590, 34, "različite ocene", [["mesto", 60], ["score", 70]], [...new Set(f.S.map((r) => r.score))].map((v, i) => ({ id: v, v: [i + 1, v] })), () => "found"));
      return m;
    },
  };

  // ---------- 1. DENSE_RANK ----------
  const dense = {
    id: "dense_rank", tab: "1. DENSE_RANK", name: "DENSE_RANK", file: "dense_rank", best: true, technique: ["Window function", "Ranking"],
    title: "Uredi ocene, pa broj raste samo kad se ocena promeni", height: 320, time: "O(n log n)", space: "O(n)",
    lead: "Prozorska funkcija vidi sve redove odjednom, uređene od najveće ocene, a ipak svaki red ostavlja u izlazu. Za rang je dovoljno uporediti svaku ocenu sa prethodnom.",
    pro: "Jedno uređivanje i jedan prolaz; upit kaže tačno ono što se traži", con: "Traži bazu sa prozorskim funkcijama: MySQL od verzije 8, SQLite od 3.25",
    why: [["Prednost", "Posle uređivanja za svaki red treba samo jedno poređenje."], ["Mana", "U MySQL-u 5.7 ove funkcije nema, pa upit ni ne prolazi."]],
    article: [
      ["Ideja", `
        <p>${code("OVER (ORDER BY score DESC)")} kaže bazi: za potrebe ove jedne kolone zamisli sve redove poređane od najveće ocene. ${code("DENSE_RANK()")} ide tim redom i broji koliko se puta ocena promenila. ${concept("prozorska-funkcija", "Prozorska funkcija")} za razliku od ${code("GROUP BY")} ne spaja redove: šest ih uđe i šest izađe.</p>`],
      ["Zašto je tačno", `
        <p>Kad su ocene uređene, jednake stoje jedna do druge. Svaka promena zato otkriva ocenu koja se ranije nije pojavila, i to najveću od preostalih. Broj promena do nekog reda, uvećan za jedan, tačno je broj različitih ocena koje nisu manje od njegove, a to je po definiciji gusti rang.</p>
        <p>Bez uređivanja zaključak ne važi: ocena bi mogla da se vrati posle neke druge i da bude izbrojana dvaput.</p>`],
      ["Dva ORDER BY, dva posla", `
        <p>Onaj u ${code("OVER")} određuje kako se rang <i>računa</i>. Onaj na kraju određuje kojim redom se redovi <i>ispisuju</i>. Bez drugog bi rangovi bili tačni, ali redosled ne bi bio obećan. Baze često ispišu redove baš kako su ih uredile za prozor, pa greška može dugo da prođe neprimećeno.</p>`],
      ["Složenost", `
        <p><b>Bez indeksa nad ocenom</b> baza mora da uredi n redova, O(n log n), i da ih negde drži, O(n). <b>Sa indeksom</b> nad ${code("score")} ocene mogu da se čitaju već uređene, i ostaje samo prolaz, O(n). Da li će indeks upotrebiti, odlučuje baza.</p>
        <p>Provereno u SQLite-u sa ${code("EXPLAIN QUERY PLAN")}: bez indeksa plan ima jedno uređivanje (${code("USE TEMP B-TREE FOR ORDER BY")}), i to jedino služi i prozoru i izlazu. Sa indeksom nema nijednog, nego piše ${code("SCAN Scores USING COVERING INDEX")}. MySQL može da izabere drugačije.</p>`],
      ["Zamke", `
        <ul><li><b>${code("DESC")} na oba mesta.</b> Podrazumevano je rastuće, i tada bi najgora ocena dobila rang 1.</li>
        <li><b>Rang u ${code("WHERE")}.</b> ${code("WHERE `rank` <= 3")} nije dozvoljeno u istom upitu, jer se ${code("WHERE")} izvršava pre prozora. Upit se stavi u podupit, pa se uslov napiše spolja.</li>
        <li><b>${code("PARTITION BY")} ovde ne treba.</b> Njime bi rang kretao od 1 u svakoj grupi, na primer po odeljenju, što traži zadatak 185.</li></ul>`.replaceAll("<=", "&lt;=")],
    ],
    frames(input) {
      const rows = rowsOf(input), S = sorted(rows), answer = reference(input);
      if (!S.length) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "ORDER BY score DESC;" : "FROM Scores"] }));
      const f = [
        { S, k: -2, hl: ["FROM Scores"], say: "Redovi se prvo pročitaju iz tabele, redom kojim ih baza zatekne." },
        { S, k: -1, hl: ["DENSE_RANK() OVER"], say: `${code("OVER (ORDER BY score DESC)")} uređuje redove za računanje ranga. Izvorna tabela se ne menja. Odavde baza ide odozgo nadole i pamti samo prethodnu ocenu i dokle je stigla sa brojanjem.` },
      ];
      let rank = 0, same = 0, change = 0;
      S.forEach((r, k) => {
        const prev = S[k - 1]?.score, eq = prev === r.score, plain = S.filter((x) => x.score > r.score).length + 1, was = rank;
        if (!eq) rank++;
        const say = k === 0 ? `Prva je najveća ocena, ${r.score}. Veće nema, pa je njen rang 1.`
          : eq ? (same++ ? `Opet ${r.score}, pa rang ostaje ${rank}.` : `Ocena ${r.score} je ista kao prethodna, pa brojač stoji i rang je opet ${rank}. ${code("ROW_NUMBER")} bi ovde dao ${k + 1}.`)
            : (change++ ? `${r.score} je manja od ${prev}: nova ocena, rang ${rank}.` : `${r.score} je manja od ${prev}, dakle ocena koje do sada nije bilo. Brojač raste sa ${was} na ${rank}.`) + (plain !== rank ? ` ${code("RANK")} bi dao ${plain}, jer je ispred ${rowsWord(k)}.` : "");
        f.push({ S, k, rank, prev, eq, done: answer.slice(0, k + 1).map((a) => a.rank), hl: ["DENSE_RANK() OVER"], say });
      });
      f.push({ S, k: S.length, rank, done: answer.map((a) => a.rank), answer, hl: ["ORDER BY score DESC;"], say: `Na kraju ${code("ORDER BY")} uređuje sam izlaz. Ovde su redovi već tako poređani, ali to je posledica načina računanja, a ne obećanje baze, pa mora da piše. Različitih ocena je ${rank}, koliki je i poslednji rang.` });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f);
      const cur = f.S[f.k], last = f.k === f.S.length;
      const m = source(rowsOf(input), (r) => (r.id === cur?.id ? "active" : f.k >= 0 ? "seen" : "idle"));
      if (f.k === -2) return m;
      m.push(...grid("o", 180, 34, last ? "izlaz" : "uređeno za prozor", [["score", 80], ["rank", 80]], f.S.map((r, i) => ({ id: r.id, v: [r.score, f.done?.[i]] })),
        (_, k, i) => (last ? "found" : i === f.k ? (k ? "found" : "active") : i === f.k - 1 && !k ? "compare" : i < f.k ? "seen" : "idle")));
      if (f.k < 0 || last) return m;
      m.push(label("lp", 400, 56, "prethodna ocena"), mark.cell("prev", 400, 64, 130, 36, f.prev ?? "nema", { size: 15, state: f.prev == null ? "ghost" : "compare" }),
        label("lc", 580, 56, "ova ocena"), mark.cell("cur", 580, 64, 130, 36, cur.score, { size: 15, state: "active" }),
        note("op", 555, 88, f.eq ? "=" : "≠", { anchor: "middle", size: 18 }),
        label("lr", 400, 144, "rang"), mark.cell("rank", 400, 152, 130, 36, f.rank, { size: 17, state: "found" }),
        note("why", 580, 175, f.eq ? "isti: bez promene" : f.prev == null ? "kreće od 1" : "drugačija: +1"));
      return m;
    },
  };

  // ---------- 2. podupit ----------
  const correlated = {
    id: "podupit", tab: "2. Podupit po redu", name: "Podupit po redu", file: "correlated_count", technique: ["Subquery", "Ranking"],
    title: "Za svaki red prebroj različite ocene koje nisu manje", height: 320, time: "O(n²)", space: "O(n)",
    lead: "Definicija ranga prepisana u upit: koliko ima različitih ocena koje su veće ili jednake ovoj? Pitanje se postavlja za svaki red posebno.",
    pro: "Radi i bez prozorskih funkcija, pa i u MySQL-u 5.7", con: "Svaki red ponovo čita tabelu, i onaj čija je ocena već rangirana",
    why: [["Prednost", "Upit se čita kao sama definicija gustog ranga, i radi u starim bazama."], ["Mana", "Za 10.000 redova bez indeksa to je 100 miliona pročitanih redova."]],
    article: [
      ["Ideja", `
        <p>Ista tabela se pojavljuje dvaput, pod dva imena. ${code("s")} je red kome se traži rang, a ${code("t")} su redovi među kojima se broji. Pošto ${concept("podupit", "podupit")} pominje ${code("s.score")}, njegov odgovor zavisi od spoljnog reda. Takav podupit se zove <i>korelisan</i>.</p>`],
      ["Zašto je tačno", `
        <p>Uslov ${code("t.score >= s.score")} ostavlja samo ocene koje nisu manje. ${code("DISTINCT")} od njih pravi spisak različitih. U tom spisku, uređenom od najveće, ocena ${code("s.score")} je poslednja, pa je dužina spiska njeno mesto, to jest rang. Bar jedan red uvek prolazi, sam ${code("s")}, zato rang nikad nije 0.</p>`],
      ["Složenost", `
        <p><b>Bez indeksa</b> podupit svaki put pročita celu tabelu, pa je to n · n redova. <b>Sa indeksom</b> nad ${code("score")} čita samo deo od tražene ocene naviše, ali je to u proseku i dalje oko polovine tabele, pa ostaje O(n²). Indeks ovde pomaže, ali ne menja red veličine.</p>
        <p>Provereno u SQLite-u: plan bez indeksa je ${code("SCAN t")} unutar ${code("CORRELATED SCALAR SUBQUERY")}, a sa indeksom ${code("SEARCH t USING COVERING INDEX (score>?)")}. Za ${code("DISTINCT")} bez indeksa pravi i pomoćno stablo, iznova za svaki red. Neke baze umeju da zapamte odgovor za ocenu koju su već videle, ali na to se ne može osloniti.</p>`.replaceAll("score>?", "score&gt;?")],
      ["Zamke", `
        <ul><li><b>${code("COUNT(t.score)")} bez ${code("DISTINCT")}</b> broji redove. Za 400, 400, 385 dao bi 2, 2, 3: nije ni ${code("RANK")} ni ${code("DENSE_RANK")}.</li>
        <li><b>${code("&gt;")} umesto ${code("&gt;=")}</b> ne broji samu ocenu, pa rangovi kreću od 0. Može i tako, ali se onda doda 1.</li>
        <li><b>Zaboravljeno ime tabele.</b> ${code("WHERE score &gt;= score")} u podupitu poredi ${code("t")} sa samim sobom. Uslov tada važi za svaki red, i svi dobiju isti rang, bez ikakve poruke o grešci.</li></ul>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad baza nema prozorske funkcije, a redova je malo. I kad se traži rang samo <i>jedne</i> ocene: tada je podupit jedan jedini, a ${code("DENSE_RANK")} bi uredio celu tabelu zbog jednog broja.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length, answer = reference(input), ranks = {};
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "ORDER BY s.score DESC;" : "FROM Scores AS s"] }));
      const f = [{ ranks: {}, read: 0, hl: ["FROM Scores AS s", "FROM Scores AS t"], say: `Ista tabela dvaput: levo red ${code("s")} kome se traži rang, desno redovi ${code("t")} među kojima se broji.` }];
      let trap = false, zero = false, again = false;
      rows.forEach((r, i) => {
        const pass = rows.filter((x) => x.score >= r.score), set = distinct(pass), old = rows.slice(0, i).find((x) => x.score === r.score);
        f.push({ i, ranks: { ...ranks }, read: i * n + n, hl: ["WHERE t.score >= s.score"], say: `Red ${r.id}, ocena ${r.score}. ` + (old ? `Ista ocena je već rangirana kod reda ${old.id}. ${again ? "I ovde se sve broji iznova." : "Upit to ne koristi: po njegovom zapisu se podupit računa za svaki red, pa se sve broji iznova."}` : `Uslov propušta ${count(pass.length, "red", "reda", "redova")} od ${n}: one čija ocena nije manja od ${r.score}.`) });
        again ||= !!old;
        ranks[r.id] = set.length;
        let extra = "";
        if (!trap && pass.length !== set.length) { trap = true; extra = ` Bez ${code("DISTINCT")} bi izašlo ${pass.length}, jer bi se jednake ocene brojale više puta.`; }
        else if (!zero && set.length === 1) { zero = true; extra = ` Jedina je ona sama. Da uslov glasi ${code("&gt;")}, ovde bi izašla nula.`; }
        f.push({ i, set, ranks: { ...ranks }, read: i * n + n, hl: ["SELECT COUNT(DISTINCT t.score)"], say: `${set.length === 1 ? "Različita ocena je jedna" : `Različite među njima su ${list([...set].sort((a, b) => b - a))}`}, pa je rang ${set.length}.${extra}` });
      });
      f.push({ end: true, ranks: { ...ranks }, read: n * n, answer, hl: ["ORDER BY s.score DESC;"], say: `Redovi se na kraju urede po oceni. Za ${rowsWord(n)} pročitano je ${n} · ${n} = ${rowsWord(n * n)} tabele ${code("t")}. Dvostruko duža tabela tražila bi četiri puta više.` });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f);
      const rows = rowsOf(input), cur = rows[f.i];
      const m = grid("s", 16, 34, f.end ? "izlaz (id samo za praćenje)" : "Scores AS s", [...IN, ["rank", 62]], (f.end ? sorted(rows) : rows).map((r) => ({ id: r.id, v: [r.id, r.score, f.ranks[r.id]] })),
        (r, k) => (f.end ? (k ? "found" : "dim") : r.id === cur?.id ? (k === 2 ? "found" : "active") : k === 2 ? "seen" : "idle"));
      m.push(label("lr", 560, 144, "pročitano redova t"), mark.cell("read", 560, 152, 130, 36, f.read, { size: 15, state: f.end ? "compare" : "idle" }));
      if (f.end) return m;
      m.push(...grid("t", 240, 34, "Scores AS t", IN, rows.map((r) => ({ id: r.id, v: [r.id, r.score] })), (_, k, i) => (!cur ? "idle" : rows[i].score >= cur.score ? "compare" : "dim")));
      if (f.set) m.push(...grid("d", 410, 34, "DISTINCT", [["score", 84]], f.set.map((v) => ({ id: v, v: [v] })), () => "found"), label("lc", 560, 56, "COUNT"), mark.cell("cnt", 560, 64, 130, 36, f.set.length, { size: 17, state: "found" }));
      return m;
    },
  };

  // ---------- 3. spoj ----------
  const X0 = 150, CW = 62;
  const join = {
    id: "spoj", tab: "3. Spoj i GROUP BY", name: "Spoj sa različitim ocenama", file: "join_distinct", technique: ["Table join", "GROUP BY and aggregates", "Ranking"],
    title: "Napravi parove, pa prebroj koliko ih ima svaki red", height: 350, time: "O(n²)", space: "O(n)",
    lead: "Različite ocene se izdvoje jednom. Zatim se svaki red spoji sa svima koje nisu manje od njegove, i broj parova po redu je rang.",
    pro: "Različite ocene se traže jednom, a ne za svaki red; radi i bez prozorskih funkcija", con: "Broj parova raste kao n · d, gde je d broj različitih ocena",
    why: [["Prednost", "Kad je različitih ocena malo, parova je malo i za dugačku tabelu."], ["Mana", "Kad su sve ocene različite, parova je oko n² / 2."]],
    article: [
      ["Ideja", `
        <p>Umesto da svaki red sam traži ocene, ${concept("spajanje-tabela", "spoj")} sve parove napravi odjednom. Levo je red ${code("s")}, desno jedna od različitih ocena ${code("t")}. Uslov nije jednakost, nego ${code("&gt;=")}, pa jedan red može da dobije više parova. ${concept("group-by-i-agregati", "GROUP BY")} ih zatim opet skupi po redu i prebroji.</p>`],
      ["Zašto je tačno", `
        <p>Red sa ocenom x dobija po jedan par za svaku različitu ocenu koja nije manja od x. To je isti broj koji računa i podupit. Razlika je u tome kad se gleda: podupit broji pa zaboravi, a ovde parovi postoje kao redovi.</p>
        <p>Običan ${code("JOIN")} je dovoljan. Svaki red ima bar par sa sopstvenom ocenom, pa nijedan ne ispadne.</p>`],
      ["Zašto i id u GROUP BY", `
        <p>Zadatak traži sve redove. Grupa samo po oceni bi dva reda sa ocenom 400 spojila u jedan, i uz to sabrala njihove parove, pa bi i rang bio pogrešan. Zato je grupa jedan red ulaza, a njega određuje ${code("id")}. ${code("s.score")} je naveden da bi smeo da stoji u ${code("SELECT")} i u bazama koje ne znaju da ga ${code("id")} već određuje.</p>`],
      ["Složenost", `
        <p>Parova je najviše n · d. Za 10.000 redova i 50 različitih ocena to je najviše 500.000, a podupit bi bez indeksa pročitao 100 miliona redova. Kad su sve ocene različite, d = n i prednost nestaje.</p>
        <p>Memorija je O(n) kad se redovi čitaju po ${code("id")}, jer je tada svaka grupa gotova čim se pređe na sledeći red. Bez ključa nad ${code("id")} baza može da uređuje sve parove, i tada joj treba mesta za njih. Provereno u SQLite-u: različite ocene se čuvaju jednom (${code("MATERIALIZE t")}), a sa ključem nad ${code("id")} grupisanje ne traži posebno uređivanje.</p>`],
      ["Zamke", `
        <ul><li><b>Spoj sa celom tabelom, bez ${code("DISTINCT")},</b> broji jednake ocene više puta. Popravlja se i sa ${code("COUNT(DISTINCT t.score)")}, ali su parovi tada već napravljeni.</li>
        <li><b>Nejednakost u ${code("ON")}</b> ne može da se reši heš tabelom, koja ume samo „jednako“. Zato ovakav spoj ostaje petlja u petlji.</li></ul>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length, answer = reference(input), scale = distinct(rows).sort((a, b) => b - a);
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "ORDER BY s.score DESC;" : "FROM Scores AS s"] }));
      const f = [
        { upTo: 0, hl: ["FROM Scores AS s"], say: `Levo su redovi kojima treba rang, njih ${n}.` },
        { scale, upTo: 0, hl: ["SELECT DISTINCT score"], say: `Iz iste tabele se izdvoje različite ocene. Ostaje ih ${scale.length}${scale.length < n ? `, jer se jednake ocene broje jednom` : ", koliko i redova, jer se nijedna ne ponavlja"}. Ovo se radi jednom, a ne za svaki red.` },
      ];
      let pairs = 0;
      rows.forEach((r, i) => {
        const hit = scale.filter((v) => v >= r.score);
        pairs += hit.length;
        f.push({ scale, i, upTo: i + 1, hl: ["ON t.score >= s.score"], say: i ? `Red ${r.id}, ocena ${r.score}: ${count(hit.length, "par", "para", "parova")}.${hit.length === 1 ? " Samo sa sopstvenom ocenom, jer veće nema." : ""}` : `Red ${r.id} ima ocenu ${r.score}. Uparuje se sa svakom različitom ocenom koja nije manja: ${list(hit)}. To je ${count(hit.length, "par", "para", "parova")} od jednog reda.` });
      });
      f.push({ scale, upTo: n, counted: true, hl: ["COUNT(*) AS", "GROUP BY s.id, s.score"], say: `Ukupno parova: ${pairs}. ${code("GROUP BY")} skuplja parove istog reda, a ${code("COUNT(*)")} ih broji. Opet postoji po jedan red za svaki red ulaza, sada sa rangom.` });
      const t = rows.find((r) => rows.filter((x) => x.score === r.score).length > 1);
      if (t) {
        const same = rows.filter((x) => x.score === t.score), right = scale.indexOf(t.score) + 1;
        f.push({ scale, upTo: n, counted: true, merged: t.score, hl: ["GROUP BY s.id, s.score"], say: `Zamka: da u grupi piše samo ${code("s.score")}, ${rowsWord(same.length)} sa ocenom ${t.score} ${same.length < 5 ? "postala bi" : "postalo bi"} jedan, sa ${same.length} · ${right} = ${same.length * right} ${noun(same.length * right, "parom", "para", "parova")}. Izlaz bi imao manje redova, a rang ${right} bi postao ${same.length * right}.` });
      }
      f.push({ end: true, upTo: 0, answer, hl: ["ORDER BY s.score DESC;"], say: `Uređeno po oceni. Parova je bilo ${pairs}${n * n > pairs ? `, a podupit je za isti ulaz pročitao ${n * n} redova. Što je različitih ocena manje, ta razlika je veća` : ""}.` });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f);
      const rows = rowsOf(input), y = 66, at = (i) => y + 30 + i * RH;
      const rankOf = new Map(reference(input).map((a) => [a.score, a.rank]));
      if (f.end) return grid("s", 16, y, "izlaz (id samo za praćenje)", [...IN, ["rank", 62]], sorted(rows).map((r) => ({ id: r.id, v: [r.id, r.score, rankOf.get(r.score)] })), (_, k) => (k ? "found" : "dim"));
      const m = grid("s", 16, y, "Scores AS s", IN, rows.map((r) => ({ id: r.id, v: [r.id, r.score] })), (r, _, i) => (f.merged != null ? (rows[i].score === f.merged ? "compare" : "dim") : i === f.i ? "active" : i < f.upTo ? "seen" : "idle"));
      if (!f.scale) return m;
      m.push(label("lt", X0, 34, "t: različite ocene"));
      f.scale.forEach((v, c) => {
        m.push(mark.cell(`t${v}`, X0 + c * CW, 46, CW - 4, 26, v, { size: 13, state: f.i != null && v >= rows[f.i].score ? "compare" : "idle" }));
        rows.forEach((r, i) => { if (i < f.upTo) m.push(mark.cell(`p${r.id}_${v}`, X0 + c * CW, at(i), CW - 4, 26, v >= r.score ? "par" : "", { size: 12, state: v < r.score ? "ghost" : f.merged != null ? (r.score === f.merged ? "compare" : "dim") : i === f.i ? "found" : "seen" })); });
      });
      if (f.counted) {
        m.push(label("lc", 660, 64, "COUNT(*)"));
        rows.forEach((r, i) => {
          const k = rankOf.get(r.score), group = rows.filter((x) => x.score === r.score), mine = r.score === f.merged, head = group[0] === r;
          m.push(mark.cell(`c${r.id}`, 660, at(i), 70, 26, mine ? (head ? k * group.length : "") : k, { size: 14, state: f.merged == null ? "found" : mine ? (head ? "compare" : "ghost") : "dim" }));
        });
      }
      return m;
    },
  };

  LC.start({
    number: 178, title: "Rank Scores", difficulty: "Srednje", url: "https://leetcode.com/problems/rank-scores/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "samo vežba: rang je gotova funkcija baze (DENSE_RANK), a u programu je to brojanje promena posle sortiranja",
      summary: "Svakoj oceni dodeli rang od najveće; jednake ocene dele rang, a posle njih nema preskakanja.",
      topics: ["Databases"],
      techniques: ["Ranking", "Window function", "Subquery", "Table join", "GROUP BY and aggregates"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 70 }],
      presets: [
        { label: "Primer iz zadatka (× 100)", values: { tabele: "Scores: 1 350 | 2 365 | 3 400 | 4 385 | 5 400 | 6 365" } },
        { label: "Jednake samo najniže", values: { tabele: "Scores: 1 300 | 2 500 | 3 300 | 4 400" } },
        { label: "Bez jednakih", values: { tabele: "Scores: 1 310 | 2 290 | 3 400 | 4 375" } },
        { label: "Sve iste", values: { tabele: "Scores: 1 350 | 2 350 | 3 350" } },
        { label: "Jedna ocena", values: { tabele: "Scores: 1 400" } },
        { label: "Prazna tabela", values: { tabele: "Scores:" } },
      ],
      parse({ tabele }) {
        const tables = sql.parse(tabele, schema), rows = tables.Scores;
        if (rows.length > 8) throw new Error("Za prikaz najviše 8 redova.");
        for (const [id, score] of rows) if (id == null || score == null || id < 1 || id > 999 || score < 0 || score > 9999) throw new Error("id je od 1 do 999, a ocena ceo broj od 0 do 9999.");
        if (new Set(rows.map((r) => r[0])).size < rows.length) throw new Error("id je ključ tabele, pa ne sme da se ponovi.");
        return { tables };
      },
      random(rnd) {
        const n = Math.floor(rnd() * 9), top = 1 + Math.floor(rnd() * 8);
        return { tables: { Scores: Array.from({ length: n }, (_, i) => [i + 1, 100 * (1 + Math.floor(rnd() * top))]) } };
      },
      valid: (input, answer) => JSON.stringify(answer) === JSON.stringify(reference(input)),
    },
    sql: { tables: schema, ordered: true },
    scenes: [task, dense, correlated, join],
    compare: {
      verdictTitle: "Izabrano: DENSE_RANK",
      verdict: () => `<p>Sva tri upita su tačna. ${code("DENSE_RANK")} je izabran jer jedini ne raste sa kvadratom broja redova: jedno uređivanje, pa jedan prolaz, O(n log n). Uz to je najkraći i ne može da se pogreši u ${code("DISTINCT")} ili u ${code("&gt;=")}.</p>
        <ul><li><b>Gde izabrano gubi:</b> u MySQL-u 5.7 i starijem uopšte ne radi. Tu ostaju druga dva.</li>
        <li><b>I gde još:</b> kad treba rang samo jedne ocene. Tada je dovoljno jednom prebrojati različite veće ocene, bez uređivanja cele tabele.</li>
        <li><b>Brzina nije merena.</b> Složenost je izvedena iz načina računanja, a planovi su pogledani samo u SQLite-u.</li></ul>`,
      article: [
        ["Isti broj, tri puta izračunat drugačije", `
          <table><thead><tr><th></th><th>DENSE_RANK</th><th>podupit</th><th>spoj</th></tr></thead><tbody>
          <tr><td>rang je</td><td>broj promena do ovog reda</td><td>broj različitih ocena koje nisu manje</td><td>broj parova ovog reda</td></tr>
          <tr><td>bez indeksa</td><td>jedno uređivanje</td><td>n čitanja cele tabele</td><td>najviše n · d parova</td></tr>
          <tr><td>indeks nad ocenom</td><td>uređivanje može da otpadne</td><td>čita se samo deo tabele, i dalje O(n²)</td><td>brže se nalaze različite ocene</td></tr>
          <tr><td>najlakša greška</td><td>${code("RANK")} umesto ${code("DENSE_RANK")}</td><td>zaboravljen ${code("DISTINCT")}</td><td>zaboravljen ${code("id")} u grupi</td></tr></tbody></table>`],
        ["Iz stvarnog sveta", `
          <p>Pre upita pitaj koje pravilo važi. Na sportskoj tabeli posle dva prva mesta obično ide treće, to je ${code("RANK")}. Za platne razrede ili „tri najveće cene“ broji se različita vrednost, to je ${code("DENSE_RANK")}. Za stranice rezultata treba tačno deset redova, to je ${code("ROW_NUMBER")}, uz dodatnu kolonu u ${code("ORDER BY")} da redosled jednakih bude uvek isti.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Promenljive u upitu</b> (${code("@rank := @rank + 1")}) su stari način u MySQL-u. Oslanjaju se na redosled izvršavanja koji MySQL ne obećava, i ta upotreba je označena kao zastarela.</li>
          <li><b>Rang lista, pa spoj po oceni.</b> Prvo se rangiraju samo različite ocene, pa se rang pridruži svakom redu. To je spoj sa ove stranice, samo sa grupisanjem pre spajanja: bolje je kad se ista ocena javlja mnogo puta, a ideja je ista.</li>
          <li><b>${code("ROW_NUMBER")} i ${code("RANK")}</b> daju pogrešan odgovor, što se vidi u prvoj sceni.</li></ul>`],
      ],
    },
  });
})();
