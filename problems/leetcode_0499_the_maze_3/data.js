// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "depth_best_pair": "pub fn find_shortest_way(maze: Vec<Vec<i32>>, ball: Vec<i32>, hole: Vec<i32>) -> String {\n    // Tabela u jednom nizu, uokvirena zidom.\n    let width = maze[0].len() + 1;\n    let mut wall = vec![true; (maze.len() + 2) * width];\n    for (r, row) in maze.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            wall[(r + 1) * width + c + 1] = cell == 1;\n        }\n    }\n    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;\n    let (ball, hole) = (place(&ball), place(&hole));\n    let down = width as isize;\n    // Obrnuta abeceda: sa steka tada prvo silazi d, pa l, r i u.\n    let ways = [(-down, 'u'), (1, 'r'), (-1, 'l'), (down, 'd')];\n    let mut best: Vec<Option<(u32, String)>> = vec![None; wall.len()];\n    let mut stack = vec![(ball, (0, String::new()))];\n    while let Some((from, pair)) = stack.pop() {\n        // Prvo dužina, pa zapis: tako se porede i parovi u Rustu.\n        if best[from].as_ref().is_some_and(|old| *old <= pair) {\n            continue;\n        }\n        // Iz rupe se ne ide dalje.\n        if from != hole {\n            for (step, letter) in ways {\n                let (mut at, mut length) = (from, pair.0);\n                while at != hole && !wall[at.wrapping_add_signed(step)] {\n                    at = at.wrapping_add_signed(step);\n                    length += 1;\n                }\n                // Guranje u zid ne pomera kuglicu, pa nije potez.\n                if at == from || best[at].as_ref().is_some_and(|old| old.0 < length) {\n                    continue;\n                }\n                let mut path = pair.1.clone();\n                path.push(letter);\n                stack.push((at, (length, path)));\n            }\n        }\n        best[from] = Some(pair);\n    }\n    match best[hole].take() {\n        Some((_, path)) => path,\n        None => \"impossible\".to_string(),\n    }\n}\n",
  "heap_with_path": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\npub fn find_shortest_way(maze: Vec<Vec<i32>>, ball: Vec<i32>, hole: Vec<i32>) -> String {\n    // Tabela u jednom nizu, uokvirena zidom.\n    let width = maze[0].len() + 1;\n    let mut wall = vec![true; (maze.len() + 2) * width];\n    for (r, row) in maze.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            wall[(r + 1) * width + c + 1] = cell == 1;\n        }\n    }\n    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;\n    let (ball, hole) = (place(&ball), place(&hole));\n    let down = width as isize;\n    let ways = [(down, 'd'), (-1, 'l'), (1, 'r'), (-down, 'u')];\n    // Najmanja dužina sa kojom je mesto ušlo u gomilu.\n    let mut shortest = vec![u32::MAX; wall.len()];\n    let mut done = vec![false; wall.len()];\n    // Zapis je drugi član ključa: odlučuje samo kad su dužine jednake.\n    let mut heap = BinaryHeap::from([Reverse((0, String::new(), ball))]);\n    while let Some(Reverse((length, path, from))) = heap.pop() {\n        if from == hole {\n            return path;\n        }\n        // Mesto je već izašlo sa boljim parom.\n        if done[from] {\n            continue;\n        }\n        done[from] = true;\n        for (step, letter) in ways {\n            let (mut at, mut total) = (from, length);\n            // Kotrlja se do zida, ali rupa zaustavlja i pre njega.\n            while at != hole && !wall[at.wrapping_add_signed(step)] {\n                at = at.wrapping_add_signed(step);\n                total += 1;\n            }\n            // Jednaka dužina mora da prođe: zapis joj može biti manji.\n            if at == from || done[at] || total > shortest[at] {\n                continue;\n            }\n            shortest[at] = total;\n            let mut longer = String::with_capacity(path.len() + 1);\n            longer.push_str(&path);\n            longer.push(letter);\n            heap.push(Reverse((total, longer, at)));\n        }\n    }\n    \"impossible\".to_string()\n}\n",
  "letters_from_hole": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\npub fn find_shortest_way(maze: Vec<Vec<i32>>, ball: Vec<i32>, hole: Vec<i32>) -> String {\n    // Tabela u jednom nizu, uokvirena zidom.\n    let width = maze[0].len() + 1;\n    let mut wall = vec![true; (maze.len() + 2) * width];\n    for (r, row) in maze.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            wall[(r + 1) * width + c + 1] = cell == 1;\n        }\n    }\n    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;\n    let (ball, hole) = (place(&ball), place(&hole));\n    let down = width as isize;\n    // Smer je mesto u ovom nizu; redosled je abecedni.\n    let ways = [(down, 'd'), (-1, 'l'), (1, 'r'), (-down, 'u')];\n    // Za svako polje: dužina do rupe i smer prvog guranja.\n    let mut best = vec![(u32::MAX, 0); wall.len()];\n    best[hole] = (0, 0);\n    let mut heap = BinaryHeap::from([Reverse((0, hole))]);\n    while let Some(Reverse((length, at))) = heap.pop() {\n        if at == ball {\n            break;\n        }\n        // Zastareo unos: polje je već obrađeno sa manjom dužinom.\n        if length > best[at].0 {\n            continue;\n        }\n        for (way, &(step, _)) in ways.iter().enumerate() {\n            // Ovim smerom se na polju staje samo ako je iza njega zid.\n            if at != hole && !wall[at.wrapping_add_signed(step)] {\n                continue;\n            }\n            // Unazad: sa svakog od ovih polja se dokotrlja baš dovde.\n            let (mut from, mut total) = (at, length);\n            loop {\n                from = from.wrapping_add_signed(-step);\n                if wall[from] || from == hole {\n                    break;\n                }\n                total += 1;\n                if total < best[from].0 {\n                    heap.push(Reverse((total, from)));\n                }\n                // Kod iste dužine ostaje slovo koje je ranije u abecedi.\n                best[from] = best[from].min((total, way));\n            }\n        }\n    }\n    if best[ball].0 == u32::MAX {\n        return \"impossible\".to_string();\n    }\n    // Od kuglice napred: slovo, kotrljanje, slovo, kotrljanje.\n    let (mut path, mut at) = (String::new(), ball);\n    while at != hole {\n        let (step, letter) = ways[best[at].1];\n        path.push(letter);\n        while at != hole && !wall[at.wrapping_add_signed(step)] {\n            at = at.wrapping_add_signed(step);\n        }\n    }\n    path\n}\n",
  "one_cell_at_a_time": "use std::collections::VecDeque;\n\npub fn find_shortest_way(maze: Vec<Vec<i32>>, ball: Vec<i32>, hole: Vec<i32>) -> String {\n    // Bitovi 0 do 3: preko polja je već prešla, ili sa njega krenula,\n    // kuglica u tom smeru.\n    const WALL: u8 = 1 << 4;\n    // Tabela u jednom nizu, uokvirena zidom; po polju jedan bajt.\n    let width = maze[0].len() + 1;\n    let mut marks = vec![WALL; (maze.len() + 2) * width];\n    for (r, row) in maze.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            marks[(r + 1) * width + c + 1] = if cell == 1 { WALL } else { 0 };\n        }\n    }\n    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;\n    let (ball, hole) = (place(&ball), place(&hole));\n    let down = width as isize;\n    // Abecedni red je bitan: njime kuglice ulaze u red.\n    let ways = [(down, 'd'), (-1, 'l'), (1, 'r'), (-down, 'u')];\n    // Svako guranje: iz kog je nastalo i u kom smeru. Nulto je polazak.\n    let mut pushes = vec![(0, 0)];\n    // Kuglice koje se kotrljaju: polje, smer i broj guranja.\n    let mut queue = VecDeque::with_capacity(64);\n    // Kuglica koja je upravo stala, i guranje koje ju je dovelo.\n    let mut stopped = Some((ball, 0));\n    loop {\n        if let Some((at, push)) = stopped.take() {\n            for (way, &(step, _)) in ways.iter().enumerate() {\n                let next = at.wrapping_add_signed(step);\n                if marks[next] & WALL != 0 || marks[at] & (1 << way) != 0 {\n                    continue;\n                }\n                marks[at] |= 1 << way;\n                queue.push_back((at as u32, way as u32, pushes.len() as u32));\n                pushes.push((push, way));\n            }\n        }\n        // Prva iz reda se pomeri za jedno polje.\n        let Some((from, way, push)) = queue.pop_front() else {\n            return \"impossible\".to_string();\n        };\n        let step = ways[way as usize].0;\n        let at = (from as usize).wrapping_add_signed(step);\n        if at == hole {\n            // Slova se čitaju unazad, od poslednjeg guranja do polaska.\n            let (mut path, mut push) = (Vec::new(), push);\n            while push != 0 {\n                let (before, way) = pushes[push as usize];\n                path.push(ways[way].1);\n                push = before;\n            }\n            return path.into_iter().rev().collect();\n        }\n        if marks[at.wrapping_add_signed(step)] & WALL != 0 {\n            stopped = Some((at, push));\n        } else if marks[at] & (1 << way) == 0 {\n            // Nastavlja, osim ako je ovuda istim smerom već neko prošao.\n            marks[at] |= 1 << way;\n            queue.push_back((at as u32, way, push));\n        }\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "depth_best_pair": 13152.2,
    "heap_with_path": 2667.3,
    "letters_from_hole": 3172.9,
    "one_cell_at_a_time": 1930.1
   },
   {
    "n": 30,
    "depth_best_pair": 802676.4,
    "heap_with_path": 21287.3,
    "letters_from_hole": 22257.7,
    "one_cell_at_a_time": 12402.9
   },
   {
    "n": 100,
    "depth_best_pair": 299430695,
    "heap_with_path": 274616.4,
    "letters_from_hole": 365736.5,
    "one_cell_at_a_time": 138230.6
   },
   {
    "n": 200,
    "depth_best_pair": null,
    "heap_with_path": 1217922.7,
    "letters_from_hole": 1845162.6,
    "one_cell_at_a_time": 538880.5
   }
  ],
  "open": [
   {
    "n": 10,
    "depth_best_pair": 4531,
    "heap_with_path": 2807.5,
    "letters_from_hole": 2555.6,
    "one_cell_at_a_time": 2617.1
   },
   {
    "n": 30,
    "depth_best_pair": 8351.4,
    "heap_with_path": 4081.2,
    "letters_from_hole": 5931.5,
    "one_cell_at_a_time": 5129.7
   },
   {
    "n": 100,
    "depth_best_pair": 47839.8,
    "heap_with_path": 11595.7,
    "letters_from_hole": 25800.8,
    "one_cell_at_a_time": 16417.1
   },
   {
    "n": 200,
    "depth_best_pair": 169838.6,
    "heap_with_path": 32324.3,
    "letters_from_hole": 76518.9,
    "one_cell_at_a_time": 38872.7
   }
  ],
  "comb": [
   {
    "n": 10,
    "depth_best_pair": 4023.3,
    "heap_with_path": 2353.5,
    "letters_from_hole": 2979.4,
    "one_cell_at_a_time": 2338.7
   },
   {
    "n": 30,
    "depth_best_pair": 942313.4,
    "heap_with_path": 14848.3,
    "letters_from_hole": 17205.6,
    "one_cell_at_a_time": 12248.1
   },
   {
    "n": 100,
    "depth_best_pair": 390157256,
    "heap_with_path": 339744.1,
    "letters_from_hole": 200328.5,
    "one_cell_at_a_time": 175603.2
   },
   {
    "n": 200,
    "depth_best_pair": null,
    "heap_with_path": 2466224.3,
    "letters_from_hole": 897482.3,
    "one_cell_at_a_time": 549489.1
   }
  ],
  "zigzag": [
   {
    "n": 10,
    "depth_best_pair": 3676.9,
    "heap_with_path": 2514.1,
    "letters_from_hole": 2966.8,
    "one_cell_at_a_time": 2887.1
   },
   {
    "n": 30,
    "depth_best_pair": 32007.8,
    "heap_with_path": 14373.2,
    "letters_from_hole": 14187.1,
    "one_cell_at_a_time": 12804.1
   },
   {
    "n": 100,
    "depth_best_pair": 665469.7,
    "heap_with_path": 290314.6,
    "letters_from_hole": 140744.1,
    "one_cell_at_a_time": 127427.5
   },
   {
    "n": 200,
    "depth_best_pair": 42151753,
    "heap_with_path": 2072473.2,
    "letters_from_hole": 557438,
    "one_cell_at_a_time": 507870.2
   }
  ],
  "key": [
   {
    "n": 100,
    "layout": "random",
    "with_path": 273827.2,
    "length_only": 138667.7
   },
   {
    "n": 100,
    "layout": "open",
    "with_path": 11699.5,
    "length_only": 11057.7
   },
   {
    "n": 100,
    "layout": "comb",
    "with_path": 341234,
    "length_only": 111393.9
   },
   {
    "n": 100,
    "layout": "zigzag",
    "with_path": 296798.5,
    "length_only": 52618.2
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
     "Lexicographic order",
     "leksikografski-poredak.html"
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
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Dijkstra's algorithm",
     "dajkstrin-algoritam.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Graph",
     "graf.html"
    ],
    [
     "Matrix",
     "matrica.html"
    ],
    [
     "Queue",
     "red.html"
    ],
    [
     "Stack",
     "stek.html"
    ],
    [
     "String",
     "string.html"
    ],
    [
     "VecDeque",
     "vecdeque.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Reverse",
     "reverse.html"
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
