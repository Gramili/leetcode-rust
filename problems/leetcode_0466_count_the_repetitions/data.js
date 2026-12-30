// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "copy_cycle": "/// Koliko puta se s2, ponovljen n2 puta, vadi iz s1 ponovljenog n1 puta.\npub fn get_max_repetitions(s1: String, n1: i32, s2: String, n2: i32) -> i32 {\n    let (s1, s2) = (s1.as_bytes(), s2.as_bytes());\n    let (n1, n2) = (n1 as usize, n2 as usize);\n    // taken[c]: koliko je slova ukupno uzeto posle c kopija reči s1\n    let mut taken = Vec::with_capacity(s2.len() + 1);\n    taken.push(0);\n    // za svako mesto u s2: posle koliko kopija se prvi put tu čekalo\n    let mut seen = vec![None; s2.len()];\n    for copy in 0..n1 {\n        let mut total = taken[copy];\n        let mut place = total % s2.len();\n        if let Some(first) = seen[place] {\n            // Isto mesto pred istom rečju: odavde se sve ponavlja.\n            let (period, left) = (copy - first, n1 - copy);\n            let whole = left / period * (total - taken[first]);\n            let part = taken[first + left % period] - taken[first];\n            return ((total + whole + part) / s2.len() / n2) as i32;\n        }\n        seen[place] = Some(copy);\n        // jedna kopija, slovo po slovo\n        for &letter in s1 {\n            if letter == s2[place] {\n                total += 1;\n                place += 1;\n                if place == s2.len() {\n                    place = 0;\n                }\n            }\n        }\n        taken.push(total);\n    }\n    // kopija je bilo premalo da se mesto ponovi\n    (taken[n1] / s2.len() / n2) as i32\n}\n",
  "doubling": "/// Koliko puta se s2, ponovljen n2 puta, vadi iz s1 ponovljenog n1 puta.\npub fn get_max_repetitions(s1: String, n1: i32, s2: String, n2: i32) -> i32 {\n    let (s1, s2) = (s1.as_bytes(), s2.as_bytes());\n    let len = s2.len();\n    // jump[p]: koliko slova uzme jedna kopija ako se prvo čeka slovo p\n    let mut jump: Vec<usize> = (0..len)\n        .map(|start| {\n            let (mut place, mut count) = (start, 0);\n            for &letter in s1 {\n                if letter == s2[place] {\n                    count += 1;\n                    place += 1;\n                    if place == len {\n                        place = 0;\n                    }\n                }\n            }\n            count\n        })\n        .collect();\n    let (mut total, mut left) = (0, n1);\n    loop {\n        // neparan ostatak: skok ove veličine ulazi u zbir\n        if left % 2 == 1 {\n            total += jump[total % len];\n        }\n        left /= 2;\n        if left == 0 {\n            return (total / len) as i32 / n2;\n        }\n        // dvostruki skok: prvi, pa još jedan odande gde je prvi stao\n        let twice = |p: usize| jump[p] + jump[(p + jump[p]) % len];\n        jump = (0..len).map(twice).collect();\n    }\n}\n",
  "letter_by_letter": "/// Koliko puta se s2, ponovljen n2 puta, vadi iz s1 ponovljenog n1 puta.\npub fn get_max_repetitions(s1: String, n1: i32, s2: String, n2: i32) -> i32 {\n    let (s1, s2) = (s1.as_bytes(), s2.as_bytes());\n    // place: koje slovo reči s2 se čeka; words: koliko je celih s2 gotovo\n    let (mut place, mut words) = (0, 0);\n    for _ in 0..n1 {\n        for &letter in s1 {\n            // slovo koje se čeka uzima se čim naiđe\n            if letter == s2[place] {\n                place += 1;\n                if place == s2.len() {\n                    place = 0;\n                    words += 1;\n                }\n            }\n        }\n    }\n    // jedan traženi tekst troši n2 reči; započet se ne računa\n    words / n2\n}\n",
  "next_letter": "/// Koliko puta se s2, ponovljen n2 puta, vadi iz s1 ponovljenog n1 puta.\npub fn get_max_repetitions(s1: String, n1: i32, s2: String, n2: i32) -> i32 {\n    /// Za slovo kog nema nigde u s1.\n    const NONE: u8 = u8::MAX;\n    let (s1, s2) = (s1.as_bytes(), s2.as_bytes());\n    let len = s1.len();\n    // row[x]: mesto odmah iza prvog slova x; posle kraja reči je opet 0\n    let mut row = [NONE; 32];\n    for p in (0..len).rev() {\n        row[usize::from(s1[p] - b'a')] = ((p + 1) % len) as u8;\n    }\n    if s2.iter().any(|x| row[usize::from(x - b'a')] == NONE) {\n        return 0;\n    }\n    // after[p]: isti takav red, ali gledano od mesta p u krug\n    let mut after = vec![row; len];\n    for p in (0..len).rev() {\n        row[usize::from(s1[p] - b'a')] = ((p + 1) % len) as u8;\n        after[p] = row;\n    }\n\n    let budget = n1 as usize * len;\n    // spent[w]: koliko je slova dugog teksta potrošeno za w reči s2\n    let mut spent = Vec::with_capacity(len + 1);\n    spent.push(0);\n    // za svako mesto u s1: koja je reč s2 prva počela odatle\n    let mut seen = vec![None; len];\n    let (mut place, mut copies) = (0, 0);\n    let words = loop {\n        let word = spent.len() - 1;\n        if spent[word] > budget {\n            // poslednja reč više nije stala\n            break word - 1;\n        }\n        if let Some(first) = seen[place] {\n            // Isto mesto u s1: odavde svaki krug košta isto.\n            let cost = spent[word] - spent[first];\n            let left = budget - spent[word];\n            let whole = left / cost * (word - first);\n            // koliko reči sa početka kruga staje u ono što preostane\n            let fits = |s: &usize| s - spent[first] <= left % cost;\n            let more = spent[first..].partition_point(fits) - 1;\n            break word + whole + more;\n        }\n        seen[place] = Some(word);\n        // jedna reč s2: za svako slovo jedan skok\n        for &x in s2 {\n            let next = usize::from(after[place][usize::from(x - b'a')]);\n            // skok unazad ili u mestu znači da je počela nova kopija\n            copies += usize::from(next <= place);\n            place = next;\n        }\n        spent.push(copies * len + place);\n    };\n    (words / n2 as usize) as i32\n}\n"
 },
 "bench": {
  "cycle": [
   {
    "n": 1,
    "letter_by_letter": 193,
    "copy_cycle": 529,
    "doubling": 23959,
    "next_letter": 1745,
    "copy_table": 328
   },
   {
    "n": 10,
    "letter_by_letter": 1301,
    "copy_cycle": 2762,
    "doubling": 23438,
    "next_letter": 3974,
    "copy_table": 1429
   },
   {
    "n": 100,
    "letter_by_letter": 12287,
    "copy_cycle": 24273,
    "doubling": 24479,
    "next_letter": 25479,
    "copy_table": 11924
   },
   {
    "n": 1000,
    "letter_by_letter": 122035,
    "copy_cycle": 24305,
    "doubling": 25786,
    "next_letter": 25417,
    "copy_table": 13682
   },
   {
    "n": 10000,
    "letter_by_letter": 1220181,
    "copy_cycle": 24298,
    "doubling": 27413,
    "next_letter": 25386,
    "copy_table": 31858
   },
   {
    "n": 100000,
    "letter_by_letter": 11882664,
    "copy_cycle": 24300,
    "doubling": 28781,
    "next_letter": 25464,
    "copy_table": 213841
   },
   {
    "n": 1000000,
    "letter_by_letter": 118482030,
    "copy_cycle": 24462,
    "doubling": 29994,
    "next_letter": 25461,
    "copy_table": 2026904
   }
  ],
  "tail": [
   {
    "n": 1,
    "letter_by_letter": 152,
    "copy_cycle": 478,
    "doubling": 23260,
    "next_letter": 1710,
    "copy_table": 283
   },
   {
    "n": 10,
    "letter_by_letter": 947,
    "copy_cycle": 2844,
    "doubling": 24548,
    "next_letter": 1709,
    "copy_table": 1076
   },
   {
    "n": 100,
    "letter_by_letter": 8823,
    "copy_cycle": 25546,
    "doubling": 25861,
    "next_letter": 1984,
    "copy_table": 8562
   },
   {
    "n": 1000,
    "letter_by_letter": 87554,
    "copy_cycle": 25516,
    "doubling": 27111,
    "next_letter": 2002,
    "copy_table": 10369
   },
   {
    "n": 10000,
    "letter_by_letter": 875487,
    "copy_cycle": 25569,
    "doubling": 28844,
    "next_letter": 1979,
    "copy_table": 28502
   },
   {
    "n": 100000,
    "letter_by_letter": 8673826,
    "copy_cycle": 27638,
    "doubling": 30330,
    "next_letter": 1985,
    "copy_table": 209662
   },
   {
    "n": 1000000,
    "letter_by_letter": 86575390,
    "copy_cycle": 26064,
    "doubling": 31350,
    "next_letter": 1987,
    "copy_table": 2022818
   }
  ],
  "few": [
   {
    "n": 1,
    "letter_by_letter": 365,
    "copy_cycle": 568,
    "doubling": 28777,
    "next_letter": 1986,
    "copy_table": 544
   },
   {
    "n": 10,
    "letter_by_letter": 2279,
    "copy_cycle": 2074,
    "doubling": 25582,
    "next_letter": 2041,
    "copy_table": 2021
   },
   {
    "n": 100,
    "letter_by_letter": 12203,
    "copy_cycle": 2180,
    "doubling": 27674,
    "next_letter": 2066,
    "copy_table": 2233
   },
   {
    "n": 1000,
    "letter_by_letter": 102318,
    "copy_cycle": 2128,
    "doubling": 28245,
    "next_letter": 2055,
    "copy_table": 4041
   },
   {
    "n": 10000,
    "letter_by_letter": 991929,
    "copy_cycle": 2116,
    "doubling": 30064,
    "next_letter": 2054,
    "copy_table": 22191
   },
   {
    "n": 100000,
    "letter_by_letter": 9829851,
    "copy_cycle": 2111,
    "doubling": 31359,
    "next_letter": 2053,
    "copy_table": 204149
   },
   {
    "n": 1000000,
    "letter_by_letter": 99062082,
    "copy_cycle": 2122,
    "doubling": 32709,
    "next_letter": 2065,
    "copy_table": 2031374
   }
  ],
  "many": [
   {
    "n": 1,
    "letter_by_letter": 175,
    "copy_cycle": 481,
    "doubling": 24175,
    "next_letter": 1693,
    "copy_table": 315
   },
   {
    "n": 10,
    "letter_by_letter": 1199,
    "copy_cycle": 2834,
    "doubling": 25474,
    "next_letter": 1693,
    "copy_table": 1358
   },
   {
    "n": 100,
    "letter_by_letter": 11242,
    "copy_cycle": 6782,
    "doubling": 26825,
    "next_letter": 1981,
    "copy_table": 3194
   },
   {
    "n": 1000,
    "letter_by_letter": 95522,
    "copy_cycle": 6778,
    "doubling": 28336,
    "next_letter": 1979,
    "copy_table": 5001
   },
   {
    "n": 10000,
    "letter_by_letter": 921753,
    "copy_cycle": 6796,
    "doubling": 29961,
    "next_letter": 1983,
    "copy_table": 23134
   },
   {
    "n": 100000,
    "letter_by_letter": 9179661,
    "copy_cycle": 6774,
    "doubling": 31286,
    "next_letter": 2018,
    "copy_table": 220816
   },
   {
    "n": 1000000,
    "letter_by_letter": 91906950,
    "copy_cycle": 6797,
    "doubling": 32644,
    "next_letter": 1985,
    "copy_table": 2018104
   }
  ],
  "short": [
   {
    "n": 1,
    "letter_by_letter": 77,
    "copy_cycle": 145,
    "doubling": 130,
    "next_letter": 145,
    "copy_table": 102
   },
   {
    "n": 10,
    "letter_by_letter": 153,
    "copy_cycle": 184,
    "doubling": 234,
    "next_letter": 153,
    "copy_table": 130
   },
   {
    "n": 100,
    "letter_by_letter": 527,
    "copy_cycle": 179,
    "doubling": 326,
    "next_letter": 153,
    "copy_table": 311
   },
   {
    "n": 1000,
    "letter_by_letter": 4350,
    "copy_cycle": 180,
    "doubling": 436,
    "next_letter": 153,
    "copy_table": 2124
   },
   {
    "n": 10000,
    "letter_by_letter": 41405,
    "copy_cycle": 178,
    "doubling": 571,
    "next_letter": 153,
    "copy_table": 20261
   },
   {
    "n": 100000,
    "letter_by_letter": 442702,
    "copy_cycle": 183,
    "doubling": 687,
    "next_letter": 152,
    "copy_table": 205409
   },
   {
    "n": 1000000,
    "letter_by_letter": 3654370,
    "copy_cycle": 181,
    "doubling": 771,
    "next_letter": 154,
    "copy_table": 2021404
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Strings",
     "tekst.html"
    ],
    [
     "Subsequence and subarray",
     "podniz.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Backward DP",
     "dp-unazad.html"
    ],
    [
     "Binary lifting",
     "binarno-podizanje.html"
    ],
    [
     "Cycle and stride",
     "ciklus-i-korak.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Pigeonhole principle",
     "golubiji-princip.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
