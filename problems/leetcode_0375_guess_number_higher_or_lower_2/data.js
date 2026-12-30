// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "interval_dp": "/// `cost[low][high]` je novac koji je dovoljan za brojeve od low do high.\npub fn get_money_amount(n: i32) -> i32 {\n    let n = n as usize;\n    // Jedan broj i prazan deo ne koštaju ništa, i tu već stoji nula.\n    let mut cost = vec![vec![0; n + 2]; n + 2];\n    // Unazad po početku: sve što počinje desno od low je tada gotovo.\n    for low in (1..n).rev() {\n        for high in low + 1..=n {\n            let mut best = i32::MAX;\n            for x in low..=high {\n                // Protivnik bira stranu, pa se računa skuplja od dve.\n                let rest = cost[low][x - 1].max(cost[x + 1][high]);\n                best = best.min(x as i32 + rest);\n            }\n            cost[low][high] = best;\n        }\n    }\n    cost[1][n]\n}\n",
  "monotonic_queue": "use std::collections::VecDeque;\n\n/// Od granice nadesno je skuplja leva strana, a levo od nje desna.\npub fn get_money_amount(n: i32) -> i32 {\n    let n = n as usize;\n    // cost[low][high]: novac dovoljan za brojeve od low do high\n    let mut cost = vec![vec![0; n + 2]; n + 2];\n    // Pokušaji levo od granice, od najjeftinijeg: (cena, broj).\n    let mut queue: VecDeque<(i32, usize)> = VecDeque::new();\n    for high in 2..=n {\n        queue.clear();\n        // Najmanji pokušaj kod kog leva strana nije jeftinija od desne.\n        let mut split = high;\n        for low in (1..high).rev() {\n            // Leva strana je porasla, pa granica sme samo ulevo.\n            while split > low && cost[low][split - 2] >= cost[split][high] {\n                split -= 1;\n            }\n            // Novi pokušaj ostaje u redu duže od svih ranijih, pa oni\n            // koji nisu jeftiniji od njega više nikad ne trebaju.\n            let price = low as i32 + cost[low + 1][high];\n            while queue.back().is_some_and(|&(old, _)| old >= price) {\n                queue.pop_back();\n            }\n            queue.push_back((price, low));\n            // Granica je prešla preko njih: kod njih je skuplja leva.\n            while queue.front().is_some_and(|&(_, x)| x >= split) {\n                queue.pop_front();\n            }\n            // Desno od granice cena samo raste, pa je dovoljna ona sama.\n            let mut best = split as i32 + cost[low][split - 1];\n            if let Some(&(price, _)) = queue.front() {\n                best = best.min(price);\n            }\n            cost[low][high] = best;\n        }\n    }\n    cost[1][n]\n}\n",
  "recursion": "/// Isti delovi se računaju iznova, pa vreme raste kao 3 na n.\npub fn get_money_amount(n: i32) -> i32 {\n    fn worst(low: i32, high: i32) -> i32 {\n        // Jedan broj je poznat i bez pitanja, a u praznom delu ga i nema.\n        if low >= high {\n            return 0;\n        }\n        let mut best = i32::MAX;\n        for x in low..=high {\n            // Koji nastavak sledi ne bira onaj ko pogađa: računa se gori.\n            let rest = worst(low, x - 1).max(worst(x + 1, high));\n            best = best.min(x + rest);\n        }\n        best\n    }\n\n    worst(1, n)\n}\n"
 },
 "bench": {
  "n": [
   {
    "n": 2,
    "recursion": 17,
    "interval_dp": 130.2,
    "monotonic_queue": 165.8,
    "memo": 145,
    "upper_half": 129.5
   },
   {
    "n": 5,
    "recursion": 467,
    "interval_dp": 287.1,
    "monotonic_queue": 323.4,
    "memo": 487.6,
    "upper_half": 256.2
   },
   {
    "n": 8,
    "recursion": 12761.5,
    "interval_dp": 614.2,
    "monotonic_queue": 629.7,
    "memo": 1393.8,
    "upper_half": 508.8
   },
   {
    "n": 12,
    "recursion": 1035712.5,
    "interval_dp": 1358.8,
    "monotonic_queue": 1215.9,
    "memo": 4077.3,
    "upper_half": 1049.2
   },
   {
    "n": 15,
    "recursion": 28268261.5,
    "interval_dp": 2314,
    "monotonic_queue": 1844,
    "memo": 7265,
    "upper_half": 1674.1
   },
   {
    "n": 30,
    "recursion": null,
    "interval_dp": 14728.6,
    "monotonic_queue": 7244.7,
    "memo": 51461.2,
    "upper_half": 9461.1
   },
   {
    "n": 50,
    "recursion": null,
    "interval_dp": 61649.9,
    "monotonic_queue": 19042.8,
    "memo": 222623.4,
    "upper_half": 35342.3
   },
   {
    "n": 100,
    "recursion": null,
    "interval_dp": 455491.1,
    "monotonic_queue": 70501.3,
    "memo": 1692869.2,
    "upper_half": 244144.3
   },
   {
    "n": 200,
    "recursion": null,
    "interval_dp": 3579119.5,
    "monotonic_queue": 302834.3,
    "memo": 13341122,
    "upper_half": 1887751.5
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
     "Game theory",
     "teorija-igara.html"
    ],
    [
     "Math",
     "matematika.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Interval DP",
     "dp-po-intervalima.html"
    ],
    [
     "Minimax",
     "minimaks.html"
    ],
    [
     "Monotonic queue",
     "monotoni-red.html"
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
     "VecDeque",
     "vecdeque.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "rev",
     "rev.html"
    ]
   ]
  ]
 ]
};
