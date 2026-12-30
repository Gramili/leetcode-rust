// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "back_and_restore": "use std::collections::HashSet;\n\n/// Robot kakvog daje LeetCode; na početku gleda nagore.\npub trait Robot {\n    /// Korak napred. Ako je ispred prepreka, ostane i vrati false.\n    fn r#move(&mut self) -> bool;\n    fn turn_left(&mut self);\n    fn turn_right(&mut self);\n    fn clean(&mut self);\n}\n\npub struct Solution;\n\nimpl Solution {\n    pub fn clean_room(robot: &mut impl Robot) {\n        // Gore, desno, dole, levo: okret udesno je sledeći broj.\n        const STEP: [(i32, i32); 4] = [(-1, 0), (0, 1), (1, 0), (0, -1)];\n\n        /// Očisti sve novo do čega se stiže odavde, pa vrati robota u\n        /// ovo isto polje, okrenutog kao na početku poziva.\n        fn visit(\n            robot: &mut impl Robot,\n            seen: &mut HashSet<(i32, i32)>,\n            (r, c): (i32, i32),\n            facing: usize,\n        ) {\n            robot.clean();\n            seen.insert((r, c));\n            for turn in 0..4 {\n                let to = (facing + turn) % 4;\n                let next = (r + STEP[to].0, c + STEP[to].1);\n                // Prvo spisak, pa tek onda robot: && preskoči pokret.\n                if !seen.contains(&next) && robot.r#move() {\n                    visit(robot, seen, next, to);\n                    // Pola kruga, korak, pola kruga: isto polje i smer.\n                    robot.turn_right();\n                    robot.turn_right();\n                    robot.r#move();\n                    robot.turn_right();\n                    robot.turn_right();\n                }\n                // Četiri ovakva okreta su pun krug.\n                robot.turn_right();\n            }\n        }\n\n        // Pravi položaj nije poznat, pa je polazno polje (0, 0).\n        visit(robot, &mut HashSet::new(), (0, 0), 0);\n    }\n}\n",
  "fewer_turns": "use std::collections::HashMap;\n\n/// Robot kakvog daje LeetCode; na početku gleda nagore.\npub trait Robot {\n    /// Korak napred. Ako je ispred prepreka, ostane i vrati false.\n    fn r#move(&mut self) -> bool;\n    fn turn_left(&mut self);\n    fn turn_right(&mut self);\n    fn clean(&mut self);\n}\n\npub struct Solution;\n\nimpl Solution {\n    pub fn clean_room(robot: &mut impl Robot) {\n        const STEP: [(i32, i32); 4] = [(-1, 0), (0, 1), (1, 0), (0, -1)];\n        // Šta je na kom polju: true je očišćeno, false je prepreka.\n        let mut known = HashMap::from([((0, 0), true)]);\n        // Koracima kojim smerom se stiglo dovde; povratak ide unazad.\n        let mut path: Vec<usize> = Vec::new();\n        let (mut r, mut c, mut facing) = (0, 0, 0);\n        robot.clean();\n        loop {\n            // Pravo, desno, levo, nazad, računato od smera ulaska.\n            let entry = path.last().copied().unwrap_or(0);\n            let fresh = [0, 1, 3, 2]\n                .map(|turn| (entry + turn) % 4)\n                .into_iter()\n                .find(|&d| !known.contains_key(&(r + STEP[d].0, c + STEP[d].1)));\n            let to = match (fresh, path.last()) {\n                (Some(d), _) => d,\n                // Sve oko polja je poznato: nazad, suprotno od ulaska.\n                (None, Some(d)) => (d + 2) % 4,\n                (None, None) => return,\n            };\n            // Najkraći okret: 3 udesno je isto što i 1 ulevo.\n            match (to + 4 - facing) % 4 {\n                0 => {}\n                3 => robot.turn_left(),\n                times => (0..times).for_each(|_| robot.turn_right()),\n            }\n            facing = to;\n            let next = (r + STEP[to].0, c + STEP[to].1);\n            let moved = robot.r#move();\n            if moved {\n                (r, c) = next;\n            }\n            if fresh.is_none() {\n                path.pop();\n                continue;\n            }\n            known.insert(next, moved);\n            if moved {\n                robot.clean();\n                path.push(to);\n            }\n        }\n    }\n}\n",
  "shortest_return": "use std::collections::HashMap;\n\n/// Robot kakvog daje LeetCode; na početku gleda nagore.\npub trait Robot {\n    /// Korak napred. Ako je ispred prepreka, ostane i vrati false.\n    fn r#move(&mut self) -> bool;\n    fn turn_left(&mut self);\n    fn turn_right(&mut self);\n    fn clean(&mut self);\n}\n\npub struct Solution;\n\nimpl Solution {\n    pub fn clean_room(robot: &mut impl Robot) {\n        const STEP: [(i32, i32); 4] = [(-1, 0), (0, 1), (1, 0), (0, -1)];\n        const UNKNOWN: usize = usize::MAX;\n        const WALL: usize = usize::MAX - 1;\n\n        // Mapa koju robot crta: broj polja na svakom poznatom mestu.\n        let mut ids = HashMap::from([((0, 0), 0)]);\n        let mut place = vec![(0, 0)];\n        // Za svako polje šta je u kom smeru: broj polja, WALL, UNKNOWN.\n        let mut near = vec![[UNKNOWN; 4]];\n        // Polja po redu otkrivanja, sa smerom ulaska u njih.\n        let mut trail = vec![(0, 0)];\n        let (mut at, mut facing) = (0, 0);\n        // Za pretragu: iz kog stanja se stiglo, i u kojoj pretrazi.\n        // Stanje je jedan broj, 4 · polje + smer.\n        let mut from: Vec<(usize, u32)> = vec![(0, 0); 4];\n        let (mut round, mut queue, mut plan) = (0, Vec::new(), Vec::new());\n        robot.clean();\n        while let Some(&(cell, entry)) = trail.last() {\n            // Cilj je poslednje otkriveno polje oko kog još ima nepoznatog.\n            let Some(to) = [0, 1, 3, 2]\n                .map(|turn| (entry + turn) % 4)\n                .into_iter()\n                .find(|&d| near[cell][d] == UNKNOWN)\n            else {\n                trail.pop();\n                continue;\n            };\n            // Pretraga u širinu od cilja unazad, do sadašnjeg stanja.\n            // Zato se putanja posle čita pravo, od robota ka cilju.\n            let (here, goal) = (at * 4 + facing, cell * 4 + to);\n            round += 1;\n            from[goal] = (goal, round);\n            queue.clear();\n            queue.push(goal);\n            let mut head = 0;\n            while from[here].1 != round {\n                let state = queue[head];\n                head += 1;\n                let (spot, way) = (state / 4, state % 4);\n                let behind = near[spot][(way + 2) % 4];\n                let right = spot * 4 + (way + 1) % 4;\n                let left = spot * 4 + (way + 3) % 4;\n                let back = if behind < WALL {\n                    behind * 4 + way\n                } else {\n                    state\n                };\n                for before in [back, right, left] {\n                    if from[before].1 != round {\n                        from[before] = (state, round);\n                        queue.push(before);\n                    }\n                }\n            }\n            plan.clear();\n            let mut state = here;\n            while state != goal {\n                state = from[state].0;\n                plan.push(state);\n            }\n            for &state in &plan {\n                match (state % 4 + 4 - facing) % 4 {\n                    // Smer isti, dakle promenilo se polje.\n                    0 => _ = robot.r#move(),\n                    1 => robot.turn_right(),\n                    _ => robot.turn_left(),\n                }\n                (at, facing) = (state / 4, state % 4);\n            }\n            // Korak u nepoznato. Novo polje dobija sledeći broj.\n            let next = (place[at].0 + STEP[to].0, place[at].1 + STEP[to].1);\n            let moved = robot.r#move();\n            let id = if moved { place.len() } else { WALL };\n            ids.insert(next, id);\n            // Upiši ga svim poznatim susedima, i njih u njega.\n            let mut around = [UNKNOWN; 4];\n            for (d, step) in STEP.iter().enumerate() {\n                if let Some(&other) = ids.get(&(next.0 + step.0, next.1 + step.1)) {\n                    around[d] = other;\n                    if other < WALL {\n                        near[other][(d + 2) % 4] = id;\n                    }\n                }\n            }\n            if moved {\n                robot.clean();\n                at = id;\n                place.push(next);\n                near.push(around);\n                trail.push((id, to));\n                from.extend([(0, 0); 4]);\n            }\n        }\n    }\n}\n"
 },
 "bench": {
  "open": [
   {
    "n": 10,
    "cells": 50,
    "back_and_restore": 7582,
    "back_and_restore_moves": 128,
    "back_and_restore_turns": 396,
    "fewer_turns": 12136.8,
    "fewer_turns_moves": 128,
    "fewer_turns_turns": 74,
    "shortest_return": 17558.5,
    "shortest_return_moves": 111,
    "shortest_return_turns": 64
   },
   {
    "n": 20,
    "cells": 200,
    "back_and_restore": 28018.4,
    "back_and_restore_moves": 458,
    "back_and_restore_turns": 1596,
    "fewer_turns": 40048.5,
    "fewer_turns_moves": 458,
    "fewer_turns_turns": 178,
    "shortest_return": 53231.1,
    "shortest_return_moves": 332,
    "shortest_return_turns": 146
   },
   {
    "n": 60,
    "cells": 1800,
    "back_and_restore": 262583,
    "back_and_restore_moves": 3778,
    "back_and_restore_turns": 14396,
    "fewer_turns": 312215,
    "fewer_turns_moves": 3778,
    "fewer_turns_turns": 578,
    "shortest_return": 479443.5,
    "shortest_return_moves": 2222,
    "shortest_return_turns": 466
   },
   {
    "n": 200,
    "cells": 20000,
    "back_and_restore": 3022541.7,
    "back_and_restore_moves": 40598,
    "back_and_restore_turns": 159996,
    "fewer_turns": 3574777.8,
    "fewer_turns_moves": 40598,
    "fewer_turns_turns": 1978,
    "shortest_return": 7782216.3,
    "shortest_return_moves": 21437,
    "shortest_return_turns": 1586
   }
  ],
  "furniture": [
   {
    "n": 10,
    "cells": 43.625,
    "back_and_restore": 7557.8,
    "back_and_restore_moves": 131,
    "back_and_restore_turns": 345,
    "fewer_turns": 12821.4,
    "fewer_turns_moves": 118.5,
    "fewer_turns_turns": 75.25,
    "shortest_return": 22281.4,
    "shortest_return_moves": 106.25,
    "shortest_return_turns": 66
   },
   {
    "n": 20,
    "cells": 174.25,
    "back_and_restore": 30461.9,
    "back_and_restore_moves": 479,
    "back_and_restore_turns": 1390,
    "fewer_turns": 39670.8,
    "fewer_turns_moves": 424.25,
    "fewer_turns_turns": 228.875,
    "shortest_return": 70786.2,
    "shortest_return_moves": 365.875,
    "shortest_return_turns": 192.625
   },
   {
    "n": 60,
    "cells": 1537,
    "back_and_restore": 226024.3,
    "back_and_restore_moves": 4088.75,
    "back_and_restore_turns": 12292,
    "fewer_turns": 325084.2,
    "fewer_turns_moves": 3483.375,
    "fewer_turns_turns": 1645.25,
    "shortest_return": 725383.8,
    "shortest_return_moves": 2887.5,
    "shortest_return_turns": 1300.25
   },
   {
    "n": 200,
    "cells": 17009.25,
    "back_and_restore": 2738560,
    "back_and_restore_moves": 44552.25,
    "back_and_restore_turns": 136070,
    "fewer_turns": 3370836.8,
    "fewer_turns_moves": 37508.875,
    "fewer_turns_turns": 16708,
    "shortest_return": 11028599.8,
    "shortest_return_moves": 30290.75,
    "shortest_return_turns": 12698.75
   }
  ],
  "rooms": [
   {
    "n": 10,
    "cells": 45,
    "back_and_restore": 5885,
    "back_and_restore_moves": 116,
    "back_and_restore_turns": 356,
    "fewer_turns": 10523.1,
    "fewer_turns_moves": 116,
    "fewer_turns_turns": 57,
    "shortest_return": 15031.2,
    "shortest_return_moves": 102,
    "shortest_return_turns": 53
   },
   {
    "n": 20,
    "cells": 163,
    "back_and_restore": 22091.6,
    "back_and_restore_moves": 396,
    "back_and_restore_turns": 1300,
    "fewer_turns": 35232.2,
    "fewer_turns_moves": 386.125,
    "fewer_turns_turns": 167,
    "shortest_return": 54236.9,
    "shortest_return_moves": 307.625,
    "shortest_return_turns": 143.5
   },
   {
    "n": 60,
    "cells": 1485,
    "back_and_restore": 208282.6,
    "back_and_restore_moves": 3616,
    "back_and_restore_turns": 11876,
    "fewer_turns": 306044.9,
    "fewer_turns_moves": 3352.125,
    "fewer_turns_turns": 1266.5,
    "shortest_return": 531240.8,
    "shortest_return_moves": 2587.875,
    "shortest_return_turns": 1029.5
   },
   {
    "n": 200,
    "cells": 16570,
    "back_and_restore": 2583284.2,
    "back_and_restore_moves": 40338,
    "back_and_restore_turns": 132556,
    "fewer_turns": 3168106.4,
    "fewer_turns_moves": 36706.375,
    "fewer_turns_turns": 13056.25,
    "shortest_return": 8239058.1,
    "shortest_return_moves": 27730.875,
    "shortest_return_turns": 10337.25
   }
  ],
  "maze": [
   {
    "n": 10,
    "cells": 29,
    "back_and_restore": 4446.4,
    "back_and_restore_moves": 116,
    "back_and_restore_turns": 228,
    "fewer_turns": 9360.5,
    "fewer_turns_moves": 97.25,
    "fewer_turns_turns": 73,
    "shortest_return": 13932.6,
    "shortest_return_moves": 96.75,
    "shortest_return_turns": 72.5
   },
   {
    "n": 20,
    "cells": 99,
    "back_and_restore": 14409.8,
    "back_and_restore_moves": 396,
    "back_and_restore_turns": 788,
    "fewer_turns": 27628.5,
    "fewer_turns_moves": 318,
    "fewer_turns_turns": 230.875,
    "shortest_return": 44035.2,
    "shortest_return_moves": 317.625,
    "shortest_return_turns": 230.5
   },
   {
    "n": 60,
    "cells": 899,
    "back_and_restore": 149071.4,
    "back_and_restore_moves": 3596,
    "back_and_restore_turns": 7188,
    "fewer_turns": 271708.5,
    "fewer_turns_moves": 2760.75,
    "fewer_turns_turns": 1911,
    "shortest_return": 400803.1,
    "shortest_return_moves": 2760.25,
    "shortest_return_turns": 1910.5
   },
   {
    "n": 200,
    "cells": 9999,
    "back_and_restore": 1514307,
    "back_and_restore_moves": 39996,
    "back_and_restore_turns": 79988,
    "fewer_turns": 2778629.5,
    "fewer_turns_moves": 30192.125,
    "fewer_turns_turns": 20470.75,
    "shortest_return": 4365301.5,
    "shortest_return_moves": 30191.375,
    "shortest_return_turns": 20470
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
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Backtracking",
     "vracanje-unazad.html"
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
     "Recursion",
     "rekurzija.html"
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
     "Graph",
     "graf.html"
    ],
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "HashSet",
     "hashset.html"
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
     "const",
     "const.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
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
