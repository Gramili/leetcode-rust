// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    // Spoljna petlja bira prvi član para.\n    for i in 0..nums.len() {\n        // Drugi član tražimo samo desno od prvog. Tako se par (1, 3) ne\n        // proverava ponovo kao (3, 1), a element se ne sabira sam sa sobom.\n        for j in i + 1..nums.len() {\n            // Zbir staje u i32: najviše 10^9 + 10^9 = 2 000 000 000,\n            // a i32 ide do 2 147 483 647.\n            if nums[i] + nums[j] == target {\n                // Indeksi su usize, a LeetCode traži i32, pa ih pretvaramo.\n                return vec![i as i32, j as i32];\n            }\n        }\n    }\n\n    // Zadatak garantuje rešenje, ali Rust traži povratnu vrednost\n    // i za slučaj da petlje prođu do kraja.\n    vec![]\n}\n",
  "hash_one_pass": "use std::collections::HashMap;\n\npub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    // Mapa \"broj -> njegov indeks\", ali samo za brojeve koje smo već prošli.\n    // Mesto tražimo unapred da mapa ne bi morala da raste usput.\n    let mut seen = HashMap::with_capacity(nums.len());\n\n    // enumerate daje i indeks i vrednost; &x odmah kopira broj iz reference.\n    for (i, &x) in nums.iter().enumerate() {\n        // Jedini broj koji sa x daje target.\n        let need = target - x;\n\n        // Prvo tražimo, pa tek onda upisujemo. U mapi su zato samo brojevi\n        // levo od i, pa x nikad ne može da nađe samog sebe.\n        if let Some(&j) = seen.get(&need) {\n            // Dopuna je viđena ranije, na indeksu j, pa je j < i.\n            return vec![j as i32, i as i32];\n        }\n\n        // Dopune još nema. Zapamti x, jer možda baš on treba nekom\n        // broju koji tek dolazi.\n        seen.insert(x, i);\n    }\n\n    // Nema para; po uslovima zadatka se ovde ne stiže.\n    vec![]\n}\n",
  "hash_two_pass": "use std::collections::HashMap;\n\npub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    // Mapa \"broj -> njegov indeks\". Broj elemenata znamo unapred, pa odmah\n    // tražimo dovoljno mesta da mapa ne bi morala da raste usput.\n    let mut index = HashMap::with_capacity(nums.len());\n\n    // Prvi prolaz: zapamti gde se koji broj nalazi.\n    for (i, &x) in nums.iter().enumerate() {\n        // Ako se broj ponavlja, ostaje zapisan njegov poslednji indeks.\n        index.insert(x, i);\n    }\n\n    // Drugi prolaz: za svaki broj pitaj mapu da li postoji dopuna.\n    for (i, &x) in nums.iter().enumerate() {\n        // Iz x + dopuna = target sledi dopuna = target - x.\n        let need = target - x;\n        match index.get(&need) {\n            // U mapi je i sam x. Bez uslova j != i bi se, na primer,\n            // broj 11 za target 22 upario sam sa sobom.\n            Some(&j) if j != i => return vec![i as i32, j as i32],\n            // Dopune nema ili je to isti element: idi na sledeći broj.\n            _ => {}\n        }\n    }\n\n    // Nema para; po uslovima zadatka se ovde ne stiže.\n    vec![]\n}\n",
  "sort_two_pointers": "use std::cmp::Ordering;\n\npub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    // Vraćamo originalne indekse, pa ne smemo da ispremeštamo same brojeve.\n    // Zato pravimo spisak indeksa 0, 1, 2, ... i sortiramo njega.\n    let mut order: Vec<usize> = (0..nums.len()).collect();\n\n    // Indeks i se poredi po broju na koji pokazuje. \"Unstable\" znači da\n    // jednaki brojevi mogu da zamene mesta, što ovde ništa ne menja.\n    order.sort_unstable_by_key(|&i| nums[i]);\n\n    // l pokazuje na najmanji, r na najveći preostali broj.\n    // saturating_sub daje 0 za prazan niz, umesto greške pri 0 - 1.\n    let (mut l, mut r) = (0, nums.len().saturating_sub(1));\n\n    // Kad se pokazivači sretnu, ostao je jedan broj, a treba nam par.\n    while l < r {\n        let sum = nums[order[l]] + nums[order[r]];\n        match sum.cmp(&target) {\n            // Premalo: levi broj ne valja ni sa najvećim, odbacujemo ga.\n            Ordering::Less => l += 1,\n            // Previše: desni broj ne valja ni sa najmanjim, odbacujemo ga.\n            Ordering::Greater => r -= 1,\n            // Pogodak: order[l] i order[r] su originalni indeksi.\n            Ordering::Equal => return vec![order[l] as i32, order[r] as i32],\n        }\n    }\n\n    // Nema para; po uslovima zadatka se ovde ne stiže.\n    vec![]\n}\n"
 },
 "bench": {
  "end": [
   {
    "n": 10,
    "brute_force": 104.6,
    "sort_two_pointers": 146.1,
    "hash_two_pass": 420.6,
    "hash_one_pass": 403.7
   },
   {
    "n": 30,
    "brute_force": 485.7,
    "sort_two_pointers": 768.4,
    "hash_two_pass": 1203.6,
    "hash_one_pass": 1358.2
   },
   {
    "n": 100,
    "brute_force": 5290.4,
    "sort_two_pointers": 2440.1,
    "hash_two_pass": 5089.1,
    "hash_one_pass": 3643.3
   },
   {
    "n": 300,
    "brute_force": 41802,
    "sort_two_pointers": 8367.2,
    "hash_two_pass": 10368.7,
    "hash_one_pass": 14359.2
   },
   {
    "n": 1000,
    "brute_force": 460560.7,
    "sort_two_pointers": 20948.4,
    "hash_two_pass": 33189.9,
    "hash_one_pass": 35044.1
   },
   {
    "n": 3000,
    "brute_force": 2740487.3,
    "sort_two_pointers": 77383.1,
    "hash_two_pass": 109749.8,
    "hash_one_pass": 107275.6
   },
   {
    "n": 10000,
    "brute_force": 33664930.3,
    "sort_two_pointers": 458241.7,
    "hash_two_pass": 345275.8,
    "hash_one_pass": 358687.5
   },
   {
    "n": 30000,
    "brute_force": null,
    "sort_two_pointers": 1252862.1,
    "hash_two_pass": 1167989.7,
    "hash_one_pass": 1167471
   },
   {
    "n": 100000,
    "brute_force": null,
    "sort_two_pointers": 5677741.5,
    "hash_two_pass": 5689544,
    "hash_one_pass": 4443716
   }
  ],
  "middle": [
   {
    "n": 10,
    "brute_force": 83.7,
    "sort_two_pointers": 170.1,
    "hash_two_pass": 383.9,
    "hash_one_pass": 420.6
   },
   {
    "n": 30,
    "brute_force": 393.8,
    "sort_two_pointers": 720.9,
    "hash_two_pass": 999,
    "hash_one_pass": 902.1
   },
   {
    "n": 100,
    "brute_force": 3910.2,
    "sort_two_pointers": 1901.6,
    "hash_two_pass": 3087.5,
    "hash_one_pass": 2694
   },
   {
    "n": 300,
    "brute_force": 31910.8,
    "sort_two_pointers": 8143.1,
    "hash_two_pass": 8604,
    "hash_one_pass": 5281.9
   },
   {
    "n": 1000,
    "brute_force": 232051.2,
    "sort_two_pointers": 19618.5,
    "hash_two_pass": 27683.6,
    "hash_one_pass": 24347
   },
   {
    "n": 3000,
    "brute_force": 2224399.4,
    "sort_two_pointers": 76517.1,
    "hash_two_pass": 96082.1,
    "hash_one_pass": 57212
   },
   {
    "n": 10000,
    "brute_force": 26484652.7,
    "sort_two_pointers": 499255.6,
    "hash_two_pass": 334389,
    "hash_one_pass": 178932.6
   },
   {
    "n": 30000,
    "brute_force": null,
    "sort_two_pointers": 1368951.7,
    "hash_two_pass": 990022.2,
    "hash_one_pass": 634784.1
   },
   {
    "n": 100000,
    "brute_force": null,
    "sort_two_pointers": 4857118,
    "hash_two_pass": 4317625,
    "hash_one_pass": 2274864.5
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
     "Hash table",
     "hes-tabela.html"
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
     "Complement lookup",
     "trazenje-dopune.html"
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
     "HashMap",
     "hashmap.html"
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
     "if let",
     "if-let.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
