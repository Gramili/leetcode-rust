// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_height": "pub fn pacific_atlantic(heights: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    const PACIFIC: u8 = 1;\n    const ATLANTIC: u8 = 2;\n    const BOTH: u8 = PACIFIC | ATLANTIC;\n    // Polje je uzeto u neku zaravan, pa se ne uzima ponovo.\n    const TAKEN: u8 = 4;\n\n    let (rows, cols) = (heights.len(), heights[0].len());\n    // More okolo ima visinu -1 i već zna koji je okean.\n    let width = cols + 2;\n    let mut height = vec![-1; (rows + 2) * width];\n    let mut reach = vec![0; height.len()];\n    let mut order = Vec::with_capacity(rows * cols);\n    for (r, row) in heights.iter().enumerate() {\n        let left = (r + 1) * width;\n        height[left + 1..=left + cols].copy_from_slice(row);\n        reach[left] = PACIFIC;\n        reach[left + cols + 1] = ATLANTIC;\n        for (c, &h) in row.iter().enumerate() {\n            // Visina u gornjoj polovini broja, mesto u donjoj.\n            order.push((h as u64) << 32 | (left + c + 1) as u64);\n        }\n    }\n    reach[1..=cols].fill(PACIFIC);\n    let below = (rows + 1) * width;\n    reach[below + 1..=below + cols].fill(ATLANTIC);\n\n    order.sort_unstable();\n    let mut plateau = Vec::new();\n    for key in order {\n        let first = key as u32 as usize;\n        if reach[first] & TAKEN != 0 {\n            continue;\n        }\n        // Cela zaravan: sva polja iste visine koja su povezana. Voda\n        // među njima ide u oba smera, pa im je odgovor zajednički.\n        plateau.clear();\n        plateau.push(first);\n        reach[first] = TAKEN;\n        let mut found = 0;\n        let mut i = 0;\n        while i < plateau.len() {\n            let at = plateau[i];\n            i += 1;\n            for next in [at - width, at + width, at - 1, at + 1] {\n                if height[next] < height[at] {\n                    found |= reach[next];\n                } else if height[next] == height[at] && reach[next] == 0 {\n                    reach[next] = TAKEN;\n                    plateau.push(next);\n                }\n            }\n        }\n        for &at in &plateau {\n            reach[at] |= found;\n        }\n    }\n\n    let mut answer = Vec::new();\n    for r in 0..rows {\n        for c in 0..cols {\n            if reach[(r + 1) * width + c + 1] & BOTH == BOTH {\n                answer.push(vec![r as i32, c as i32]);\n            }\n        }\n    }\n    answer\n}\n",
  "from_coasts": "pub fn pacific_atlantic(heights: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    const PACIFIC: u8 = 1;\n    const ATLANTIC: u8 = 2;\n\n    fn climb(\n        height: &[i32],\n        reach: &mut [u8],\n        width: usize,\n        coast: Vec<u32>, // odavde se kreće\n        sea: u8,\n    ) {\n        // Na steku su polja čiji susedi još nisu pogledani.\n        let mut stack = coast;\n        for &at in &stack {\n            reach[at as usize] |= sea;\n        }\n        while let Some(at) = stack.pop() {\n            let at = at as usize;\n            for next in [at - width, at + width, at - 1, at + 1] {\n                // Uzbrdo ili po ravnom, i samo ako ovaj okean tu još\n                // nije stigao. Okvir je niži od svega, pa otpada sam.\n                if height[next] >= height[at] && reach[next] & sea == 0 {\n                    // Prvo oznaka, pa stek: nijedno polje ne uđe dvaput.\n                    reach[next] |= sea;\n                    stack.push(next as u32);\n                }\n            }\n        }\n    }\n\n    let (rows, cols) = (heights.len(), heights[0].len());\n    // Tabela u jednom nizu, sa okvirom visine -1. Desno od poslednje\n    // kolone stoji okvir narednog reda, pa je dovoljna jedna kolona.\n    let width = cols + 1;\n    let mut height = vec![-1; (rows + 2) * width + 1];\n    for (r, row) in heights.iter().enumerate() {\n        let start = (r + 1) * width + 1;\n        height[start..start + cols].copy_from_slice(row);\n    }\n    let mut reach = vec![0; height.len()];\n    let place = |r: usize, c: usize| ((r + 1) * width + c + 1) as u32;\n\n    // Gornji red i leva kolona, bez ponovljenog ugla.\n    let top = (0..cols).map(|c| place(0, c));\n    let left = (1..rows).map(|r| place(r, 0));\n    let coast = top.chain(left).collect();\n    climb(&height, &mut reach, width, coast, PACIFIC);\n    // Donji red i desna kolona.\n    let bottom = (0..cols).map(|c| place(rows - 1, c));\n    let right = (0..rows - 1).map(|r| place(r, cols - 1));\n    let coast = bottom.chain(right).collect();\n    climb(&height, &mut reach, width, coast, ATLANTIC);\n\n    let mut answer = Vec::new();\n    for r in 0..rows {\n        for c in 0..cols {\n            if reach[place(r, c) as usize] == PACIFIC | ATLANTIC {\n                answer.push(vec![r as i32, c as i32]);\n            }\n        }\n    }\n    answer\n}\n",
  "from_each_cell": "pub fn pacific_atlantic(heights: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    let (rows, cols) = (heights.len(), heights[0].len());\n    // Broj obilaska u kom je polje poslednji put viđeno. Tako se tabela\n    // ne briše pre svakog polaznog polja.\n    let mut seen = vec![0; rows * cols];\n    let mut stack = Vec::new();\n    let mut answer = Vec::new();\n    for start in 0..rows * cols {\n        let round = start as u32 + 1;\n        let (mut pacific, mut atlantic) = (false, false);\n        // Od prošlog polaznog polja je na steku možda nešto ostalo.\n        stack.clear();\n        stack.push(start);\n        seen[start] = round;\n        while let Some(at) = stack.pop() {\n            let (r, c) = (at / cols, at % cols);\n            pacific |= r == 0 || c == 0;\n            atlantic |= r == rows - 1 || c == cols - 1;\n            if pacific && atlantic {\n                // Dalje ne treba tražiti: oba okeana su nađena.\n                let (r, c) = (start / cols, start % cols);\n                answer.push(vec![r as i32, c as i32]);\n                break;\n            }\n            // Gore, dole, levo, desno. Ispod nule se dobije ogroman broj,\n            // pa ga odbije ista provera kao i prelazak preko kraja.\n            for (y, x) in [\n                (r.wrapping_sub(1), c),\n                (r + 1, c),\n                (r, c.wrapping_sub(1)),\n                (r, c + 1),\n            ] {\n                // Voda ide na niže ili jednako visoko polje.\n                if y < rows && x < cols && heights[y][x] <= heights[r][c] {\n                    let next = y * cols + x;\n                    if seen[next] != round {\n                        seen[next] = round;\n                        stack.push(next);\n                    }\n                }\n            }\n        }\n    }\n    answer\n}\n",
  "repeat_passes": "pub fn pacific_atlantic(heights: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    const PACIFIC: u8 = 1;\n    const ATLANTIC: u8 = 2;\n\n    let (rows, cols) = (heights.len(), heights[0].len());\n    // Tabela u jednom nizu, sa morem okolo. More ima visinu -1, dakle\n    // niže je od svakog polja, i već zna koji je okean.\n    let width = cols + 2;\n    let mut height = vec![-1; (rows + 2) * width];\n    let mut reach = vec![0; height.len()];\n    for (r, row) in heights.iter().enumerate() {\n        let left = (r + 1) * width;\n        height[left + 1..=left + cols].copy_from_slice(row);\n        reach[left] = PACIFIC;\n        reach[left + cols + 1] = ATLANTIC;\n    }\n    reach[1..=cols].fill(PACIFIC);\n    let below = (rows + 1) * width;\n    reach[below + 1..=below + cols].fill(ATLANTIC);\n\n    let mut forward = true;\n    let mut changed = true;\n    while changed {\n        changed = false;\n        for step in 0..rows * cols {\n            // Isti redosled polja, od početka ili od kraja.\n            let i = if forward {\n                step\n            } else {\n                rows * cols - 1 - step\n            };\n            let at = (i / cols + 1) * width + i % cols + 1;\n            let mut now = reach[at];\n            for next in [at - width, at + width, at - 1, at + 1] {\n                if height[next] <= height[at] {\n                    now |= reach[next];\n                }\n            }\n            if now != reach[at] {\n                reach[at] = now;\n                changed = true;\n            }\n        }\n        forward = !forward;\n    }\n\n    let mut answer = Vec::new();\n    for r in 0..rows {\n        for c in 0..cols {\n            if reach[(r + 1) * width + c + 1] == PACIFIC | ATLANTIC {\n                answer.push(vec![r as i32, c as i32]);\n            }\n        }\n    }\n    answer\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "from_each_cell": 832.4,
    "repeat_passes": 946.8,
    "by_height": 796.7,
    "from_coasts": 805.5,
    "queue": 784.8,
    "recursive": 775.3
   },
   {
    "n": 5,
    "from_each_cell": 3462.6,
    "repeat_passes": 2977.9,
    "by_height": 1621.8,
    "from_coasts": 1404,
    "queue": 1405.6,
    "recursive": 1446.2
   },
   {
    "n": 10,
    "from_each_cell": 16873.3,
    "repeat_passes": 10556.6,
    "by_height": 4499,
    "from_coasts": 2522.7,
    "queue": 2334.4,
    "recursive": 2408
   },
   {
    "n": 30,
    "from_each_cell": 164021.2,
    "repeat_passes": 101466.6,
    "by_height": 35859.4,
    "from_coasts": 7029.8,
    "queue": 6853.2,
    "recursive": 7280
   },
   {
    "n": 100,
    "from_each_cell": 1827684.4,
    "repeat_passes": 1320075,
    "by_height": 414515.7,
    "from_coasts": 30868.3,
    "queue": 29978.9,
    "recursive": 30944.9
   },
   {
    "n": 200,
    "from_each_cell": 7696480,
    "repeat_passes": 4487186.5,
    "by_height": 1778857.2,
    "from_coasts": 86695.2,
    "queue": 92359.3,
    "recursive": 90539.8
   }
  ],
  "steps": [
   {
    "n": 3,
    "from_each_cell": 922,
    "repeat_passes": 1066.8,
    "by_height": 871.5,
    "from_coasts": 884.9,
    "queue": 831.6,
    "recursive": 842.1
   },
   {
    "n": 5,
    "from_each_cell": 4297.2,
    "repeat_passes": 3224,
    "by_height": 1844.1,
    "from_coasts": 1692.8,
    "queue": 1648.5,
    "recursive": 1854.5
   },
   {
    "n": 10,
    "from_each_cell": 24019.3,
    "repeat_passes": 11742.9,
    "by_height": 4979.2,
    "from_coasts": 3054.7,
    "queue": 2893.2,
    "recursive": 3105.9
   },
   {
    "n": 30,
    "from_each_cell": 250328.3,
    "repeat_passes": 122810.6,
    "by_height": 40579.9,
    "from_coasts": 8712.3,
    "queue": 8391.1,
    "recursive": 9026.7
   },
   {
    "n": 100,
    "from_each_cell": 2975288,
    "repeat_passes": 1534155.8,
    "by_height": 437305.9,
    "from_coasts": 35621.1,
    "queue": 34972.9,
    "recursive": 36308.2
   },
   {
    "n": 200,
    "from_each_cell": 11606561.5,
    "repeat_passes": 7091335,
    "by_height": 1813374.8,
    "from_coasts": 102590.4,
    "queue": 97069.2,
    "recursive": 100940.9
   }
  ],
  "flat": [
   {
    "n": 3,
    "from_each_cell": 1207.1,
    "repeat_passes": 1074,
    "by_height": 1119.3,
    "from_coasts": 1111.7,
    "queue": 976.1,
    "recursive": 1012.5
   },
   {
    "n": 5,
    "from_each_cell": 4986.2,
    "repeat_passes": 2301.7,
    "by_height": 2695.7,
    "from_coasts": 2096.7,
    "queue": 2092,
    "recursive": 2174.5
   },
   {
    "n": 10,
    "from_each_cell": 35722.3,
    "repeat_passes": 7905.7,
    "by_height": 6640.2,
    "from_coasts": 6721.7,
    "queue": 6757,
    "recursive": 7791.7
   },
   {
    "n": 30,
    "from_each_cell": 998915.6,
    "repeat_passes": 82720.6,
    "by_height": 68036,
    "from_coasts": 69453.7,
    "queue": 72175.1,
    "recursive": 82030
   },
   {
    "n": 100,
    "from_each_cell": 35939519.8,
    "repeat_passes": 985251.4,
    "by_height": 953691.6,
    "from_coasts": 837691.1,
    "queue": 869844.4,
    "recursive": 1064245
   },
   {
    "n": 200,
    "from_each_cell": 290488638,
    "repeat_passes": 4732282,
    "by_height": 4164151,
    "from_coasts": 4140476.5,
    "queue": 4365284.5,
    "recursive": 5502803
   }
  ],
  "winding": [
   {
    "n": 3,
    "from_each_cell": 822.8,
    "repeat_passes": 733.3,
    "by_height": 739.5,
    "from_coasts": 638.9,
    "queue": 676.1,
    "recursive": 698.9
   },
   {
    "n": 5,
    "from_each_cell": 5018.4,
    "repeat_passes": 2225.8,
    "by_height": 1982.6,
    "from_coasts": 1554.1,
    "queue": 1670.9,
    "recursive": 1693.5
   },
   {
    "n": 10,
    "from_each_cell": 77448.5,
    "repeat_passes": 8000.2,
    "by_height": 5815,
    "from_coasts": 4682.6,
    "queue": 5013.5,
    "recursive": 5155.5
   },
   {
    "n": 30,
    "from_each_cell": 6940885.6,
    "repeat_passes": 162702,
    "by_height": 54025.5,
    "from_coasts": 42205.3,
    "queue": 44397.7,
    "recursive": 44905.7
   },
   {
    "n": 100,
    "from_each_cell": 886186263,
    "repeat_passes": 5005781.4,
    "by_height": 664828.4,
    "from_coasts": 439703.7,
    "queue": 474590,
    "recursive": 527799.4
   },
   {
    "n": 200,
    "from_each_cell": null,
    "repeat_passes": 39265351.5,
    "by_height": 2961229.5,
    "from_coasts": 2144685.2,
    "queue": 2278110.2,
    "recursive": 2257019.5
   }
  ],
  "bowl": [
   {
    "n": 3,
    "from_each_cell": 986.4,
    "repeat_passes": 920.4,
    "by_height": 909.9,
    "from_coasts": 823.7,
    "queue": 883.2,
    "recursive": 856.1
   },
   {
    "n": 5,
    "from_each_cell": 5493.7,
    "repeat_passes": 1835.6,
    "by_height": 1771.3,
    "from_coasts": 1355.7,
    "queue": 1429.1,
    "recursive": 1593.6
   },
   {
    "n": 10,
    "from_each_cell": 129916.9,
    "repeat_passes": 5062.8,
    "by_height": 4556.5,
    "from_coasts": 2795,
    "queue": 2894.1,
    "recursive": 3161.8
   },
   {
    "n": 30,
    "from_each_cell": 14776299.3,
    "repeat_passes": 35375.6,
    "by_height": 31853,
    "from_coasts": 11725.8,
    "queue": 12405.1,
    "recursive": 13001.7
   },
   {
    "n": 100,
    "from_each_cell": 2040154499,
    "repeat_passes": 330500.7,
    "by_height": 312478.9,
    "from_coasts": 48427.6,
    "queue": 48752.8,
    "recursive": 53681.8
   },
   {
    "n": 200,
    "from_each_cell": null,
    "repeat_passes": 1260503.5,
    "by_height": 1451754,
    "from_coasts": 130439.6,
    "queue": 131068.1,
    "recursive": 147347.6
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
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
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
     "Repeated passes",
     "ponavljanje-prolaza.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "chain",
     "chain.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "fill",
     "fill.html"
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
