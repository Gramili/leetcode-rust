// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "kahn": "pub fn can_finish(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> bool {\n    let n = num_courses as usize;\n    // Par [a, b] znači: b ide pre a. Strelica je zato od b ka a.\n    let mut start = vec![0u32; n + 1];\n    let mut waiting = vec![0u32; n];\n    for pair in &prerequisites {\n        start[pair[1] as usize] += 1;\n        waiting[pair[0] as usize] += 1;\n    }\n    // Svi susedi su u jednom nizu. Posle sabiranja start[b] je kraj dela\n    // koji pripada predmetu b, a svaki upis ga pomeri za jedno mesto ka\n    // početku. Parovi se čitaju unazad, da susedi ostanu u redu iz ulaza.\n    let mut end = 0;\n    for slot in start.iter_mut() {\n        end += *slot;\n        *slot = end;\n    }\n    let mut unlocks = vec![0u32; prerequisites.len()];\n    for pair in prerequisites.iter().rev() {\n        let slot = &mut start[pair[1] as usize];\n        *slot -= 1;\n        unlocks[*slot as usize] = pair[0] as u32;\n    }\n\n    // Slobodni su oni koji ništa ne čekaju. Redosled skidanja nije važan,\n    // pa je dovoljan običan stek.\n    let mut free: Vec<usize> = (0..n).filter(|&c| waiting[c] == 0).collect();\n    let mut taken = 0;\n    while let Some(b) = free.pop() {\n        taken += 1;\n        for &a in &unlocks[start[b] as usize..start[b + 1] as usize] {\n            let a = a as usize;\n            waiting[a] -= 1;\n            // Poslednji uslov je upravo ispunjen.\n            if waiting[a] == 0 {\n                free.push(a);\n            }\n        }\n    }\n    // Ko je ostao, nalazi se u krugu ili čeka nekoga iz kruga.\n    taken == n\n}\n",
  "self_search": "pub fn can_finish(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> bool {\n    let n = num_courses as usize;\n    // Par [a, b] znači: b ide pre a. Strelica je zato od b ka a.\n    let mut unlocks: Vec<Vec<usize>> = vec![Vec::new(); n];\n    for pair in &prerequisites {\n        unlocks[pair[1] as usize].push(pair[0] as usize);\n    }\n\n    // seen[a] == origin: predmet a je već viđen u pretrazi od origin.\n    // Tako niz ne mora da se briše pre svake nove pretrage.\n    let mut seen = vec![usize::MAX; n];\n    let mut stack = Vec::new();\n    for origin in 0..n {\n        stack.push(origin);\n        while let Some(b) = stack.pop() {\n            for &a in &unlocks[b] {\n                // Povratak na polazni predmet: on čeka samog sebe.\n                if a == origin {\n                    return false;\n                }\n                if seen[a] != origin {\n                    seen[a] = origin;\n                    stack.push(a);\n                }\n            }\n        }\n    }\n    true\n}\n",
  "three_colors": "pub fn can_finish(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> bool {\n    const NEW: u8 = 0; // još nije viđen\n    const ON_PATH: u8 = 1; // na putu kojim se upravo ide\n    const DONE: u8 = 2; // sve iza njega je pregledano, kruga nema\n\n    // Vraća true ako se od predmeta b stiže do kruga.\n    fn cyclic(b: usize, graph: (&[u32], &[u32]), color: &mut [u8]) -> bool {\n        let (start, unlocks) = graph;\n        color[b] = ON_PATH;\n        for &a in &unlocks[start[b] as usize..start[b + 1] as usize] {\n            let a = a as usize;\n            if color[a] == ON_PATH {\n                return true;\n            }\n            if color[a] == NEW && cyclic(a, graph, color) {\n                return true;\n            }\n        }\n        // Sa puta se silazi tek kad su pregledani svi koje otključava.\n        color[b] = DONE;\n        false\n    }\n\n    let n = num_courses as usize;\n    // Par [a, b] znači: b ide pre a. Strelica je zato od b ka a.\n    let mut start = vec![0u32; n + 1];\n    for pair in &prerequisites {\n        start[pair[1] as usize] += 1;\n    }\n    // Svi susedi su u jednom nizu. Posle sabiranja start[b] je kraj dela\n    // koji pripada predmetu b, a svaki upis ga pomeri za jedno mesto ka\n    // početku. Parovi se čitaju unazad, da susedi ostanu u redu iz ulaza.\n    let mut end = 0;\n    for slot in start.iter_mut() {\n        end += *slot;\n        *slot = end;\n    }\n    let mut unlocks = vec![0u32; prerequisites.len()];\n    for pair in prerequisites.iter().rev() {\n        let slot = &mut start[pair[1] as usize];\n        *slot -= 1;\n        unlocks[*slot as usize] = pair[0] as u32;\n    }\n\n    let mut color = vec![NEW; n];\n    for b in 0..n {\n        // Od svakog se kreće, jer graf ne mora da bude u jednom komadu.\n        if color[b] == NEW && cyclic(b, (&start, &unlocks), &mut color) {\n            return false;\n        }\n    }\n    true\n}\n"
 },
 "bench": {
  "sparse": [
   {
    "n": 10,
    "self_search": 1813.6,
    "three_colors": 793.3,
    "kahn": 894.4
   },
   {
    "n": 100,
    "self_search": 35230.6,
    "three_colors": 7347.8,
    "kahn": 8296.2
   },
   {
    "n": 1000,
    "self_search": 428974.1,
    "three_colors": 92565.1,
    "kahn": 99636.2
   },
   {
    "n": 2000,
    "self_search": 951229.9,
    "three_colors": 189228.9,
    "kahn": 199730
   }
  ],
  "dense": [
   {
    "n": 10,
    "self_search": 2352.4,
    "three_colors": 1395.2,
    "kahn": 1500.8
   },
   {
    "n": 100,
    "self_search": 467421.3,
    "three_colors": 141568.4,
    "kahn": 153918.6
   },
   {
    "n": 1000,
    "self_search": 3882008,
    "three_colors": 164481.6,
    "kahn": 177580.3
   },
   {
    "n": 2000,
    "self_search": 914736.5,
    "three_colors": 186400.5,
    "kahn": 198455.4
   }
  ],
  "chain": [
   {
    "n": 10,
    "self_search": 1048.8,
    "three_colors": 389.7,
    "kahn": 411.8
   },
   {
    "n": 100,
    "self_search": 44594.8,
    "three_colors": 2956.2,
    "kahn": 3015
   },
   {
    "n": 1000,
    "self_search": 6108844.9,
    "three_colors": 37623.3,
    "kahn": 35819.9
   },
   {
    "n": 2000,
    "self_search": 28075795.1,
    "three_colors": 76944.2,
    "kahn": 71487.4
   }
  ],
  "cycle": [
   {
    "n": 10,
    "self_search": 1308.1,
    "three_colors": 716.6,
    "kahn": 830.7
   },
   {
    "n": 100,
    "self_search": 19985.3,
    "three_colors": 7836.8,
    "kahn": 10035
   },
   {
    "n": 1000,
    "self_search": 204518.5,
    "three_colors": 73875.7,
    "kahn": 99552.2
   },
   {
    "n": 2000,
    "self_search": 507730.8,
    "three_colors": 156991.7,
    "kahn": 214324.5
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
     "Recursion",
     "rekurzija.html"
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
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
