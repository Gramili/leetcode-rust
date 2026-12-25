// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_root": "pub fn find_min_height_trees(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {\n    let n = n as usize;\n    let mut next = vec![Vec::new(); n];\n    for edge in &edges {\n        let (a, b) = (edge[0] as usize, edge[1] as usize);\n        next[a].push(b);\n        next[b].push(a);\n    }\n    let mut best = usize::MAX;\n    let mut roots = Vec::new();\n    for root in 0..n {\n        // Uz svaki čvor ide i onaj odakle se u njega ušlo; u stablu je to\n        // jedini sused koji je već viđen.\n        let mut level = vec![(root, usize::MAX)];\n        let mut height = 0;\n        loop {\n            let mut below = Vec::new();\n            for &(here, from) in &level {\n                for &to in next[here].iter().filter(|&&to| to != from) {\n                    below.push((to, here));\n                }\n            }\n            if below.is_empty() {\n                break;\n            }\n            height += 1;\n            level = below;\n        }\n        if height < best {\n            // Bolji od svih dosadašnjih, pa oni otpadaju.\n            best = height;\n            roots.clear();\n        }\n        if height == best {\n            roots.push(root as i32);\n        }\n    }\n    roots\n}\n",
  "longest_path": "pub fn find_min_height_trees(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {\n    let n = n as usize;\n    // Susedi svih čvorova u jednom nizu: oni čvora v su od start[v] do\n    // start[v + 1]. Prvo se prebroje, pa se upisuju od kraja svog dela.\n    let mut start = vec![0_u32; n + 1];\n    for edge in &edges {\n        start[edge[0] as usize] += 1;\n        start[edge[1] as usize] += 1;\n    }\n    let mut end = 0;\n    for slot in start.iter_mut() {\n        end += *slot;\n        *slot = end;\n    }\n    let mut next = vec![0_u32; 2 * edges.len()];\n    for edge in &edges {\n        for (a, b) in [(edge[0], edge[1]), (edge[1], edge[0])] {\n            let slot = &mut start[a as usize];\n            *slot -= 1;\n            next[*slot as usize] = b as u32;\n        }\n    }\n\n    // Obilazak u širinu. Vraća poslednji viđen čvor, dakle najdalji, i za\n    // svaki čvor onaj iz kog se u njega ušlo.\n    let farthest = |from: usize| {\n        let mut parent = vec![u32::MAX; n];\n        let mut queue = Vec::with_capacity(n);\n        queue.push(from as u32);\n        let mut head = 0;\n        while head < queue.len() {\n            let here = queue[head];\n            head += 1;\n            let around = start[here as usize] as usize..start[here as usize + 1] as usize;\n            for &to in &next[around] {\n                if to != parent[here as usize] {\n                    parent[to as usize] = here;\n                    queue.push(to);\n                }\n            }\n        }\n        (queue[n - 1] as usize, parent)\n    };\n    // Od bilo kog čvora najdalji je kraj nekog najdužeg puta.\n    let (one_end, _) = farthest(0);\n    let (other_end, parent) = farthest(one_end);\n\n    // Put od drugog kraja nazad ka prvom.\n    let mut path = vec![other_end as i32];\n    let mut at = other_end;\n    while at != one_end {\n        at = parent[at] as usize;\n        path.push(at as i32);\n    }\n    // Neparan broj čvorova ima jednu sredinu, a paran dve.\n    path[(path.len() - 1) / 2..=path.len() / 2].to_vec()\n}\n",
  "peel_layers": "pub fn find_min_height_trees(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {\n    // Jedini čvor bez ijedne veze nikad ne bi bio list.\n    if n == 1 {\n        return vec![0];\n    }\n    let n = n as usize;\n    // Za svaki čvor broj veza i XOR brojeva svih suseda. Kad ostane jedan\n    // sused, XOR je baš njegov broj, pa spisak suseda ne treba.\n    let mut nodes = vec![(0_u32, 0_i32); n];\n    for edge in &edges {\n        for (here, there) in [(edge[0], edge[1]), (edge[1], edge[0])] {\n            let (degree, mixed) = &mut nodes[here as usize];\n            *degree += 1;\n            *mixed ^= there;\n        }\n    }\n    // Svi listovi redom skidanja. Trenutni krug je od `from` do `to`.\n    let mut leaves = Vec::with_capacity(n);\n    leaves.extend((0..n as i32).filter(|&v| nodes[v as usize].0 == 1));\n    let (mut from, mut to) = (0, leaves.len());\n    // Pre kruga je skinuto `from` čvorova, dakle ostalo je n - from.\n    while n - from > 2 {\n        for i in from..to {\n            let leaf = leaves[i];\n            let inner = nodes[leaf as usize].1;\n            let (degree, mixed) = &mut nodes[inner as usize];\n            *degree -= 1;\n            *mixed ^= leaf;\n            // Nov list čeka sledeći krug, iza granice `to`.\n            if *degree == 1 {\n                leaves.push(inner);\n            }\n        }\n        (from, to) = (to, leaves.len());\n    }\n    leaves.split_off(from)\n}\n",
  "reroot": "pub fn find_min_height_trees(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {\n    let n = n as usize;\n    // Susedi svih čvorova u jednom nizu: oni čvora v su od start[v] do\n    // start[v + 1]. Prvo se prebroje, pa se upisuju od kraja svog dela.\n    let mut start = vec![0_u32; n + 1];\n    for edge in &edges {\n        start[edge[0] as usize] += 1;\n        start[edge[1] as usize] += 1;\n    }\n    let mut end = 0;\n    for slot in start.iter_mut() {\n        end += *slot;\n        *slot = end;\n    }\n    let mut next = vec![0_u32; 2 * edges.len()];\n    for edge in &edges {\n        for (a, b) in [(edge[0], edge[1]), (edge[1], edge[0])] {\n            let slot = &mut start[a as usize];\n            *slot -= 1;\n            next[*slot as usize] = b as u32;\n        }\n    }\n\n    // Redosled u kom je roditelj uvek ispred dece; koren je zasad 0.\n    let mut parent = vec![0_u32; n];\n    let mut order = Vec::with_capacity(n);\n    order.push(0_u32);\n    for i in 0..n {\n        let here = order[i] as usize;\n        for &to in &next[start[here] as usize..start[here + 1] as usize] {\n            if to != parent[here] {\n                parent[to as usize] = here as u32;\n                order.push(to);\n            }\n        }\n    }\n\n    // Za svaki čvor dva najduža puta, kroz dva različita suseda.\n    let mut reach = vec![(0_u32, 0_u32); n];\n    let offer = |(first, second): &mut (u32, u32), length: u32| {\n        if length > *first {\n            (*first, *second) = (length, *first);\n        } else if length > *second {\n            *second = length;\n        }\n    };\n    // Od listova naviše: dete javlja roditelju svoju dubinu.\n    for &v in order[1..].iter().rev() {\n        let down = reach[v as usize].0 + 1;\n        offer(&mut reach[parent[v as usize] as usize], down);\n    }\n    // Od korena naniže: roditelj javlja detetu najduži put koji ne ide\n    // kroz njega. Ako baš ono daje prvi, uzima se drugi.\n    for &v in &order[1..] {\n        let (first, second) = reach[parent[v as usize] as usize];\n        let through_me = first == reach[v as usize].0 + 1;\n        let around_me = if through_me { second } else { first };\n        offer(&mut reach[v as usize], around_me + 1);\n    }\n    // Prvi broj je sada visina stabla kad je taj čvor koren.\n    let best = reach.iter().map(|r| r.0).min().unwrap_or(0);\n    (0..n as i32)\n        .filter(|&v| reach[v as usize].0 == best)\n        .collect()\n}\n"
 },
 "bench": {
  "tree": [
   {
    "n": 10,
    "every_root": 2616,
    "longest_path": 696.8,
    "reroot": 563.9,
    "peel_layers": 280.7,
    "peel_lists": 838.4
   },
   {
    "n": 100,
    "every_root": 190957.4,
    "longest_path": 4916.6,
    "reroot": 4606,
    "peel_layers": 2604.3,
    "peel_lists": 11615.4
   },
   {
    "n": 1000,
    "every_root": 14012669.8,
    "longest_path": 50627.3,
    "reroot": 47517.3,
    "peel_layers": 31445.3,
    "peel_lists": 110022.7
   },
   {
    "n": 20000,
    "every_root": null,
    "longest_path": 1454303.5,
    "reroot": 1339699.7,
    "peel_layers": 649757.5,
    "peel_lists": 2713317.3
   }
  ],
  "chain": [
   {
    "n": 10,
    "every_root": 3325.5,
    "longest_path": 673.7,
    "reroot": 518.2,
    "peel_layers": 260.4,
    "peel_lists": 793
   },
   {
    "n": 100,
    "every_root": 245615.9,
    "longest_path": 4025.6,
    "reroot": 3665.9,
    "peel_layers": 1902.5,
    "peel_lists": 10443.2
   },
   {
    "n": 1000,
    "every_root": 24997676,
    "longest_path": 44587.6,
    "reroot": 38974.9,
    "peel_layers": 24784.3,
    "peel_lists": 102632.7
   },
   {
    "n": 20000,
    "every_root": null,
    "longest_path": 1488338,
    "reroot": 1221472,
    "peel_layers": 521975.9,
    "peel_lists": 2965292
   }
  ],
  "star": [
   {
    "n": 10,
    "every_root": 2523.7,
    "longest_path": 517.7,
    "reroot": 456.1,
    "peel_layers": 256,
    "peel_lists": 800.1
   },
   {
    "n": 100,
    "every_root": 87587.3,
    "longest_path": 3183,
    "reroot": 3210.4,
    "peel_layers": 1911.8,
    "peel_lists": 8976.7
   },
   {
    "n": 1000,
    "every_root": 5317053,
    "longest_path": 35953.2,
    "reroot": 34980,
    "peel_layers": 24123.8,
    "peel_lists": 79969.4
   },
   {
    "n": 20000,
    "every_root": null,
    "longest_path": 916357.1,
    "reroot": 865406.8,
    "peel_layers": 507930.3,
    "peel_lists": 1973884
   }
  ],
  "ordered": [
   {
    "n": 10,
    "every_root": 3084.4,
    "longest_path": 592.4,
    "reroot": 442.6,
    "peel_layers": 246.3,
    "peel_lists": 684
   },
   {
    "n": 100,
    "every_root": 217721.1,
    "longest_path": 3386.9,
    "reroot": 3272.1,
    "peel_layers": 1877.5,
    "peel_lists": 8777.1
   },
   {
    "n": 1000,
    "every_root": 21333840,
    "longest_path": 37886.1,
    "reroot": 35462.8,
    "peel_layers": 24795.8,
    "peel_lists": 84402.1
   },
   {
    "n": 20000,
    "every_root": null,
    "longest_path": 796860.9,
    "reroot": 771085,
    "peel_layers": 493958.8,
    "peel_lists": 1757060.7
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
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Leaf peeling",
     "skidanje-listova.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Rerooting",
     "premestanje-korena.html"
    ],
    [
     "Tree center",
     "centar-stabla.html"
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
     "Queue",
     "red.html"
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
     "extend",
     "extend.html"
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
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
