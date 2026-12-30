// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_splits": "pub fn encode(s: String) -> String {\n    /// Najkraći zapis teksta `s`, bez pamćenja ranijih odgovora.\n    fn shortest(s: &str) -> String {\n        let n = s.len();\n        // Tekst bez ikakvog skraćivanja je uvek dozvoljen zapis.\n        let mut best = s.to_string();\n        for cut in 1..n {\n            // Oba dela se rešavaju ispočetka, i to pri svakom pozivu.\n            let joined = shortest(&s[..cut]) + &shortest(&s[cut..]);\n            if joined.len() < best.len() {\n                best = joined;\n            }\n        }\n        for unit in 1..=n / 2 {\n            // Ceo tekst je ponovljena jedinica: pomeren za njenu dužinu,\n            // poklapa se sam sa sobom, i ona deli dužinu teksta.\n            if n.is_multiple_of(unit) && s[unit..] == s[..n - unit] {\n                // U zagradu ide najkraći zapis jedinice, ne ona sama.\n                let inner = shortest(&s[..unit]);\n                let packed = format!(\"{}[{inner}]\", n / unit);\n                if packed.len() < best.len() {\n                    best = packed;\n                }\n            }\n        }\n        best\n    }\n\n    shortest(&s)\n}\n",
  "divisors": "pub fn encode(s: String) -> String {\n    let n = s.len();\n    // best[from][to]: najkraći zapis dela s[from..to].\n    let mut best = vec![vec![String::new(); n + 1]; n];\n    for len in 1..=n {\n        for from in 0..=n - len {\n            let to = from + len;\n            let part = &s[from..to];\n            let mut shortest = part.to_string();\n            // Najkraće ponavljanje, 4[a], ima četiri znaka. Zato se deo\n            // do četiri slova ne može skratiti.\n            if len > 4 {\n                // Prvo se porede samo dužine; spaja se jedan, najbolji rez.\n                let left = |cut: usize| &best[from][cut];\n                let right = |cut: usize| &best[cut][to];\n                let size = |&cut: &usize| left(cut).len() + right(cut).len();\n                let cut = (from + 1..to).min_by_key(size).unwrap();\n                if size(&cut) < len {\n                    shortest = format!(\"{}{}\", left(cut), right(cut));\n                }\n                for unit in 1..=len / 2 {\n                    let divides = len.is_multiple_of(unit);\n                    if divides && part[unit..] == part[..len - unit] {\n                        // Jedinica je kraći deo, pa je njen zapis gotov.\n                        let inner = &best[from][from + unit];\n                        let packed = format!(\"{}[{inner}]\", len / unit);\n                        if packed.len() < shortest.len() {\n                            shortest = packed;\n                        }\n                    }\n                }\n            }\n            best[from][to] = shortest;\n        }\n    }\n    best[0].pop().unwrap()\n}\n",
  "doubled": "pub fn encode(s: String) -> String {\n    let n = s.len();\n    // best[from][to]: najkraći zapis dela s[from..to].\n    let mut best = vec![vec![String::new(); n + 1]; n];\n    for len in 1..=n {\n        for from in 0..=n - len {\n            let to = from + len;\n            let part = &s[from..to];\n            let mut shortest = part.to_string();\n            // Deo do četiri slova ne može da se skrati.\n            if len > 4 {\n                let left = |cut: usize| &best[from][cut];\n                let right = |cut: usize| &best[cut][to];\n                let size = |&cut: &usize| left(cut).len() + right(cut).len();\n                let cut = (from + 1..to).min_by_key(size).unwrap();\n                if size(&cut) < len {\n                    shortest = format!(\"{}{}\", left(cut), right(cut));\n                }\n                // Prvi pogodak posle mesta 0 je najmanja jedinica. Ako\n                // ponavljanja nema, prvi pogodak je tek na mestu len.\n                let twice = part.repeat(2);\n                let least = 1 + twice[1..].find(part).unwrap();\n                // Sve ostale jedinice su njeni umnošci koji dele len.\n                for unit in (least..=len / 2).step_by(least) {\n                    if len.is_multiple_of(unit) {\n                        let inner = &best[from][from + unit];\n                        let packed = format!(\"{}[{inner}]\", len / unit);\n                        if packed.len() < shortest.len() {\n                            shortest = packed;\n                        }\n                    }\n                }\n            }\n            best[from][to] = shortest;\n        }\n    }\n    best[0].pop().unwrap()\n}\n",
  "first_piece": "use std::ops::Range;\n\npub fn encode(s: String) -> String {\n    /// Ponavljanje od nekog početka: kraj, dužina zapisa i jedinica.\n    struct Repeat {\n        end: usize,\n        cost: u16,\n        unit: usize,\n    }\n    type Best = [Vec<u16>];\n    type All = [Vec<Repeat>];\n\n    /// Ispiše najkraći zapis dela teksta, komad po komad.\n    fn write(s: &str, part: Range<usize>, best: &Best, all: &All) -> String {\n        let (mut at, to) = (part.start, part.end);\n        let mut out = String::new();\n        while at < to {\n            // Komad je dobar ako sa ostatkom daje baš upisanu dužinu.\n            let fits = |r: &&Repeat| r.cost + best[r.end][to] == best[at][to];\n            let mut inside = all[at].iter().filter(|r| r.end <= to);\n            if let Some(r) = inside.find(fits) {\n                let inner = write(s, at..at + r.unit, best, all);\n                out += &format!(\"{}[{inner}]\", (r.end - at) / r.unit);\n                at = r.end;\n            } else {\n                out.push_str(&s[at..at + 1]);\n                at += 1;\n            }\n        }\n        out\n    }\n\n    let n = s.len();\n    // best[i][j]: dužina najkraćeg zapisa dela s[i..j], bez teksta.\n    let mut best = vec![vec![0_u16; n + 1]; n + 1];\n    let mut all = Vec::with_capacity(n);\n    all.resize_with(n, Vec::new);\n    for start in (0..n).rev() {\n        let (upper, below) = best.split_at_mut(start + 1);\n        let row = &mut upper[start];\n        // Prvi komad je jedno slovo, a ostatak je već rešen.\n        let rests = &below[0][start + 1..];\n        for (cell, rest) in row[start + 1..].iter_mut().zip(rests) {\n            *cell = 1 + rest;\n        }\n        // Tabela prefiksa za tekst od mesta start: border[len] je najduži\n        // pravi početak prvih len slova koji je i njihov kraj.\n        let text = &s.as_bytes()[start..];\n        let mut border = vec![0; text.len() + 1];\n        let mut same = 0;\n        for len in 2..=text.len() {\n            while same > 0 && text[same] != text[len - 1] {\n                same = border[same];\n            }\n            same += usize::from(text[same] == text[len - 1]);\n            border[len] = same;\n            // Najmanji pomeraj za koji se prvih len slova poklapa sa sobom.\n            let least = len - same;\n            if least == len || !len.is_multiple_of(least) {\n                continue;\n            }\n            // Jedinica je least ili neki njen umnožak koji deli len.\n            let units = (least..=len / 2).step_by(least);\n            let (cost, unit) = units\n                .filter(|unit| len.is_multiple_of(*unit))\n                .map(|unit| {\n                    let digits = (len / unit).ilog10() as u16 + 1;\n                    (digits + 2 + row[start + unit], unit)\n                })\n                .min()\n                .unwrap();\n            // Ponavljanje koje nije kraće od samih slova ne treba nikome.\n            if usize::from(cost) >= len {\n                continue;\n            }\n            let end = start + len;\n            // Isti prvi komad se proba za sve krajeve od end nadalje.\n            let rests = &below[len - 1][end..];\n            for (cell, rest) in row[end..].iter_mut().zip(rests) {\n                *cell = (*cell).min(cost + rest);\n            }\n            all[start].push(Repeat { end, cost, unit });\n        }\n    }\n    write(&s, 0..n, &best, &all)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 2,
    "all_splits": 150,
    "divisors": 224,
    "doubled": 224,
    "first_piece": 284,
    "all_cuts": 341
   },
   {
    "n": 5,
    "all_splits": 3258,
    "divisors": 831,
    "doubled": 959,
    "first_piece": 507,
    "all_cuts": 692
   },
   {
    "n": 10,
    "all_splits": 776119,
    "divisors": 3545,
    "doubled": 5775,
    "first_piece": 1003,
    "all_cuts": 1809
   },
   {
    "n": 20,
    "all_splits": null,
    "divisors": 17179,
    "doubled": 34470,
    "first_piece": 2542,
    "all_cuts": 7029
   },
   {
    "n": 50,
    "all_splits": null,
    "divisors": 193462,
    "doubled": 366753,
    "first_piece": 10956,
    "all_cuts": 70648
   },
   {
    "n": 100,
    "all_splits": null,
    "divisors": 1118813,
    "doubled": 2126056,
    "first_piece": 32759,
    "all_cuts": 487588
   },
   {
    "n": 150,
    "all_splits": null,
    "divisors": 3468494,
    "doubled": 6479293,
    "first_piece": 62306,
    "all_cuts": 1574064
   }
  ],
  "nested": [
   {
    "n": 2,
    "all_splits": 248,
    "divisors": 224,
    "doubled": 227,
    "first_piece": 301,
    "all_cuts": 350
   },
   {
    "n": 5,
    "all_splits": 5250,
    "divisors": 864,
    "doubled": 972,
    "first_piece": 645,
    "all_cuts": 769
   },
   {
    "n": 10,
    "all_splits": 1121792,
    "divisors": 4195,
    "doubled": 6013,
    "first_piece": 1451,
    "all_cuts": 2158
   },
   {
    "n": 20,
    "all_splits": null,
    "divisors": 26243,
    "doubled": 47109,
    "first_piece": 4361,
    "all_cuts": 8333
   },
   {
    "n": 50,
    "all_splits": null,
    "divisors": 280949,
    "doubled": 503782,
    "first_piece": 23358,
    "all_cuts": 78169
   },
   {
    "n": 100,
    "all_splits": null,
    "divisors": 1576504,
    "doubled": 2997547,
    "first_piece": 69971,
    "all_cuts": 510818
   },
   {
    "n": 150,
    "all_splits": null,
    "divisors": 4665366,
    "doubled": 9117991,
    "first_piece": 134811,
    "all_cuts": 1607636
   }
  ],
  "same": [
   {
    "n": 2,
    "all_splits": 249,
    "divisors": 223,
    "doubled": 226,
    "first_piece": 300,
    "all_cuts": 351
   },
   {
    "n": 5,
    "all_splits": 6577,
    "divisors": 956,
    "doubled": 1032,
    "first_piece": 806,
    "all_cuts": 849
   },
   {
    "n": 10,
    "all_splits": 1672106,
    "divisors": 8189,
    "doubled": 9275,
    "first_piece": 2577,
    "all_cuts": 2675
   },
   {
    "n": 20,
    "all_splits": null,
    "divisors": 51017,
    "doubled": 62920,
    "first_piece": 11772,
    "all_cuts": 12015
   },
   {
    "n": 50,
    "all_splits": null,
    "divisors": 516067,
    "doubled": 673817,
    "first_piece": 137730,
    "all_cuts": 135452
   },
   {
    "n": 100,
    "all_splits": null,
    "divisors": 2715084,
    "doubled": 3842711,
    "first_piece": 806675,
    "all_cuts": 970170
   },
   {
    "n": 150,
    "all_splits": null,
    "divisors": 7557982,
    "doubled": 11409857,
    "first_piece": 2286574,
    "all_cuts": 3205402
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Interval DP",
     "dp-po-intervalima.html"
    ],
    [
     "Knuth-Morris-Pratt",
     "kmp.html"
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
     "format!",
     "format.html"
    ],
    [
     "repeat",
     "repeat.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split_at_mut",
     "split-at-mut.html"
    ],
    [
     "step_by",
     "step-by.html"
    ],
    [
     "str::find",
     "str-find.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
