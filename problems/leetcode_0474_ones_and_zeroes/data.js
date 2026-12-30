// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "in_place": "/// Najviše tekstova koji zajedno imaju do `m` nula i do `n` jedinica.\npub fn find_max_form(strs: Vec<String>, m: i32, n: i32) -> i32 {\n    let (m, n) = (m as usize, n as usize);\n    let width = n + 1;\n    // Red z i kolona o su na mestu z * width + o. Svaki izabran tekst troši\n    // bar jedan znak, a znakova je najviše m + n <= 200, pa je u8 dovoljno.\n    let mut best = vec![0_u8; (m + 1) * width];\n    let mut old = vec![0_u8; width];\n    for s in strs {\n        // jedan prolaz: jedinice se broje, a sve ostalo su nule\n        let ones = s.bytes().filter(|&b| b == b'1').count();\n        let zeros = s.len() - ones;\n        if zeros > m || ones > n {\n            continue; // ne staje ni sam\n        }\n        // Od poslednjeg reda ka prvom: red z - zeros još nije menjan, pa\n        // govori šta se moglo bez ovog teksta.\n        for z in (zeros..=m).rev() {\n            // Kopija, jer je za zeros == 0 to baš red koji se menja.\n            let from = (z - zeros) * width;\n            old.copy_from_slice(&best[from..from + width]);\n            let row = &mut best[z * width..][..width];\n            // polje o gleda polje o - ones u starom redu\n            for (most, rest) in row[ones..].iter_mut().zip(&old) {\n                *most = (*most).max(rest + 1);\n            }\n        }\n    }\n    i32::from(best[m * width + n])\n}\n",
  "layers": "/// Najviše tekstova koji zajedno imaju do `m` nula i do `n` jedinica.\npub fn find_max_form(strs: Vec<String>, m: i32, n: i32) -> i32 {\n    let (m, n) = (m as usize, n as usize);\n    // best[t][z][o]: najviše od prvih t tekstova, uz z nula i o jedinica\n    let mut best = vec![vec![vec![0; n + 1]; m + 1]; strs.len() + 1];\n    for (t, s) in strs.iter().enumerate() {\n        let ones = s.bytes().filter(|&b| b == b'1').count();\n        let zeros = s.len() - ones;\n        for z in 0..=m {\n            for o in 0..=n {\n                // bez ovog teksta: isto kao u prethodnom sloju\n                let mut most = best[t][z][o];\n                if zeros <= z && ones <= o {\n                    // sa njim: jedan više, a ostalima ostaje manje mesta\n                    most = most.max(best[t][z - zeros][o - ones] + 1);\n                }\n                best[t + 1][z][o] = most;\n            }\n        }\n    }\n    best[strs.len()][m][n]\n}\n",
  "search": "/// Najviše tekstova koji zajedno imaju do `m` nula i do `n` jedinica.\npub fn find_max_form(strs: Vec<String>, m: i32, n: i32) -> i32 {\n    /// `taken` je koliko ih je dosad uzeto, a `best` najbolji izbor dosad.\n    fn choose(sizes: &[(i32, i32)], zeros: i32, ones: i32, taken: i32, best: &mut i32) {\n        *best = taken.max(*best);\n        // Ni kad bi svi preostali stali, ne bi bilo više od najboljeg.\n        if taken + sizes.len() as i32 <= *best {\n            return;\n        }\n        let (z, o) = sizes[0];\n        // prvo sa ovim tekstom, ako za njega ima dovoljno i nula i jedinica\n        if z <= zeros && o <= ones {\n            choose(&sizes[1..], zeros - z, ones - o, taken + 1, best);\n        }\n        // pa bez njega\n        choose(&sizes[1..], zeros, ones, taken, best);\n    }\n\n    // od teksta je važno samo koliko troši: (nule, jedinice)\n    let sizes: Vec<(i32, i32)> = strs\n        .iter()\n        .map(|s| {\n            let ones = s.bytes().filter(|&b| b == b'1').count();\n            ((s.len() - ones) as i32, ones as i32)\n        })\n        .collect();\n    let mut best = 0;\n    choose(&sizes, m, n, 0, &mut best);\n    best\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "search": 440,
    "layers": 373606,
    "in_place": 15366,
    "cells": 174320,
    "wide": 42847
   },
   {
    "n": 20,
    "search": 869,
    "layers": 743245,
    "in_place": 29173,
    "cells": 336618,
    "wide": 83598
   },
   {
    "n": 40,
    "search": null,
    "layers": 1988144,
    "in_place": 57726,
    "cells": 672874,
    "wide": 167720
   },
   {
    "n": 200,
    "search": null,
    "layers": 10319100,
    "in_place": 287339,
    "cells": 3335124,
    "wide": 833977
   },
   {
    "n": 600,
    "search": null,
    "layers": 35585417,
    "in_place": 870948,
    "cells": 10059338,
    "wide": 2508209
   }
  ],
  "long": [
   {
    "n": 10,
    "search": 1426,
    "layers": 339571,
    "in_place": 12596,
    "cells": 108873,
    "wide": 31054
   },
   {
    "n": 20,
    "search": 31490,
    "layers": 676200,
    "in_place": 24477,
    "cells": 211839,
    "wide": 60570
   },
   {
    "n": 40,
    "search": null,
    "layers": 1347207,
    "in_place": 48188,
    "cells": 419782,
    "wide": 121162
   },
   {
    "n": 200,
    "search": null,
    "layers": 9361343,
    "in_place": 241830,
    "cells": 2096322,
    "wide": 595254
   },
   {
    "n": 600,
    "search": null,
    "layers": 33333356,
    "in_place": 724179,
    "cells": 6277724,
    "wide": 1807185
   }
  ],
  "tight": [
   {
    "n": 10,
    "search": 1029,
    "layers": 7428,
    "in_place": 1296,
    "cells": 2027,
    "wide": 1435
   },
   {
    "n": 20,
    "search": 20447,
    "layers": 14558,
    "in_place": 2487,
    "cells": 3587,
    "wide": 2723
   },
   {
    "n": 40,
    "search": null,
    "layers": 29512,
    "in_place": 4620,
    "cells": 6539,
    "wide": 4908
   },
   {
    "n": 200,
    "search": null,
    "layers": 183139,
    "in_place": 23751,
    "cells": 47159,
    "wide": 24980
   },
   {
    "n": 600,
    "search": null,
    "layers": 550536,
    "in_place": 67412,
    "cells": 95054,
    "wide": 71390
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Knapsack",
     "problem-ranca.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "copy_from_slice",
     "copy-from-slice.html"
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
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
