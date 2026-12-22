// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "peel_leaves": "pub fn valid_tree(n: i32, edges: Vec<Vec<i32>>) -> bool {\n    let n = n as usize;\n    // Stablo sa n čvorova ima tačno n - 1 vezu.\n    if edges.len() != n - 1 {\n        return false;\n    }\n    // Spisak suseda ne treba: uz broj veza dovoljan je XOR svih suseda.\n    // To dvoje se uvek čita zajedno, pa i stoji zajedno.\n    let mut nodes = vec![(0_u32, 0_u32); n];\n    for edge in &edges {\n        for (here, there) in [(edge[0], edge[1]), (edge[1], edge[0])] {\n            let (degree, mixed) = &mut nodes[here as usize];\n            *degree += 1;\n            *mixed ^= there as u32;\n        }\n    }\n    let mut removed = 0;\n    for start in 0..n {\n        let mut leaf = start;\n        // Ostao je jedan sused, pa je XOR svih suseda baš on.\n        while let (1, next) = nodes[leaf] {\n            nodes[leaf].0 = 0;\n            let (degree, mixed) = &mut nodes[next as usize];\n            *degree -= 1;\n            *mixed ^= leaf as u32;\n            removed += 1;\n            // Sused je možda upravo postao list. Drugi nisu mogli.\n            leaf = next as usize;\n        }\n    }\n    // Veza iz kruga nikad nije na listu, pa se ne skine.\n    removed == edges.len()\n}\n",
  "trace_parent": "pub fn valid_tree(n: i32, edges: Vec<Vec<i32>>) -> bool {\n    let n = n as usize;\n    // Veza važi u oba smera, pa se upisuje kod oba kraja.\n    let mut next = vec![Vec::new(); n];\n    for edge in &edges {\n        let (a, b) = (edge[0] as usize, edge[1] as usize);\n        next[a].push(b);\n        next[b].push(a);\n    }\n    let mut seen = vec![false; n];\n    seen[0] = true;\n    let mut count = 1;\n    // Uz čvor ide i onaj iz kog se u njega ušlo; početni nema takvog.\n    let mut stack = vec![(0, usize::MAX)];\n    while let Some((here, from)) = stack.pop() {\n        for &to in &next[here] {\n            if to == from {\n                // Ista veza, gledana sa drugog kraja. To nije krug.\n                continue;\n            }\n            if seen[to] {\n                // Do njega postoji još jedan put.\n                return false;\n            }\n            seen[to] = true;\n            count += 1;\n            stack.push((to, here));\n        }\n    }\n    // Kruga nema, ali ostaje pitanje da li se stiglo svuda.\n    count == n\n}\n",
  "union_find": "pub fn valid_tree(n: i32, edges: Vec<Vec<i32>>) -> bool {\n    // Predstavnik grupe je čvor koji pokazuje na samog sebe. Usput se put\n    // skraćuje: svaki pređeni čvor se preveže na svog dedu.\n    fn find(parent: &mut [u32], mut x: usize) -> usize {\n        while parent[x] as usize != x {\n            parent[x] = parent[parent[x] as usize];\n            x = parent[x] as usize;\n        }\n        x\n    }\n\n    let n = n as usize;\n    // Stablo sa n čvorova ima tačno n - 1 vezu.\n    if edges.len() != n - 1 {\n        return false;\n    }\n    let mut parent: Vec<u32> = (0..n as u32).collect();\n    let mut size = vec![1_u32; n];\n    for edge in &edges {\n        let a = find(&mut parent, edge[0] as usize);\n        let b = find(&mut parent, edge[1] as usize);\n        if a == b {\n            // Već su bili povezani, pa je ovo drugi put između njih.\n            return false;\n        }\n        // Manja grupa ide pod veću, pa putevi ostaju kratki.\n        let (big, small) = if size[a] < size[b] { (b, a) } else { (a, b) };\n        parent[small] = big as u32;\n        size[big] += size[small];\n    }\n    // Svako od n - 1 spajanja je smanjilo broj grupa, pa je ostala jedna.\n    true\n}\n"
 },
 "bench": {
  "tree": [
   {
    "n": 10,
    "trace_parent": 902.7,
    "union_find": 272,
    "peel_leaves": 283.5,
    "counted_walk": 401.7
   },
   {
    "n": 100,
    "trace_parent": 10888.3,
    "union_find": 2235.8,
    "peel_leaves": 2382.4,
    "counted_walk": 3289.1
   },
   {
    "n": 1000,
    "trace_parent": 99536.9,
    "union_find": 28655.2,
    "peel_leaves": 28479,
    "counted_walk": 38516.7
   },
   {
    "n": 2000,
    "trace_parent": 199181,
    "union_find": 57480.4,
    "peel_leaves": 56719.7,
    "counted_walk": 76170.4
   }
  ],
  "chain": [
   {
    "n": 10,
    "trace_parent": 681.9,
    "union_find": 229.6,
    "peel_leaves": 216.1,
    "counted_walk": 357.1
   },
   {
    "n": 100,
    "trace_parent": 9031,
    "union_find": 2142.2,
    "peel_leaves": 1964.4,
    "counted_walk": 2720.1
   },
   {
    "n": 1000,
    "trace_parent": 95709.7,
    "union_find": 28014,
    "peel_leaves": 25224.5,
    "counted_walk": 34572.3
   },
   {
    "n": 2000,
    "trace_parent": 185334.2,
    "union_find": 54801.4,
    "peel_leaves": 49209.5,
    "counted_walk": 66610.9
   }
  ],
  "cycle": [
   {
    "n": 10,
    "trace_parent": 680.9,
    "union_find": 218.6,
    "peel_leaves": 227.1,
    "counted_walk": 382.8
   },
   {
    "n": 100,
    "trace_parent": 9701.7,
    "union_find": 1931.1,
    "peel_leaves": 2333.1,
    "counted_walk": 3289.9
   },
   {
    "n": 1000,
    "trace_parent": 86264.5,
    "union_find": 25607.9,
    "peel_leaves": 28843.8,
    "counted_walk": 37868.3
   },
   {
    "n": 2000,
    "trace_parent": 177912.6,
    "union_find": 55261.2,
    "peel_leaves": 56931.6,
    "counted_walk": 76974.6
   }
  ],
  "extra": [
   {
    "n": 10,
    "trace_parent": 1318.5,
    "union_find": 292.7,
    "peel_leaves": 291.9,
    "counted_walk": 291.5
   },
   {
    "n": 100,
    "trace_parent": 15952.4,
    "union_find": 2650.7,
    "peel_leaves": 2668,
    "counted_walk": 2652.7
   },
   {
    "n": 1000,
    "trace_parent": 166508.8,
    "union_find": 26940.6,
    "peel_leaves": 27974.6,
    "counted_walk": 27627.1
   },
   {
    "n": 2000,
    "trace_parent": 337396.8,
    "union_find": 86637.5,
    "peel_leaves": 86066.2,
    "counted_walk": 86253.1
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
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Leaf peeling",
     "skidanje-listova.html"
    ],
    [
     "Union-Find",
     "disjunktni-skupovi.html"
    ],
    [
     "XOR",
     "xor.html"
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
