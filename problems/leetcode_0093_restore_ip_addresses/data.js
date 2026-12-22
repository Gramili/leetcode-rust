// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn restore_ip_addresses(s: String) -> Vec<String> {\n    /// Ceo broj od 0 do 255, bez suvišne nule na početku.\n    fn valid(part: &str) -> bool {\n        match part.len() {\n            1 => true,\n            2 => !part.starts_with('0'),\n            // Tekstovi iste dužine se porede znak po znak, a kod cifara je\n            // to isti redosled kao kod brojeva.\n            _ => !part.starts_with('0') && part <= \"255\",\n        }\n    }\n\n    /// `parts` su izabrani delovi, a `rest` cifre koje još nisu podeljene.\n    fn place<'a>(\n        rest: &'a str,\n        // Delovi su isečci ulaza, pa se ništa ne kopira.\n        parts: &mut Vec<&'a str>,\n        found: &mut Vec<String>,\n    ) {\n        // Svaki od preostalih delova uzima jednu do tri cifre. Ako ih je\n        // ostalo premalo ili previše, dalje nema šta da se traži.\n        let missing = 4 - parts.len();\n        if rest.len() < missing || rest.len() > 3 * missing {\n            return;\n        }\n        // Za nula delova je provera iznad tražila i nula cifara.\n        if missing == 0 {\n            found.push(parts.join(\".\"));\n            return;\n        }\n        for length in 1..=rest.len().min(3) {\n            let (part, after) = rest.split_at(length);\n            // Duži deo sa istim početkom takođe ne može da bude ispravan.\n            if !valid(part) {\n                break;\n            }\n            parts.push(part);\n            place(after, parts, found);\n            // Izbor se poništava, da bi se probala sledeća dužina.\n            parts.pop();\n        }\n    }\n\n    let mut found = Vec::new();\n    place(&s, &mut Vec::with_capacity(4), &mut found);\n    found\n}\n",
  "brute_force": "pub fn restore_ip_addresses(s: String) -> Vec<String> {\n    /// Ceo broj od 0 do 255, bez suvišne nule na početku.\n    fn valid(part: &str) -> bool {\n        // u8 ide baš od 0 do 255, pa parse sam odbije sve veće brojeve.\n        // Nulu na početku ne smatra greškom, pa se ona proverava posebno.\n        let extra_zero = part.len() > 1 && part.starts_with('0');\n        !extra_zero && part.parse::<u8>().is_ok()\n    }\n\n    let n = s.len();\n    let mut found = Vec::new();\n    // i, j i k su mesta ispred kojih stoje tačke. Svaka kreće od mesta\n    // iza prethodne, pa nijedan deo nije prazan.\n    for i in 1..n {\n        for j in i + 1..n {\n            for k in j + 1..n {\n                // Ulaz su same cifre, pa je svaki rez na granici znaka.\n                let parts = [&s[..i], &s[i..j], &s[j..k], &s[k..]];\n                if parts.iter().all(|part| valid(part)) {\n                    found.push(parts.join(\".\"));\n                }\n            }\n        }\n    }\n    found\n}\n",
  "part_by_part": "pub fn restore_ip_addresses(s: String) -> Vec<String> {\n    /// Ceo broj od 0 do 255, bez suvišne nule na početku.\n    fn valid(part: &str) -> bool {\n        match part.len() {\n            1 => true,\n            2 => !part.starts_with('0'),\n            // Tekstovi iste dužine se porede znak po znak, a kod cifara je\n            // to isti redosled kao kod brojeva.\n            _ => !part.starts_with('0') && part <= \"255\",\n        }\n    }\n\n    // Započeta adresa i cifre koje joj još nisu podeljene.\n    let mut started = vec![(String::new(), s.as_str())];\n    // missing je broj delova koji dolaze posle onog koji se sada dodaje.\n    for missing in (0..4).rev() {\n        let mut longer = Vec::new();\n        for (address, rest) in &started {\n            for length in 1..=rest.len().min(3) {\n                let (part, after) = rest.split_at(length);\n                // Duži deo sa istim početkom takođe ne može da valja.\n                if !valid(part) {\n                    break;\n                }\n                // Ostatak mora da stane u preostale delove. Kad ih nema\n                // više, ovaj uslov traži da cifara ne ostane nimalo.\n                if (missing..=3 * missing).contains(&after.len()) {\n                    let dot = if missing == 3 { \"\" } else { \".\" };\n                    longer.push((format!(\"{address}{dot}{part}\"), after));\n                }\n            }\n        }\n        // Kraće adrese više ne trebaju.\n        started = longer;\n    }\n    started.into_iter().map(|(address, _)| address).collect()\n}\n",
  "three_lengths": "use std::ops::RangeInclusive;\n\npub fn restore_ip_addresses(s: String) -> Vec<String> {\n    /// Ceo broj od 0 do 255, bez suvišne nule na početku.\n    fn valid(part: &str) -> bool {\n        match part.len() {\n            1 => true,\n            2 => !part.starts_with('0'),\n            // Tekstovi iste dužine se porede znak po znak, a kod cifara je\n            // to isti redosled kao kod brojeva.\n            _ => !part.starts_with('0') && part <= \"255\",\n        }\n    }\n\n    /// Dozvoljene dužine sledećeg dela, kad je ostalo `digits` cifara, a\n    /// posle njega dolazi još `later` delova. Njima mora da ostane bar po\n    /// jedna cifra, a najviše po tri.\n    fn lengths(digits: usize, later: usize) -> RangeInclusive<usize> {\n        let least = digits.saturating_sub(3 * later).max(1);\n        let most = digits.saturating_sub(later).min(3);\n        // Ako je least veće od most, opseg je prazan i petlja se preskače.\n        least..=most\n    }\n\n    let mut found = Vec::new();\n    for a in lengths(s.len(), 3) {\n        let (first, rest) = s.split_at(a);\n        // Duži deo sa istim početkom takođe ne može da bude ispravan.\n        if !valid(first) {\n            break;\n        }\n        for b in lengths(rest.len(), 2) {\n            let (second, rest) = rest.split_at(b);\n            if !valid(second) {\n                break;\n            }\n            for c in lengths(rest.len(), 1) {\n                let (third, fourth) = rest.split_at(c);\n                if !valid(third) {\n                    break;\n                }\n                // Dužina četvrtog je već između jedan i tri.\n                if valid(fourth) {\n                    found.push([first, second, third, fourth].join(\".\"));\n                }\n            }\n        }\n    }\n    found\n}\n"
 },
 "bench": {
  "small": [
   {
    "n": 4,
    "brute_force": 202.8,
    "part_by_part": 563.6,
    "backtracking": 181.9,
    "three_lengths": 97.8
   },
   {
    "n": 6,
    "brute_force": 997.8,
    "part_by_part": 3601.5,
    "backtracking": 1166.6,
    "three_lengths": 778.6
   },
   {
    "n": 8,
    "brute_force": 2373.5,
    "part_by_part": 6737.9,
    "backtracking": 2195.3,
    "three_lengths": 1543.1
   },
   {
    "n": 10,
    "brute_force": 2222.5,
    "part_by_part": 4773.2,
    "backtracking": 1269.8,
    "three_lengths": 853.8
   },
   {
    "n": 12,
    "brute_force": 2539.9,
    "part_by_part": 632.6,
    "backtracking": 208.1,
    "three_lengths": 114.8
   },
   {
    "n": 16,
    "brute_force": 6178.6,
    "part_by_part": 68.4,
    "backtracking": 41.9,
    "three_lengths": 26.8
   },
   {
    "n": 20,
    "brute_force": 12174.4,
    "part_by_part": 68.2,
    "backtracking": 41.7,
    "three_lengths": 25.8
   }
  ],
  "random": [
   {
    "n": 4,
    "brute_force": 121.1,
    "part_by_part": 563.5,
    "backtracking": 178.9,
    "three_lengths": 99.6
   },
   {
    "n": 6,
    "brute_force": 599.9,
    "part_by_part": 3167,
    "backtracking": 638.6,
    "three_lengths": 412.4
   },
   {
    "n": 8,
    "brute_force": 705.7,
    "part_by_part": 1853,
    "backtracking": 463.4,
    "three_lengths": 300.3
   },
   {
    "n": 10,
    "brute_force": 1049.9,
    "part_by_part": 563.4,
    "backtracking": 163.2,
    "three_lengths": 91.3
   },
   {
    "n": 12,
    "brute_force": 1851.3,
    "part_by_part": 93,
    "backtracking": 68,
    "three_lengths": 36
   },
   {
    "n": 16,
    "brute_force": 4647.8,
    "part_by_part": 69.9,
    "backtracking": 41.7,
    "three_lengths": 26.8
   },
   {
    "n": 20,
    "brute_force": 9410.4,
    "part_by_part": 69.4,
    "backtracking": 41.8,
    "three_lengths": 26
   }
  ],
  "zeros": [
   {
    "n": 4,
    "brute_force": 120.8,
    "part_by_part": 570.9,
    "backtracking": 181.1,
    "three_lengths": 99.2
   },
   {
    "n": 6,
    "brute_force": 311.3,
    "part_by_part": 1253.8,
    "backtracking": 329.6,
    "three_lengths": 224.6
   },
   {
    "n": 8,
    "brute_force": 422.4,
    "part_by_part": 828.3,
    "backtracking": 210.5,
    "three_lengths": 129.1
   },
   {
    "n": 10,
    "brute_force": 769.1,
    "part_by_part": 346.1,
    "backtracking": 111.1,
    "three_lengths": 66.8
   },
   {
    "n": 12,
    "brute_force": 1375.1,
    "part_by_part": 83.5,
    "backtracking": 64.9,
    "three_lengths": 37.3
   },
   {
    "n": 16,
    "brute_force": 3438.1,
    "part_by_part": 71.2,
    "backtracking": 42.2,
    "three_lengths": 26.3
   },
   {
    "n": 20,
    "brute_force": 6944.4,
    "part_by_part": 69.3,
    "backtracking": 55.6,
    "three_lengths": 25.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Combinations",
     "kombinacije.html"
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "format!",
     "format.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
