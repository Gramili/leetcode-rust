// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn min_window(s: String, t: String) -> String {\n    let text = s.as_bytes();\n\n    // Koliko se kog slova traži. Slova su ASCII, pa je kod slova indeks.\n    let mut need = [0; 128];\n    for c in t.bytes() {\n        need[usize::from(c)] += 1;\n    }\n\n    // Najkraći do sada nađen deo, kao početak i kraj (kraj nije uključen).\n    let mut best: Option<(usize, usize)> = None;\n\n    for start in 0..text.len() {\n        // Svaki početak broji od nule, pa dobija svoju kopiju tabele.\n        let mut balance = need;\n        let mut missing = t.len();\n\n        for (end, &c) in text.iter().enumerate().skip(start) {\n            let count = &mut balance[usize::from(c)];\n            // Samo slovo koje još nedostaje smanjuje ukupan manjak.\n            if *count > 0 {\n                missing -= 1;\n            }\n            *count -= 1;\n\n            if missing == 0 {\n                // Dalje od ovog kraja deo može samo da bude duži.\n                if best.is_none_or(|(a, b)| end + 1 - start < b - a) {\n                    best = Some((start, end + 1));\n                }\n                break;\n            }\n        }\n    }\n\n    // Ako nijedan deo nema sva slova, traži se prazan tekst.\n    best.map_or(String::new(), |(a, b)| s[a..b].to_string())\n}\n",
  "needed_only": "pub fn min_window(s: String, t: String) -> String {\n    let mut balance = [0; 128];\n    for c in t.bytes() {\n        balance[usize::from(c)] += 1;\n    }\n\n    // Ostala slova ne utiču na to da li je deo potpun, samo ga produžavaju.\n    // Zato pamtimo mesta na kojima je traženo slovo, a ostala preskačemo.\n    let spots: Vec<(usize, u8)> = s\n        .bytes()\n        .enumerate()\n        .filter(|&(_, c)| balance[usize::from(c)] > 0)\n        .collect();\n\n    let mut missing = t.len();\n    let mut best: Option<(usize, usize)> = None;\n    // Levi kraj je sada redni broj u spisku mesta, a ne mesto u tekstu.\n    let mut left = 0;\n\n    for &(right, c) in &spots {\n        let count = &mut balance[usize::from(c)];\n        if *count > 0 {\n            missing -= 1;\n        }\n        *count -= 1;\n        if missing > 0 {\n            continue;\n        }\n\n        // Višak se odbacuje skokom sa jednog traženog slova na sledeće.\n        while balance[usize::from(spots[left].1)] < 0 {\n            balance[usize::from(spots[left].1)] += 1;\n            left += 1;\n        }\n\n        // Dužina se računa iz pravih mesta u tekstu.\n        let start = spots[left].0;\n        if best.is_none_or(|(a, b)| right + 1 - start < b - a) {\n            best = Some((start, right + 1));\n        }\n    }\n\n    best.map_or(String::new(), |(a, b)| s[a..b].to_string())\n}\n",
  "search_length": "pub fn min_window(s: String, t: String) -> String {\n    /// Početak prvog dela dužine `len` koji ima sva slova, ako postoji.\n    fn first_fit(text: &[u8], t: &[u8], len: usize) -> Option<usize> {\n        // Pozitivan broj: toliko slova nedostaje. Negativan: toliko je viška.\n        let mut balance = [0; 128];\n        for &c in t {\n            balance[usize::from(c)] += 1;\n        }\n        let mut missing = t.len();\n\n        for (end, &c) in text.iter().enumerate() {\n            // Zdesna ulazi novo slovo.\n            let count = &mut balance[usize::from(c)];\n            if *count > 0 {\n                missing -= 1;\n            }\n            *count -= 1;\n\n            // Kad prozor pređe zadatu dužinu, sleva izlazi jedno slovo.\n            if end >= len {\n                let count = &mut balance[usize::from(text[end - len])];\n                *count += 1;\n                // Ako ga sada opet nedostaje, prozor više nije potpun.\n                if *count > 0 {\n                    missing += 1;\n                }\n            }\n\n            if missing == 0 {\n                return Some((end + 1).saturating_sub(len));\n            }\n        }\n        None\n    }\n\n    let (text, letters) = (s.as_bytes(), t.as_bytes());\n\n    // Ceo tekst je najduži deo. Ako ni on ne prolazi, ne prolazi nijedan.\n    let Some(mut start) = first_fit(text, letters, text.len()) else {\n        return String::new();\n    };\n\n    // Dužina `high` sigurno prolazi, a sve kraće od `low` sigurno ne.\n    let (mut low, mut high) = (letters.len(), text.len());\n    while low < high {\n        let middle = (low + high) / 2;\n        match first_fit(text, letters, middle) {\n            // Prolazi: odgovor je ova dužina ili neka kraća.\n            Some(at) => (start, high) = (at, middle),\n            // Ne prolazi: onda ne prolazi ni nijedna kraća.\n            None => low = middle + 1,\n        }\n    }\n\n    s[start..start + high].to_string()\n}\n",
  "sliding_window": "pub fn min_window(s: String, t: String) -> String {\n    let text = s.as_bytes();\n\n    // balance[c] > 0: toliko slova c još nedostaje u prozoru.\n    // balance[c] < 0: toliko ih je viška, ili se c uopšte ne traži.\n    let mut balance = [0; 128];\n    for c in t.bytes() {\n        balance[usize::from(c)] += 1;\n    }\n\n    // Zbir svih manjkova. Jedan broj umesto poređenja cele tabele.\n    let mut missing = t.len();\n    let mut best: Option<(usize, usize)> = None;\n    let mut left = 0;\n\n    for (right, &c) in text.iter().enumerate() {\n        // Slovo ulazi zdesna. Manjak se smanjuje samo ako je falilo.\n        let count = &mut balance[usize::from(c)];\n        if *count > 0 {\n            missing -= 1;\n        }\n        *count -= 1;\n\n        // Dok nešto nedostaje, levi kraj nema šta da traži.\n        if missing > 0 {\n            continue;\n        }\n\n        // Odbacuj sleva sve čega ima viška. Petlja staje na slovu kog je\n        // tačno dovoljno, pa prozor ostaje potpun.\n        while balance[usize::from(text[left])] < 0 {\n            balance[usize::from(text[left])] += 1;\n            left += 1;\n        }\n\n        // Ovo je najkraći potpun deo koji se završava na mestu right.\n        if best.is_none_or(|(a, b)| right + 1 - left < b - a) {\n            best = Some((left, right + 1));\n        }\n    }\n\n    best.map_or(String::new(), |(a, b)| s[a..b].to_string())\n}\n"
 },
 "bench": {
  "common": [
   {
    "n": 10,
    "brute_force": 235.5,
    "search_length": 61.8,
    "sliding_window": 58.9,
    "needed_only": 104.6
   },
   {
    "n": 100,
    "brute_force": 7528.8,
    "search_length": 855.3,
    "sliding_window": 238.5,
    "needed_only": 671.7
   },
   {
    "n": 300,
    "brute_force": 34663.5,
    "search_length": 3791.9,
    "sliding_window": 1068.3,
    "needed_only": 1806.7
   },
   {
    "n": 1000,
    "brute_force": 133524,
    "search_length": 10643.2,
    "sliding_window": 3911.1,
    "needed_only": 5006.3
   },
   {
    "n": 3000,
    "brute_force": 417479.5,
    "search_length": 28178,
    "sliding_window": 12074.2,
    "needed_only": 14472
   },
   {
    "n": 10000,
    "brute_force": 1398652.5,
    "search_length": 83917.2,
    "sliding_window": 40602.6,
    "needed_only": 46341.3
   },
   {
    "n": 100000,
    "brute_force": null,
    "search_length": 682251.4,
    "sliding_window": 403160.3,
    "needed_only": 450160
   }
  ],
  "rare": [
   {
    "n": 10,
    "brute_force": 234.9,
    "search_length": 61.7,
    "sliding_window": 59.1,
    "needed_only": 60.4
   },
   {
    "n": 100,
    "brute_force": 7774.7,
    "search_length": 207.5,
    "sliding_window": 182.6,
    "needed_only": 169.5
   },
   {
    "n": 300,
    "brute_force": 56172.2,
    "search_length": 470.4,
    "sliding_window": 398.7,
    "needed_only": 348.1
   },
   {
    "n": 1000,
    "brute_force": 567967.2,
    "search_length": 1450.9,
    "sliding_window": 1205.9,
    "needed_only": 1036.1
   },
   {
    "n": 3000,
    "brute_force": 4930207,
    "search_length": 16204.2,
    "sliding_window": 3886.4,
    "needed_only": 3004.6
   },
   {
    "n": 10000,
    "brute_force": 32579244,
    "search_length": 199661.2,
    "sliding_window": 25002.8,
    "needed_only": 9690.4
   },
   {
    "n": 100000,
    "brute_force": null,
    "search_length": 1863345.3,
    "sliding_window": 338567.2,
    "needed_only": 89534.7
   }
  ],
  "late": [
   {
    "n": 10,
    "brute_force": 241.3,
    "search_length": 83.6,
    "sliding_window": 63.5,
    "needed_only": 157.8
   },
   {
    "n": 100,
    "brute_force": 8017,
    "search_length": 952.5,
    "sliding_window": 407.1,
    "needed_only": 945.2
   },
   {
    "n": 300,
    "brute_force": 58419.8,
    "search_length": 2379.2,
    "sliding_window": 1115,
    "needed_only": 2231.9
   },
   {
    "n": 1000,
    "brute_force": 589047.8,
    "search_length": 7397.7,
    "sliding_window": 3580.8,
    "needed_only": 6448.4
   },
   {
    "n": 3000,
    "brute_force": 5133016.2,
    "search_length": 21248,
    "sliding_window": 10617.1,
    "needed_only": 18534.9
   },
   {
    "n": 10000,
    "brute_force": 56622200,
    "search_length": 69277.3,
    "sliding_window": 35217,
    "needed_only": 62899.9
   },
   {
    "n": 100000,
    "brute_force": null,
    "search_length": 682687.3,
    "sliding_window": 348864.5,
    "needed_only": 587115.7
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "String",
     "string.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ]
   ]
  ]
 ]
};
