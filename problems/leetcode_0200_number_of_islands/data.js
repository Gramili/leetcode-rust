// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "flood": "pub fn num_islands(grid: Vec<Vec<char>>) -> i32 {\n    let (rows, cols) = (grid.len(), grid[0].len());\n    // Kopija u jednom nizu, uokvirena vodom: po jedan red iznad i ispod, i\n    // jedno polje ispred svakog reda. Tako svako polje mreže ima sva četiri\n    // suseda, pa ivica ne traži nijednu proveru.\n    let width = cols + 1;\n    let mut land = vec![false; (rows + 2) * width];\n    for (r, row) in grid.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            land[(r + 1) * width + c + 1] = cell == '1';\n        }\n    }\n\n    let mut islands = 0;\n    // Stek je na heap-u: ostrvo od 90.000 polja bi rekurziji bilo preduboko.\n    let mut stack = Vec::new();\n    for first in width..land.len() - width {\n        // Kopno koje je dočekalo svoj red ne pripada nijednom ranijem\n        // ostrvu, jer su ona potopljena do poslednjeg polja.\n        if !land[first] {\n            continue;\n        }\n        islands += 1;\n        land[first] = false;\n        stack.push(first as u32);\n        while let Some(at) = stack.pop() {\n            let at = at as usize;\n            // Gore, dole, levo, desno. Dijagonala nije veza.\n            for next in [at - width, at + width, at - 1, at + 1] {\n                if land[next] {\n                    // Prvo potopi, pa stavi: nijedno polje ne uđe dvaput.\n                    land[next] = false;\n                    stack.push(next as u32);\n                }\n            }\n        }\n    }\n    islands\n}\n",
  "two_rows": "pub fn num_islands(grid: Vec<Vec<char>>) -> i32 {\n    const WATER: usize = usize::MAX;\n    // Predstavnik grupe, uz skraćivanje puta.\n    fn find(parent: &mut [usize], mut x: usize) -> usize {\n        while parent[x] != x {\n            parent[x] = parent[parent[x]];\n            x = parent[x];\n        }\n        x\n    }\n\n    let cols = grid[0].len();\n    // Grupa polja iz gornjeg reda: kolona prvog polja iste grupe. Isti broj\n    // znači da su povezana negde u redovima koji su već pročitani.\n    let mut above = vec![WATER; cols];\n    let mut now = vec![WATER; cols];\n    // Brojevi do cols su gornje grupe, a od cols nizovi ovog reda.\n    let mut parent = vec![0; 2 * cols];\n    let mut size = vec![1; 2 * cols];\n    let mut first = vec![WATER; 2 * cols];\n    let mut islands = 0;\n    for row in &grid {\n        // Svaki red počinje bez ijednog spajanja.\n        for (x, up) in parent.iter_mut().enumerate() {\n            *up = x;\n        }\n        size.fill(1);\n        first.fill(WATER);\n        for c in 0..cols {\n            if row[c] != '1' {\n                now[c] = WATER;\n                continue;\n            }\n            if c > 0 && now[c - 1] != WATER {\n                // Nastavlja se niz kopna započet levo.\n                now[c] = now[c - 1];\n            } else {\n                // Nov niz je novo ostrvo, dok se ne dokaže drugačije.\n                now[c] = cols + c;\n                islands += 1;\n            }\n            if above[c] != WATER {\n                let a = find(&mut parent, above[c]);\n                let b = find(&mut parent, now[c]);\n                // Veza se broji samo ako spaja dve različite grupe.\n                if a != b {\n                    // Manja grupa ide pod veću, pa putevi ostaju kratki.\n                    let a_wins = size[a] >= size[b];\n                    let (big, small) = if a_wins { (a, b) } else { (b, a) };\n                    parent[small] = big;\n                    size[big] += size[small];\n                    islands -= 1;\n                }\n            }\n        }\n        // Nova imena, po prvoj koloni u ovom redu. Gornji red posle toga\n        // više nije potreban.\n        for (c, group) in now.iter_mut().enumerate() {\n            if *group != WATER {\n                let root = find(&mut parent, *group);\n                if first[root] == WATER {\n                    first[root] = c;\n                }\n                *group = first[root];\n            }\n        }\n        std::mem::swap(&mut above, &mut now);\n    }\n    islands\n}\n",
  "union_find": "pub fn num_islands(grid: Vec<Vec<char>>) -> i32 {\n    // Predstavnik skupa: polje koje pokazuje na samo sebe. Usput se put\n    // skraćuje, jer svako pređeno polje preskoči na svog dedu.\n    fn find(parent: &mut [u32], mut x: usize) -> usize {\n        while parent[x] as usize != x {\n            parent[x] = parent[parent[x] as usize];\n            x = parent[x] as usize;\n        }\n        x\n    }\n    type Table = [u32];\n    // Vraća koliko je ostrva manje: 1 ako su bila odvojena, inače 0.\n    fn union(parent: &mut Table, size: &mut Table, a: usize, b: usize) -> i32 {\n        let (a, b) = (find(parent, a), find(parent, b));\n        if a == b {\n            return 0;\n        }\n        // Manji skup ide pod veći, pa putevi ostaju kratki.\n        let (big, small) = if size[a] < size[b] { (b, a) } else { (a, b) };\n        parent[small] = big as u32;\n        size[big] += size[small];\n        1\n    }\n\n    let cols = grid[0].len();\n    let cells = grid.len() * cols;\n    // Polje (r, c) ima broj r · cols + c.\n    let mut parent: Vec<u32> = (0..cells as u32).collect();\n    let mut size = vec![1; cells];\n    let mut islands = 0;\n    for (r, row) in grid.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            if cell != '1' {\n                continue;\n            }\n            let here = r * cols + c;\n            islands += 1;\n            // Samo gore i levo: vezu nadole i udesno će pogledati onaj\n            // drugi sused, kad dođe na red.\n            if r > 0 && grid[r - 1][c] == '1' {\n                islands -= union(&mut parent, &mut size, here - cols, here);\n            }\n            if c > 0 && row[c - 1] == '1' {\n                islands -= union(&mut parent, &mut size, here - 1, here);\n            }\n        }\n    }\n    islands\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "flood": 1426,
    "union_find": 1562.6,
    "two_rows": 2264.4
   },
   {
    "n": 30,
    "flood": 9850.7,
    "union_find": 13377.6,
    "two_rows": 16748.9
   },
   {
    "n": 100,
    "flood": 100899.1,
    "union_find": 139084.9,
    "two_rows": 179258.3
   },
   {
    "n": 300,
    "flood": 909545.1,
    "union_find": 1415986,
    "two_rows": 1570141.3
   }
  ],
  "land": [
   {
    "n": 10,
    "flood": 1317.8,
    "union_find": 1879.4,
    "two_rows": 1496.7
   },
   {
    "n": 30,
    "flood": 7689.2,
    "union_find": 16456.1,
    "two_rows": 11092.4
   },
   {
    "n": 100,
    "flood": 70980.2,
    "union_find": 176512.4,
    "two_rows": 115917.5
   },
   {
    "n": 300,
    "flood": 621012.3,
    "union_find": 1839075.5,
    "two_rows": 1027540.1
   }
  ],
  "comb": [
   {
    "n": 10,
    "flood": 848,
    "union_find": 968.2,
    "two_rows": 1194.6
   },
   {
    "n": 30,
    "flood": 5225,
    "union_find": 6963.7,
    "two_rows": 7598.6
   },
   {
    "n": 100,
    "flood": 44821.1,
    "union_find": 77285.2,
    "two_rows": 80674.7
   },
   {
    "n": 300,
    "flood": 383788.2,
    "union_find": 844397.9,
    "two_rows": 704489.4
   }
  ],
  "checker": [
   {
    "n": 10,
    "flood": 827.2,
    "union_find": 487.3,
    "two_rows": 905.2
   },
   {
    "n": 30,
    "flood": 5040.5,
    "union_find": 3165.1,
    "two_rows": 5429.1
   },
   {
    "n": 100,
    "flood": 49069.8,
    "union_find": 27003.5,
    "two_rows": 56494.1
   },
   {
    "n": 300,
    "flood": 429516.1,
    "union_find": 420676.7,
    "two_rows": 480608.7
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
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Flood fill",
     "popunjavanje-oblasti.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "fill",
     "fill.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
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
