// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "buckets": "/// Isto kretanje kao sa gomilom, a najniže polje se nađe bez poređenja.\npub fn trap_rain_water(height_map: Vec<Vec<i32>>) -> i32 {\n    /// Polja istog nivoa su nanizana. Broj 0 znači „nema“, pa se svako\n    /// polje pamti uvećano za jedan.\n    struct Buckets {\n        first: Vec<u32>, // za svaki nivo: prvo polje u kanti\n        next: Vec<u32>,  // za svako polje: sledeće u istoj kanti\n        busy: Vec<u64>,  // po jedan bit za svaku kantu koja nije prazna\n        word: usize,     // pre ove reči su sve kante već ispražnjene\n    }\n\n    impl Buckets {\n        fn put(&mut self, level: i32, at: usize) {\n            let level = level as usize;\n            // polje staje na početak, a dotadašnje prvo ide iza njega\n            self.next[at] = self.first[level];\n            self.first[level] = at as u32 + 1;\n            self.busy[level / 64] |= 1 << (level % 64);\n        }\n\n        /// Polje iz najniže kante koja nije prazna.\n        fn pop(&mut self) -> Option<(i32, usize)> {\n            while let Some(bits) = self.busy.get_mut(self.word) {\n                if *bits == 0 {\n                    self.word += 1; // 64 prazne kante odjednom\n                    continue;\n                }\n                let level = self.word * 64 + bits.trailing_zeros() as usize;\n                if self.first[level] == 0 {\n                    *bits &= *bits - 1; // kanta se u međuvremenu ispraznila\n                    continue;\n                }\n                let at = self.first[level] as usize - 1;\n                self.first[level] = self.next[at];\n                return Some((level as i32, at));\n            }\n            None\n        }\n    }\n\n    let (rows, cols) = (height_map.len(), height_map[0].len());\n    // sve u jednom nizu, a mesto (r, c) je broj r * cols + c\n    let height: Vec<i32> = height_map.into_iter().flatten().collect();\n    let top = height.iter().max().map_or(0, |h| *h as usize);\n    let mut border = Buckets {\n        first: vec![0; top + 1],\n        next: vec![0; rows * cols],\n        busy: vec![0; top / 64 + 1],\n        word: 0,\n    };\n    let mut seen = vec![false; rows * cols];\n    for r in 0..rows {\n        for c in 0..cols {\n            if r == 0 || c == 0 || r == rows - 1 || c == cols - 1 {\n                let at = r * cols + c;\n                seen[at] = true;\n                border.put(height[at], at);\n            }\n        }\n    }\n    let mut water = 0;\n    while let Some((level, at)) = border.pop() {\n        let c = at % cols;\n        // prvi član para kaže da li sused postoji\n        let near = [\n            (at >= cols, at.wrapping_sub(cols)),\n            (at + cols < height.len(), at + cols),\n            (c > 0, at.wrapping_sub(1)),\n            (c + 1 < cols, at + 1),\n        ];\n        for (inside, to) in near {\n            if !inside || seen[to] {\n                continue;\n            }\n            seen[to] = true;\n            water += (level - height[to]).max(0);\n            // nikad ispod trenutnog nivoa, pa se unazad ne gleda\n            border.put(level.max(height[to]), to);\n        }\n    }\n    water\n}\n",
  "heap": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Dijkstra u kom je dužina puta njegova najviša prepreka.\npub fn trap_rain_water(height_map: Vec<Vec<i32>>) -> i32 {\n    let (rows, cols) = (height_map.len(), height_map[0].len());\n    let mut seen = vec![vec![false; cols]; rows];\n    let mut border = BinaryHeap::new();\n    for r in 0..rows {\n        for c in 0..cols {\n            // sa ivice voda otiče, pa je tu nivo jednak visini\n            if r == 0 || c == 0 || r == rows - 1 || c == cols - 1 {\n                seen[r][c] = true;\n                border.push(Reverse((height_map[r][c], r, c)));\n            }\n        }\n    }\n    let mut water = 0;\n    while let Some(Reverse((level, r, c))) = border.pop() {\n        let near = [\n            (r.wrapping_sub(1), c),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r, c + 1),\n        ];\n        for (y, x) in near {\n            if y >= rows || x >= cols || seen[y][x] {\n                continue;\n            }\n            seen[y][x] = true;\n            let height = height_map[y][x];\n            // niže od nivoa je pod vodom, a više samo podiže prepreku\n            water += (level - height).max(0);\n            border.push(Reverse((level.max(height), y, x)));\n        }\n    }\n    water\n}\n",
  "heap_and_stack": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Potopljeno polje ima isti nivo kao ono sa kog se došlo, pa ne čeka red.\npub fn trap_rain_water(height_map: Vec<Vec<i32>>) -> i32 {\n    let (rows, cols) = (height_map.len(), height_map[0].len());\n    // sve u jednom nizu, a mesto (r, c) je broj r * cols + c\n    let height: Vec<i32> = height_map.into_iter().flatten().collect();\n    let mut seen = vec![false; rows * cols];\n    let mut border = BinaryHeap::new();\n    for r in 0..rows {\n        for c in 0..cols {\n            if r == 0 || c == 0 || r == rows - 1 || c == cols - 1 {\n                let at = r * cols + c;\n                seen[at] = true;\n                border.push(Reverse((height[at], at as u32)));\n            }\n        }\n    }\n    let mut pool: Vec<u32> = Vec::new();\n    let mut water = 0;\n    while let Some(Reverse((level, start))) = border.pop() {\n        pool.push(start);\n        // isti nivo se razlije koliko može, bez ijednog pitanja gomili\n        while let Some(at) = pool.pop() {\n            let at = at as usize;\n            let c = at % cols;\n            // prvi član para kaže da li sused postoji\n            let near = [\n                (at >= cols, at.wrapping_sub(cols)),\n                (at + cols < height.len(), at + cols),\n                (c > 0, at.wrapping_sub(1)),\n                (c + 1 < cols, at + 1),\n            ];\n            for (inside, to) in near {\n                if !inside || seen[to] {\n                    continue;\n                }\n                seen[to] = true;\n                if height[to] <= level {\n                    water += level - height[to];\n                    pool.push(to as u32);\n                } else {\n                    border.push(Reverse((height[to], to as u32)));\n                }\n            }\n        }\n    }\n    water\n}\n",
  "repeat_passes": "/// Kreće od previše vode, pa svako polje pusti višak ka najnižem susedu.\npub fn trap_rain_water(height_map: Vec<Vec<i32>>) -> i32 {\n    let (rows, cols) = (height_map.len(), height_map[0].len());\n    if rows < 3 || cols < 3 {\n        return 0; // svako polje je na ivici\n    }\n    let mut level = height_map.clone();\n    for row in &mut level[1..rows - 1] {\n        // unutra voda „do neba“, a na ivici je nivo sama visina\n        row[1..cols - 1].fill(i32::MAX);\n    }\n    let mut changed = true;\n    let mut forward = true;\n    while changed {\n        changed = false;\n        for i in 1..rows - 1 {\n            // naizmenično: napred, pa unazad, da promena brže stigne\n            let r = if forward { i } else { rows - 1 - i };\n            for j in 1..cols - 1 {\n                let c = if forward { j } else { cols - 1 - j };\n                let low = level[r - 1][c]\n                    .min(level[r + 1][c])\n                    .min(level[r][c - 1])\n                    .min(level[r][c + 1]);\n                // voda ne pada ispod dna\n                let next = low.max(height_map[r][c]);\n                if next < level[r][c] {\n                    level[r][c] = next;\n                    changed = true;\n                }\n            }\n        }\n        forward = !forward;\n    }\n    let cells = level.iter().flatten().zip(height_map.iter().flatten());\n    cells.map(|(top, bottom)| top - bottom).sum()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 5,
    "repeat_passes": 455.5,
    "heap": 2076.1,
    "heap_and_stack": 1996.4,
    "buckets": 4609.2,
    "flat_heap": 1957.3
   },
   {
    "n": 10,
    "repeat_passes": 2489.9,
    "heap": 7965.2,
    "heap_and_stack": 6794.7,
    "buckets": 7607.2,
    "flat_heap": 7566.3
   },
   {
    "n": 30,
    "repeat_passes": 50460.2,
    "heap": 80743.7,
    "heap_and_stack": 54943.1,
    "buckets": 33486.3,
    "flat_heap": 75144.6
   },
   {
    "n": 100,
    "repeat_passes": 1544114.4,
    "heap": 1155969.8,
    "heap_and_stack": 623065.1,
    "buckets": 317783.1,
    "flat_heap": 1000664.4
   },
   {
    "n": 200,
    "repeat_passes": 10545599.5,
    "heap": 5535189.2,
    "heap_and_stack": 2666373.5,
    "buckets": 1193519.9,
    "flat_heap": 4577869.8
   }
  ],
  "low": [
   {
    "n": 5,
    "repeat_passes": 450.3,
    "heap": 2285.4,
    "heap_and_stack": 1950,
    "buckets": 1268.4,
    "flat_heap": 1965.6
   },
   {
    "n": 10,
    "repeat_passes": 2252.8,
    "heap": 9930.9,
    "heap_and_stack": 6490.6,
    "buckets": 3623,
    "flat_heap": 7427.7
   },
   {
    "n": 30,
    "repeat_passes": 39743.4,
    "heap": 106468.9,
    "heap_and_stack": 51912.8,
    "buckets": 26228.9,
    "flat_heap": 75312.2
   },
   {
    "n": 100,
    "repeat_passes": 1036337.4,
    "heap": 1452934.2,
    "heap_and_stack": 570554.2,
    "buckets": 272898.2,
    "flat_heap": 979629.1
   },
   {
    "n": 200,
    "repeat_passes": 6505533.5,
    "heap": 6471574.8,
    "heap_and_stack": 2363224.8,
    "buckets": 1088387.6,
    "flat_heap": 4340752.8
   }
  ],
  "terrain": [
   {
    "n": 5,
    "repeat_passes": 419.5,
    "heap": 1747,
    "heap_and_stack": 1798.4,
    "buckets": 3551.4,
    "flat_heap": 1716.4
   },
   {
    "n": 10,
    "repeat_passes": 1582.4,
    "heap": 7249.7,
    "heap_and_stack": 7076.2,
    "buckets": 6473.7,
    "flat_heap": 7052.9
   },
   {
    "n": 30,
    "repeat_passes": 16764.6,
    "heap": 68850.8,
    "heap_and_stack": 63232.7,
    "buckets": 33213.2,
    "flat_heap": 65590.2
   },
   {
    "n": 100,
    "repeat_passes": 395216.9,
    "heap": 912997,
    "heap_and_stack": 675178.1,
    "buckets": 319839.8,
    "flat_heap": 796619.2
   },
   {
    "n": 200,
    "repeat_passes": 2422115.5,
    "heap": 4366889.8,
    "heap_and_stack": 2705151,
    "buckets": 1212934.6,
    "flat_heap": 3488836.2
   }
  ],
  "bowl": [
   {
    "n": 5,
    "repeat_passes": 397.2,
    "heap": 1364.3,
    "heap_and_stack": 1188.6,
    "buckets": 4301.4,
    "flat_heap": 1323.4
   },
   {
    "n": 10,
    "repeat_passes": 1336.7,
    "heap": 5651.3,
    "heap_and_stack": 3357.1,
    "buckets": 6046.9,
    "flat_heap": 4726.8
   },
   {
    "n": 30,
    "repeat_passes": 11218.8,
    "heap": 65489.3,
    "heap_and_stack": 20896,
    "buckets": 23908.8,
    "flat_heap": 49748.5
   },
   {
    "n": 100,
    "repeat_passes": 105856,
    "heap": 870444.7,
    "heap_and_stack": 185747.7,
    "buckets": 220422.2,
    "flat_heap": 648095.1
   },
   {
    "n": 200,
    "repeat_passes": 413108.2,
    "heap": 3679022,
    "heap_and_stack": 702900.2,
    "buckets": 869847.6,
    "flat_heap": 2754142
   }
  ],
  "spiral": [
   {
    "n": 5,
    "repeat_passes": 442.1,
    "heap": 1482.8,
    "heap_and_stack": 1295.5,
    "buckets": 3101.5,
    "flat_heap": 1401.7
   },
   {
    "n": 10,
    "repeat_passes": 2183.5,
    "heap": 5976.5,
    "heap_and_stack": 3836.2,
    "buckets": 4663.4,
    "flat_heap": 5182
   },
   {
    "n": 30,
    "repeat_passes": 53411.3,
    "heap": 75551.5,
    "heap_and_stack": 36118.7,
    "buckets": 22975.7,
    "flat_heap": 68527.2
   },
   {
    "n": 100,
    "repeat_passes": 1919604.6,
    "heap": 1162604.4,
    "heap_and_stack": 481927.5,
    "buckets": 220168,
    "flat_heap": 853697.7
   },
   {
    "n": 200,
    "repeat_passes": 15286890,
    "heap": 5028009.5,
    "heap_and_stack": 2157552.5,
    "buckets": 866940.6,
    "flat_heap": 3901298.5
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
     "Dijkstra's algorithm",
     "dajkstrin-algoritam.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Flood fill",
     "popunjavanje-oblasti.html"
    ],
    [
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Minimax",
     "minimaks.html"
    ],
    [
     "Repeated passes",
     "ponavljanje-prolaza.html"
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
     "Matrix",
     "matrica.html"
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
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "fill",
     "fill.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
