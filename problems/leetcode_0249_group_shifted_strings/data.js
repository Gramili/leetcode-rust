// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "distance_key": "use std::collections::HashMap;\n\npub fn group_strings(strings: Vec<String>) -> Vec<Vec<String>> {\n    type Groups = HashMap<Vec<u8>, Vec<String>>;\n    // Grupa nema više nego reči, pa mapa odmah dobija dovoljno mesta i ne\n    // mora da se širi i premešta.\n    let mut groups = Groups::with_capacity(strings.len());\n\n    for word in strings {\n        // Kao da je reč vraćena unazad dok joj prvo slovo ne postane a.\n        // Prvo se dodaje 26, jer u8 ne sme da padne ispod nule.\n        let first = word.bytes().next().unwrap_or(b'a');\n        let distance = |letter| (letter + 26 - first) % 26;\n        let key = word.bytes().map(distance).collect();\n\n        // Novi ključ dobije prazan spisak, pa se reč dodaje u oba slučaja.\n        groups.entry(key).or_default().push(word);\n    }\n\n    // Ključevi su poslužili. Rezultat su samo spiskovi.\n    groups.into_values().collect()\n}\n",
  "pairwise": "pub fn group_strings(strings: Vec<String>) -> Vec<Vec<String>> {\n    /// Da li se od jedne reči dobija druga kad se sva slova pomere isto?\n    fn same_shift(a: &str, b: &str) -> bool {\n        if a.len() != b.len() {\n            return false;\n        }\n        // Za koliko mesta unapred ide svako slovo; posle z dolazi opet a.\n        let mut shifts = a\n            .bytes()\n            .zip(b.bytes())\n            .map(|(from, to)| (to + 26 - from) % 26);\n        // Prvo slovo zadaje pomeraj, a sva ostala moraju da ga ponove.\n        let first = shifts.next();\n        shifts.all(|shift| Some(shift) == first)\n    }\n\n    let mut groups: Vec<Vec<String>> = Vec::new();\n    for word in strings {\n        // Prva reč zastupa celu grupu: ostale su pomerene u odnosu na nju.\n        match groups.iter_mut().find(|g| same_shift(&g[0], &word)) {\n            Some(group) => group.push(word),\n            // Nijedna grupa nije njena, pa počinje nova.\n            None => groups.push(vec![word]),\n        }\n    }\n    groups\n}\n",
  "sort_steps": "use std::cmp::Ordering;\n\npub fn group_strings(mut strings: Vec<String>) -> Vec<Vec<String>> {\n    /// Korak od svakog slova do sledećeg, ukrug. Pomeranje ga ne menja.\n    fn steps(word: &str) -> impl Iterator<Item = u8> + '_ {\n        let pairs = word.as_bytes().windows(2);\n        pairs.map(|pair| (pair[1] + 26 - pair[0]) % 26)\n    }\n\n    /// Prvo dužina, pa koraci redom. Jednako znači: ista grupa.\n    fn compare(a: &str, b: &str) -> Ordering {\n        let by_len = a.len().cmp(&b.len());\n        // Koraci se računaju u hodu, samo do prve razlike.\n        by_len.then_with(|| steps(a).cmp(steps(b)))\n    }\n\n    strings.sort_unstable_by(|a, b| compare(a, b));\n\n    let mut groups: Vec<Vec<String>> = Vec::new();\n    for word in strings {\n        // Cela grupa stoji zajedno, pa je dovoljno pogledati poslednju.\n        match groups.last_mut() {\n            Some(group) if compare(&group[0], &word).is_eq() => {\n                group.push(word);\n            }\n            _ => groups.push(vec![word]),\n        }\n    }\n    groups\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "pairwise": 482.9,
    "sort_steps": 762.8,
    "distance_key": 963.1,
    "growing": 947.9,
    "fixed_key": 896.3
   },
   {
    "n": 30,
    "pairwise": 1738.6,
    "sort_steps": 2839.7,
    "distance_key": 2710.5,
    "growing": 3078.1,
    "fixed_key": 2467.2
   },
   {
    "n": 100,
    "pairwise": 8120.3,
    "sort_steps": 12924.1,
    "distance_key": 8607.7,
    "growing": 10117.8,
    "fixed_key": 9349.7
   },
   {
    "n": 200,
    "pairwise": 24317.4,
    "sort_steps": 32178.3,
    "distance_key": 19745,
    "growing": 23297.1,
    "fixed_key": 21112.9
   },
   {
    "n": 1000,
    "pairwise": 291367,
    "sort_steps": 194564.8,
    "distance_key": 107538.1,
    "growing": 123478.6,
    "fixed_key": 100767.3
   }
  ],
  "one_group": [
   {
    "n": 10,
    "pairwise": 428,
    "sort_steps": 1049.7,
    "distance_key": 951,
    "growing": 1022.8,
    "fixed_key": 1024.6
   },
   {
    "n": 30,
    "pairwise": 872.4,
    "sort_steps": 2170.4,
    "distance_key": 2336.9,
    "growing": 2615.8,
    "fixed_key": 2426.2
   },
   {
    "n": 100,
    "pairwise": 2370.3,
    "sort_steps": 6472,
    "distance_key": 7058,
    "growing": 7659.1,
    "fixed_key": 7487
   },
   {
    "n": 200,
    "pairwise": 4688.7,
    "sort_steps": 13724.2,
    "distance_key": 14222.9,
    "growing": 15131,
    "fixed_key": 15301.7
   },
   {
    "n": 1000,
    "pairwise": 24339.7,
    "sort_steps": 68671.6,
    "distance_key": 70776,
    "growing": 76713.4,
    "fixed_key": 77253.5
   }
  ],
  "distinct": [
   {
    "n": 10,
    "pairwise": 679.6,
    "sort_steps": 780.2,
    "distance_key": 1228.9,
    "growing": 1818,
    "fixed_key": 1414.8
   },
   {
    "n": 30,
    "pairwise": 2709.2,
    "sort_steps": 2566.2,
    "distance_key": 4027.3,
    "growing": 7222.8,
    "fixed_key": 5153.1
   },
   {
    "n": 100,
    "pairwise": 18001,
    "sort_steps": 10823.4,
    "distance_key": 11671.3,
    "growing": 16732.2,
    "fixed_key": 10226.6
   },
   {
    "n": 200,
    "pairwise": 46805.5,
    "sort_steps": 21164.5,
    "distance_key": 22751.1,
    "growing": 33185,
    "fixed_key": 19636.4
   },
   {
    "n": 1000,
    "pairwise": 1033422.2,
    "sort_steps": 135050.7,
    "distance_key": 158418.4,
    "growing": 226299.1,
    "fixed_key": 136760
   }
  ],
  "late": [
   {
    "n": 10,
    "pairwise": 4641.9,
    "sort_steps": 6399.9,
    "distance_key": 1229.2,
    "growing": 1882.5,
    "fixed_key": 1300
   },
   {
    "n": 30,
    "pairwise": 39415.8,
    "sort_steps": 28803.4,
    "distance_key": 3915.1,
    "growing": 7445,
    "fixed_key": 4218
   },
   {
    "n": 100,
    "pairwise": 510009.5,
    "sort_steps": 129552.5,
    "distance_key": 15045.3,
    "growing": 21942.5,
    "fixed_key": 12115.8
   },
   {
    "n": 200,
    "pairwise": 2030503,
    "sort_steps": 251762.2,
    "distance_key": 25872.7,
    "growing": 37582,
    "fixed_key": 20299.6
   },
   {
    "n": 1000,
    "pairwise": 42461822.5,
    "sort_steps": 1592973.6,
    "distance_key": 175270.4,
    "growing": 264964.8,
    "fixed_key": 170029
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
     "Modular arithmetic",
     "modularna-aritmetika.html"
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
     "Canonical form",
     "kanonski-oblik.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashMap",
     "hashmap.html"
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
     "entry",
     "entry.html"
    ],
    [
     "into_values",
     "into-values.html"
    ],
    [
     "last_mut",
     "last-mut.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "sort_by",
     "sort-by.html"
    ],
    [
     "windows",
     "windows.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
