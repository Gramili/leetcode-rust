// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_factors": "/// Činilac po činilac, dok od broja ne ostane 1.\npub fn get_factors(n: i32) -> Vec<Vec<i32>> {\n    fn split(\n        from: i32, // manji činioci su već obrađeni\n        rest: i32, // ono što još treba rastaviti\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        if rest == 1 {\n            // sam broj n nije rastavljanje, a za n = 1 nema ni njega\n            if chosen.len() > 1 {\n                found.push(chosen.clone());\n            }\n            return;\n        }\n        // od prethodnog naviše: 2 · 5 · 10 se ne javi i kao 5 · 2 · 10\n        for d in from..=rest {\n            if rest % d == 0 {\n                chosen.push(d);\n                split(d, rest / d, chosen, found);\n                chosen.pop();\n            }\n        }\n    }\n\n    let mut found = Vec::new();\n    split(2, n, &mut Vec::new(), &mut found);\n    found\n}\n",
  "divisors_only": "/// Činilac ostatka uvek deli i n, pa drugih kandidata nema.\npub fn get_factors(n: i32) -> Vec<Vec<i32>> {\n    fn split(\n        rest: i32,     // ono što još treba rastaviti\n        small: &[i32], // delioci koji još dolaze u obzir\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        for (i, &d) in small.iter().enumerate() {\n            // delioci rastu, pa ni sledeći ne bi stao ispod korena\n            if d * d > rest {\n                break;\n            }\n            if rest % d == 0 {\n                let mut whole = Vec::with_capacity(chosen.len() + 2);\n                whole.extend_from_slice(chosen);\n                whole.extend([d, rest / d]);\n                found.push(whole);\n                // od mesta i, a ne i + 1: isti činilac sme ponovo\n                chosen.push(d);\n                split(rest / d, &small[i..], chosen, found);\n                chosen.pop();\n            }\n        }\n    }\n\n    // jedini prolaz kroz obične brojeve; za prost broj ostaje prazno\n    let up_to_root = (2..).take_while(|d| d * d <= n);\n    let small: Vec<i32> = up_to_root.filter(|d| n % d == 0).collect();\n    let mut found = Vec::new();\n    split(n, &small, &mut Vec::new(), &mut found);\n    found\n}\n",
  "up_to_root": "/// Svaki pogodak je odmah jedno rastavljanje: izabrano, d, ostatak / d.\npub fn get_factors(n: i32) -> Vec<Vec<i32>> {\n    fn split(\n        from: i32, // manji činioci su već obrađeni\n        rest: i32, // ono što još treba rastaviti\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        let mut d = from;\n        // iza korena bi drugi činilac bio manji od d, a to je već viđeno\n        while d * d <= rest {\n            if rest % d == 0 {\n                let mut whole = Vec::with_capacity(chosen.len() + 2);\n                whole.extend_from_slice(chosen);\n                whole.extend([d, rest / d]);\n                found.push(whole);\n                // isti početak, a poslednji činilac se deli dalje\n                chosen.push(d);\n                split(d, rest / d, chosen, found);\n                chosen.pop();\n            }\n            d += 1;\n        }\n    }\n\n    let mut found = Vec::new();\n    split(2, n, &mut Vec::new(), &mut found);\n    found\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "all_factors": 167.8,
    "up_to_root": 133.7,
    "divisors_only": 159.7
   },
   {
    "n": 100,
    "all_factors": 1000.7,
    "up_to_root": 397.8,
    "divisors_only": 439.8
   },
   {
    "n": 1000,
    "all_factors": 7244.5,
    "up_to_root": 924,
    "divisors_only": 896.6
   },
   {
    "n": 10000,
    "all_factors": 56650.2,
    "up_to_root": 1867.5,
    "divisors_only": 1518.9
   },
   {
    "n": 100000,
    "all_factors": 606990.1,
    "up_to_root": 5120.5,
    "divisors_only": 3192.6
   },
   {
    "n": 1000000,
    "all_factors": 5805706.6,
    "up_to_root": 15146.4,
    "divisors_only": 6538.4
   },
   {
    "n": 10000000,
    "all_factors": 76881363,
    "up_to_root": 50520.7,
    "divisors_only": 16038
   }
  ],
  "rich": [
   {
    "n": 10,
    "all_factors": 146.6,
    "up_to_root": 111.4,
    "divisors_only": 135.9
   },
   {
    "n": 100,
    "all_factors": 1800.2,
    "up_to_root": 891.9,
    "divisors_only": 1016
   },
   {
    "n": 1000,
    "all_factors": 23730.1,
    "up_to_root": 5069.4,
    "divisors_only": 5088.6
   },
   {
    "n": 10000,
    "all_factors": 270475.1,
    "up_to_root": 26158.4,
    "divisors_only": 23948.6
   },
   {
    "n": 100000,
    "all_factors": 4111046.2,
    "up_to_root": 235790.1,
    "divisors_only": 215881.7
   },
   {
    "n": 1000000,
    "all_factors": 56322404.8,
    "up_to_root": 1288734.6,
    "divisors_only": 1095250
   },
   {
    "n": 10000000,
    "all_factors": 766659033,
    "up_to_root": 7745449,
    "divisors_only": 6215430.3
   }
  ],
  "prime": [
   {
    "n": 10,
    "all_factors": 65.9,
    "up_to_root": 27.1,
    "divisors_only": 27.8
   },
   {
    "n": 100,
    "all_factors": 366.5,
    "up_to_root": 50.4,
    "divisors_only": 47.1
   },
   {
    "n": 1000,
    "all_factors": 4082.2,
    "up_to_root": 145,
    "divisors_only": 134
   },
   {
    "n": 10000,
    "all_factors": 37040.8,
    "up_to_root": 381.6,
    "divisors_only": 387.9
   },
   {
    "n": 100000,
    "all_factors": 373205.5,
    "up_to_root": 1218.5,
    "divisors_only": 1189.2
   },
   {
    "n": 1000000,
    "all_factors": 3727107.8,
    "up_to_root": 3721.9,
    "divisors_only": 3705.7
   },
   {
    "n": 10000000,
    "all_factors": 37488232.4,
    "up_to_root": 11888,
    "divisors_only": 11853.6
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
     "Math",
     "matematika.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
    ],
    [
     "Trial division",
     "probno-deljenje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "clone",
     "clone.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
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
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
