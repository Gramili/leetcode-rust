// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "best_ending_here": "pub fn largest_divisible_subset(mut nums: Vec<i32>) -> Vec<i32> {\n    // Od manjeg ka većem, jer veći broj ne može da deli manji.\n    nums.sort_unstable();\n\n    // Dužina najdužeg lanca do mesta i, i mesto člana pre njega. Prvi\n    // član nema prethodnika, pa pokazuje na samog sebe.\n    let mut lengths = vec![1; nums.len()];\n    let mut previous: Vec<usize> = (0..nums.len()).collect();\n\n    for i in 1..nums.len() {\n        for j in 0..i {\n            // Prvo jeftino poređenje: deljenje se računa samo kad bi\n            // lanac preko mesta j stvarno bio duži od dosadašnjeg.\n            if lengths[j] >= lengths[i] && nums[i] % nums[j] == 0 {\n                lengths[i] = lengths[j] + 1;\n                previous[i] = j;\n            }\n        }\n    }\n\n    // Najduži lanac ne mora da se završi najvećim brojem.\n    let Some(mut at) = (0..nums.len()).max_by_key(|&i| lengths[i]) else {\n        return Vec::new();\n    };\n\n    // Unazad po prethodnicima, onoliko koraka koliko lanac ima članova.\n    let mut answer = Vec::with_capacity(lengths[at]);\n    for _ in 0..lengths[at] {\n        answer.push(nums[at]);\n        at = previous[at];\n    }\n    answer\n}\n",
  "by_length": "pub fn largest_divisible_subset(mut nums: Vec<i32>) -> Vec<i32> {\n    // Od manjeg ka većem, jer veći broj ne može da deli manji.\n    nums.sort_unstable();\n\n    // U groups[k] su brojevi čiji najduži lanac ima k + 1 članova, svaki\n    // sa mestom svog prethodnika u grupi ispod.\n    let mut groups: Vec<Vec<(i32, usize)>> = Vec::new();\n\n    for x in nums {\n        // Mesto u grupi `group` na kom je prvi delilac broja x. Delilac\n        // manji od x je najviše polovina, a grupa je uređena.\n        let find = |group: &Vec<(i32, usize)>| {\n            let mut small = group.iter().take_while(|(y, _)| *y <= x / 2);\n            small.position(|(y, _)| x % y == 0)\n        };\n\n        // Od najdužih lanaca naniže: prvi nađeni delilac je najbolji.\n        let (mut level, mut previous) = (0, 0);\n        for (k, group) in groups.iter().enumerate().rev() {\n            if let Some(at) = find(group) {\n                (level, previous) = (k + 1, at);\n                break;\n            }\n        }\n\n        // Lanac duži od svih do sada otvara novu grupu.\n        if level == groups.len() {\n            groups.push(Vec::new());\n        }\n        groups[level].push((x, previous));\n    }\n\n    // Bilo koji član najviše grupe, pa po jedan iz svake grupe ispod.\n    let mut at = 0;\n    let mut answer = Vec::with_capacity(groups.len());\n    for group in groups.iter().rev() {\n        let (x, previous) = group[at];\n        answer.push(x);\n        at = previous;\n    }\n    answer\n}\n",
  "take_or_skip": "pub fn largest_divisible_subset(mut nums: Vec<i32>) -> Vec<i32> {\n    /// Produžava lanac `chain` svakim brojem koji može da dođe posle njega.\n    fn extend(rest: &[i32], chain: &mut Vec<i32>, best: &mut Vec<i32>) {\n        if chain.len() > best.len() {\n            // Prepisuje se samo bolji lanac, u već zauzetu memoriju.\n            best.clone_from(chain);\n        }\n        for (i, &x) in rest.iter().enumerate() {\n            // Prazan lanac prima svaki broj. Inače je dovoljno pitati\n            // poslednjeg: on je već deljiv svima pre sebe.\n            if chain.last().is_none_or(|last| x % last == 0) {\n                chain.push(x);\n                extend(&rest[i + 1..], chain, best);\n                // Vraćanje unazad: mesto je slobodno za sledeći broj.\n                chain.pop();\n            }\n        }\n    }\n\n    // Od manjeg ka većem, jer veći broj ne može da deli manji.\n    nums.sort_unstable();\n    let mut best = Vec::new();\n    extend(&nums, &mut Vec::new(), &mut best);\n    best\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 5,
    "take_or_skip": 195.2,
    "best_ending_here": 163.9,
    "by_length": 260.6,
    "plain_table": 160.7,
    "half_table": 172.4
   },
   {
    "n": 10,
    "take_or_skip": 427.7,
    "best_ending_here": 389.6,
    "by_length": 507.2,
    "plain_table": 385,
    "half_table": 355.1
   },
   {
    "n": 30,
    "take_or_skip": 2413.1,
    "best_ending_here": 2309.8,
    "by_length": 1671.4,
    "plain_table": 2308.7,
    "half_table": 1592.1
   },
   {
    "n": 100,
    "take_or_skip": 23190.1,
    "best_ending_here": 23231.8,
    "by_length": 12739,
    "plain_table": 23237.7,
    "half_table": 13551.4
   },
   {
    "n": 1000,
    "take_or_skip": 2204903,
    "best_ending_here": 2215588.2,
    "by_length": 1121072,
    "plain_table": 2205531.5,
    "half_table": 1121264
   }
  ],
  "dense": [
   {
    "n": 5,
    "take_or_skip": 270.1,
    "best_ending_here": 168.8,
    "by_length": 224.4,
    "plain_table": 170.5,
    "half_table": 164.8
   },
   {
    "n": 10,
    "take_or_skip": 901.1,
    "best_ending_here": 356.3,
    "by_length": 375.3,
    "plain_table": 389.2,
    "half_table": 329.6
   },
   {
    "n": 30,
    "take_or_skip": 12283.6,
    "best_ending_here": 1707.4,
    "by_length": 1635.7,
    "plain_table": 2297.5,
    "half_table": 1344.4
   },
   {
    "n": 100,
    "take_or_skip": 324706.8,
    "best_ending_here": 15797.8,
    "by_length": 8665.2,
    "plain_table": 23979.3,
    "half_table": 10488
   },
   {
    "n": 1000,
    "take_or_skip": 158268939,
    "best_ending_here": 1553036.5,
    "by_length": 652783.2,
    "plain_table": 2261943,
    "half_table": 875731.6
   }
  ],
  "smooth": [
   {
    "n": 5,
    "take_or_skip": 203.8,
    "best_ending_here": 169.5,
    "by_length": 257.3,
    "plain_table": 165.9,
    "half_table": 175.1
   },
   {
    "n": 10,
    "take_or_skip": 495.1,
    "best_ending_here": 408.6,
    "by_length": 588.9,
    "plain_table": 404.5,
    "half_table": 406.6
   },
   {
    "n": 30,
    "take_or_skip": 3263.6,
    "best_ending_here": 2404.1,
    "by_length": 2166.5,
    "plain_table": 2466.3,
    "half_table": 1969.5
   },
   {
    "n": 100,
    "take_or_skip": null,
    "best_ending_here": 21375.2,
    "by_length": 11807.9,
    "plain_table": 24902.3,
    "half_table": 16315.6
   },
   {
    "n": 1000,
    "take_or_skip": null,
    "best_ending_here": 1552442.8,
    "by_length": 619592.6,
    "plain_table": 2339463,
    "half_table": 1291563.8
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
     "Math",
     "matematika.html"
    ],
    [
     "Subsets",
     "podskupovi.html"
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
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "max_by_key",
     "max-by-key.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "take_while",
     "take-while.html"
    ]
   ]
  ]
 ]
};
