// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "astar": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Mesto na mapi: red i kolona.\npub type Cell = (usize, usize);\n/// Najmanja cena i broj završenih polja, ili None ako puta nema.\npub type Found = Option<(u32, usize)>;\n\n/// `map[r][c]` je cena ulaska na polje, a 0 je zid.\npub fn cheapest(map: &[Vec<u32>], start: Cell, goal: Cell) -> Found {\n    let cols = map[0].len();\n    // Najmanje što preostaje: toliko koraka, a svaki košta bar 1.\n    let guess = |(r, c): Cell| {\n        let steps = r.abs_diff(goal.0) + c.abs_diff(goal.1);\n        steps as u32\n    };\n    let mut cost = vec![None; map.len() * cols];\n    let mut done = vec![false; map.len() * cols];\n    let mut finished = 0;\n    cost[start.0 * cols + start.1] = Some(0);\n    // Prvo zbir f = g + h. Kad je zbir isti, h na drugom mestu daje\n    // prednost polju koje je bliže cilju.\n    let h = guess(start);\n    let mut heap = BinaryHeap::from([Reverse((h, h, start))]);\n    while let Some(Reverse((f, h, at))) = heap.pop() {\n        let (r, c) = at;\n        // Zastareo unos: polje je već završeno jeftinijim putem.\n        if done[r * cols + c] {\n            continue;\n        }\n        done[r * cols + c] = true;\n        finished += 1;\n        // Kod cilja je h nula, pa je zbir baš cena puta.\n        if at == goal {\n            return Some((f, finished));\n        }\n        // Plaćeno do ovog polja se dobija iz zbira.\n        let g = f - h;\n        for next in [\n            (r.wrapping_sub(1), c),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r, c + 1),\n        ] {\n            let price = map.get(next.0).and_then(|row| row.get(next.1));\n            let Some(&price) = price.filter(|&&p| p > 0) else {\n                continue;\n            };\n            let known = &mut cost[next.0 * cols + next.1];\n            // Poredi se samo plaćeno: h istog polja je uvek isti.\n            if known.is_none_or(|old| g + price < old) {\n                *known = Some(g + price);\n                let h = guess(next);\n                heap.push(Reverse((g + price + h, h, next)));\n            }\n        }\n    }\n    None\n}\n",
  "dijkstra": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Mesto na mapi: red i kolona.\npub type Cell = (usize, usize);\n/// Najmanja cena i broj završenih polja, ili None ako puta nema.\npub type Found = Option<(u32, usize)>;\n\n/// `map[r][c]` je cena ulaska na polje, a 0 je zid.\npub fn cheapest(map: &[Vec<u32>], start: Cell, goal: Cell) -> Found {\n    let cols = map[0].len();\n    let mut cost = vec![None; map.len() * cols];\n    let mut done = vec![false; map.len() * cols];\n    let mut finished = 0;\n    // Sledeće je polje do kog se dosad stiglo najjeftinije.\n    let mut heap = BinaryHeap::from([Reverse((0, start))]);\n    cost[start.0 * cols + start.1] = Some(0);\n    while let Some(Reverse((g, at))) = heap.pop() {\n        let (r, c) = at;\n        // Zastareo unos: polje je već završeno jeftinijim putem.\n        if done[r * cols + c] {\n            continue;\n        }\n        done[r * cols + c] = true;\n        finished += 1;\n        // Gde je cilj, pita se tek ovde, kad je već na redu.\n        if at == goal {\n            return Some((g, finished));\n        }\n        // Iznad prvog reda wrapping_sub daje ogroman broj, a njega get\n        // odbije, pa ivica mape ne traži posebnu proveru.\n        for next in [\n            (r.wrapping_sub(1), c),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r, c + 1),\n        ] {\n            let price = map.get(next.0).and_then(|row| row.get(next.1));\n            let Some(&price) = price.filter(|&&p| p > 0) else {\n                continue;\n            };\n            let known = &mut cost[next.0 * cols + next.1];\n            if known.is_none_or(|old| g + price < old) {\n                *known = Some(g + price);\n                heap.push(Reverse((g + price, next)));\n            }\n        }\n    }\n    None\n}\n",
  "greedy": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Mesto na mapi: red i kolona.\npub type Cell = (usize, usize);\n/// Cena nađenog puta i broj završenih polja, ili None ako puta nema.\npub type Found = Option<(u32, usize)>;\n\n/// `map[r][c]` je cena ulaska na polje, a 0 je zid.\npub fn cheapest(map: &[Vec<u32>], start: Cell, goal: Cell) -> Found {\n    let cols = map[0].len();\n    // Koliko koraka deli polje od cilja kad zidova ne bi bilo.\n    let guess = |(r, c): Cell| r.abs_diff(goal.0) + c.abs_diff(goal.1);\n    let mut seen = vec![false; map.len() * cols];\n    let mut finished = 0;\n    // U gomili je napred samo procena. Cena se nosi uz polje, ali ne\n    // odlučuje ko je sledeći.\n    let mut heap = BinaryHeap::from([Reverse((guess(start), start, 0))]);\n    seen[start.0 * cols + start.1] = true;\n    while let Some(Reverse((_, at, g))) = heap.pop() {\n        finished += 1;\n        if at == goal {\n            return Some((g, finished));\n        }\n        let (r, c) = at;\n        for next in [\n            (r.wrapping_sub(1), c),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r, c + 1),\n        ] {\n            let price = map.get(next.0).and_then(|row| row.get(next.1));\n            let Some(&price) = price.filter(|&&p| p > 0) else {\n                continue;\n            };\n            // Prvi nađen put do polja ostaje, i kad postoji jeftiniji.\n            if !seen[next.0 * cols + next.1] {\n                seen[next.0 * cols + next.1] = true;\n                heap.push(Reverse((guess(next), next, g + price)));\n            }\n        }\n    }\n    None\n}\n"
 },
 "bench": {
  "otvoreno": [
   {
    "n": 100,
    "dijkstra": 1329.7,
    "dijkstra_polja": 35,
    "dijkstra_cena": 8.2,
    "greedy": 572.6,
    "greedy_polja": 9,
    "greedy_cena": 8.2,
    "astar": 647.8,
    "astar_polja": 9,
    "astar_cena": 8.2
   },
   {
    "n": 900,
    "dijkstra": 30926.7,
    "dijkstra_polja": 506,
    "dijkstra_cena": 27.9,
    "greedy": 2084.2,
    "greedy_polja": 34,
    "greedy_cena": 30.1,
    "astar": 5489.5,
    "astar_polja": 59,
    "astar_cena": 27.9
   },
   {
    "n": 10000,
    "dijkstra": 372735.4,
    "dijkstra_polja": 5330,
    "dijkstra_cena": 89.4,
    "greedy": 10874.9,
    "greedy_polja": 117,
    "greedy_cena": 102.8,
    "astar": 49260.5,
    "astar_polja": 403,
    "astar_cena": 89.4
   },
   {
    "n": 90000,
    "dijkstra": 3477795.5,
    "dijkstra_polja": 46010,
    "dijkstra_cena": 277.8,
    "greedy": 33783.5,
    "greedy_polja": 335,
    "greedy_cena": 308.5,
    "astar": 430218.5,
    "astar_polja": 3141,
    "astar_cena": 277.8
   },
   {
    "n": 1000000,
    "dijkstra": 53237557.5,
    "dijkstra_polja": 521119,
    "dijkstra_cena": 865.2,
    "greedy": 165814.6,
    "greedy_polja": 1123,
    "greedy_cena": 1008.5,
    "astar": 4140055.8,
    "astar_polja": 25452,
    "astar_cena": 865.2
   }
  ],
  "teren": [
   {
    "n": 100,
    "dijkstra": 1466.2,
    "dijkstra_polja": 41,
    "dijkstra_cena": 63.7,
    "greedy": 923,
    "greedy_polja": 19,
    "greedy_cena": 71.9,
    "astar": 1569.1,
    "astar_polja": 38,
    "astar_cena": 63.7
   },
   {
    "n": 900,
    "dijkstra": 34925.5,
    "dijkstra_polja": 491,
    "dijkstra_cena": 115.2,
    "greedy": 2029.1,
    "greedy_polja": 33,
    "greedy_cena": 151.2,
    "astar": 32209.4,
    "astar_polja": 391,
    "astar_cena": 115.2
   },
   {
    "n": 10000,
    "dijkstra": 479628.7,
    "dijkstra_polja": 6001,
    "dijkstra_cena": 378,
    "greedy": 10625.5,
    "greedy_polja": 119,
    "greedy_cena": 538.2,
    "astar": 445462.8,
    "astar_polja": 4867,
    "astar_cena": 378
   },
   {
    "n": 90000,
    "dijkstra": 3924373.3,
    "dijkstra_polja": 42517,
    "dijkstra_cena": 839.2,
    "greedy": 30417.3,
    "greedy_polja": 301,
    "greedy_cena": 1282.8,
    "astar": 3212982.2,
    "astar_polja": 31156,
    "astar_cena": 839.2
   },
   {
    "n": 1000000,
    "dijkstra": 71354722.5,
    "dijkstra_polja": 509207,
    "dijkstra_cena": 3397.3,
    "greedy": 198221.6,
    "greedy_polja": 1154,
    "greedy_cena": 5214.5,
    "astar": 61485369.5,
    "astar_polja": 395443,
    "astar_cena": 3397.3
   }
  ],
  "lavirint": [
   {
    "n": 100,
    "dijkstra": 1132,
    "dijkstra_polja": 31,
    "dijkstra_cena": 16.1,
    "greedy": 864.4,
    "greedy_polja": 23,
    "greedy_cena": 16.1,
    "astar": 1003.3,
    "astar_polja": 24,
    "astar_cena": 16.1
   },
   {
    "n": 900,
    "dijkstra": 9591.2,
    "dijkstra_polja": 236,
    "dijkstra_cena": 112.2,
    "greedy": 5837.4,
    "greedy_polja": 158,
    "greedy_cena": 112.2,
    "astar": 9138.7,
    "astar_polja": 206,
    "astar_cena": 112.2
   },
   {
    "n": 10000,
    "dijkstra": 133514.6,
    "dijkstra_polja": 2484,
    "dijkstra_cena": 714.6,
    "greedy": 67312.2,
    "greedy_polja": 1388,
    "greedy_cena": 714.6,
    "astar": 129035.2,
    "astar_polja": 2206,
    "astar_cena": 714.6
   },
   {
    "n": 90000,
    "dijkstra": 1745421.7,
    "dijkstra_polja": 29398,
    "dijkstra_cena": 6491.2,
    "greedy": 1051216.3,
    "greedy_polja": 19390,
    "greedy_cena": 6491.2,
    "astar": 1765965.7,
    "astar_polja": 28340,
    "astar_cena": 6491.2
   },
   {
    "n": 1000000,
    "dijkstra": 22719244.5,
    "dijkstra_polja": 293352,
    "dijkstra_cena": 40579.7,
    "greedy": 11423314.3,
    "greedy_polja": 186420,
    "greedy_cena": 40579.7,
    "astar": 22974722.8,
    "astar_polja": 291198,
    "astar_cena": 40579.7
   }
  ],
  "nema": [
   {
    "n": 100,
    "dijkstra": 3811,
    "greedy": 3709.5,
    "astar": 4930.7
   },
   {
    "n": 900,
    "dijkstra": 51201.5,
    "greedy": 62850.8,
    "astar": 71263.5
   },
   {
    "n": 10000,
    "dijkstra": 647352.9,
    "greedy": 782537.2,
    "astar": 864614.1
   },
   {
    "n": 90000,
    "dijkstra": 6370222,
    "greedy": 8042337.3,
    "astar": 8699546.2
   },
   {
    "n": 1000000,
    "dijkstra": 93484815.7,
    "greedy": 91285110.5,
    "astar": 101728321
   }
  ]
 },
 "concepts": []
};
