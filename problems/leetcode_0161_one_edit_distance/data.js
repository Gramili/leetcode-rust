// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "edit_distance_dp": "/// Računa najmanji broj izmena od `s` do `t` i proverava da li je tačno 1.\npub fn is_one_edit_distance(s: String, t: String) -> bool {\n    let (s, t) = (s.as_bytes(), t.as_bytes());\n    // prev[j]: koliko izmena treba od prethodnog prefiksa s do t[..j]\n    let mut prev: Vec<usize> = (0..=t.len()).collect();\n    let mut cur = vec![0; t.len() + 1];\n    for (i, &a) in s.iter().enumerate() {\n        // do praznog t se stiže brisanjem svih i + 1 znakova\n        cur[0] = i + 1;\n        for (j, &b) in t.iter().enumerate() {\n            // tri poslednja koraka: zamena (ili ništa), brisanje, umetanje\n            let replace = prev[j] + usize::from(a != b);\n            let delete = prev[j + 1] + 1;\n            let insert = cur[j] + 1;\n            cur[j + 1] = replace.min(delete).min(insert);\n        }\n        // novi red postaje prethodni, a stari se ponovo koristi\n        std::mem::swap(&mut prev, &mut cur);\n    }\n    prev[t.len()] == 1\n}\n",
  "every_position": "/// Probaj da izmena bude na mestu 0, pa 1, pa 2... i za svako mesto\n/// uporedi sve ostale znakove iz početka.\npub fn is_one_edit_distance(s: String, t: String) -> bool {\n    let (s, t) = (s.as_bytes(), t.as_bytes());\n    // duži ide prvi, pa umetanje i brisanje postaju isti slučaj\n    let (long, short) = if s.len() >= t.len() { (s, t) } else { (t, s) };\n    match long.len() - short.len() {\n        // iste dužine: zamena na mestu i, a svi ostali parovi jednaki\n        0 => (0..long.len()).any(|i| {\n            // isti znakovi: zamena na ovom mestu ne bi ništa promenila\n            if long[i] == short[i] {\n                return false;\n            }\n            let mut pairs = long.iter().zip(short).enumerate();\n            pairs.all(|(k, (a, b))| k == i || a == b)\n        }),\n        // duži za jedan: bez znaka i mora da bude jednak kraćem\n        1 => (0..long.len()).any(|i| {\n            let without = long[..i].iter().chain(&long[i + 1..]);\n            without.eq(short)\n        }),\n        // dva ili više znakova razlike u dužini: jedna izmena ne može\n        _ => false,\n    }\n}\n",
  "first_mismatch": "/// Do prve razlike su tekstovi isti. Tu mora da bude jedina izmena, pa\n/// ostatak posle nje mora da se poklopi tačno.\npub fn is_one_edit_distance(s: String, t: String) -> bool {\n    let (s, t) = (s.as_bytes(), t.as_bytes());\n    let (long, short) = if s.len() >= t.len() { (s, t) } else { (t, s) };\n    if long.len() - short.len() > 1 {\n        return false;\n    }\n    let same_length = long.len() == short.len();\n    // prvi par koji se razlikuje; zip staje na kraju kraćeg\n    match long.iter().zip(short).position(|(a, b)| a != b) {\n        // iste dužine: zamena, pa se preskače po znak u oba teksta\n        Some(i) if same_length => long[i + 1..] == short[i + 1..],\n        // duži ima znak viška baš na mestu i, i samo u njemu se preskače\n        Some(i) => long[i + 1..] == short[i..],\n        // razlike nema: dobro je samo ako duži ima jedan znak više na kraju\n        None => long.len() == short.len() + 1,\n    }\n}\n",
  "prefix_suffix": "/// Meri koliko se tekstovi poklapaju sleva i zdesna. Ako između ta dva dela\n/// duže reči ostaje najviše jedan znak, izmena je tačno jedna.\npub fn is_one_edit_distance(s: String, t: String) -> bool {\n    let (s, t) = (s.as_bytes(), t.as_bytes());\n    let (long, short) = if s.len() >= t.len() { (s, t) } else { (t, s) };\n    // jednaki tekstovi su nula izmena, a ne jedna\n    if long.len() - short.len() > 1 || long == short {\n        return false;\n    }\n    // zip staje na kraćem, pa nijedan broj ne prelazi njegovu dužinu\n    let prefix = long.iter().zip(short).take_while(|(a, b)| a == b).count();\n    let back = long.iter().rev().zip(short.iter().rev());\n    let suffix = back.take_while(|(a, b)| a == b).count();\n    // početak i kraj zajedno pokrivaju sve osim najviše jednog znaka\n    prefix + suffix + 1 >= long.len()\n}\n"
 },
 "bench": {
  "replace": [
   {
    "n": 10,
    "edit_distance_dp": 359.9,
    "every_position": 34.2,
    "prefix_suffix": 33.2,
    "first_mismatch": 30.3
   },
   {
    "n": 30,
    "edit_distance_dp": 2516.5,
    "every_position": 60.2,
    "prefix_suffix": 56.6,
    "first_mismatch": 36.3
   },
   {
    "n": 100,
    "edit_distance_dp": 27019.1,
    "every_position": 153.8,
    "prefix_suffix": 114.9,
    "first_mismatch": 61.3
   },
   {
    "n": 300,
    "edit_distance_dp": 243951.4,
    "every_position": 406,
    "prefix_suffix": 263.4,
    "first_mismatch": 127.9
   },
   {
    "n": 1000,
    "edit_distance_dp": 2598969.9,
    "every_position": 1258.3,
    "prefix_suffix": 764.1,
    "first_mismatch": 355.7
   },
   {
    "n": 3000,
    "edit_distance_dp": 23406714.8,
    "every_position": 3724,
    "prefix_suffix": 2222.1,
    "first_mismatch": 999.4
   },
   {
    "n": 10000,
    "edit_distance_dp": null,
    "every_position": 12303.8,
    "prefix_suffix": 7315,
    "first_mismatch": 3233.3
   }
  ],
  "delete": [
   {
    "n": 10,
    "edit_distance_dp": 332.5,
    "every_position": 49,
    "prefix_suffix": 30.3,
    "first_mismatch": 30
   },
   {
    "n": 30,
    "edit_distance_dp": 2382.8,
    "every_position": 190.3,
    "prefix_suffix": 52.3,
    "first_mismatch": 36.4
   },
   {
    "n": 100,
    "edit_distance_dp": 26960.7,
    "every_position": 1637.8,
    "prefix_suffix": 99.6,
    "first_mismatch": 59.5
   },
   {
    "n": 300,
    "edit_distance_dp": 235663.7,
    "every_position": 13223.1,
    "prefix_suffix": 244.1,
    "first_mismatch": 127
   },
   {
    "n": 1000,
    "edit_distance_dp": 2589411.4,
    "every_position": 128664.6,
    "prefix_suffix": 743.1,
    "first_mismatch": 351.2
   },
   {
    "n": 3000,
    "edit_distance_dp": 23306078.4,
    "every_position": 1229502.7,
    "prefix_suffix": 2146.5,
    "first_mismatch": 1001.6
   },
   {
    "n": 10000,
    "edit_distance_dp": null,
    "every_position": 14591483,
    "prefix_suffix": 7060.7,
    "first_mismatch": 3241.8
   }
  ],
  "two": [
   {
    "n": 10,
    "edit_distance_dp": 355.9,
    "every_position": 47.1,
    "prefix_suffix": 34.8,
    "first_mismatch": 30.4
   },
   {
    "n": 30,
    "edit_distance_dp": 2458.2,
    "every_position": 95.5,
    "prefix_suffix": 47.4,
    "first_mismatch": 36.2
   },
   {
    "n": 100,
    "edit_distance_dp": 27107.8,
    "every_position": 211.3,
    "prefix_suffix": 88.1,
    "first_mismatch": 54.2
   },
   {
    "n": 300,
    "edit_distance_dp": 235653.2,
    "every_position": 546.6,
    "prefix_suffix": 194.7,
    "first_mismatch": 103.2
   },
   {
    "n": 1000,
    "edit_distance_dp": 2599752.1,
    "every_position": 1668.3,
    "prefix_suffix": 546.7,
    "first_mismatch": 262.4
   },
   {
    "n": 3000,
    "edit_distance_dp": 23324515.6,
    "every_position": 4925.8,
    "prefix_suffix": 1537.2,
    "first_mismatch": 718.6
   },
   {
    "n": 10000,
    "edit_distance_dp": null,
    "every_position": 16325.6,
    "prefix_suffix": 5008.4,
    "first_mismatch": 2306.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Edit distance",
     "rastojanje-izmene.html"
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "chain",
     "chain.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
