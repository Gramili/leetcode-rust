// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_orders": "pub fn next_permutation(nums: &mut Vec<i32>) {\n    /// Isprobava sve redoslede brojeva od mesta `from` do kraja.\n    fn visit(\n        order: &mut Vec<i32>,\n        from: usize,\n        start: &[i32],\n        // None dok se ne nađe nijedan redosled veći od polaznog.\n        best: &mut Option<Vec<i32>>,\n    ) {\n        if from == order.len() {\n            // Nizovi se porede kao reči u rečniku. Traži se najmanji\n            // redosled, ali samo među onima koji su veći od polaznog.\n            let larger = order.as_slice() > start;\n            if larger && best.as_ref().is_none_or(|b| &*order < b) {\n                *best = Some(order.clone());\n            }\n            return;\n        }\n        // Na mesto from dolazi redom svaki preostali broj.\n        for i in from..order.len() {\n            order.swap(from, i);\n            visit(order, from + 1, start, best);\n            // Vrati kako je bilo, da sledeći izbor krene od istog.\n            order.swap(from, i);\n        }\n    }\n\n    let mut best = None;\n    visit(&mut nums.clone(), 0, nums, &mut best);\n\n    match best {\n        Some(order) => *nums = order,\n        // Većeg redosleda nema, pa sledi najmanji: sortiran niz.\n        None => nums.sort_unstable(),\n    }\n}\n",
  "place_by_place": "pub fn next_permutation(nums: &mut Vec<i32>) {\n    // Što je mesto dalje od početka, promena na njemu manje uvećava niz.\n    for i in (0..nums.len()).rev() {\n        // Od brojeva iza njega dolaze u obzir samo veći, i to najmanji.\n        let larger = (i + 1..nums.len())\n            .filter(|&j| nums[j] > nums[i])\n            .min_by_key(|&j| nums[j]);\n\n        if let Some(j) = larger {\n            nums.swap(i, j);\n            // Niz je već porastao, pa ostatak treba da bude što manji.\n            nums[i + 1..].sort_unstable();\n            return;\n        }\n    }\n\n    // Nijedno mesto ne može da poraste: ovo je bio poslednji redosled.\n    nums.sort_unstable();\n}\n",
  "reverse_tail": "pub fn next_permutation(nums: &mut Vec<i32>) {\n    // Poslednje mesto iza kog stoji veći broj. Sve iza njega ne raste.\n    let pivot = nums.windows(2).rposition(|pair| pair[0] < pair[1]);\n\n    let tail = match pivot {\n        Some(i) => {\n            // Rep ne raste, pa je prvi veći broj zdesna ujedno i najmanji\n            // od svih većih. Iza pivota sigurno postoji bar jedan.\n            let j = nums.iter().rposition(|&x| x > nums[i]).unwrap();\n            nums.swap(i, j);\n            i + 1\n        }\n        // Ceo niz ne raste: to je poslednji redosled, pa se obrće sve.\n        None => 0,\n    };\n\n    // Rep ni posle zamene ne raste, pa ga obrtanje potpuno uredi.\n    nums[tail..].reverse();\n}\n",
  "tail_counts": "pub fn next_permutation(nums: &mut Vec<i32>) {\n    // Vrednosti su od 0 do 100. Za svaku se broji koliko je ima u repu.\n    let mut count = [0; 101];\n    let mut largest = 0;\n    // Odavde se niz ispisuje ponovo. Nula znači: ceo niz.\n    let mut from = 0;\n\n    for i in (0..nums.len()).rev() {\n        let value = nums[i] as usize;\n        count[value] += 1;\n\n        // Iza ovog mesta nema većeg broja, pa ono ne može da poraste.\n        if value >= largest {\n            largest = value;\n            continue;\n        }\n\n        // Ovde može. Uzmi prvu veću vrednost koja postoji u repu.\n        let mut next = value + 1;\n        while count[next] == 0 {\n            next += 1;\n        }\n        nums[i] = next as i32;\n        count[next] -= 1;\n        from = i + 1;\n        break;\n    }\n\n    // Sve što je prebrojano vraća se od najmanjeg ka najvećem.\n    for (value, &times) in count.iter().enumerate() {\n        nums[from..from + times].fill(value as i32);\n        from += times;\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "all_orders": 163.1,
    "place_by_place": 17.9,
    "tail_counts": 169.6,
    "reverse_tail": 9.2
   },
   {
    "n": 5,
    "all_orders": 2318.5,
    "place_by_place": 20.5,
    "tail_counts": 173.8,
    "reverse_tail": 9.8
   },
   {
    "n": 10,
    "all_orders": 66542664,
    "place_by_place": 20.8,
    "tail_counts": 174.5,
    "reverse_tail": 10
   },
   {
    "n": 30,
    "all_orders": null,
    "place_by_place": 21.8,
    "tail_counts": 175.9,
    "reverse_tail": 10.9
   },
   {
    "n": 100,
    "all_orders": null,
    "place_by_place": 23.9,
    "tail_counts": 178,
    "reverse_tail": 10.3
   },
   {
    "n": 300,
    "all_orders": null,
    "place_by_place": 20.8,
    "tail_counts": 180.8,
    "reverse_tail": 12.3
   },
   {
    "n": 1000,
    "all_orders": null,
    "place_by_place": 26.8,
    "tail_counts": 183.7,
    "reverse_tail": 19.8
   },
   {
    "n": 3000,
    "all_orders": null,
    "place_by_place": 49,
    "tail_counts": 199.6,
    "reverse_tail": 41.5
   },
   {
    "n": 10000,
    "all_orders": null,
    "place_by_place": 122.9,
    "tail_counts": 266.8,
    "reverse_tail": 117.1
   }
  ],
  "long_tail": [
   {
    "n": 3,
    "all_orders": 175.6,
    "place_by_place": 18.2,
    "tail_counts": 169.5,
    "reverse_tail": 10.8
   },
   {
    "n": 5,
    "all_orders": 2950.9,
    "place_by_place": 31.2,
    "tail_counts": 180.6,
    "reverse_tail": 15
   },
   {
    "n": 10,
    "all_orders": 73141927,
    "place_by_place": 80.7,
    "tail_counts": 213.5,
    "reverse_tail": 21.5
   },
   {
    "n": 30,
    "all_orders": null,
    "place_by_place": 457.5,
    "tail_counts": 362.7,
    "reverse_tail": 43.3
   },
   {
    "n": 100,
    "all_orders": null,
    "place_by_place": 3845.1,
    "tail_counts": 796.3,
    "reverse_tail": 120
   },
   {
    "n": 300,
    "all_orders": null,
    "place_by_place": 28326.3,
    "tail_counts": 1156,
    "reverse_tail": 322.3
   },
   {
    "n": 1000,
    "all_orders": null,
    "place_by_place": 280457.8,
    "tail_counts": 2210.3,
    "reverse_tail": 1039
   },
   {
    "n": 3000,
    "all_orders": null,
    "place_by_place": 2419381.5,
    "tail_counts": 5587.5,
    "reverse_tail": 3056.3
   },
   {
    "n": 10000,
    "all_orders": null,
    "place_by_place": 26520752.4,
    "tail_counts": 17689.7,
    "reverse_tail": 10379
   }
  ],
  "last": [
   {
    "n": 3,
    "all_orders": 121.4,
    "place_by_place": 12.6,
    "tail_counts": 153.8,
    "reverse_tail": 5.4
   },
   {
    "n": 5,
    "all_orders": 2071.4,
    "place_by_place": 24.9,
    "tail_counts": 169.2,
    "reverse_tail": 7.8
   },
   {
    "n": 10,
    "all_orders": 61313133,
    "place_by_place": 79.6,
    "tail_counts": 207.2,
    "reverse_tail": 13.6
   },
   {
    "n": 30,
    "all_orders": null,
    "place_by_place": 446.8,
    "tail_counts": 366.8,
    "reverse_tail": 30.7
   },
   {
    "n": 100,
    "all_orders": null,
    "place_by_place": 3781.2,
    "tail_counts": 790.1,
    "reverse_tail": 93.5
   },
   {
    "n": 300,
    "all_orders": null,
    "place_by_place": 28245.5,
    "tail_counts": 1151.7,
    "reverse_tail": 256
   },
   {
    "n": 1000,
    "all_orders": null,
    "place_by_place": 279580.7,
    "tail_counts": 2202.6,
    "reverse_tail": 845
   },
   {
    "n": 3000,
    "all_orders": null,
    "place_by_place": 2417690.6,
    "tail_counts": 5584.1,
    "reverse_tail": 2526.7
   },
   {
    "n": 10000,
    "all_orders": null,
    "place_by_place": 26519732.8,
    "tail_counts": 17699.1,
    "reverse_tail": 8456.9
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
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Permutations",
     "permutacije.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "rev",
     "rev.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
