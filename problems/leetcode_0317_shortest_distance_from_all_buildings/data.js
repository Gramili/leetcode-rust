// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "from_buildings": "pub fn shortest_distance(grid: Vec<Vec<i32>>) -> i32 {\n    // Tabela u jednom nizu, uokvirena preprekom: svako polje ima sva četiri\n    // suseda. Kolona ispred reda služi i kao desna ivica reda iznad.\n    let width = grid[0].len() + 1;\n    let size = (grid.len() + 2) * width;\n    // Koliko je zgrada do sada stiglo do polja; -1 je sve što nije prazno.\n    let mut reached = vec![-1; size];\n    let mut buildings = Vec::new();\n    for (r, row) in grid.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            let at = (r + 1) * width + c + 1;\n            match cell {\n                0 => reached[at] = 0,\n                1 => buildings.push(at),\n                _ => {}\n            }\n        }\n    }\n    let mut total = vec![0; size];\n    let mut queue = Vec::with_capacity(size);\n    let mut best = -1;\n    for (round, &building) in (0..).zip(&buildings) {\n        queue.clear();\n        queue.push(building);\n        best = i32::MAX;\n        let (mut head, mut steps) = (0, 0);\n        while head < queue.len() {\n            steps += 1;\n            // Sve što je sada u redu jednako je daleko od zgrade. Kraj se\n            // pamti, jer red raste dok se ovaj sloj obrađuje.\n            let end = queue.len();\n            while head < end {\n                let at = queue[head];\n                head += 1;\n                for next in [at - width, at + width, at - 1, at + 1] {\n                    // Ide se samo kroz polja do kojih su stigle SVE zgrade\n                    // pre ove. Ostala ionako ne mogu da budu odgovor.\n                    if reached[next] == round {\n                        reached[next] += 1;\n                        total[next] += steps;\n                        best = best.min(total[next]);\n                        queue.push(next);\n                    }\n                }\n            }\n        }\n        if queue.len() == 1 {\n            return -1;\n        }\n    }\n    best\n}\n",
  "from_land": "pub fn shortest_distance(grid: Vec<Vec<i32>>) -> i32 {\n    let (rows, cols) = (grid.len(), grid[0].len());\n    let buildings = grid.iter().flatten().filter(|&&cell| cell == 1).count();\n    // Redni broj pretrage koja je polje poslednja videla. Spisak se zato ne\n    // briše pre svake nove pretrage.\n    let mut seen = vec![0_u32; rows * cols];\n    let mut round = 0;\n    let mut queue = Vec::new();\n    let mut best = i32::MAX;\n    for r in 0..rows {\n        for c in 0..cols {\n            if grid[r][c] != 0 {\n                continue;\n            }\n            round += 1;\n            seen[r * cols + c] = round;\n            queue.clear();\n            queue.push((r, c, 0));\n            let (mut head, mut found, mut total) = (0, 0, 0);\n            while let Some(&(y, x, steps)) = queue.get(head) {\n                head += 1;\n                if grid[y][x] == 1 {\n                    // Zgrada je cilj: sabere se, a kroz nju se ne prolazi.\n                    found += 1;\n                    total += steps;\n                    if found == buildings {\n                        best = best.min(total);\n                        break;\n                    }\n                    continue;\n                }\n                let around = [\n                    (y.wrapping_sub(1), x),\n                    (y + 1, x),\n                    (y, x.wrapping_sub(1)),\n                    (y, x + 1),\n                ];\n                for (y, x) in around {\n                    if y < rows && x < cols && grid[y][x] != 2 && seen[y * cols + x] != round {\n                        seen[y * cols + x] = round;\n                        queue.push((y, x, steps + 1));\n                    }\n                }\n            }\n        }\n    }\n    if best == i32::MAX { -1 } else { best }\n}\n",
  "lower_bound": "pub fn shortest_distance(grid: Vec<Vec<i32>>) -> i32 {\n    const NEVER: i32 = i32::MAX;\n\n    /// Za svako mesto na pravoj: zbir udaljenosti do svih zgrada.\n    fn sums(count: &[i32]) -> Vec<i32> {\n        let to = |at: usize| {\n            (0..)\n                .zip(count)\n                .map(move |(i, k)| k * (at as i32 - i).abs())\n        };\n        (0..count.len()).map(|at| to(at).sum()).collect()\n    }\n\n    let width = grid[0].len() + 1;\n    let size = (grid.len() + 2) * width;\n    // Tabela u jednom nizu, uokvirena preprekom.\n    let mut map = vec![2; size];\n    let mut by_row = vec![0; grid.len()];\n    let mut by_col = vec![0; grid[0].len()];\n    for (r, row) in grid.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            map[(r + 1) * width + c + 1] = cell;\n            by_row[r] += i32::from(cell == 1);\n            by_col[c] += i32::from(cell == 1);\n        }\n    }\n    let buildings: i32 = by_row.iter().sum();\n    // Donja granica: zbir kao da prepreka nema. Pravi je isti ili veći.\n    let (by_row, by_col) = (sums(&by_row), sums(&by_col));\n    let mut bound = vec![NEVER; size];\n    for (r, row) in by_row.iter().enumerate() {\n        for (c, col) in by_col.iter().enumerate() {\n            let at = (r + 1) * width + c + 1;\n            if map[at] == 0 {\n                bound[at] = row + col;\n            }\n        }\n    }\n\n    let mut seen = vec![0_u32; size];\n    let mut queue = Vec::with_capacity(size);\n    let mut best = NEVER;\n    for round in 1.. {\n        let (low, start) = (0..size).map(|at| (bound[at], at)).min().unwrap();\n        // Ni polje koje najviše obećava ne može da bude bolje: kraj.\n        if low >= best {\n            break;\n        }\n        // Obična pretraga u širinu iz tog polja, do svih zgrada.\n        queue.clear();\n        queue.push((start, 0));\n        seen[start] = round;\n        let (mut head, mut found, mut total) = (0, 0, 0);\n        while let Some(&(at, steps)) = queue.get(head) {\n            head += 1;\n            for next in [at - width, at + width, at - 1, at + 1] {\n                if map[next] != 2 && seen[next] != round {\n                    seen[next] = round;\n                    if map[next] == 1 {\n                        found += 1;\n                        total += steps + 1;\n                    } else {\n                        queue.push((next, steps + 1));\n                    }\n                }\n            }\n        }\n        if found < buildings {\n            // Odavde se ne stiže svuda, pa ni iz jednog polja u redu.\n            for &(at, _) in &queue {\n                bound[at] = NEVER;\n            }\n            continue;\n        }\n        best = best.min(total);\n        // Polje na d koraka odavde svakoj zgradi je bliže najviše za d.\n        for &(at, steps) in &queue {\n            bound[at] = bound[at].max(total - buildings * steps);\n        }\n        bound[start] = NEVER;\n    }\n    if best == NEVER { -1 } else { best }\n}\n"
 },
 "bench": {
  "few": [
   {
    "n": 5,
    "from_land": 5634.3,
    "from_buildings": 1063.1,
    "lower_bound": 1545
   },
   {
    "n": 10,
    "from_land": 93375.3,
    "from_buildings": 5373.6,
    "lower_bound": 12818.2
   },
   {
    "n": 25,
    "from_land": 3869149.4,
    "from_buildings": 26867,
    "lower_bound": 186524.6
   },
   {
    "n": 50,
    "from_land": 66710164.6,
    "from_buildings": 97794.6,
    "lower_bound": 1567958
   }
  ],
  "many": [
   {
    "n": 5,
    "from_land": 5773.6,
    "from_buildings": 1255,
    "lower_bound": 1495
   },
   {
    "n": 10,
    "from_land": 84740.3,
    "from_buildings": 17178,
    "lower_bound": 21980.5
   },
   {
    "n": 25,
    "from_land": 3610412.4,
    "from_buildings": 621220.1,
    "lower_bound": 531737.4
   },
   {
    "n": 50,
    "from_land": 68117732.8,
    "from_buildings": 10107802.2,
    "lower_bound": 3377317.4
   }
  ],
  "streets": [
   {
    "n": 5,
    "from_land": 3748.5,
    "from_buildings": 2327.8,
    "lower_bound": 2621
   },
   {
    "n": 10,
    "from_land": 36893.4,
    "from_buildings": 16886.5,
    "lower_bound": 11088.1
   },
   {
    "n": 25,
    "from_land": 1230794.6,
    "from_buildings": 616451.2,
    "lower_bound": 94522.3
   },
   {
    "n": 50,
    "from_land": 17226628,
    "from_buildings": 8357708,
    "lower_bound": 524880.5
   }
  ],
  "detour": [
   {
    "n": 5,
    "from_land": 3592.8,
    "from_buildings": 1445.7,
    "lower_bound": 3880.8
   },
   {
    "n": 10,
    "from_land": 72713.3,
    "from_buildings": 2393.1,
    "lower_bound": 65979.3
   },
   {
    "n": 25,
    "from_land": 3996192.5,
    "from_buildings": 9497,
    "lower_bound": 3402675.5
   },
   {
    "n": 50,
    "from_land": 69956103,
    "from_buildings": 34264.5,
    "lower_bound": 56436470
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
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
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
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
