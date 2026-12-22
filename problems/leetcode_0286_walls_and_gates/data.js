// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_gates": "/// Kao da sva vrata imaju zajednički početak, na nula koraka od njih.\npub fn walls_and_gates(rooms: &mut Vec<Vec<i32>>) {\n    const EMPTY: i32 = i32::MAX;\n    let (rows, cols) = (rooms.len(), rooms[0].len());\n    // Tabela u jednom nizu, uokvirena zidom: svako polje ima sva četiri\n    // suseda. Kolona ispred reda služi i kao desna ivica reda iznad.\n    let width = cols + 1;\n    let mut map = vec![-1; (rows + 2) * width];\n    // Red čekanja: iz niza se ništa ne briše, samo `head` ide napred.\n    let mut queue = Vec::with_capacity(rows * cols);\n    let lines = map.chunks_exact_mut(width).skip(1);\n    for (row, line) in rooms.iter().zip(lines) {\n        line[1..].copy_from_slice(row);\n    }\n    for (at, &room) in map.iter().enumerate() {\n        if room == 0 {\n            queue.push(at as u32);\n        }\n    }\n    let mut head = 0;\n    while let Some(&at) = queue.get(head) {\n        head += 1;\n        let at = at as usize;\n        let steps = map[at] + 1;\n        for next in [at - width, at + width, at - 1, at + 1] {\n            // Prvi dolazak je najkraći; upisan broj je i oznaka viđenog.\n            if map[next] == EMPTY {\n                map[next] = steps;\n                queue.push(next as u32);\n            }\n        }\n    }\n    // Rezultat se traži u datoj tabeli, pa se okvir skida.\n    let lines = map.chunks_exact(width).skip(1);\n    for (row, line) in rooms.iter_mut().zip(lines) {\n        row.copy_from_slice(&line[1..]);\n    }\n}\n",
  "from_gates": "/// Vrata se obrađuju jedna po jedna; soba pamti najmanji broj do sada.\npub fn walls_and_gates(rooms: &mut Vec<Vec<i32>>) {\n    let (rows, cols) = (rooms.len(), rooms[0].len());\n    let mut queue = Vec::new();\n    for r in 0..rows {\n        for c in 0..cols {\n            if rooms[r][c] != 0 {\n                continue;\n            }\n            queue.clear();\n            queue.push((r, c));\n            let mut head = 0;\n            while let Some(&(y, x)) = queue.get(head) {\n                head += 1;\n                let steps = rooms[y][x] + 1;\n                let up = (y.wrapping_sub(1), x);\n                let left = (y, x.wrapping_sub(1));\n                for (y, x) in [up, (y + 1, x), left, (y, x + 1)] {\n                    // Zid je -1 a vrata 0, pa ih isti uslov preskače.\n                    if y < rows && x < cols && rooms[y][x] > steps {\n                        rooms[y][x] = steps;\n                        queue.push((y, x));\n                    }\n                }\n            }\n        }\n    }\n}\n",
  "from_rooms": "/// Svaka soba traži svoja vrata od početka, kao da druge ne postoje.\npub fn walls_and_gates(rooms: &mut Vec<Vec<i32>>) {\n    const EMPTY: i32 = i32::MAX;\n    let (rows, cols) = (rooms.len(), rooms[0].len());\n    // U kojoj je pretrazi polje poslednji put viđeno. Tako se spisak\n    // viđenih ne briše pre svake nove pretrage.\n    let mut seen = vec![0_u32; rows * cols];\n    let mut search = 0;\n    let mut queue = Vec::new();\n    for r in 0..rows {\n        for c in 0..cols {\n            if rooms[r][c] != EMPTY {\n                continue;\n            }\n            search += 1;\n            seen[r * cols + c] = search;\n            queue.clear();\n            queue.push((r, c, 0));\n            let mut head = 0;\n            while let Some(&(y, x, steps)) = queue.get(head) {\n                head += 1;\n                if rooms[y][x] == 0 {\n                    // red ide po udaljenosti, pa su prva vrata najbliža\n                    rooms[r][c] = steps;\n                    break;\n                }\n                let up = (y.wrapping_sub(1), x);\n                let left = (y, x.wrapping_sub(1));\n                for (y, x) in [up, (y + 1, x), left, (y, x + 1)] {\n                    // Već upisan broj u sobi ne smeta: i kroz nju se ide.\n                    if y < rows && x < cols && rooms[y][x] != -1 {\n                        let mark = &mut seen[y * cols + x];\n                        if *mark != search {\n                            *mark = search;\n                            queue.push((y, x, steps + 1));\n                        }\n                    }\n                }\n            }\n        }\n    }\n}\n",
  "sweeps": "/// Svako polje pita dva suseda koja su u tom prolazu već obrađena.\npub fn walls_and_gates(rooms: &mut Vec<Vec<i32>>) {\n    // Broj preko suseda. Kao u32 je zid (-1) najveći mogući broj, a prazna\n    // soba plus jedan je veća od prazne, pa nijedno ne pobeđuje u min.\n    fn via(neighbour: i32) -> u32 {\n        (neighbour as u32).saturating_add(1)\n    }\n    let (rows, cols) = (rooms.len(), rooms[0].len());\n    let mut first = true;\n    loop {\n        // Napred: redovi nadole, polja nadesno. Pitaju se gore i levo.\n        let mut changed = false;\n        for r in 0..rows {\n            for c in 0..cols {\n                let old = rooms[r][c];\n                if old > 0 {\n                    let mut best = old as u32;\n                    if r > 0 {\n                        best = best.min(via(rooms[r - 1][c]));\n                    }\n                    if c > 0 {\n                        best = best.min(via(rooms[r][c - 1]));\n                    }\n                    rooms[r][c] = best as i32;\n                    changed |= best != old as u32;\n                }\n            }\n        }\n        // Prvi prolaz napred nije dovoljan ni kad ništa ne promeni.\n        if !changed && !first {\n            return;\n        }\n        first = false;\n        // Nazad: isto, samo od poslednjeg polja, pa se pitaju dole i desno.\n        changed = false;\n        for r in (0..rows).rev() {\n            for c in (0..cols).rev() {\n                let old = rooms[r][c];\n                if old > 0 {\n                    let mut best = old as u32;\n                    if r + 1 < rows {\n                        best = best.min(via(rooms[r + 1][c]));\n                    }\n                    if c + 1 < cols {\n                        best = best.min(via(rooms[r][c + 1]));\n                    }\n                    rooms[r][c] = best as i32;\n                    changed |= best != old as u32;\n                }\n            }\n        }\n        if !changed {\n            return;\n        }\n    }\n}\n"
 },
 "bench": {
  "walls": [
   {
    "n": 10,
    "from_rooms": 11870.1,
    "from_gates": 2985.6,
    "sweeps": 1935.5,
    "all_gates": 992.8
   },
   {
    "n": 30,
    "from_rooms": 305981.5,
    "from_gates": 49223.9,
    "sweeps": 25023.8,
    "all_gates": 7881.3
   },
   {
    "n": 100,
    "from_rooms": 11184002.2,
    "from_gates": 1168101.9,
    "sweeps": 580581.3,
    "all_gates": 90591.5
   },
   {
    "n": 250,
    "from_rooms": 178454971.5,
    "from_gates": 12820522.5,
    "sweeps": 4512714,
    "all_gates": 594646.2
   }
  ],
  "open": [
   {
    "n": 10,
    "from_rooms": 11363.8,
    "from_gates": 4269.6,
    "sweeps": 1073.6,
    "all_gates": 1172.6
   },
   {
    "n": 30,
    "from_rooms": 300292.3,
    "from_gates": 50057.5,
    "sweeps": 9519.7,
    "all_gates": 8603.2
   },
   {
    "n": 100,
    "from_rooms": 11473321.4,
    "from_gates": 804513.3,
    "sweeps": 92113,
    "all_gates": 79857.3
   },
   {
    "n": 250,
    "from_rooms": 175468739.5,
    "from_gates": 7219176,
    "sweeps": 558790.4,
    "all_gates": 450938.1
   }
  ],
  "one": [
   {
    "n": 10,
    "from_rooms": 62797.9,
    "from_gates": 1186.3,
    "sweeps": 914.1,
    "all_gates": 754.6
   },
   {
    "n": 30,
    "from_rooms": 4444038.9,
    "from_gates": 7405.3,
    "sweeps": 8054.5,
    "all_gates": 5170
   },
   {
    "n": 100,
    "from_rooms": 408365162,
    "from_gates": 75186.5,
    "sweeps": 89700.8,
    "all_gates": 51540.4
   },
   {
    "n": 250,
    "from_rooms": null,
    "from_gates": 469858.6,
    "sweeps": 555420.8,
    "all_gates": 324026.8
   }
  ],
  "corridor": [
   {
    "n": 10,
    "from_rooms": 16782.1,
    "from_gates": 3221.5,
    "sweeps": 1204.6,
    "all_gates": 478.5
   },
   {
    "n": 30,
    "from_rooms": 565984.2,
    "from_gates": 212049,
    "sweeps": 20650.4,
    "all_gates": 3268.2
   },
   {
    "n": 100,
    "from_rooms": 46626627,
    "from_gates": 23760521,
    "sweeps": 526231.5,
    "all_gates": 34459
   },
   {
    "n": 250,
    "from_rooms": 1793139079,
    "from_gates": 918919195,
    "sweeps": 7509038,
    "all_gates": 216956.4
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
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Multi-source BFS",
     "pretraga-iz-vise-izvora.html"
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
     "chunks_exact",
     "chunks-exact.html"
    ],
    [
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "rev",
     "rev.html"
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
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
