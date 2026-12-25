// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "relabel": "pub fn count_components(n: i32, edges: Vec<Vec<i32>>) -> i32 {\n    // Bez veza je svaki čvor grupa za sebe, sa svojim brojem.\n    let mut label: Vec<i32> = (0..n).collect();\n    let mut groups = n;\n    for edge in &edges {\n        let keep = label[edge[0] as usize];\n        let gone = label[edge[1] as usize];\n        if keep == gone {\n            // Krajevi su već zajedno, pa veza ništa ne spaja.\n            continue;\n        }\n        // Ne zna se ko sve nosi staru oznaku, pa se pregledaju svi.\n        for mark in &mut label {\n            if *mark == gone {\n                *mark = keep;\n            }\n        }\n        groups -= 1;\n    }\n    groups\n}\n",
  "union_find": "pub fn count_components(n: i32, edges: Vec<Vec<i32>>) -> i32 {\n    // Predstavnik grupe je čvor koji pokazuje na samog sebe. Usput se put\n    // skraćuje: svaki pređeni čvor se preveže na svog dedu.\n    fn find(parent: &mut [u32], mut x: usize) -> usize {\n        while parent[x] as usize != x {\n            parent[x] = parent[parent[x] as usize];\n            x = parent[x] as usize;\n        }\n        x\n    }\n\n    let mut parent: Vec<u32> = (0..n as u32).collect();\n    let mut size = vec![1_u32; n as usize];\n    let mut groups = n;\n    for edge in &edges {\n        let a = find(&mut parent, edge[0] as usize);\n        let b = find(&mut parent, edge[1] as usize);\n        if a == b {\n            // Već su zajedno: veza zatvara krug, a broj grupa ne menja.\n            continue;\n        }\n        // Manja grupa ide pod veću, pa putevi ostaju kratki.\n        let (big, small) = if size[a] < size[b] { (b, a) } else { (a, b) };\n        parent[small] = big as u32;\n        size[big] += size[small];\n        groups -= 1;\n        if groups == 1 {\n            // Sve je već u jednoj grupi, pa ostale veze ne menjaju ništa.\n            break;\n        }\n    }\n    groups\n}\n",
  "walk": "pub fn count_components(n: i32, edges: Vec<Vec<i32>>) -> i32 {\n    let n = n as usize;\n    // Veza važi u oba smera, pa se upisuje kod oba kraja.\n    let mut next = vec![Vec::new(); n];\n    for edge in &edges {\n        let (a, b) = (edge[0] as usize, edge[1] as usize);\n        next[a].push(b);\n        next[b].push(a);\n    }\n    let mut seen = vec![false; n];\n    let mut stack = Vec::new();\n    let mut groups = 0;\n    for start in 0..n {\n        if seen[start] {\n            // Neki raniji obilazak je već prošao ovuda.\n            continue;\n        }\n        // Dovde niko nije stigao: ovo je prvi čvor novog dela.\n        groups += 1;\n        seen[start] = true;\n        stack.push(start);\n        while let Some(here) = stack.pop() {\n            for &to in &next[here] {\n                if !seen[to] {\n                    // Oznaka odmah, da čvor ne uđe na stek dvaput.\n                    seen[to] = true;\n                    stack.push(to);\n                }\n            }\n        }\n    }\n    groups\n}\n"
 },
 "bench": {
  "few": [
   {
    "n": 10,
    "relabel": 168.3,
    "walk": 520.2,
    "union_find": 151.7,
    "flat_walk": 316.7
   },
   {
    "n": 100,
    "relabel": 3560,
    "walk": 6714.9,
    "union_find": 1085.9,
    "flat_walk": 2350.5
   },
   {
    "n": 1000,
    "relabel": 207254.9,
    "walk": 63291,
    "union_find": 13720.6,
    "flat_walk": 25470.2
   },
   {
    "n": 2000,
    "relabel": 773760,
    "walk": 127150.3,
    "union_find": 27128.8,
    "flat_walk": 50300.3
   }
  ],
  "many": [
   {
    "n": 10,
    "relabel": 590.5,
    "walk": 1383.8,
    "union_find": 445.1,
    "flat_walk": 760.6
   },
   {
    "n": 100,
    "relabel": 12005.7,
    "walk": 18030.7,
    "union_find": 4674.5,
    "flat_walk": 8238.9
   },
   {
    "n": 1000,
    "relabel": 539248.6,
    "walk": 186775.3,
    "union_find": 67889.2,
    "flat_walk": 91802.7
   },
   {
    "n": 2000,
    "relabel": 1905266.1,
    "walk": 387942.6,
    "union_find": 137051.8,
    "flat_walk": 190747.1
   }
  ],
  "chain": [
   {
    "n": 10,
    "relabel": 308.5,
    "walk": 641.8,
    "union_find": 231.4,
    "flat_walk": 388.2
   },
   {
    "n": 100,
    "relabel": 8227.4,
    "walk": 8993.9,
    "union_find": 2217,
    "flat_walk": 2811.3
   },
   {
    "n": 1000,
    "relabel": 433839.5,
    "walk": 89495.8,
    "union_find": 28001.1,
    "flat_walk": 33800.4
   },
   {
    "n": 2000,
    "relabel": 1597833.3,
    "walk": 186587.9,
    "union_find": 55904.5,
    "flat_walk": 69591.2
   }
  ],
  "most": [
   {
    "n": 10,
    "relabel": 811.6,
    "walk": 2623.6,
    "union_find": 663.9,
    "flat_walk": 1036
   },
   {
    "n": 100,
    "relabel": 132315.4,
    "walk": 179681.6,
    "union_find": 91314.3,
    "flat_walk": 141571.7
   },
   {
    "n": 1000,
    "relabel": 596066,
    "walk": 323306.6,
    "union_find": 117791.7,
    "flat_walk": 165973
   },
   {
    "n": 2000,
    "relabel": 1894075.4,
    "walk": 373087,
    "union_find": 128242.2,
    "flat_walk": 190307
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Graph",
     "graf.html"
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
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Union-Find",
     "disjunktni-skupovi.html"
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
     "Union-Find",
     "disjunktni-skupovi.html"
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
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
