// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "best_ending_here": "use std::cmp::Reverse;\n\n/// Uredi po širini, pa za svaku kovertu pregleda sve ranije.\npub fn max_envelopes(envelopes: Vec<Vec<i32>>) -> i32 {\n    let mut sizes: Vec<(i32, i32)> = envelopes.iter().map(|e| (e[0], e[1])).collect();\n    // šira nikad ne staje u užu, pa se unutrašnje nalaze samo ranije;\n    // iste širine idu od najviše, pa je `<` na visini jedini uslov\n    sizes.sort_unstable_by_key(|&(w, h)| (w, Reverse(h)));\n    // visine u posebnom nizu, da se čitaju jedna za drugom\n    let heights: Vec<i32> = sizes.into_iter().map(|(_, h)| h).collect();\n\n    let mut counts: Vec<i32> = Vec::with_capacity(heights.len());\n    for (i, &h) in heights.iter().enumerate() {\n        let earlier = heights[..i].iter().zip(&counts);\n        // najviše njih u nekoj koju ova prima; nula ako takve nema\n        let inside = earlier.fold(0, |best, (&lower, &count)| {\n            best.max(if lower < h { count } else { 0 })\n        });\n        counts.push(inside + 1);\n    }\n    // spoljna koverta ne mora da bude najšira od svih\n    counts.into_iter().max().unwrap_or(0)\n}\n",
  "fenwick_by_height": "/// Iste širine se prvo sve pročitaju, pa tek onda upišu.\npub fn max_envelopes(envelopes: Vec<Vec<i32>>) -> i32 {\n    let mut sizes: Vec<(usize, usize)> = envelopes\n        .iter()\n        .map(|e| (e[0] as usize, e[1] as usize))\n        .collect();\n    sizes.sort_unstable();\n    let highest = sizes.iter().map(|s| s.1).max().unwrap_or(0);\n\n    // tree[i] pokriva visine od i - (najniži bit od i) + 1 do i\n    let mut tree = vec![0; highest + 1];\n    let mut most = 0;\n    let mut counts = Vec::new();\n    for same_width in sizes.chunk_by(|a, b| a.0 == b.0) {\n        // čitanje: u stablu su još samo uže koverte\n        counts.clear();\n        for &(_, h) in same_width {\n            let (mut i, mut inside) = (h - 1, 0);\n            while i > 0 {\n                inside = tree[i].max(inside);\n                i &= i - 1; // skini najniži bit: sledeći deo ulevo\n            }\n            counts.push(inside + 1);\n        }\n        // upis: tek sada cela grupa sme da bude unutrašnja drugima\n        for (&(_, h), &count) in same_width.iter().zip(&counts) {\n            most = most.max(count);\n            let mut i = h;\n            while i <= highest {\n                tree[i] = count.max(tree[i]);\n                i += i & i.wrapping_neg(); // sledeći deo koji sadrži h\n            }\n        }\n    }\n    most\n}\n",
  "tails": "use std::cmp::Reverse;\n\n/// Za svaki broj složenih koverti pamti najnižu moguću spoljnu.\npub fn max_envelopes(envelopes: Vec<Vec<i32>>) -> i32 {\n    let mut sizes: Vec<(i32, Reverse<i32>)> =\n        envelopes.iter().map(|e| (e[0], Reverse(e[1]))).collect();\n    // širina raste, a pri istoj širini visina opada: tako rastući\n    // podniz visina ne može da uzme dve koverte iste širine\n    sizes.sort_unstable();\n\n    // tails[k] je najniža spoljna među svim slaganjima od k + 1 koverte\n    let mut tails: Vec<i32> = Vec::with_capacity(sizes.len());\n    for (_, Reverse(h)) in sizes {\n        // koliko repova je strogo niže: toliko koverti staje u ovu\n        let at = tails.partition_point(|&tail| tail < h);\n        if at == tails.len() {\n            // prima i najveće slaganje do sada\n            tails.push(h);\n        } else {\n            // isto toliko koverti, a spoljna nije viša nego pre\n            tails[at] = h;\n        }\n    }\n    tails.len() as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 5,
    "best_ending_here": 229.8,
    "fenwick_by_height": 14441.4,
    "tails": 203,
    "in_place": 215.4,
    "packed": 211.8,
    "two_checks": 224.9
   },
   {
    "n": 10,
    "best_ending_here": 487.6,
    "fenwick_by_height": 16273.8,
    "tails": 415,
    "in_place": 466.2,
    "packed": 434.9,
    "two_checks": 524.7
   },
   {
    "n": 100,
    "best_ending_here": 7238.3,
    "fenwick_by_height": 26157.2,
    "tails": 4927.4,
    "in_place": 6110.8,
    "packed": 4316.1,
    "two_checks": 8255.4
   },
   {
    "n": 1000,
    "best_ending_here": 222434.9,
    "fenwick_by_height": 113457.2,
    "tails": 66691,
    "in_place": 74152.4,
    "packed": 54216.5,
    "two_checks": 321393.8
   },
   {
    "n": 10000,
    "best_ending_here": 15762514.2,
    "fenwick_by_height": 1012690.8,
    "tails": 720440.2,
    "in_place": 1168526.8,
    "packed": 615522.9,
    "two_checks": 26627202.4
   },
   {
    "n": 100000,
    "best_ending_here": 1820845152,
    "fenwick_by_height": 10873264,
    "tails": 7331438,
    "in_place": 18276705,
    "packed": 5907723,
    "two_checks": null
   }
  ],
  "nested": [
   {
    "n": 5,
    "best_ending_here": 199.7,
    "fenwick_by_height": 282.1,
    "tails": 180.4,
    "in_place": 232.6,
    "packed": 264.2,
    "two_checks": 195.9
   },
   {
    "n": 10,
    "best_ending_here": 396.6,
    "fenwick_by_height": 497.1,
    "tails": 360.8,
    "in_place": 498.9,
    "packed": 459.1,
    "two_checks": 398.2
   },
   {
    "n": 100,
    "best_ending_here": 5705.1,
    "fenwick_by_height": 6424.1,
    "tails": 4493,
    "in_place": 5720.6,
    "packed": 3982.7,
    "two_checks": 6628.8
   },
   {
    "n": 1000,
    "best_ending_here": 209861.3,
    "fenwick_by_height": 70544.6,
    "tails": 65759.3,
    "in_place": 73722.2,
    "packed": 55113.9,
    "two_checks": 321430.1
   },
   {
    "n": 10000,
    "best_ending_here": 15982042.6,
    "fenwick_by_height": 823108.8,
    "tails": 783727.3,
    "in_place": 1238504.4,
    "packed": 658501.1,
    "two_checks": 26489482.2
   },
   {
    "n": 100000,
    "best_ending_here": 1746918017,
    "fenwick_by_height": 9562128,
    "tails": 8603534,
    "in_place": 19185365,
    "packed": 7172137,
    "two_checks": null
   }
  ],
  "few_widths": [
   {
    "n": 5,
    "best_ending_here": 227.4,
    "fenwick_by_height": 14536.5,
    "tails": 199.4,
    "in_place": 213.8,
    "packed": 222.2,
    "two_checks": 229.3
   },
   {
    "n": 10,
    "best_ending_here": 483,
    "fenwick_by_height": 16087.8,
    "tails": 405.9,
    "in_place": 447.5,
    "packed": 413.2,
    "two_checks": 491.9
   },
   {
    "n": 100,
    "best_ending_here": 5979.2,
    "fenwick_by_height": 26204.7,
    "tails": 4567.3,
    "in_place": 5617.8,
    "packed": 3861.7,
    "two_checks": 6656.4
   },
   {
    "n": 1000,
    "best_ending_here": 211280.4,
    "fenwick_by_height": 112721.1,
    "tails": 61085.1,
    "in_place": 67298.5,
    "packed": 48147.6,
    "two_checks": 311781.3
   },
   {
    "n": 10000,
    "best_ending_here": 15675314.8,
    "fenwick_by_height": 1073128.4,
    "tails": 659562.7,
    "in_place": 1207817.6,
    "packed": 538184.4,
    "two_checks": 27378210.8
   },
   {
    "n": 100000,
    "best_ending_here": 1790543556,
    "fenwick_by_height": 9991492,
    "tails": 6640951,
    "in_place": 16714781,
    "packed": 5474449,
    "two_checks": null
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Fenwick tree",
     "fenvikovo-stablo.html"
    ],
    [
     "Longest increasing subsequence",
     "najduzi-rastuci-podniz.html"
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
     "Fenwick tree",
     "fenvikovo-stablo.html"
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
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "wrapping_neg",
     "wrapping-neg.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
