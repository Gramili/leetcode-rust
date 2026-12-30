// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Za svaku kuću ceo spisak grejalica, ispočetka.\npub fn find_radius(houses: Vec<i32>, heaters: Vec<i32>) -> i32 {\n    let mut radius = 0;\n    for &house in &houses {\n        let mut nearest = i32::MAX;\n        for &heater in &heaters {\n            // kući je dovoljna jedna grejalica, zato najmanje rastojanje\n            nearest = nearest.min((house - heater).abs());\n        }\n        // poluprečnik je zajednički, pa mora da stigne i do najdalje kuće\n        radius = radius.max(nearest);\n    }\n    radius\n}\n",
  "radius_search": "/// Polovi raspon mogućih poluprečnika, a ne niz.\npub fn find_radius(mut houses: Vec<i32>, mut heaters: Vec<i32>) -> i32 {\n    houses.sort_unstable();\n    heaters.sort_unstable();\n    // Da li svaka kuća ima grejalicu na najviše `radius`? Jedan prolaz.\n    let enough = |radius: i32| {\n        let mut at = 0;\n        houses.iter().all(|&house| {\n            // ova grejalica ne dobacuje do kuće, pa ni do sledećih\n            while at < heaters.len() && heaters[at] < house - radius {\n                at += 1;\n            }\n            // prva koja nije predaleko levo; ne sme ni predaleko desno\n            at < heaters.len() && heaters[at] <= house + radius\n        })\n    };\n    // Odgovor je uvek između ove dve vrednosti, uključujući i njih.\n    let (mut low, mut high) = (0, 1_000_000_000);\n    while low < high {\n        let middle = low + (high - low) / 2;\n        if enough(middle) {\n            high = middle;\n        } else {\n            low = middle + 1;\n        }\n    }\n    low\n}\n",
  "sorted_heaters": "/// Uređuju se samo grejalice; kuće se čitaju redom kojim su date.\npub fn find_radius(houses: Vec<i32>, mut heaters: Vec<i32>) -> i32 {\n    heaters.sort_unstable();\n    let nearest = |&house: &i32| {\n        // koliko je grejalica strogo levo od kuće\n        let left = heaters.partition_point(|&heater| heater < house);\n        // prva koja nije levo; kad je nema, desna strana ne pobeđuje\n        let after = match heaters.get(left) {\n            Some(heater) => heater - house,\n            None => i32::MAX,\n        };\n        // poslednja levo; ako takvih nema, leva strana ne pobeđuje\n        let before = match left {\n            0 => i32::MAX,\n            _ => house - heaters[left - 1],\n        };\n        after.min(before)\n    };\n    houses.iter().map(nearest).max().unwrap_or(0)\n}\n",
  "two_pointers": "/// Što je kuća desnije, njena najbliža grejalica nije levlja.\npub fn find_radius(mut houses: Vec<i32>, mut heaters: Vec<i32>) -> i32 {\n    houses.sort_unstable();\n    heaters.sort_unstable();\n    let far = |house: i32, at: usize| (house - heaters[at]).abs();\n    let last = heaters.len() - 1; // bar jedna uvek postoji\n    let (mut at, mut radius) = (0, 0);\n    for house in houses {\n        // Sledeća se uzima i kad je jednako daleko: dve grejalice na istom\n        // mestu bi inače zauvek zaustavile pokazivač.\n        while at < last && far(house, at + 1) <= far(house, at) {\n            at += 1;\n        }\n        radius = radius.max(far(house, at));\n    }\n    radius\n}\n"
 },
 "bench": {
  "even": [
   {
    "n": 10,
    "brute_force": 137.8,
    "sorted_heaters": 251.4,
    "two_pointers": 311.3,
    "radius_search": 1337.3
   },
   {
    "n": 100,
    "brute_force": 4410.8,
    "sorted_heaters": 2509.9,
    "two_pointers": 3272.3,
    "radius_search": 12685.2
   },
   {
    "n": 1000,
    "brute_force": 313844.3,
    "sorted_heaters": 30225.3,
    "two_pointers": 39608.5,
    "radius_search": 172199.2
   },
   {
    "n": 10000,
    "brute_force": 36960582.7,
    "sorted_heaters": 480973.3,
    "two_pointers": 482501.9,
    "radius_search": 2368154.3
   },
   {
    "n": 30000,
    "brute_force": null,
    "sorted_heaters": 1680624,
    "two_pointers": 1537364,
    "radius_search": 7765339
   }
  ],
  "few": [
   {
    "n": 10,
    "brute_force": 141.3,
    "sorted_heaters": 250,
    "two_pointers": 341.2,
    "radius_search": 1322.4
   },
   {
    "n": 100,
    "brute_force": 1043.8,
    "sorted_heaters": 1365.9,
    "two_pointers": 1724.9,
    "radius_search": 5758.7
   },
   {
    "n": 1000,
    "brute_force": 10050.7,
    "sorted_heaters": 12427.5,
    "two_pointers": 18134.6,
    "radius_search": 45777.9
   },
   {
    "n": 10000,
    "brute_force": 100042.7,
    "sorted_heaters": 123018.3,
    "two_pointers": 211013.3,
    "radius_search": 455552.2
   },
   {
    "n": 30000,
    "brute_force": 300402.5,
    "sorted_heaters": 380317.9,
    "two_pointers": 680534.8,
    "radius_search": 1429604
   }
  ],
  "many": [
   {
    "n": 10,
    "brute_force": 111115.6,
    "sorted_heaters": 548314.5,
    "two_pointers": 602351.4,
    "radius_search": 963692.2
   },
   {
    "n": 100,
    "brute_force": 1131669.8,
    "sorted_heaters": 552181.5,
    "two_pointers": 609065.3,
    "radius_search": 1089627.2
   },
   {
    "n": 1000,
    "brute_force": 11793935,
    "sorted_heaters": 588822.6,
    "two_pointers": 634826.1,
    "radius_search": 1361139.3
   },
   {
    "n": 10000,
    "brute_force": null,
    "sorted_heaters": 931078.6,
    "two_pointers": 920812,
    "radius_search": 3298441
   },
   {
    "n": 30000,
    "brute_force": null,
    "sorted_heaters": 1673524,
    "two_pointers": 1537619.7,
    "radius_search": 7739150
   }
  ],
  "sorted": [
   {
    "n": 10,
    "brute_force": 136.7,
    "sorted_heaters": 159.1,
    "two_pointers": 185.9,
    "radius_search": 1145.7
   },
   {
    "n": 100,
    "brute_force": 4633.2,
    "sorted_heaters": 1706,
    "two_pointers": 1669.4,
    "radius_search": 10907.9
   },
   {
    "n": 1000,
    "brute_force": 370659.7,
    "sorted_heaters": 23025.9,
    "two_pointers": 15973.5,
    "radius_search": 150321.3
   },
   {
    "n": 10000,
    "brute_force": 36895493.7,
    "sorted_heaters": 313497.4,
    "two_pointers": 158521.5,
    "radius_search": 2053931
   },
   {
    "n": 30000,
    "brute_force": null,
    "sorted_heaters": 1031470.2,
    "two_pointers": 480212.7,
    "radius_search": 6585359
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
     "Binary search",
     "binarna-pretraga.html"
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
     "Binary search on the answer",
     "pretraga-po-odgovoru.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ]
   ]
  ]
 ]
};
