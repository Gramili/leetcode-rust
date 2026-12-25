// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "recount": "pub fn num_islands2(m: i32, n: i32, positions: Vec<Vec<i32>>) -> Vec<i32> {\n    let (rows, cols) = (m as usize, n as usize);\n    let mut land = vec![false; rows * cols];\n    let mut answer = Vec::with_capacity(positions.len());\n    for position in &positions {\n        land[position[0] as usize * cols + position[1] as usize] = true;\n        // Obilazak potapa kopno, pa radi na kopiji.\n        let mut dry = land.clone();\n        let mut islands = 0;\n        let mut stack = Vec::new();\n        for first in 0..dry.len() {\n            if !dry[first] {\n                continue;\n            }\n            // Prvo suvo polje je novo ostrvo, i odmah se potopi celo.\n            islands += 1;\n            dry[first] = false;\n            stack.push(first);\n            while let Some(at) = stack.pop() {\n                let (r, c) = (at / cols, at % cols);\n                for (exists, next) in [\n                    (r > 0, at.wrapping_sub(cols)),\n                    (r + 1 < rows, at + cols),\n                    (c > 0, at.wrapping_sub(1)),\n                    (c + 1 < cols, at + 1),\n                ] {\n                    if exists && dry[next] {\n                        dry[next] = false;\n                        stack.push(next);\n                    }\n                }\n            }\n        }\n        answer.push(islands);\n    }\n    answer\n}\n",
  "relabel": "pub fn num_islands2(m: i32, n: i32, positions: Vec<Vec<i32>>) -> Vec<i32> {\n    const WATER: u32 = u32::MAX;\n    let (rows, cols) = (m as usize, n as usize);\n    // Za polje: broj njegovog ostrva. Za ostrvo: spisak njegovih polja.\n    let mut label = vec![WATER; rows * cols];\n    let mut cells: Vec<Vec<u32>> = Vec::new();\n    let mut islands = 0;\n    let mut answer = Vec::with_capacity(positions.len());\n    for position in &positions {\n        let (r, c) = (position[0] as usize, position[1] as usize);\n        let here = r * cols + c;\n        if label[here] == WATER {\n            // Novo polje je najpre samo svoje ostrvo.\n            islands += 1;\n            label[here] = cells.len() as u32;\n            cells.push(vec![here as u32]);\n            for (exists, next) in [\n                (r > 0, here.wrapping_sub(cols)),\n                (r + 1 < rows, here + cols),\n                (c > 0, here.wrapping_sub(1)),\n                (c + 1 < cols, here + 1),\n            ] {\n                if !exists || label[next] == WATER || label[next] == label[here] {\n                    continue;\n                }\n                let (a, b) = (label[here] as usize, label[next] as usize);\n                // Prepisuje se manje ostrvo. Obrnuto bi jedno veliko\n                // ostrvo moglo da se prepisuje posle svakog polja.\n                let (big, small) = if cells[a].len() < cells[b].len() {\n                    (b, a)\n                } else {\n                    (a, b)\n                };\n                let moved = std::mem::take(&mut cells[small]);\n                for &cell in &moved {\n                    label[cell as usize] = big as u32;\n                }\n                cells[big].extend(moved);\n                islands -= 1;\n            }\n        }\n        answer.push(islands);\n    }\n    answer\n}\n",
  "union_find": "pub fn num_islands2(m: i32, n: i32, positions: Vec<Vec<i32>>) -> Vec<i32> {\n    const WATER: u32 = u32::MAX;\n    // Predstavnik ostrva: polje koje pokazuje na samo sebe. Usput svako\n    // pređeno polje preskoči na dedu, pa je sledeći put kraći.\n    fn find(parent: &mut [u32], mut x: u32) -> u32 {\n        while parent[x as usize] != x {\n            let up = parent[parent[x as usize] as usize];\n            parent[x as usize] = up;\n            x = up;\n        }\n        x\n    }\n\n    let (rows, cols) = (m as usize, n as usize);\n    let mut parent = vec![WATER; rows * cols];\n    let mut size = vec![1_u32; rows * cols];\n    let mut islands = 0;\n    let mut answer = Vec::with_capacity(positions.len());\n    for position in &positions {\n        let (r, c) = (position[0] as usize, position[1] as usize);\n        let here = r * cols + c;\n        // Isto polje sme da stigne dvaput; drugi put se ništa ne menja.\n        if parent[here] == WATER {\n            parent[here] = here as u32;\n            islands += 1;\n            // Predstavnik ostrva u kom je novo polje.\n            let mut root = here as u32;\n            for (exists, next) in [\n                (r > 0, here.wrapping_sub(cols)),\n                (r + 1 < rows, here + cols),\n                (c > 0, here.wrapping_sub(1)),\n                (c + 1 < cols, here + 1),\n            ] {\n                if !exists || parent[next] == WATER {\n                    continue;\n                }\n                let other = find(&mut parent, next as u32);\n                // Isti predstavnik: veza zatvara krug i ne broji se.\n                if other != root {\n                    let (big, small) = if size[root as usize] < size[other as usize] {\n                        (other, root)\n                    } else {\n                        (root, other)\n                    };\n                    parent[small as usize] = big;\n                    size[big as usize] += size[small as usize];\n                    root = big;\n                    islands -= 1;\n                }\n            }\n        }\n        answer.push(islands);\n    }\n    answer\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 16,
    "recount": 2518.1,
    "relabel": 1541.5,
    "union_find": 796.5,
    "hash_sets": 5383.8,
    "one_array": 806.3
   },
   {
    "n": 100,
    "recount": 71903.1,
    "relabel": 10297.9,
    "union_find": 4314.1,
    "hash_sets": 37931.5,
    "one_array": 4615.7
   },
   {
    "n": 1024,
    "recount": 5287633.8,
    "relabel": 93201.5,
    "union_find": 49187.5,
    "hash_sets": 438223.8,
    "one_array": 53362.2
   },
   {
    "n": 10000,
    "recount": null,
    "relabel": 944298.6,
    "union_find": 488191,
    "hash_sets": 4210720,
    "one_array": 527506.2
   }
  ],
  "rows": [
   {
    "n": 16,
    "recount": 2479.1,
    "relabel": 1055.5,
    "union_find": 493.4,
    "hash_sets": 5101,
    "one_array": 463.2
   },
   {
    "n": 100,
    "recount": 64405.8,
    "relabel": 6175,
    "union_find": 2872.5,
    "hash_sets": 36250.2,
    "one_array": 2632.2
   },
   {
    "n": 1024,
    "recount": 5101149.2,
    "relabel": 56088.5,
    "union_find": 34978,
    "hash_sets": 405854,
    "one_array": 33188.4
   },
   {
    "n": 10000,
    "recount": null,
    "relabel": 551067.2,
    "union_find": 341415,
    "hash_sets": 3984515.2,
    "one_array": 322958.2
   }
  ],
  "pairs": [
   {
    "n": 16,
    "recount": 2301.2,
    "relabel": 1256.9,
    "union_find": 459.9,
    "hash_sets": 4009.9,
    "one_array": 436.3
   },
   {
    "n": 100,
    "recount": 47815.6,
    "relabel": 8778.4,
    "union_find": 2557,
    "hash_sets": 26699.6,
    "one_array": 2398.3
   },
   {
    "n": 1024,
    "recount": 4281514.8,
    "relabel": 93575.1,
    "union_find": 31808.9,
    "hash_sets": 286970.8,
    "one_array": 30996
   },
   {
    "n": 10000,
    "recount": null,
    "relabel": 910601.9,
    "union_find": 317073.2,
    "hash_sets": 2809409.4,
    "one_array": 303964.6
   }
  ],
  "sparse": [
   {
    "n": 16,
    "recount": 105100.7,
    "relabel": 2355.6,
    "union_find": 2911.5,
    "hash_sets": 2351.9,
    "one_array": 1699.7
   },
   {
    "n": 100,
    "recount": 755151,
    "relabel": 8471.9,
    "union_find": 5230.6,
    "hash_sets": 14710.4,
    "one_array": 4182.9
   },
   {
    "n": 1024,
    "recount": null,
    "relabel": 80296.1,
    "union_find": 33415.4,
    "hash_sets": 185766.1,
    "one_array": 34176.6
   },
   {
    "n": 10000,
    "recount": null,
    "relabel": 936588.5,
    "union_find": 486902.6,
    "hash_sets": 4205496.4,
    "one_array": 528051.1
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
    ],
    [
     "Grid traversal",
     "kretanje-po-mrezi.html"
    ],
    [
     "Matrix",
     "matrica.html"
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
     "Flood fill",
     "popunjavanje-oblasti.html"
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
     "Matrix",
     "matrica.html"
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
     "const",
     "const.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "mem::take",
     "mem-take.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
