// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backward": "pub fn calculate_minimum_hp(dungeon: Vec<Vec<i32>>) -> i32 {\n    let cols = dungeon[0].len();\n    // Koliko treba na ulasku u polja reda ispod. MAX: tamo se ne ide.\n    let mut need = vec![i32::MAX; cols];\n    // Posle princeze vitez mora da bude živ, dakle da ima bar 1. Ta\n    // jedinica stoji ispod nje, kao da je i to polje.\n    need[cols - 1] = 1;\n\n    for row in dungeon.iter().rev() {\n        // Desno od poslednje kolone se takođe ne ide.\n        let mut right = i32::MAX;\n        for (col, &value) in row.iter().enumerate().rev() {\n            // Vitez bira smer koji traži manje.\n            let next = right.min(need[col]);\n            // Polje doda value, pa pre njega treba toliko manje. Ispod 1\n            // se ne ide: višak sa kugle ne može da se pozajmi unapred.\n            right = (next - value).max(1);\n            need[col] = right;\n        }\n    }\n    need[0]\n}\n",
  "halving": "pub fn calculate_minimum_hp(dungeon: Vec<Vec<i32>>) -> i32 {\n    /// Da li se sa ovim početnim zdravljem stiže do princeze živ?\n    fn survives(dungeon: &[Vec<i32>], start: i32) -> bool {\n        let cols = dungeon[0].len();\n        // Najviše zdravlje sa kojim se iz polja reda iznad izlazi.\n        // Nula znači: dovde niko ne stiže živ.\n        let mut health = vec![0; cols];\n        health[0] = start;\n        for row in dungeon {\n            let mut left = 0;\n            for (above, &value) in health.iter_mut().zip(row) {\n                let before = left.max(*above);\n                // Mrtav vitez ne sme da oživi na čarobnoj kugli.\n                left = if before > 0 {\n                    (before + value).max(0)\n                } else {\n                    0\n                };\n                *above = left;\n            }\n        }\n        health[cols - 1] > 0\n    }\n\n    // Sa low - 1 se sigurno ne stiže, a sa high sigurno da: toliko\n    // izdrži i put na kom je svako polje jednako najgorem.\n    let worst = dungeon.iter().flatten().fold(0, |w, &v| w.min(v));\n    let steps = (dungeon.len() + dungeon[0].len() - 1) as i32;\n    let (mut low, mut high) = (1, 1 - worst * steps);\n    while low < high {\n        let middle = low + (high - low) / 2;\n        if survives(&dungeon, middle) {\n            // Dovoljno je, ali možda može i manje.\n            high = middle;\n        } else {\n            // Premalo, a sa njim i sve ispod.\n            low = middle + 1;\n        }\n    }\n    low\n}\n",
  "pareto_forward": "use std::cmp::Reverse;\n\npub fn calculate_minimum_hp(dungeon: Vec<Vec<i32>>) -> i32 {\n    let cols = dungeon[0].len();\n    // Za svako polje reda iznad: parovi (zbir do sada, najniža tačka).\n    // Uređeni su po zbiru naniže, pa najniža tačka u njima raste.\n    let mut best: Vec<Vec<(i32, i32)>> = vec![Vec::new(); cols];\n    // Pre starta: ništa nije ni dobijeno ni izgubljeno.\n    best[0].push((0, 0));\n\n    for row in &dungeon {\n        let mut left: Vec<(i32, i32)> = Vec::new();\n        for (cell, &value) in best.iter_mut().zip(row) {\n            // Svi dolasci odozgo, pa svi sleva.\n            let mut pairs = std::mem::take(cell);\n            pairs.append(&mut left);\n            for (sum, low) in &mut pairs {\n                *sum += value;\n                *low = (*low).min(*sum);\n            }\n            // Dva već uređena spiska sort spoji u jednom prolazu.\n            pairs.sort_by_key(|&pair| Reverse(pair));\n            // Ispred su samo dolasci sa bar tolikim zbirom. Ostaje onaj\n            // ko bar u najnižoj tački nadmaši sve njih.\n            let mut top = i32::MIN;\n            pairs.retain(|&(_, low)| {\n                let keep = low > top;\n                top = top.max(low);\n                keep\n            });\n            left.clone_from(&pairs);\n            *cell = pairs;\n        }\n    }\n\n    // Na cilju zbir više nije važan. Poslednji par ima najvišu najnižu\n    // tačku, a početno zdravlje mora da je nadoknadi i ostavi 1.\n    let &(_, low) = best[cols - 1].last().expect(\"put uvek postoji\");\n    1 - low\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 2,
    "pareto_forward": 275.9,
    "halving": 523.8,
    "backward": 74.2
   },
   {
    "n": 5,
    "pareto_forward": 938.6,
    "halving": 1425.5,
    "backward": 150.1
   },
   {
    "n": 10,
    "pareto_forward": 3223.7,
    "halving": 4470.9,
    "backward": 358.3
   },
   {
    "n": 30,
    "pareto_forward": 27129.8,
    "halving": 39514.9,
    "backward": 2395.5
   },
   {
    "n": 100,
    "pareto_forward": 330918.2,
    "halving": 693700,
    "backward": 24287.8
   },
   {
    "n": 200,
    "pareto_forward": 1066966.5,
    "halving": 2979512.8,
    "backward": 92271.8
   }
  ],
  "demons": [
   {
    "n": 2,
    "pareto_forward": 259.4,
    "halving": 592.8,
    "backward": 73.5
   },
   {
    "n": 5,
    "pareto_forward": 929.9,
    "halving": 1381.4,
    "backward": 151.4
   },
   {
    "n": 10,
    "pareto_forward": 3062,
    "halving": 4663.6,
    "backward": 359.1
   },
   {
    "n": 30,
    "pareto_forward": 22912,
    "halving": 36974.1,
    "backward": 2376.6
   },
   {
    "n": 100,
    "pareto_forward": 243507.4,
    "halving": 673822.5,
    "backward": 24305.3
   },
   {
    "n": 200,
    "pareto_forward": 947264.1,
    "halving": 2899827.8,
    "backward": 92263.8
   }
  ],
  "small": [
   {
    "n": 2,
    "pareto_forward": 260.5,
    "halving": 190.4,
    "backward": 73.7
   },
   {
    "n": 5,
    "pareto_forward": 932.2,
    "halving": 660.2,
    "backward": 150.2
   },
   {
    "n": 10,
    "pareto_forward": 3148.3,
    "halving": 2388.8,
    "backward": 359.5
   },
   {
    "n": 30,
    "pareto_forward": 23579.4,
    "halving": 21934,
    "backward": 2393.4
   },
   {
    "n": 100,
    "pareto_forward": 289792.4,
    "halving": 399525.3,
    "backward": 24291.1
   },
   {
    "n": 200,
    "pareto_forward": 1042453,
    "halving": 1679375,
    "backward": 92292.4
   }
  ],
  "shafts": [
   {
    "n": 2,
    "pareto_forward": 246.1,
    "halving": 582.4,
    "backward": 73.7
   },
   {
    "n": 5,
    "pareto_forward": 993.7,
    "halving": 1173,
    "backward": 151
   },
   {
    "n": 10,
    "pareto_forward": 4396,
    "halving": 3571.5,
    "backward": 359.8
   },
   {
    "n": 30,
    "pareto_forward": 78435.4,
    "halving": 28128.4,
    "backward": 2369.8
   },
   {
    "n": 100,
    "pareto_forward": 3141379.5,
    "halving": 260814.1,
    "backward": 24388.8
   },
   {
    "n": 200,
    "pareto_forward": 21422398.2,
    "halving": 1057066.8,
    "backward": 92416.1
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
     "Grid traversal",
     "kretanje-po-mrezi.html"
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Pareto front",
     "pareto-front.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "mem::take",
     "mem-take.html"
    ],
    [
     "retain",
     "retain.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
