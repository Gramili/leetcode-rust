// Validate IP Address: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const partsText = (n) => `${n} ${plural(n, "deo", "dela", "delova")}`;
  const MAX = 40, SHOW = 9;
  const MARK = { ".": "tačka", ":": "dvotačka" };

  // ---------- pravila, napisana odvojeno od Rusta ----------
  const V4 = /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(?!$)|$)){4}$/, V6 = /^([0-9a-fA-F]{1,4}(:(?!$)|$)){8}$/;
  const answerOf = (s) => (V4.test(s) ? "IPv4" : V6.test(s) ? "IPv6" : "Neither");
  /** Zašto deo nije ispravan; prazan tekst znači da jeste. */
  function faultV4(p) {
    if (!p) return "deo je prazan";
    if (p.length > 3) return `ima ${signs(p.length)}, a dozvoljena su najviše tri`;
    const bad = [...p].find((c) => !/\d/.test(c));
    if (bad) return `${code(bad)} nije cifra`;
    if (p.length > 1 && p[0] === "0") return "počinje suvišnom nulom";
    return Number(p) > 255 ? `${p} je veće od 255` : "";
  }
  function faultV6(p) {
    if (!p) return "deo je prazan";
    if (p.length > 4) return `ima ${signs(p.length)}, a dozvoljena su najviše četiri`;
    const bad = [...p].find((c) => !/[0-9a-f]/i.test(c));
    return bad ? `${code(bad)} nije heksadecimalna cifra` : "";
  }
  /** Šta Rust prihvata kao Ipv6Addr: osam grupa, uz "::" i IPv4 na kraju. */
  function rustV6(s) {
    const halves = s.split("::");
    if (halves.length > 2) return false;
    const count = (text, last) => {
      if (text === "") return 0;
      const groups = text.split(":");
      let n = 0;
      for (const [i, g] of groups.entries()) {
        if (last && i === groups.length - 1 && V4.test(g)) n += 2;
        else if (!faultV6(g)) n++;
        else return NaN;
      }
      return n;
    };
    return halves.length === 1 ? s !== "" && count(s, true) === 8 : count(halves[0], false) + count(halves[1], true) <= 7;
  }

  // ---------- crtanje ----------
  const stepOf = (n) => Math.min(33, (W - 40) / n);
  function row(s, state) {
    const step = stepOf(s.length), left = (W - s.length * step) / 2;
    return [...s].map((c, i) => mark.cell("c" + i, left + i * step, 44, step - 2, 36, c, { size: step < 24 ? 13 : 17, state: state(i) }));
  }
  /** Mesta delova u tekstu: [početak, kraj), za isticanje slova. */
  function spans(s, sign) { let from = 0; return s.split(sign).map((p) => { const x = [from, from + p.length]; from += p.length + 1; return x; }); }
  /** Delovi kao kutije; iza osme staje samo koliko ih još ima. */
  function boxes(parts, state, y = 132) {
    const many = parts.length > SHOW, shown = many ? parts.slice(0, SHOW - 1) : parts, w = 78, all = shown.length + (many ? 1 : 0), left = (W - all * (w + 4)) / 2;
    const out = shown.map((p, i) => mark.cell("p" + i, left + i * (w + 4), y, w, 40, p === "" ? "prazan" : p.length > 9 ? `${p.slice(0, 8)}…` : p, { size: 12, state: state(i) }));
    if (many) out.push(mark.cell("more", left + (SHOW - 1) * (w + 4), y, w, 40, `još ${parts.length - SHOW + 1}`, { size: 12, state: "dim" }));
    return out;
  }
  const head = (t) => mark.text("head", W / 2, 26, t, { anchor: "middle", cls: "label", size: 15 });
  const foot = (t, y) => mark.text("foot", W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 });
  const finalState = (a) => (a === "Neither" ? "compare" : "found");
  const quoted = (p) => (p === "" ? "prazan" : code(p.length > 12 ? `${p.slice(0, 11)}…` : p));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva zapisa, i sve ostalo", height: 230,
    lead: "Dat je tekst od slova, cifara, tačaka i dvotački. Reci da li je to IPv4 adresa, IPv6 adresa ili nijedno od ta dva.",
    frames({ s }) {
      const f = [], dots = s.split(".").length, colons = s.split(":").length, ans = answerOf(s);
      const sign = dots === 4 ? "." : colons > 1 ? ":" : dots > 1 ? "." : "", parts = sign ? s.split(sign) : [s], fault = sign === "." ? faultV4 : faultV6, want = sign === "." ? 4 : 8;
      f.push({ say: `Tekst ima ${signs(s.length)}. Vrednost adrese se ne traži, samo da li je zapis ispravan i koje je vrste.` });
      f.push({ sign, hot: sign, head: sign ? `razdvajača: ${parts.length - 1}` : "nema razdvajača", say: sign ? `Razdvajač je ${MARK[sign]}. Zato ovo može da bude samo ${sign === "." ? "IPv4: četiri dela" : "IPv6: osam delova"}.` : "Nema ni tačke ni dvotačke, pa ne može da bude nijedna adresa." });
      if (sign) f.push({ sign, parts, head: `${partsText(parts.length)}, treba ${want}`, say: `${parts.length === want ? "Broj delova je tačan" : `Delova je ${parts.length}, a treba ih ${want}`}. ${parts.includes("") ? "Između dva razdvajača zaredom, ili posle onog na kraju, stoji <b>prazan</b> deo. I on se broji." : sign === "." ? "Svaki mora da bude broj od 0 do 255, bez nule na početku." : "Svaki mora da ima jednu do četiri heksadecimalne cifre. Nule na početku ovde ne smetaju."}` });
      const bad = sign ? parts.findIndex((p) => fault(p)) : -1;
      if (bad >= 0) f.push({ sign, parts, bad, head: `deo ${bad + 1} nije ispravan`, say: `Prvi neispravan deo je ${bad + 1}. po redu: ${fault(parts[bad])}. Jedan je dovoljan.` });
      f.push({ sign, parts: sign ? parts : null, bad, done: true, answer: ans, head: "odgovor", foot: ans, say: `Odgovor je <b>${ans}</b>.${ans === "Neither" && rustV6(s) ? " A ipak, ovo je u stvarnom svetu ispravna IPv6 adresa, zapisana skraćeno. Zadatak skraćivanje ne dozvoljava." : ""}` });
      return f;
    },
    draw(f, { s }) {
      const at = f.bad >= 0 ? spans(s, f.sign)[f.bad] : null;
      return [head(f.head ?? signs(s.length)), ...row(s, (i) => (f.done ? finalState(f.answer) : at && i >= at[0] && i < at[1] ? "compare" : f.sign && s[i] === f.sign ? "active" : f.sign ? "seen" : "idle")), ...(f.parts ? boxes(f.parts, (i) => (f.done ? (f.bad === i || (f.bad < 0 && f.answer === "Neither") ? "compare" : f.answer === "Neither" ? "dim" : "found") : f.bad === i ? "compare" : f.bad >= 0 && i > f.bad ? "dim" : "seen")) : []), ...(f.foot ? [foot(f.foot, 212)] : [])];
    },
    article: [
      ["Dva oblika", `
        <ul><li><b>IPv4</b> su četiri broja od 0 do 255, razdvojena tačkama: ${code("172.16.254.1")}. Suvišna nula na početku nije dozvoljena, a sama nula jeste.</li>
        <li><b>IPv6</b> je osam delova razdvojenih dvotačkama. Svaki ima jednu do četiri heksadecimalne cifre, velikim ili malim slovima: ${code("2001:0db8:85a3:0:0:8A2E:0370:7334")}. Nule na početku su dozvoljene.</li></ul>
        <p>Odgovor je tačno jedna od reči ${code("IPv4")}, ${code("IPv6")} i ${code("Neither")}.</p>`],
      ["Primeri za proveru", `
        <table><thead><tr><th>Tekst</th><th>Odgovor</th><th>Zašto</th></tr></thead><tbody>
        <tr><td><code>0.0.0.0</code></td><td>IPv4</td><td>sama nula nije suvišna</td></tr>
        <tr><td><code>1.1.1.00</code></td><td>Neither</td><td>suvišna nula</td></tr>
        <tr><td><code>1.1.1.256</code></td><td>Neither</td><td>preko 255</td></tr>
        <tr><td><code>1.1.1.1.</code></td><td>Neither</td><td>iza poslednje tačke je prazan peti deo</td></tr>
        <tr><td><code>1.1.1.1.1</code></td><td>Neither</td><td>pet delova</td></tr>
        <tr><td><code>1:2:3:4:5:6:7:00a8</code></td><td>IPv6</td><td>nule su ovde dozvoljene</td></tr>
        <tr><td><code>1:2:3:4:5:6:7:000a8</code></td><td>Neither</td><td>pet cifara</td></tr>
        <tr><td><code>1:2:3:4:5:6:7:g</code></td><td>Neither</td><td>heksadecimalne cifre idu do f</td></tr></tbody></table>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Prazni delovi.</b> Podela koja prazne delove preskače pretvori ${code("1.1.1.1.")} u ispravnu adresu.</li>
        <li><b>Vodeće nule.</b> Za IPv4 su greška, za IPv6 nisu. Ko napiše jednu proveru za obe vrste, pogreši kod jedne.</li>
        <li><b>Veoma dugačak deo.</b> Dužina teksta u zadatku nije ograničena, pa broj od dvadeset cifara ne staje ni u jedan uobičajen tip. Dužina dela se zato proverava pre računanja.</li></ul>`],
      ["Šta zadatak garantuje", `
        <p>Tekst ima samo engleska slova, cifre, tačku i dvotačku. Nema razmaka, znaka plus ni minus. Rešenja ovde ipak odbijaju i njih, bez pada programa; to proverava test ${code("neither_kind")}.</p>`],
      ["Srodni zadaci", `
        <p>${problem("0093", "restore_ip_addresses", "Restore IP Addresses")} ima iste cifre bez tačaka, i traži gde one mogu da stoje. ${problem("0065", "valid_number", "Valid Number")} je ista vrsta posla sa zapisom broja, a ${problem("0165", "compare_version", "Compare Version Numbers")} deli tekst na tačkama, ali tamo suvišne nule ne smetaju.</p>`],
    ],
  };

  // ---------- 1. podela ----------
  const split = {
    id: "podela", tab: "1. Podela na delove", name: "Podela na delove", file: "split_parts", technique: ["Simulation"], title: "Preseci, prebroj, pa proveri svaki deo", height: 230,
    time: "O(n)", space: "O(1)",
    lead: "Tekst se preseče na tačkama. Ako su delovi četiri i svi ispravni, to je IPv4. Ako nije, isto se proba sa dvotačkama i osam delova.",
    pro: "Svako pravilo iz zadatka je jedan red koda", con: "Tekst se čita više puta: za brojanje delova, pa za proveru",
    why: [["Prednost", "Pravila za IPv4 i IPv6 stoje odvojeno, pa se ne mešaju."], ["Zamka", "Dužina dela mora da se proveri pre čitanja broja."]],
    frames({ s }) {
      const f = [];
      f.push({ hl: ["let decimal = |part: &str| {", "let hex = |part: &str| {"], say: "Dve male funkcije opisuju ispravan deo: jedna za IPv4, druga za IPv6. Sve ostalo je podela i brojanje." });
      const attempt = (sign, want, fault, name, count, check) => {
        const parts = s.split(sign);
        f.push({ sign, parts, head: `${MARK[sign]}: ${partsText(parts.length)}`, hl: [count], say: `Presečeno na ${sign === "." ? "tačkama" : "dvotačkama"}: ${partsText(parts.length)}, a za ${name} treba ${want}. ${parts.length === want ? `Broj je tačan${parts.includes("") ? ", iako je jedan deo prazan: <code>split</code> ga ne preskače" : ""}.` : `${name} otpada bez gledanja u delove.`}` });
        if (parts.length !== want) return false;
        for (const [i, p] of parts.entries()) {
          const bad = fault(p);
          f.push({ sign, parts, at: i, bad: !!bad, head: `deo ${i + 1} od ${want}`, hl: [check], say: `Deo ${i + 1}${p ? `, ${quoted(p)}: ` : " "}${bad ? `${p ? bad : "je prazan"}. <b>Nije ispravan</b>, i ${code("all")} staje.` : i === 0 ? (sign === "." ? "do tri cifre, bez suvišne nule, najviše 255. Ispravan." : "jedna do četiri heksadecimalne cifre. Ispravan.") : "ispravan."}` });
          if (bad) return false;
        }
        return true;
      };
      const ans = attempt(".", 4, faultV4, "IPv4", "parts('.').count() == 4", "parts('.').all(decimal)") ? "IPv4" : attempt(":", 8, faultV6, "IPv6", "parts(':').count() == 8", "parts(':').all(hex)") ? "IPv6" : "Neither";
      const last = f.at(-1);
      f.push({ ...last, at: null, bad: false, done: true, answer: ans, head: "odgovor", foot: ans, hl: ["answer.to_string()"], say: ans === "Neither" ? "Nijedan od dva pokušaja nije uspeo, pa je odgovor <b>Neither</b>." : `Svi delovi su ispravni: <b>${ans}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const at = f.at != null ? spans(s, f.sign)[f.at] : null;
      return [head(f.head ?? signs(s.length)), ...row(s, (i) => (f.done ? finalState(f.answer) : at && i >= at[0] && i < at[1] ? (f.bad ? "compare" : "active") : f.sign && s[i] === f.sign ? "active" : at && i < at[0] ? "seen" : "idle")), ...(f.parts ? boxes(f.parts, (i) => (f.done ? (f.answer === "Neither" ? "dim" : "found") : f.at == null ? "idle" : i < f.at ? "found" : i === f.at ? (f.bad ? "compare" : "active") : "idle")) : []), ...(f.foot ? [foot(f.foot, 212)] : [])];
    },
    article: [
      ["Ideja", `
        <p>Adresa je spisak delova sa razdvajačem između. Kad se preseče, ostaju dva pitanja: koliko delova ima, i da li je svaki ispravan. Na oba se odgovara posebno.</p>`],
      ["Zašto je tačno", `
        <p>${concept("split", "split")} vraća tačno jedan deo više nego što ima razdvajača, i nijedan ne preskače. Broj delova je zato i provera broja tačaka. Razdvajač koji je na početku, na kraju ili udvojen ostavi prazan deo, a prazan deo pada na proveri dužine. Pogrešan razdvajač ne treba posebno tražiti: ${code("1:2")} u IPv4 pokušaju je deo koji ima znak što nije cifra.</p>`],
      ["Redosled uslova", `
        <p>U ${code("decimal")} dužina ide prva. Posle nje se zna da deo ima najviše tri znaka, pa ${code("parse::<u16>()")} čita najviše 999. Bez te provere bi deo od dvadeset cifara tražio veći tip. Rust bi tada vratio grešku, a u jezicima gde se broj tiho prelije ${code("4294967297")} može da postane 1 i prođe.</p>
        <p>Provera cifara ide pre čitanja iz drugog razloga: ${concept("parse", "parse")} prihvata i ${code("+5")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tekst se pročita najviše četiri puta: brojanje i provera, za svaku vrstu. <b>Dodatna memorija, O(1)</b>: delovi su pogledi u isti tekst i ne skupljaju se ni u kakav niz.</p>`],
      ["Zamke", `
        <ul><li><b>${code("split_whitespace")} i slične podele</b> preskaču prazne delove. Ovde je baš to pogrešno.</li>
        <li><b>Provera ${code("part == \"0\"")}.</b> Sama nula je ispravna, a ${code("00")} nije. Zato uslov gleda dužinu i prvi znak zajedno.</li>
        <li><b>${code("is_alphanumeric")} umesto heksadecimalne provere</b> propusti slova od g do z.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("parts")} je zatvorenje koje svaki put napravi nov iterator, jer se iterator troši čitanjem.</li>
        <li>${code("is_ok_and")} iz rezultata odmah uzima vrednost i ispituje je, a za grešku daje ${code("false")}.</li>
        <li>${code("is_ascii_hexdigit")} prihvata oba oblika slova. Cela porodica je na stranici ${concept("is-ascii-alphanumeric", "is_ascii_alphanumeric")}.</li></ul>`],
    ],
  };

  // ---------- 2. jedan prolaz ----------
  const one = {
    id: "prolaz", tab: "2. Jedan prolaz", name: "Jedan prolaz", file: "one_pass", best: true, technique: ["Finite automaton"], title: "Znak po znak, sa pet malih podataka", height: 230,
    time: "O(n)", space: "O(1)",
    lead: "Tekst se čita jednom, sleva udesno. Pamti se vrsta, koliko je delova završeno, i o trenutnom delu: dužina, vrednost i da li ima slova.",
    pro: "Svaki znak se pogleda jednom, i staje se na prvoj sigurnoj grešci", con: "Pravila za obe vrste su u istoj petlji, pa se teže čita",
    why: [["Ključ", "O delu nije bitan sam tekst, nego samo tri broja izračunata iz njega."], ["Zamka", "Iza poslednjeg dela nema razdvajača, pa mora da se zatvori posle petlje."]],
    frames({ s }) {
      const f = [], st = { kind: "", closed: 0, len: 0, value: 0, letters: false };
      const digits = (v) => 1 + (v > 9) + (v > 99);
      const fits = () => (st.kind === ":" ? st.len > 0 : !st.letters && st.value <= 255 && st.len === digits(st.value));
      const push = (o) => f.push({ ...st, ...o });
      const why = () => (st.len === 0 ? "deo je prazan" : st.kind === ":" ? "" : st.letters ? "deo ima slovo" : st.value > 255 ? `${st.value} je veće od 255` : `vrednost ${st.value} se piše sa ${digits(st.value)} ${digits(st.value) === 1 ? "cifrom" : "cifre"}, a deo ih ima ${st.len}: nula na početku je suvišna`);
      const stop = (i, say, hl) => { push({ i, bad: true, say, hl }); push({ i, bad: true, done: true, answer: "Neither", hl: ["scan(query_ip.as_bytes()).unwrap_or(\"Neither\").to_string()"], say: `Nijedan nastavak to ne može da popravi. Odgovor je <b>Neither</b>${s.length - i - 1 > 0 ? `, a preostalih ${signs(s.length - i - 1)} nije ni pročitano` : ""}.` }); return f; };
      push({ hl: ["let mut kind = 0;", "let (mut len, mut value, mut letters) = (0_u32, 0_u32, false);"], say: "Na početku se ne zna ni vrsta. Prvi deo može da pripada i jednoj i drugoj, pa se o njemu pamti sve što bi ijednoj zatrebalo." });
      let told = {};
      for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (/\d/.test(c)) {
          st.len++; st.value = st.value * 10 + Number(c);
          if (st.len <= 4) push({ i, hl: ["value = value * 10 + u32::from(byte - b'0');"], say: `Cifra ${code(c)}: dužina je ${st.len}, vrednost ${st.value}.${told.d ? "" : " Vrednost se računa desetično. Za IPv6 je besmislena, ali tada se i ne koristi."}` });
          told.d = true;
        } else if (/[a-f]/i.test(c)) {
          st.len++; st.letters = true;
          if (st.len <= 4) push({ i, hl: ["letters = true;"], say: `Slovo ${code(c)}: dužina je ${st.len}.${told.l ? "" : " Deo sa slovom može da bude samo iz IPv6."}` });
          told.l = true;
        } else if (c === "." || c === ":") {
          if (st.kind && st.kind !== c) return stop(i, `Stigla je ${MARK[c]}, a dosad je razdvajač bila ${MARK[st.kind]}. Mešanje nije dozvoljeno.`, ["if kind != 0 && kind != byte {"]);
          const fresh = !st.kind; st.kind = c;
          if (!fits()) return stop(i, `${MARK[c][0].toUpperCase() + MARK[c].slice(1)} zatvara deo, a on nije ispravan: ${why()}.`, ["kind = byte;"]);
          st.closed++; st.len = 0; st.value = 0; st.letters = false;
          push({ i, hl: ["closed += 1;", "(len, value, letters) = (0, 0, false);"], say: `${MARK[c][0].toUpperCase() + MARK[c].slice(1)} zatvara ispravan deo, ${st.closed}. po redu.${fresh ? ` Od sada je vrsta poznata: ${c === "." ? "IPv4" : "IPv6"}.` : ""} Podaci o delu kreću ispočetka.` });
        } else return stop(i, `${code(c)} nije ni cifra, ni slovo od a do f, ni razdvajač.`, ["match byte {"]);
        if (st.len > 4) return stop(i, `Deo je stigao do pet znakova, a nijedna vrsta ne dozvoljava više od četiri. Zbog ovog izlaza ${code("value")} nikad ne pređe 99.999, ma koliko tekst bio dugačak.`, ["if len > 4 {"]);
      }
      const n = s.length;
      if (!st.kind) { push({ i: n, bad: true, done: true, answer: "Neither", hl: ["_ => None,"], say: "Kraj teksta, a razdvajača nije bilo. Odgovor je <b>Neither</b>." }); return f; }
      if (!fits()) { push({ i: n, bad: true, done: true, answer: "Neither", hl: ["scan(query_ip.as_bytes()).unwrap_or(\"Neither\").to_string()"], say: `Kraj teksta zatvara poslednji deo, a on nije ispravan: ${why()}. Odgovor je <b>Neither</b>.` }); return f; }
      const want = st.kind === "." ? 3 : 7, ok = st.closed === want, ans = ok ? (want === 3 ? "IPv4" : "IPv6") : "Neither";
      push({ i: n, bad: !ok, done: true, answer: ans, hl: [ok ? (want === 3 ? "(b'.', 3) => Some(\"IPv4\")," : "(b':', 7) => Some(\"IPv6\"),") : "_ => None,"], say: `Kraj teksta zatvara poslednji deo, i on je ispravan. Razdvajača je bilo ${st.closed}, a treba ih ${want}. Odgovor je <b>${ans}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const cells = [["vrsta", f.kind === "." ? "IPv4" : f.kind === ":" ? "IPv6" : "?"], ["closed", f.closed], ["len", f.len], ["value", f.value], ["letters", f.letters ? "da" : "ne"]];
      const w = 116, left = (W - cells.length * (w + 12) + 12) / 2;
      return [head(f.done ? "odgovor" : f.i == null ? signs(s.length) : `znak ${f.i + 1} od ${s.length}`), ...row(s, (i) => (f.done ? (i > f.i ? "dim" : finalState(f.answer)) : f.i == null || i > f.i ? "idle" : i < f.i ? "seen" : f.bad ? "compare" : "active")),
        ...cells.flatMap(([name, v], k) => [mark.text("n" + k, left + k * (w + 12) + w / 2, 118, name, { anchor: "middle", cls: "label", size: 14 }), mark.cell("v" + k, left + k * (w + 12), 128, w, 40, v, { size: 16, state: f.done ? "dim" : f.i == null ? "idle" : "seen" })]), ...(f.done ? [foot(f.answer, 212)] : [])];
    },
    article: [
      ["Ideja", `
        <p>Da bi se deo ocenio kad stigne razdvajač, ne mora da se zapamti kako je izgledao. Dovoljno je troje: koliko znakova ima, kolika mu je desetična vrednost, i da li se pojavilo slovo. Uz vrstu i broj završenih delova, to je sve što se nosi od znaka do znaka. Takav postupak je ${concept("konacni-automat", "automat")}, samo sa brojevima umesto tabele prelaza.</p>`],
      ["Vodeća nula bez pamćenja prvog znaka", `
        <p>Broj bez suvišnih nula ima tačno onoliko cifara koliko njegova vrednost traži: jednu do 9, dve do 99, tri do 255. Zato je dovoljno uporediti dužinu i vrednost:</p>
        <pre>"7"    vrednost 7,  treba 1 cifra,  ima 1  ->  dobro
"07"   vrednost 7,  treba 1 cifra,  ima 2  ->  suvišna nula
""     vrednost 0,  treba 1 cifra,  ima 0  ->  prazan deo
"0"    vrednost 0,  treba 1 cifra,  ima 1  ->  dobro</pre>
        <p>Isto poređenje hvata i praznu i predugačku mogućnost.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog znaka važi: ${code("closed")} delova je završeno i svi su ispravni za vrstu ${code("kind")}, a ${code("len")}, ${code("value")} i ${code("letters")} opisuju tačno ono što je pročitano od poslednjeg razdvajača. Kad se tekst završi, preostaje da se poslednji deo oceni i da se prebroje razdvajači.</p>`],
      ["Prekoračenje", `
        <p>Čim deo dobije peti znak, izlazi se. Vrednost je tada najviše 99.999, pa ${code("u32")} ne može da se prelije ni na tekstu od sto hiljada devetki. Da je provera dužine tek kod razdvajača, takav tekst bi oborio program u debug izdanju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u najgorem slučaju, jedan pogled po znaku. Zapravo je i manje: ispravan deo ima najviše četiri znaka i najviše je osam delova, pa posle najviše četrdesetak znakova odgovor sigurno postoji, osim kad je delova previše a svi su ispravni. <b>Dodatna memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("match", "match")} nad bajtom, sa opsezima ${code("b'0'..=b'9'")}, pokriva sve vrste znakova na jednom mestu.</li>
        <li>${code("scan")} vraća ${code("Option")}, pa se svaka greška završava sa ${code("return None")}, a reč ${code("Neither")} piše samo na jednom mestu.</li>
        <li>${concept("as-bytes", "as_bytes")} je dovoljno, jer su svi važni znakovi iz ASCII skupa. Bajtovi slova kao č padnu u poslednju granu.</li></ul>`],
    ],
  };

  // ---------- 3. biblioteka ----------
  const library = {
    id: "biblioteka", tab: "3. Biblioteka", name: "Ipv4Addr i Ipv6Addr", file: "std_types", technique: [], title: "Gotovi tipovi, i gde im se pravila razlikuju", height: 250,
    time: "O(n)", space: "O(1)",
    lead: "Standardna biblioteka već ume da pročita obe vrste adresa. Za IPv4 su njena pravila ista kao u zadatku. Za IPv6 su šira, pa dva oblika moraju da se odbiju ručno.",
    pro: "Najkraće, i pravila je već neko ispitao", con: "Bez dve dodatne provere daje pogrešan odgovor na skraćenim adresama",
    why: [["Prednost", "U stvarnom programu je ovo pravi izbor, i to bez dodatnih provera."], ["Zamka", "<code>::1</code> je za biblioteku ispravna adresa, a za zadatak nije."]],
    frames({ s }) {
      const f = [], v4 = V4.test(s), short = s.includes("::"), mixed = s.includes("."), raw = rustV6(s), ans = answerOf(s);
      const g = [null, null, null, null];
      const push = (o) => f.push({ g: [...g], ...o });
      push({ hl: ["use std::net::{Ipv4Addr, Ipv6Addr};"], say: `Tipovi su u modulu ${code("std::net")}. Isti posao koji inače obavlja čitanje broja, ${code("parse")}, ovde pravi adresu ili javlja grešku.` });
      g[0] = v4 ? "found" : "dim";
      push({ now: 0, hl: ["let v4 = query_ip.parse::<Ipv4Addr>().is_ok();"], say: v4 ? `${code("Ipv4Addr")} je pročitao tekst. I on traži tačno četiri broja do 255 i odbija suvišne nule, pa je to i odgovor zadatka.` : `${code("Ipv4Addr")} vraća grešku, pa nije IPv4. Pravila su mu ista kao u zadatku, i tu nema iznenađenja.` });
      if (!v4) {
        g[1] = short ? "compare" : "found";
        push({ now: 1, hl: ["let short = query_ip.contains(\"::\");"], say: short ? `Tekst ima ${code("::")}. U pravim adresama to znači „ovde je niz nula“. Zadatak to ne dozvoljava.${raw ? ` <b>Bez ove provere bi odgovor bio pogrešan:</b> ${code("Ipv6Addr")} ovaj tekst prihvata.` : ""}` : "Nema dve dvotačke zaredom, pa zapis nije skraćen." });
        g[2] = mixed ? "compare" : "found";
        push({ now: 2, hl: ["let mixed = query_ip.contains('.');"], say: mixed ? `Tekst ima tačku. Biblioteka dozvoljava da poslednja dva dela budu zapisana kao IPv4, na primer ${code("::ffff:1.2.3.4")}. Zadatak ne.${raw && !short ? ` <b>Bez ove provere bi odgovor bio pogrešan:</b> ${code("Ipv6Addr")} ovaj tekst prihvata.` : ""}` : "Nema ni tačke, pa na kraju nije umetnuta IPv4 adresa." });
        if (!short && !mixed) { g[3] = raw ? "found" : "compare"; push({ now: 3, hl: ["query_ip.parse::<Ipv6Addr>().is_ok()"], say: raw ? `${code("Ipv6Addr")} je pročitao svih osam delova.` : `${code("Ipv6Addr")} vraća grešku. Koji deo ne valja, ne kaže, ali to ovde ni ne treba.` }); }
      }
      push({ done: true, answer: ans, hl: ["answer.to_string()"], say: `Odgovor je <b>${ans}</b>.${!v4 && (short || mixed) ? ` Do ${code("Ipv6Addr")} nije ni došlo, jer ${code("&&")} staje na prvom netačnom uslovu.` : ""}` });
      return f;
    },
    draw(f, { s }) {
      const names = ["Ipv4Addr", "bez ::", "bez tačke", "Ipv6Addr"], w = 142, left = (W - 4 * (w + 26) + 26) / 2;
      return [head(f.done ? "odgovor" : signs(s.length)), ...row(s, (i) => (f.done ? finalState(f.answer) : (f.now === 1 && (s.startsWith("::", i) || s.startsWith("::", i - 1)) && s[i] === ":") || (f.now === 2 && s[i] === ".") ? "compare" : f.now == null ? "idle" : "seen")),
        ...names.map((t, k) => mark.cell("g" + k, left + k * (w + 26), 122, w, 44, t, { size: 15, state: f.now === k && f.g[k] === "dim" ? "compare" : f.g[k] ?? "ghost" })), ...[1, 2].map((k) => mark.link("a" + k, left + k * (w + 26) + w + 4, 144, left + (k + 1) * (w + 26) - 4, 144, { arrow: true, state: f.g[k] === "found" ? "found" : "idle" })), ...(f.done ? [foot(f.answer, 220)] : [])];
    },
    article: [
      ["Ideja", `
        <p>Tipovi ${code("Ipv4Addr")} i ${code("Ipv6Addr")} čuvaju adresu kao broj, a iz teksta se prave istim ${concept("parse", "parse")} kao i ${code("i32")}. Ako čitanje uspe, tekst je bio ispravan. Više o njima je na stranici ${concept("ipaddr", "IpAddr")}.</p>`],
      ["Tačno u čemu se pravila razlikuju", `
        <p>Tabela nije pisana po sećanju: svaki red proverava test ${code("library_differences")}.</p>
        <table><thead><tr><th>Tekst</th><th>Biblioteka</th><th>Zadatak</th></tr></thead><tbody>
        <tr><td><code>::1</code>, <code>1::</code>, <code>2001:db8::1</code></td><td>prihvata</td><td>odbija</td></tr>
        <tr><td><code>::ffff:1.2.3.4</code></td><td>prihvata</td><td>odbija</td></tr>
        <tr><td><code>1:2:3:4:5:6:1.2.3.4</code></td><td>prihvata</td><td>odbija</td></tr>
        <tr><td><code>01.1.1.1</code>, <code>1.1.1.00</code></td><td>odbija</td><td>odbija</td></tr>
        <tr><td><code>0001:02:003:0:0:0:0:0008</code></td><td>prihvata</td><td>prihvata</td></tr>
        <tr><td><code>00001:2:3:4:5:6:7:8</code></td><td>odbija</td><td>odbija</td></tr>
        <tr><td><code>127.1</code>, <code>0x7f.0.0.1</code></td><td>odbija</td><td>odbija</td></tr></tbody></table>
        <p>Dakle, vodeće nule nisu razlika, iako se to često očekuje. Razlika je samo u dva oblika IPv6 zapisa: skraćenje i IPv4 na kraju.</p>`],
      ["Zašto su dve provere dovoljne", `
        <p>Ako u tekstu nema ni ${code("::")} ni tačke, biblioteci ostaje samo pun zapis: osam grupa od jedne do četiri heksadecimalne cifre. To je tačno pravilo iz zadatka. Sva tri rešenja su upoređena na svim kratkim tekstovima od nekoliko bitnih znakova, u testu ${code("exhaustive")}.</p>`],
      ["Drugi jezici, druga pravila", `
        <p>Ovo važi za Rust. Neke starije funkcije prihvataju i ${code("127.1")}, a cifre sa nulom ispred čitaju kao oktalan broj, pa je ${code("010.0.0.1")} za jedan program 10.0.0.1, a za drugi 8.0.0.1. Baš zato se suvišna nula u novijim bibliotekama odbija. Pre oslanjanja na gotovu funkciju proveri šta ona prihvata, testom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva čitanja adrese i dve kratke pretrage. <b>Dodatna memorija, O(1)</b>: pročitana adresa ima 4, odnosno 16 bajtova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("parse::<Ipv4Addr>()")} radi jer taj tip ispunjava ${code("FromStr")}. Isto važi i za ${code("IpAddr")}, koji prihvata obe vrste.</li>
        <li>${code("contains")} prima i tekst i znak: ${code("\"::\"")} i ${code("'.'")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 468, title: "Validate IP Address", difficulty: "Srednje", url: "https://leetcode.com/problems/validate-ip-address/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "samo vežba: u programu adresu čita IpAddr iz standardne biblioteke, koji usput da i vrednost; ručna provera odbija skraćene IPv6 adrese, a one su u praksi najčešće",
      summary: "Da li je tekst IPv4 adresa, IPv6 adresa bez skraćivanja, ili nijedno?",
      topics: ["Strings"],
      techniques: ["Finite automaton", "Simulation"],
      structures: ["String"],
      rust: ["any and all", "as_bytes", "IpAddr", "is_ascii_alphanumeric", "match", "parse", "split"],
    },
    input: {
      fields: [{ id: "s", label: "queryIP", size: 42 }],
      presets: [
        { label: "Osam delova, jedan prazan", values: { s: "2001:db8:85a3:0::8a2e:370:7334" } },
        { label: "LeetCode 1", values: { s: "172.16.254.1" } },
        { label: "LeetCode 2", values: { s: "2001:0db8:85a3:0:0:8A2E:0370:7334" } },
        { label: "LeetCode 3", values: { s: "256.256.256.256" } },
        { label: "Suvišna nula", values: { s: "192.168.01.1" } },
        { label: "Dvotačka na kraju", values: { s: "2001:0db8:85a3:0:0:8A2E:0370:7334:" } },
        { label: "Pet delova", values: { s: "1.2.3.4.5" } },
        { label: "Ogroman broj", values: { s: "1.1.1.99999999999999999999" } },
        { label: "IPv4 unutar IPv6", values: { s: "1:2:3:4:5:6:1.2.3.4" } },
        { label: "Najkraća skraćena adresa", values: { s: "::1" } },
        { label: "Slovo van opsega", values: { s: "1:2:3:4:5:6:7:g" } },
      ],
      parse(v) {
        const s = v.s.trim().replace(/^"(.*)"$/, "$1");
        if (!s.length || s.length > MAX) throw new Error(`queryIP: za prikaz treba od 1 do ${MAX} znakova.`);
        if (!/^[A-Za-z0-9.:]*$/.test(s)) throw new Error("queryIP: dozvoljena su engleska slova, cifre, tačka i dvotačka.");
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k);
        if (r(5) === 0) return { s: Array.from({ length: 1 + r(12) }, () => "01.:.:9fg"[r(9)]).join("") };
        let s = r(2) ? Array.from({ length: 4 }, () => r(256)).join(".") : Array.from({ length: 8 }, () => r(16 ** (1 + r(4))).toString(16)).join(":");
        if (r(2)) { const i = r(s.length + 1); s = s.slice(0, i) + ["", "0", ".", ":", "g", "9"][r(6)] + s.slice(i + r(2)); }
        return { s: s.slice(0, MAX) || "." };
      },
      valid: ({ s }, ans) => ans === answerOf(s),
    },
    scenes: [task, split, one, library],
    compare: {
      nLabel: "broj znakova",
      layouts: [["v4", "ispravne IPv4"], ["v6", "ispravne IPv6"], ["late", "IPv6, slovo g na kraju"], ["digits", "same cifre"]],
      race: [15],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. Pravljenje ulaza i oslobađanje memorije se ne mere, a pravljenje teksta odgovora se meri kod svih isto. IPv4 adresa ima 7 do 15 znakova, a IPv6 15 do 39; u rasporedu „same cifre“ nema razdvajača, pa tekst može da bude i duži.",
      verdictTitle: "Izabrano: jedan prolaz",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), ns = (v) => (v < 1e3 ? `${num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const kinds = { v4: "ispravne IPv4", v6: "ispravne IPv6", late: "slovo g na kraju", digits: "same cifre" }, names = { split_parts: "podela", std_types: "biblioteka" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.one_pass * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${ns(r[k])} prema ${ns(r.one_pass)}`)));
        const a = at("v4", 15), b = at("v6", 39), d = at("digits", 10000);
        return `<p>Sva tri rešenja su O(n) i bez dodatne memorije, pa odlučuje merenje. Jedan prolaz najdužu IPv4 adresu proveri za ${ns(a.one_pass)}, a najdužu IPv6 za ${ns(b.one_pass)}.</p>
        <ul><li><b>Zašto ne podela:</b> ${ns(a.split_parts)} i ${ns(b.split_parts)}, dakle ${x(a.split_parts, a.one_pass)} i ${x(b.split_parts, b.one_pass)} puta duže, jer se tekst čita više puta. Za čitanje i održavanje je ipak najjasnija.</li>
        <li><b>Zašto ne biblioteka:</b> ${ns(a.std_types)} i ${ns(b.std_types)}, ${x(a.std_types, a.one_pass)} i ${x(b.std_types, b.one_pass)} puta duže. Ona usput izračuna i samu adresu, što ovde niko ne traži.</li>
        <li><b>Dugačak neispravan tekst:</b> 10.000 cifara bez razdvajača jedan prolaz odbije za ${ns(d.one_pass)}, jer staje na petom znaku. Podela ga pročita dvaput, da prebroji delove: ${ns(d.split_parts)}. Biblioteci treba ${ns(d.std_types)}.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu."}</li></ul>`;
      },
      article: [
        ["Šta uzeti u stvarnom programu", `
          <p>Biblioteku, bez dve dodatne provere. Stvarne IPv6 adrese su skoro uvek zapisane skraćeno, pa bi program koji odbija ${code("::1")} odbio i sopstveni računar. A pošto adresa obično treba i kao vrednost, posao oko čitanja nije bačen.</p>
          <p>Ručna provera vredi samo kad pravila zaista nisu ista kao u biblioteci, kao u ovom zadatku.</p>`],
        ["Gde koje rešenje čuva pravila", `
          <ul><li><b>Podela:</b> svako pravilo je poseban uslov, a dve vrste adresa su dve funkcije.</li>
          <li><b>Jedan prolaz:</b> pravila su raspoređena po znakovima, a uslov za suvišnu nulu je skriven u poređenju dužine i vrednosti.</li>
          <li><b>Biblioteka:</b> pravila su u tuđem kodu, a ovde pišu samo razlike.</li></ul>
          <p>Kad se pravilo promeni, prvo je najlakše ispraviti, a drugo najteže.</p>`],
        ["Kako je provereno", `
          <p>Uz primere, napravljeni su <b>svi</b> tekstovi do sedam znakova od ${code("0")}, ${code("2")}, ${code("5")} i tačke, i svi nastavci do pet znakova na ispravan početak ili kraj adrese. Odgovor se poredi sa uzorom koji ne računa: za IPv4 traži deo u spisku svih 256 ispravnih zapisa.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Regularan izraz.</b> Cela provera u dva reda, i ova stranica ga koristi da proveri animacije. Standardna biblioteka Rusta ga nema.</li>
          <li><b>Prvo potražiti razdvajač, pa deliti samo na njemu.</b> Štedi jednu podelu, ali je ideja ista kao u prvom rešenju.</li>
          <li><b>Tabela prelaza</b> kao u zadatku ${problem("0065", "valid_number", "Valid Number")}. Za granicu 255 bi trebalo mnogo stanja, a poređenje sa brojem to reši jednim uslovom.</li></ul>`],
      ],
    },
  });
})();
