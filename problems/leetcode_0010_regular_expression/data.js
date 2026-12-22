// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "dp_row": "pub fn is_match(s: String, p: String) -> bool {\n    let (s, p) = (s.as_bytes(), p.as_bytes());\n    let (m, n) = (s.len(), p.len());\n\n    // row[j]: da li obrazac od mesta j opisuje ceo tekst od mesta i?\n    // Isti red se prepisuje za svako i, od kraja teksta ka početku.\n    let mut row = vec![false; n + 1];\n\n    for i in (0..=m).rev() {\n        // Stara vrednost sa mesta j + 1, dakle odgovor za (i + 1, j + 1).\n        // Sačuvana je posebno, jer je u redu već prepisana.\n        let mut diagonal = row[n];\n\n        // Prazan obrazac opisuje samo prazan tekst.\n        row[n] = i == m;\n\n        for j in (0..n).rev() {\n            let old = row[j]; // odgovor za (i + 1, j), pre prepisivanja\n            let fits = i < m && (p[j] == s[i] || p[j] == b'.');\n\n            row[j] = if p.get(j + 1) == Some(&b'*') {\n                // Nula ponavljanja: isti tekst, obrazac iza zvezdice.\n                // Bar jedno: kraći tekst, isti obrazac.\n                row[j + 2] || (fits && old)\n            } else {\n                // Jedan znak troši jedno slovo: oba ostatka su kraća.\n                fits && diagonal\n            };\n            diagonal = old;\n        }\n        // Na mestu same zvezdice upisano je nešto nevažno: tu nijedan deo\n        // obrasca ne počinje, pa se ta vrednost nigde ne čita.\n    }\n\n    // Ostalo je i = 0: ceo tekst i ceo obrazac.\n    row[0]\n}\n",
  "dp_table": "pub fn is_match(s: String, p: String) -> bool {\n    let (s, p) = (s.as_bytes(), p.as_bytes());\n    let (m, n) = (s.len(), p.len());\n\n    // table[i][j]: da li obrazac od mesta j opisuje ceo tekst od mesta i?\n    // Red i kolona više su za prazan ostatak teksta i obrasca.\n    let mut table = vec![vec![false; n + 1]; m + 1];\n\n    // Prazan obrazac opisuje prazan tekst, a nijedan drugi.\n    table[m][n] = true;\n\n    // Od kraja ka početku, jer odgovor zavisi od kraćih ostataka.\n    for i in (0..=m).rev() {\n        for j in (0..n).rev() {\n            let fits = i < m && (p[j] == s[i] || p[j] == b'.');\n\n            table[i][j] = if p.get(j + 1) == Some(&b'*') {\n                // Nula ponavljanja, ili uzmi slovo i ostani na istom delu.\n                table[i][j + 2] || (fits && table[i + 1][j])\n            } else {\n                // Običan znak troši jedno slovo i jedan znak obrasca.\n                fits && table[i + 1][j + 1]\n            };\n        }\n    }\n\n    // Ceo tekst i ceo obrazac.\n    table[0][0]\n}\n",
  "memo": "pub fn is_match(s: String, p: String) -> bool {\n    /// Odgovori na pitanja; None znači da pitanje još nije rešeno.\n    type Memo = Vec<Vec<Option<bool>>>;\n\n    /// Da li obrazac od mesta j opisuje ceo tekst od mesta i?\n    fn go(s: &[u8], p: &[u8], i: usize, j: usize, memo: &mut Memo) -> bool {\n        if j == p.len() {\n            return i == s.len();\n        }\n        // Isto pitanje je već rešeno nekim drugim putem.\n        if let Some(known) = memo[i][j] {\n            return known;\n        }\n\n        // Prvo slovo ostatka postoji i odgovara znaku p[j].\n        let fits = i < s.len() && (p[j] == s[i] || p[j] == b'.');\n\n        let answer = if p.get(j + 1) == Some(&b'*') {\n            // Nula ponavljanja, ili uzmi jedno slovo i ostani na j.\n            go(s, p, i, j + 2, memo) || (fits && go(s, p, i + 1, j, memo))\n        } else {\n            fits && go(s, p, i + 1, j + 1, memo)\n        };\n\n        // Zapamti i „da“ i „ne“. Skupa su upravo ponovljena „ne“.\n        memo[i][j] = Some(answer);\n        answer\n    }\n\n    let (s, p) = (s.as_bytes(), p.as_bytes());\n    // Red više za prazan ostatak teksta. Prazan ostatak obrasca se\n    // rešava na početku funkcije, pa kolonu ne traži.\n    let mut memo: Memo = vec![vec![None; p.len()]; s.len() + 1];\n    go(s, p, 0, 0, &mut memo)\n}\n",
  "nfa": "pub fn is_match(s: String, p: String) -> bool {\n    /// Da li na mestu j počinje deo sa zvezdicom?\n    fn starred(p: &[u8], j: usize) -> bool {\n        p.get(j + 1) == Some(&b'*')\n    }\n\n    /// Dodaje mesto j i sva mesta do kojih se stiže bez trošenja slova.\n    /// Mesta dolaze rastućim redom, pa je ono što nije veće od poslednjeg\n    /// već u spisku.\n    fn add(p: &[u8], mut j: usize, places: &mut Vec<usize>) {\n        while places.last() < Some(&j) {\n            places.push(j);\n            if !starred(p, j) {\n                break;\n            }\n            // Deo x* sme da se preskoči: nula ponavljanja.\n            j += 2;\n        }\n    }\n\n    let (s, p) = (s.as_bytes(), p.as_bytes());\n\n    // Pre prvog slova: početak obrasca i sve što sme da se preskoči.\n    let mut places = Vec::with_capacity(p.len() + 1);\n    let mut next = Vec::with_capacity(p.len() + 1);\n    add(p, 0, &mut places);\n\n    for &c in s {\n        next.clear();\n        for &j in &places {\n            // Na kraju obrasca nema znaka, pa to mesto ne prima slovo.\n            if p.get(j).is_some_and(|&x| x == c || x == b'.') {\n                // Zvezdica ostaje na istom delu, običan znak ide dalje.\n                add(p, if starred(p, j) { j } else { j + 1 }, &mut next);\n            }\n        }\n        std::mem::swap(&mut places, &mut next);\n\n        // Nijedno mesto nije ostalo, pa ni ostatak teksta ne pomaže.\n        if places.is_empty() {\n            return false;\n        }\n    }\n\n    // Uspeh je ako je jedno od mesta kraj obrasca. Ono je najveće.\n    places.last() == Some(&p.len())\n}\n",
  "recursive": "pub fn is_match(s: String, p: String) -> bool {\n    /// Da li obrazac `p` opisuje ceo tekst `s`?\n    fn matches(s: &[u8], p: &[u8]) -> bool {\n        match p {\n            // Obrazac je potrošen: uspeh je samo ako je potrošen i tekst.\n            [] => s.is_empty(),\n\n            // Znak iza kog stoji zvezdica. Ta dva čine celinu: nula ili\n            // više ponavljanja znaka x.\n            [x, b'*', rest @ ..] => {\n                // Nula ponavljanja: preskoči x i zvezdicu.\n                matches(s, rest)\n                    // Bar jedno: potroši slovo teksta, a obrazac ostavi\n                    // ceo, jer x* sme da uzme još.\n                    || (fits(s, *x) && matches(&s[1..], p))\n            }\n\n            // Običan znak ili tačka: mora da potroši tačno jedno slovo.\n            [x, rest @ ..] => fits(s, *x) && matches(&s[1..], rest),\n        }\n    }\n\n    /// Da li prvo slovo teksta postoji i odgovara znaku x? Tačka odgovara\n    /// svakom slovu, ali ne i praznom tekstu.\n    fn fits(s: &[u8], x: u8) -> bool {\n        s.first().is_some_and(|&c| x == c || x == b'.')\n    }\n\n    matches(s.as_bytes(), p.as_bytes())\n}\n"
 },
 "bench": {
  "stars": [
   {
    "n": 5,
    "recursive": 175.7,
    "memo": 350.1,
    "dp_table": 300.5,
    "dp_row": 142.1,
    "nfa": 160.1
   },
   {
    "n": 10,
    "recursive": 7137.3,
    "memo": 893.3,
    "dp_table": 704.5,
    "dp_row": 331.9,
    "nfa": 363.7
   },
   {
    "n": 15,
    "recursive": 1290220,
    "memo": 1981.1,
    "dp_table": 1289.5,
    "dp_row": 701.5,
    "nfa": 742.4
   },
   {
    "n": 20,
    "recursive": 75150934,
    "memo": 3156.2,
    "dp_table": 2040.4,
    "dp_row": 1124.8,
    "nfa": 1176.5
   },
   {
    "n": 30,
    "recursive": null,
    "memo": 6467.2,
    "dp_table": 4119.8,
    "dp_row": 2447.1,
    "nfa": 2533.9
   },
   {
    "n": 100,
    "recursive": null,
    "memo": 70704.3,
    "dp_table": 40135,
    "dp_row": 27103.4,
    "nfa": 27690.2
   },
   {
    "n": 300,
    "recursive": null,
    "memo": 650529.7,
    "dp_table": 331364.5,
    "dp_row": 242103.3,
    "nfa": 234542.7
   },
   {
    "n": 1000,
    "recursive": null,
    "memo": 8100286,
    "dp_table": 3880437,
    "dp_row": 2667981,
    "nfa": 2588680.5
   }
  ],
  "plain": [
   {
    "n": 5,
    "recursive": 45.3,
    "memo": 232.8,
    "dp_table": 300.6,
    "dp_row": 137.6,
    "nfa": 115.1
   },
   {
    "n": 10,
    "recursive": 54.2,
    "memo": 428.7,
    "dp_table": 747.6,
    "dp_row": 342.4,
    "nfa": 156.2
   },
   {
    "n": 15,
    "recursive": 63.3,
    "memo": 645.9,
    "dp_table": 1304.3,
    "dp_row": 657.8,
    "nfa": 196.9
   },
   {
    "n": 20,
    "recursive": 72.3,
    "memo": 769.4,
    "dp_table": 2137,
    "dp_row": 1168.2,
    "nfa": 246.1
   },
   {
    "n": 30,
    "recursive": 90.7,
    "memo": 1103.2,
    "dp_table": 4486.6,
    "dp_row": 2642.5,
    "nfa": 329.1
   },
   {
    "n": 100,
    "recursive": 233.7,
    "memo": 6062.1,
    "dp_table": 46232.1,
    "dp_row": 29268.6,
    "nfa": 899.4
   },
   {
    "n": 300,
    "recursive": 606.5,
    "memo": 19301.2,
    "dp_table": 382375.1,
    "dp_row": 262175.8,
    "nfa": 2658.7
   },
   {
    "n": 1000,
    "recursive": 1967.9,
    "memo": 409927.4,
    "dp_table": 4432052,
    "dp_row": 2879380.5,
    "nfa": 8482.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Finite automaton",
     "konacni-automat.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Matrix",
     "matrica.html"
    ],
    [
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ]
   ]
  ]
 ]
};
