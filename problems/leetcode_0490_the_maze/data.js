// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "marked_rolls": "pub fn has_path(maze: Vec<Vec<i32>>, start: Vec<i32>, destination: Vec<i32>) -> bool {\n    // Bitovi 0 do 3 su smerovi u kojima je preko polja već prešla.\n    const WALL: u8 = 1 << 4;\n    const STOPPED: u8 = 1 << 5;\n    // Tabela u jednom nizu, uokvirena zidom; po polju jedan bajt.\n    let width = maze[0].len() + 1;\n    let mut marks = vec![WALL; (maze.len() + 2) * width];\n    for (r, row) in maze.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            marks[(r + 1) * width + c + 1] = if cell == 1 { WALL } else { 0 };\n        }\n    }\n    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;\n    let (start, goal) = (place(&start), place(&destination));\n    let steps = [-(width as isize), 1, width as isize, -1];\n    marks[start] = STOPPED;\n    let mut stack = vec![start];\n    while let Some(from) = stack.pop() {\n        for (way, step) in steps.into_iter().enumerate() {\n            let mut at = from;\n            // Dalje se ide dok polje nema oznaku ovog smera.\n            while marks[at] & (1 << way) == 0 {\n                marks[at] |= 1 << way;\n                let next = at.wrapping_add_signed(step);\n                if marks[next] & WALL != 0 {\n                    // Zid: ovde se staje. Cilj se proverava samo tu.\n                    if at == goal {\n                        return true;\n                    }\n                    if marks[at] & STOPPED == 0 {\n                        marks[at] |= STOPPED;\n                        stack.push(at);\n                    }\n                    break;\n                }\n                at = next;\n            }\n        }\n    }\n    false\n}\n",
  "ready_stops": "pub struct Stops {\n    width: usize,\n    // Za svako polje četiri mesta zaustavljanja: gore, levo, desno, dole.\n    stops: Vec<[u32; 4]>,\n}\n\nimpl Stops {\n    pub fn new(maze: &[Vec<i32>]) -> Self {\n        let width = maze[0].len() + 1;\n        // Okvir od nula; nula je polje okvira, dakle „tu je zid“.\n        let mut stops = vec![[0; 4]; (maze.len() + 2) * width];\n        // Odozgo nadole: gornji i levi sused su već gotovi.\n        for (r, row) in maze.iter().enumerate() {\n            for (c, _) in row.iter().enumerate().filter(|(_, cell)| **cell == 0) {\n                let at = (r + 1) * width + c + 1;\n                // Ako je sused zid, staje se ovde. Inače tamo gde i on.\n                let stop = |near: u32| if near == 0 { at as u32 } else { near };\n                let (up, left) = (stop(stops[at - width][0]), stop(stops[at - 1][1]));\n                stops[at][0] = up;\n                stops[at][1] = left;\n            }\n        }\n        // Odozdo nagore isto to za desno i dole.\n        for (r, row) in maze.iter().enumerate().rev() {\n            for (c, _) in row.iter().enumerate().rev().filter(|(_, cell)| **cell == 0) {\n                let at = (r + 1) * width + c + 1;\n                let stop = |near: u32| if near == 0 { at as u32 } else { near };\n                let (right, down) = (stop(stops[at + 1][2]), stop(stops[at + width][3]));\n                stops[at][2] = right;\n                stops[at][3] = down;\n            }\n        }\n        Stops { width, stops }\n    }\n\n    /// Jedno pitanje nad pripremljenom tabelom.\n    pub fn has_path(&self, start: &[i32], destination: &[i32]) -> bool {\n        let place = |p: &[i32]| (p[0] as usize + 1) * self.width + p[1] as usize + 1;\n        let (start, goal) = (place(start), place(destination) as u32);\n        let mut seen = vec![false; self.stops.len()];\n        seen[start] = true;\n        let mut stack = vec![start];\n        while let Some(from) = stack.pop() {\n            // Kotrljanje je jedno čitanje, ma koliko dugačko bilo.\n            for at in self.stops[from] {\n                if at == goal {\n                    return true;\n                }\n                if !seen[at as usize] {\n                    seen[at as usize] = true;\n                    stack.push(at as usize);\n                }\n            }\n        }\n        false\n    }\n}\n\npub struct Solution;\n\nimpl Solution {\n    pub fn has_path(maze: Vec<Vec<i32>>, start: Vec<i32>, destination: Vec<i32>) -> bool {\n        Stops::new(&maze).has_path(&start, &destination)\n    }\n}\n",
  "stops_in_breadth": "pub fn has_path(maze: Vec<Vec<i32>>, start: Vec<i32>, destination: Vec<i32>) -> bool {\n    // Tabela u jednom nizu, uokvirena zidom.\n    let width = maze[0].len() + 1;\n    let mut wall = vec![true; (maze.len() + 2) * width];\n    for (r, row) in maze.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            wall[(r + 1) * width + c + 1] = cell == 1;\n        }\n    }\n    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;\n    let (start, goal) = (place(&start), place(&destination));\n    let mut seen = vec![false; wall.len()];\n    seen[start] = true;\n    // Red se ne prazni: head ide napred, a iza njega ostaju obrađena.\n    let mut queue = vec![start];\n    let mut head = 0;\n    while let Some(&from) = queue.get(head) {\n        head += 1;\n        for step in [-(width as isize), 1, width as isize, -1] {\n            let mut at = from;\n            while !wall[at.wrapping_add_signed(step)] {\n                at = at.wrapping_add_signed(step);\n            }\n            // Prvi dolazak je i najmanji broj kotrljanja.\n            if at == goal {\n                return true;\n            }\n            if !seen[at] {\n                seen[at] = true;\n                queue.push(at);\n            }\n        }\n    }\n    false\n}\n",
  "stops_in_depth": "pub fn has_path(maze: Vec<Vec<i32>>, start: Vec<i32>, destination: Vec<i32>) -> bool {\n    // Tabela u jednom nizu, uokvirena zidom. Kolona ispred reda služi i\n    // kao desna ivica reda iznad.\n    let width = maze[0].len() + 1;\n    let mut wall = vec![true; (maze.len() + 2) * width];\n    for (r, row) in maze.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            wall[(r + 1) * width + c + 1] = cell == 1;\n        }\n    }\n    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;\n    let (start, goal) = (place(&start), place(&destination));\n    // Polja na kojima je kuglica već stajala.\n    let mut seen = vec![false; wall.len()];\n    seen[start] = true;\n    let mut stack = vec![start];\n    while let Some(from) = stack.pop() {\n        for step in [-(width as isize), 1, width as isize, -1] {\n            let mut at = from;\n            // Kotrlja se dok je sledeće polje slobodno.\n            while !wall[at.wrapping_add_signed(step)] {\n                at = at.wrapping_add_signed(step);\n            }\n            // Cilj se proverava tek ovde: usput se ne može stati.\n            if at == goal {\n                return true;\n            }\n            if !seen[at] {\n                seen[at] = true;\n                stack.push(at);\n            }\n        }\n    }\n    false\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "stops_in_depth": 1168.4,
    "stops_in_breadth": 1349.9,
    "ready_stops": 1752.1,
    "marked_rolls": 999
   },
   {
    "n": 30,
    "stops_in_depth": 8052.3,
    "stops_in_breadth": 8963.4,
    "ready_stops": 11123,
    "marked_rolls": 6574.4
   },
   {
    "n": 100,
    "stops_in_depth": 77989.3,
    "stops_in_breadth": 81891.9,
    "ready_stops": 112434.9,
    "marked_rolls": 61717.3
   },
   {
    "n": 400,
    "stops_in_depth": 1584123,
    "stops_in_breadth": 1489815.8,
    "ready_stops": 2094646.4,
    "marked_rolls": 1219735.3
   }
  ],
  "open": [
   {
    "n": 10,
    "stops_in_depth": 1642.1,
    "stops_in_breadth": 1699.1,
    "ready_stops": 2231.5,
    "marked_rolls": 1590.9
   },
   {
    "n": 30,
    "stops_in_depth": 2490.4,
    "stops_in_breadth": 2568.9,
    "ready_stops": 7989.1,
    "marked_rolls": 2514.3
   },
   {
    "n": 100,
    "stops_in_depth": 7715.1,
    "stops_in_breadth": 7723.9,
    "ready_stops": 73140.6,
    "marked_rolls": 7930.4
   },
   {
    "n": 400,
    "stops_in_depth": 66705,
    "stops_in_breadth": 68663.4,
    "ready_stops": 1136940.1,
    "marked_rolls": 67092.6
   }
  ],
  "comb": [
   {
    "n": 10,
    "stops_in_depth": 1617.3,
    "stops_in_breadth": 1796.1,
    "ready_stops": 1933.5,
    "marked_rolls": 1582.8
   },
   {
    "n": 30,
    "stops_in_depth": 5317.9,
    "stops_in_breadth": 5618.7,
    "ready_stops": 7071.3,
    "marked_rolls": 4756.9
   },
   {
    "n": 100,
    "stops_in_depth": 91574.9,
    "stops_in_breadth": 85456.5,
    "ready_stops": 67657.5,
    "marked_rolls": 39871.5
   },
   {
    "n": 400,
    "stops_in_depth": 4006178,
    "stops_in_breadth": 3517187.2,
    "ready_stops": 1133418.4,
    "marked_rolls": 614318.8
   }
  ],
  "questions": [
   {
    "n": 10,
    "stops_in_depth": 88459.9,
    "stops_in_breadth": 110976.4,
    "ready_stops": 33311,
    "marked_rolls": 86087.7
   },
   {
    "n": 30,
    "stops_in_depth": 436396.7,
    "stops_in_breadth": 692471,
    "ready_stops": 149970.9,
    "marked_rolls": 475556.2
   },
   {
    "n": 100,
    "stops_in_depth": 8677735.5,
    "stops_in_breadth": 9478636.5,
    "ready_stops": 2094864.6,
    "marked_rolls": 6901166
   },
   {
    "n": 400,
    "stops_in_depth": 176600274,
    "stops_in_breadth": 152269189,
    "ready_stops": 49500712,
    "marked_rolls": 118016313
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
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "const",
     "const.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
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
