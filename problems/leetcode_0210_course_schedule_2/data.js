// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "finish_order": "pub fn find_order(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> Vec<i32> {\n    const NEW: u8 = 0; // još nije viđen\n    const ON_PATH: u8 = 1; // na putu kojim se upravo ide\n    const DONE: u8 = 2; // završen i zapisan\n\n    let n = num_courses as usize;\n    // Par [a, b] znači: b ide pre a. Strelica je zato od b ka a.\n    let mut start = vec![0u32; n + 1];\n    for pair in &prerequisites {\n        start[pair[1] as usize] += 1;\n    }\n    // Svi susedi su u jednom nizu. Posle sabiranja start[b] je kraj dela\n    // koji pripada predmetu b, a svaki upis ga pomeri za jedno mesto ka\n    // početku. Parovi se čitaju unazad, da susedi ostanu u redu iz ulaza.\n    let mut end = 0;\n    for slot in start.iter_mut() {\n        end += *slot;\n        *slot = end;\n    }\n    let mut unlocks = vec![0u32; prerequisites.len()];\n    for pair in prerequisites.iter().rev() {\n        let slot = &mut start[pair[1] as usize];\n        *slot -= 1;\n        unlocks[*slot as usize] = pair[0] as u32;\n    }\n\n    let mut color = vec![NEW; n];\n    // Dokle se stiglo u susedima svakog predmeta.\n    let mut next = start.clone();\n    let mut path = Vec::new();\n    let mut order = Vec::with_capacity(n);\n    for root in 0..n {\n        if color[root] != NEW {\n            continue;\n        }\n        color[root] = ON_PATH;\n        path.push(root);\n        while let Some(&b) = path.last() {\n            if next[b] == start[b + 1] {\n                // Sve što b otključava već je zapisano, pa sme i on.\n                color[b] = DONE;\n                order.push(b as i32);\n                path.pop();\n                continue;\n            }\n            let a = unlocks[next[b] as usize] as usize;\n            next[b] += 1;\n            if color[a] == ON_PATH {\n                // Strelica nazad na sopstveni put je krug.\n                return Vec::new();\n            }\n            if color[a] == NEW {\n                color[a] = ON_PATH;\n                path.push(a);\n            }\n        }\n    }\n    order.reverse();\n    order\n}\n",
  "kahn": "pub fn find_order(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> Vec<i32> {\n    let n = num_courses as usize;\n    // Par [a, b] znači: b ide pre a. Strelica je zato od b ka a.\n    let mut start = vec![0u32; n + 1];\n    let mut waiting = vec![0u32; n];\n    for pair in &prerequisites {\n        start[pair[1] as usize] += 1;\n        waiting[pair[0] as usize] += 1;\n    }\n    // Svi susedi su u jednom nizu. Posle sabiranja start[b] je kraj dela\n    // koji pripada predmetu b, a svaki upis ga pomeri za jedno mesto ka\n    // početku. Parovi se čitaju unazad, da susedi ostanu u redu iz ulaza.\n    let mut end = 0;\n    for slot in start.iter_mut() {\n        end += *slot;\n        *slot = end;\n    }\n    let mut unlocks = vec![0u32; prerequisites.len()];\n    for pair in prerequisites.iter().rev() {\n        let slot = &mut start[pair[1] as usize];\n        *slot -= 1;\n        unlocks[*slot as usize] = pair[0] as u32;\n    }\n\n    // Levo od `head` su obrađeni, a od njega udesno oni koji čekaju red.\n    let mut order = Vec::with_capacity(n);\n    order.extend((0..num_courses).filter(|&c| waiting[c as usize] == 0));\n    let mut head = 0;\n    while head < order.len() {\n        let b = order[head] as usize;\n        head += 1;\n        for &a in &unlocks[start[b] as usize..start[b + 1] as usize] {\n            waiting[a as usize] -= 1;\n            // Poslednji uslov je upravo ispunjen.\n            if waiting[a as usize] == 0 {\n                order.push(a as i32);\n            }\n        }\n    }\n    // Iz kruga niko ne uđe u redosled, pa nedopunjen redosled ne važi.\n    if order.len() < n {\n        order.clear();\n    }\n    order\n}\n",
  "passes": "pub fn find_order(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> Vec<i32> {\n    let n = num_courses as usize;\n    let mut taken = vec![false; n];\n    let mut order = Vec::with_capacity(n);\n    while order.len() < n {\n        // Par [a, b]: dok b nije položen, a mora da čeka.\n        let mut blocked = taken.clone();\n        for pair in &prerequisites {\n            if !taken[pair[1] as usize] {\n                blocked[pair[0] as usize] = true;\n            }\n        }\n        let before = order.len();\n        for c in 0..n {\n            if !blocked[c] {\n                taken[c] = true;\n                order.push(c as i32);\n            }\n        }\n        // Prolaz bez ijednog novog: preostali čekaju jedni druge.\n        if order.len() == before {\n            return Vec::new();\n        }\n    }\n    order\n}\n"
 },
 "bench": {
  "sparse": [
   {
    "n": 10,
    "passes": 1339.8,
    "finish_order": 1063.7,
    "kahn": 917.5
   },
   {
    "n": 100,
    "passes": 16248.7,
    "finish_order": 8825.3,
    "kahn": 8098.1
   },
   {
    "n": 1000,
    "passes": 185584.7,
    "finish_order": 107335,
    "kahn": 98290.2
   },
   {
    "n": 2000,
    "passes": 383708.3,
    "finish_order": 220459.1,
    "kahn": 204028.2
   }
  ],
  "dense": [
   {
    "n": 10,
    "passes": 2005.9,
    "finish_order": 1602.2,
    "kahn": 1590.7
   },
   {
    "n": 100,
    "passes": 1900585.2,
    "finish_order": 156588.6,
    "kahn": 151214
   },
   {
    "n": 1000,
    "passes": 126223884.2,
    "finish_order": 3731088.2,
    "kahn": 3471588.2
   },
   {
    "n": 2000,
    "passes": 81321293.8,
    "finish_order": 3826836,
    "kahn": 3674676.5
   }
  ],
  "chain": [
   {
    "n": 10,
    "passes": 1016,
    "finish_order": 573.6,
    "kahn": 484.1
   },
   {
    "n": 100,
    "passes": 42828.7,
    "finish_order": 3542.6,
    "kahn": 3016.8
   },
   {
    "n": 1000,
    "passes": 3282233.6,
    "finish_order": 46241.5,
    "kahn": 38898.4
   },
   {
    "n": 2000,
    "passes": 13557009.9,
    "finish_order": 82257,
    "kahn": 72394.7
   }
  ],
  "cycle": [
   {
    "n": 10,
    "passes": 1146.2,
    "finish_order": 830.2,
    "kahn": 797.9
   },
   {
    "n": 100,
    "passes": 14855,
    "finish_order": 8336.4,
    "kahn": 9566.7
   },
   {
    "n": 1000,
    "passes": 184374.2,
    "finish_order": 76253,
    "kahn": 96634
   },
   {
    "n": 2000,
    "passes": 391114.3,
    "finish_order": 164560.9,
    "kahn": 208835.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Graph",
     "graf.html"
    ],
    [
     "Queue",
     "red.html"
    ],
    [
     "Topological sort",
     "topolosko-sortiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Kahn's algorithm",
     "kanov-algoritam.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Repeated passes",
     "ponavljanje-prolaza.html"
    ],
    [
     "Three-color DFS",
     "dfs-sa-tri-boje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Graph",
     "graf.html"
    ],
    [
     "Stack",
     "stek.html"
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
     "const",
     "const.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
