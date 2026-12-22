// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "heap": "pub fn permute(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    let n = nums.len();\n    // Broj redosleda se zna unapred: n!.\n    let mut found = Vec::with_capacity((1..=n).product());\n    found.push(nums.clone());\n\n    // turns[i] kaže koliko puta je mesto i već dobilo nov broj.\n    // Svih i + 1 brojeva levog dela prođe kroz njega za i zamena.\n    let mut turns = vec![0; n];\n    let mut i = 1;\n    while i < n {\n        if turns[i] == i {\n            // Mesto i je videlo sve. Brojač kreće ispočetka, a na redu\n            // je mesto desno od njega.\n            turns[i] = 0;\n            i += 1;\n            continue;\n        }\n        // Neparno mesto uzima redom, a parno uvek sa početka.\n        let from = if i % 2 == 1 { turns[i] } else { 0 };\n        nums.swap(from, i);\n        found.push(nums.clone());\n        turns[i] += 1;\n        // Sa novim brojem na mestu i ponovo se vrti sve levo od njega.\n        i = 1;\n    }\n    found\n}\n",
  "insert_everywhere": "pub fn permute(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    // Jedini redosled od nula brojeva je prazan. Od njega sve kreće.\n    let mut orders = vec![Vec::new()];\n    for (count, x) in nums.into_iter().enumerate() {\n        // U redosledu od count brojeva postoji count + 1 mesto za novi.\n        let mut longer = Vec::with_capacity(orders.len() * (count + 1));\n        for order in &orders {\n            for at in 0..=count {\n                // Nov spisak odmah dobija prostor i za broj koji dolazi.\n                let mut next = Vec::with_capacity(count + 1);\n                next.extend_from_slice(order);\n                // Svi od mesta at nadalje se pomere za jedno udesno.\n                next.insert(at, x);\n                longer.push(next);\n            }\n        }\n        // Kraći redosledi više ne trebaju, pa se njihova memorija vraća.\n        orders = longer;\n    }\n    orders\n}\n",
  "next_order": "pub fn permute(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    // Sortiran niz je najmanji redosled, pa se odatle kreće.\n    nums.sort_unstable();\n    let mut found = Vec::with_capacity((1..=nums.len()).product());\n    loop {\n        found.push(nums.clone());\n\n        // Poslednje mesto iza kog stoji veći broj. Rep iza njega opada.\n        let rise = nums.windows(2).rposition(|pair| pair[0] < pair[1]);\n        let Some(i) = rise else {\n            return found; // ceo niz opada: to je bio najveći redosled\n        };\n\n        // Najmanji veći broj iz repa dolazi na mesto i.\n        let j = nums.iter().rposition(|&x| x > nums[i]).unwrap();\n        nums.swap(i, j);\n        // Rep i dalje opada, pa ga obrtanje uredi od najmanjeg.\n        nums[i + 1..].reverse();\n    }\n}\n",
  "swap_in_place": "pub fn permute(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    /// Levo od mesta from je izabrano; od njega nadesno se tek bira.\n    fn arrange(\n        nums: &mut Vec<i32>,\n        from: usize, // prvo mesto o kom se još odlučuje\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        // Poslednji broj nema sa kim da se zameni, pa je redosled gotov.\n        if from + 1 >= nums.len() {\n            found.push(nums.clone());\n            return;\n        }\n        for i in from..nums.len() {\n            // Za i == from broj ostaje gde jeste: i to je jedan izbor.\n            nums.swap(from, i); // dovedi izabranog\n            arrange(nums, from + 1, found);\n            nums.swap(from, i); // vrati kako je bilo\n        }\n    }\n\n    // Broj redosleda se zna unapred: n!.\n    let mut found = Vec::with_capacity((1..=nums.len()).product());\n    arrange(&mut nums, 0, &mut found);\n    found\n}\n",
  "used_marks": "pub fn permute(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    /// Dopunjava chosen neuzetim brojevima, na sve načine.\n    fn extend(\n        nums: &[i32],\n        used: &mut [bool], // koji su brojevi već uzeti\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        if chosen.len() == nums.len() {\n            // Spisak se i dalje menja, pa u rezultat ide njegova kopija.\n            found.push(chosen.clone());\n            return;\n        }\n        for i in 0..nums.len() {\n            // Ovaj broj već stoji na nekom od ranijih mesta.\n            if used[i] {\n                continue;\n            }\n            used[i] = true;\n            chosen.push(nums[i]);\n            extend(nums, used, chosen, found);\n            // Vrati i oznaku i spisak, da sledeći izbor krene od istog.\n            chosen.pop();\n            used[i] = false;\n        }\n    }\n\n    // Broj redosleda se zna unapred: n!.\n    let mut found = Vec::with_capacity((1..=nums.len()).product());\n    let mut chosen = Vec::with_capacity(nums.len());\n    let mut used = vec![false; nums.len()];\n    extend(&nums, &mut used, &mut chosen, &mut found);\n    found\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 1,
    "insert_everywhere": 104.7,
    "used_marks": 139.5,
    "swap_in_place": 69.6,
    "next_order": 82.3,
    "heap": 106.2
   },
   {
    "n": 2,
    "insert_everywhere": 162.6,
    "used_marks": 152.7,
    "swap_in_place": 108,
    "next_order": 103.4,
    "heap": 126.8
   },
   {
    "n": 3,
    "insert_everywhere": 374.6,
    "used_marks": 308.8,
    "swap_in_place": 218.3,
    "next_order": 205.3,
    "heap": 198.6
   },
   {
    "n": 4,
    "insert_everywhere": 1078.7,
    "used_marks": 1031.2,
    "swap_in_place": 720.8,
    "next_order": 601.7,
    "heap": 560.5
   },
   {
    "n": 5,
    "insert_everywhere": 6355.7,
    "used_marks": 6976.3,
    "swap_in_place": 5453.9,
    "next_order": 4929.8,
    "heap": 4784.5
   },
   {
    "n": 6,
    "insert_everywhere": 37841.2,
    "used_marks": 43110.3,
    "swap_in_place": 31913.7,
    "next_order": 28894.5,
    "heap": 27697.7
   },
   {
    "n": 7,
    "insert_everywhere": 218872,
    "used_marks": 305601.8,
    "swap_in_place": 195322,
    "next_order": 173340.5,
    "heap": 154883
   },
   {
    "n": 8,
    "insert_everywhere": 1729744.8,
    "used_marks": 2485059,
    "swap_in_place": 1574809.2,
    "next_order": 1392008.8,
    "heap": 1241805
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
     "Factorial",
     "faktorijel.html"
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
     "Heap's algorithm",
     "hipov-algoritam.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "clone",
     "clone.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "Vec::insert",
     "vec-insert.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
