// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "common_part": "pub fn find_min_arrow_shots(points: Vec<Vec<i32>>) -> i32 {\n    let mut spans: Vec<(i32, i32)> = points.iter().map(|v| (v[0], v[1])).collect();\n    spans.sort_unstable_by_key(|span| span.0);\n    let mut arrows = 0;\n    // Desna ivica dela koji je zajednički celoj grupi. Leva ne treba:\n    // to je uvek početak poslednjeg balona.\n    let mut shared_end = None;\n    for (start, end) in spans {\n        shared_end = match shared_end {\n            // Balon hvata zajednički deo, pa ulazi u grupu i sužava ga.\n            Some(until) if start <= until => Some(end.min(until)),\n            // Ne hvata ga: grupa je gotova, i počinje nova.\n            _ => {\n                arrows += 1;\n                Some(end)\n            }\n        };\n    }\n    arrows\n}\n",
  "disjoint_chain": "pub fn find_min_arrow_shots(points: Vec<Vec<i32>>) -> i32 {\n    let mut spans: Vec<(i32, i32)> = points.iter().map(|v| (v[0], v[1])).collect();\n    // Po kraju: ko može da stoji ispred balona i, ima manji indeks.\n    spans.sort_unstable_by_key(|span| span.1);\n    // chain[i]: najviše razdvojenih balona kad je poslednji baš i.\n    let mut chain: Vec<i32> = Vec::with_capacity(spans.len());\n    for (i, &(start, _)) in spans.iter().enumerate() {\n        let mut before = 0;\n        for j in 0..i {\n            // Strogo manje: baloni koji se dodiruju nisu razdvojeni,\n            // jer ih strela kroz zajedničku tačku pogađa oba.\n            if spans[j].1 < start {\n                before = before.max(chain[j]);\n            }\n        }\n        chain.push(before + 1);\n    }\n    // Razdvojenima treba po jedna strela, a dokaz na stranici kaže da\n    // je toliko i dovoljno za sve ostale.\n    chain.into_iter().max().unwrap_or(0)\n}\n",
  "earliest_end": "pub fn find_min_arrow_shots(points: Vec<Vec<i32>>) -> i32 {\n    let mut spans: Vec<(i32, i32)> = points.iter().map(|v| (v[0], v[1])).collect();\n    spans.sort_unstable_by_key(|span| span.1);\n    let mut arrows = 0;\n    // Mesto poslednje strele. Najmanji i32 ne bi bio dobra oznaka za\n    // „još nijedna“, jer balon sme da počne baš u njemu.\n    let mut shot = None;\n    for &(start, end) in &spans {\n        // None je manje od svakog Some, pa prvi balon uvek traži strelu.\n        if shot < Some(start) {\n            arrows += 1;\n            shot = Some(end);\n        }\n    }\n    arrows\n}\n",
  "repeated_scan": "pub fn find_min_arrow_shots(points: Vec<Vec<i32>>) -> i32 {\n    let mut left: Vec<(i32, i32)> = points.iter().map(|v| (v[0], v[1])).collect();\n    let mut arrows = 0;\n    // Najraniji kraj među preostalima; kad ih nema, nema ni kraja.\n    while let Some(shot) = left.iter().map(|span| span.1).min() {\n        arrows += 1;\n        // Niko se ne završava pre strele, pa o pogotku odlučuje samo\n        // početak: ostaju oni koji počinju tek posle nje.\n        left.retain(|&(start, _)| start > shot);\n    }\n    arrows\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "disjoint_chain": 462.3,
    "repeated_scan": 339.5,
    "common_part": 306.2,
    "earliest_end": 319.2
   },
   {
    "n": 100,
    "disjoint_chain": 10732.3,
    "repeated_scan": 6472.1,
    "common_part": 3197.9,
    "earliest_end": 3341.3
   },
   {
    "n": 1000,
    "disjoint_chain": 683262,
    "repeated_scan": 279100,
    "common_part": 44613.8,
    "earliest_end": 46486.9
   },
   {
    "n": 10000,
    "disjoint_chain": 63211800.5,
    "repeated_scan": 21714784,
    "common_part": 463981.7,
    "earliest_end": 481308.5
   },
   {
    "n": 100000,
    "disjoint_chain": null,
    "repeated_scan": null,
    "common_part": 4904083,
    "earliest_end": 5050184
   }
  ],
  "long": [
   {
    "n": 10,
    "disjoint_chain": 433.1,
    "repeated_scan": 262.1,
    "common_part": 321.9,
    "earliest_end": 304.4
   },
   {
    "n": 100,
    "disjoint_chain": 9685.9,
    "repeated_scan": 2326.3,
    "common_part": 3135,
    "earliest_end": 3013.7
   },
   {
    "n": 1000,
    "disjoint_chain": 567474.3,
    "repeated_scan": 31884.5,
    "common_part": 44024.4,
    "earliest_end": 41216.9
   },
   {
    "n": 10000,
    "disjoint_chain": 51676579.5,
    "repeated_scan": 299564.4,
    "common_part": 457647.2,
    "earliest_end": 424285.8
   },
   {
    "n": 100000,
    "disjoint_chain": null,
    "repeated_scan": 2895407,
    "common_part": 4529682,
    "earliest_end": 4135517
   }
  ],
  "sorted": [
   {
    "n": 10,
    "disjoint_chain": 423.8,
    "repeated_scan": 266,
    "common_part": 211.4,
    "earliest_end": 278.6
   },
   {
    "n": 100,
    "disjoint_chain": 10525.1,
    "repeated_scan": 5251.4,
    "common_part": 1791,
    "earliest_end": 3225.8
   },
   {
    "n": 1000,
    "disjoint_chain": 712810.4,
    "repeated_scan": 260407.9,
    "common_part": 27441.9,
    "earliest_end": 45421.8
   },
   {
    "n": 10000,
    "disjoint_chain": 63373964,
    "repeated_scan": 22560031.5,
    "common_part": 254667.9,
    "earliest_end": 475937.9
   },
   {
    "n": 100000,
    "disjoint_chain": null,
    "repeated_scan": null,
    "common_part": 2431614,
    "earliest_end": 4963445
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Intervals",
     "intervali.html"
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
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Interval scheduling",
     "rasporedjivanje-intervala.html"
    ],
    [
     "Repeated passes",
     "ponavljanje-prolaza.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "retain",
     "retain.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
