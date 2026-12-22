// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "use std::collections::BTreeSet;\n\npub fn three_sum(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    let mut nums = nums;\n\n    // Posle sortiranja svaka trojka sama izlazi rastuće poređana, pa iste\n    // vrednosti uvek daju i isti zapis: [-1, 0, 1], a nikad [0, -1, 1].\n    nums.sort_unstable();\n\n    // Skup prima svaku trojku samo jednom.\n    let mut found = BTreeSet::new();\n\n    // i < j < k: svaki izbor tri mesta se isproba tačno jednom.\n    for i in 0..nums.len() {\n        for j in i + 1..nums.len() {\n            for k in j + 1..nums.len() {\n                if nums[i] + nums[j] + nums[k] == 0 {\n                    found.insert([nums[i], nums[j], nums[k]]);\n                }\n            }\n        }\n    }\n\n    // LeetCode traži niz nizova, a ne skup.\n    found.into_iter().map(Vec::from).collect()\n}\n",
  "hash_set": "use std::collections::HashSet;\n\npub fn three_sum(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    // Skup rezultata: ista trojka može da se nađe na više načina.\n    let mut found = HashSet::new();\n\n    for (i, &a) in nums.iter().enumerate() {\n        // Brojevi viđeni posle mesta i. Za svako i skup kreće od početka,\n        // da se isto mesto u nizu ne bi upotrebilo dvaput.\n        let mut seen = HashSet::new();\n\n        for &b in &nums[i + 1..] {\n            // Kad su dva broja izabrana, treći je određen.\n            let need = -a - b;\n            if seen.contains(&need) {\n                // Niz nije sortiran, pa se uređuje sama trojka. Bez toga\n                // bi skup iste brojeve u drugom redu smatrao različitim.\n                let mut triple = [a, need, b];\n                triple.sort_unstable();\n                found.insert(triple);\n            }\n            // Tek sada b postaje kandidat za neki sledeći broj.\n            seen.insert(b);\n        }\n    }\n\n    found.into_iter().map(Vec::from).collect()\n}\n",
  "two_pointers": "use std::cmp::Ordering;\n\npub fn three_sum(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    let mut nums = nums;\n    nums.sort_unstable();\n\n    let mut result = Vec::new();\n\n    for i in 0..nums.len() {\n        // Najmanji od tri je pozitivan, pa zbir ne može da bude nula.\n        // Svi sledeći su još veći, i tu je kraj celog posla.\n        if nums[i] > 0 {\n            break;\n        }\n        // Isti prvi broj bi dao iste trojke kao u prethodnom krugu.\n        if i > 0 && nums[i] == nums[i - 1] {\n            continue;\n        }\n\n        // Ostatak je Two Sum nad sortiranim nizom: traži se -nums[i].\n        let (mut l, mut r) = (i + 1, nums.len() - 1);\n        while l < r {\n            let sum = nums[i] + nums[l] + nums[r];\n            match sum.cmp(&0) {\n                // Premalo: levi ne valja ni sa najvećim preostalim.\n                Ordering::Less => l += 1,\n                // Previše: desni ne valja ni sa najmanjim preostalim.\n                Ordering::Greater => r -= 1,\n                Ordering::Equal => {\n                    result.push(vec![nums[i], nums[l], nums[r]]);\n                    l += 1;\n                    // Preskoči ponovljene leve brojeve. Desni time\n                    // prestaje da odgovara, pa se on pomera sam.\n                    while l < r && nums[l] == nums[l - 1] {\n                        l += 1;\n                    }\n                }\n            }\n        }\n    }\n\n    result\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 263.9,
    "hash_set": 2638.4,
    "two_pointers": 95.9
   },
   {
    "n": 30,
    "brute_force": 5940.3,
    "hash_set": 26769.5,
    "two_pointers": 709.1
   },
   {
    "n": 100,
    "brute_force": 210257.2,
    "hash_set": 302772.3,
    "two_pointers": 15762.4
   },
   {
    "n": 300,
    "brute_force": 4862113,
    "hash_set": 2823999.5,
    "two_pointers": 156981.9
   },
   {
    "n": 1000,
    "brute_force": 166492612,
    "hash_set": 32446472,
    "two_pointers": 1745528.3
   },
   {
    "n": 3000,
    "brute_force": null,
    "hash_set": 290479372,
    "two_pointers": 16414906
   }
  ],
  "repeat": [
   {
    "n": 10,
    "brute_force": 428.8,
    "hash_set": 2963,
    "two_pointers": 217.1
   },
   {
    "n": 30,
    "brute_force": 8852.5,
    "hash_set": 35000,
    "two_pointers": 1848.5
   },
   {
    "n": 100,
    "brute_force": 316123.9,
    "hash_set": 383480.1,
    "two_pointers": 12656.9
   },
   {
    "n": 300,
    "brute_force": 7386474,
    "hash_set": 3117842.5,
    "two_pointers": 22608.4
   },
   {
    "n": 1000,
    "brute_force": 248330811,
    "hash_set": 34771166,
    "two_pointers": 51719.3
   },
   {
    "n": 3000,
    "brute_force": null,
    "hash_set": 298256729,
    "two_pointers": 104247.5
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
     "Skipping duplicates",
     "preskakanje-duplikata.html"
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
     "HashSet",
     "hashset.html"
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
     "Ordering",
     "ordering.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
