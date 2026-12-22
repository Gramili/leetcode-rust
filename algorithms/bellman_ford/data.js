// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "passes": "/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.\npub type Edge = (usize, usize, i64);\n/// Za svaki čvor najmanja cena i prethodnik na najjeftinijem putu.\npub type Paths = (Vec<Option<i64>>, Vec<Option<usize>>);\n/// Čvorovi negativnog kruga, redom kojim se obilazi.\npub type Cycle = Vec<usize>;\n/// Cene i putevi, ili krug do kog se stiže iz starta.\npub type Answer = Result<Paths, Cycle>;\n\npub fn shortest(n: usize, edges: &[Edge], start: usize) -> Answer {\n    // None znači „do ovog čvora još ne znamo nijedan put“.\n    let mut dist = vec![None::<i64>; n];\n    let mut prev = vec![None; n];\n    dist[start] = Some(0);\n    let mut changed = None;\n    // Za tačne cene je dovoljno n - 1 prolaza; n-ti samo traži krug.\n    for _ in 0..n {\n        changed = None;\n        for &(u, v, w) in edges {\n            // Iz nedostignutog čvora se ništa ne popravlja.\n            let Some(d) = dist[u] else {\n                continue;\n            };\n            // Da li je do v jeftinije preko u nego kako smo dosad znali?\n            if dist[v].is_none_or(|old| d + w < old) {\n                dist[v] = Some(d + w);\n                prev[v] = Some(u);\n                changed = Some(v);\n            }\n        }\n        // Prolaz bez promene: ni sledeći ne bi ništa promenio.\n        if changed.is_none() {\n            break;\n        }\n    }\n    let Some(mut v) = changed else {\n        return Ok((dist, prev));\n    };\n    // Popravka u n-tom prolazu: krug postoji, ali v može da bude iza njega.\n    // Posle n koraka unazad sigurno smo na krugu.\n    for _ in 0..n {\n        v = prev[v].unwrap_or(v);\n    }\n    // Još jednom ukrug, do istog čvora.\n    let mut cycle = vec![v];\n    let mut u = prev[v].unwrap_or(v);\n    while u != v {\n        cycle.push(u);\n        u = prev[u].unwrap_or(v);\n    }\n    // Skupljali smo unazad, a krug se čita u smeru ivica.\n    cycle.reverse();\n    Err(cycle)\n}\n",
  "queue": "/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.\npub type Edge = (usize, usize, i64);\n/// Za svaki čvor najmanja cena i prethodnik na najjeftinijem putu.\npub type Paths = (Vec<Option<i64>>, Vec<Option<usize>>);\n/// Čvorovi negativnog kruga, redom kojim se obilazi.\npub type Cycle = Vec<usize>;\n/// Cene i putevi, ili krug do kog se stiže iz starta.\npub type Answer = Result<Paths, Cycle>;\n\npub fn shortest(n: usize, edges: &[Edge], start: usize) -> Answer {\n    // Za svaki čvor spisak (kuda, cena), da ne tražimo njegove ivice.\n    let mut near = vec![Vec::new(); n];\n    for &(u, v, w) in edges {\n        near[u].push((v, w));\n    }\n    let mut dist = vec![None::<i64>; n];\n    let mut prev = vec![None; n];\n    dist[start] = Some(0);\n    // Talas su čvorovi promenjeni u prethodnom talasu.\n    let mut wave = vec![start];\n    let mut waiting = vec![false; n];\n    waiting[start] = true;\n    for _ in 0..n {\n        let mut next = Vec::new();\n        for &u in &wave {\n            // Od sada nova promena čvora u traži da se on ponovo čeka.\n            waiting[u] = false;\n            let Some(d) = dist[u] else {\n                continue;\n            };\n            for &(v, w) in &near[u] {\n                if dist[v].is_none_or(|old| d + w < old) {\n                    dist[v] = Some(d + w);\n                    prev[v] = Some(u);\n                    // Ako v već čeka, uzeće novu cenu kad dođe na red.\n                    if !waiting[v] {\n                        waiting[v] = true;\n                        next.push(v);\n                    }\n                }\n            }\n        }\n        // Niko se nije promenio, pa su sve cene konačne.\n        if next.is_empty() {\n            return Ok((dist, prev));\n        }\n        wave = next;\n    }\n    // Posle n talasa neko još čeka: krug postoji. Od bilo kog čvora iz\n    // talasa, n koraka unazad sigurno dovodi na krug.\n    let mut v = wave[0];\n    for _ in 0..n {\n        v = prev[v].unwrap_or(v);\n    }\n    let mut cycle = vec![v];\n    let mut u = prev[v].unwrap_or(v);\n    while u != v {\n        cycle.push(u);\n        u = prev[u].unwrap_or(v);\n    }\n    // Skupljali smo unazad, a krug se čita u smeru ivica.\n    cycle.reverse();\n    Err(cycle)\n}\n",
  "table": "/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.\npub type Edge = (usize, usize, i64);\n/// Za svaki čvor najmanja cena i prethodnik na najjeftinijem putu.\npub type Paths = (Vec<Option<i64>>, Vec<Option<usize>>);\n/// Čvorovi negativnog kruga, redom kojim se obilazi.\npub type Cycle = Vec<usize>;\n/// Cene i putevi, ili krug do kog se stiže iz starta.\npub type Answer = Result<Paths, Cycle>;\n\npub fn shortest(n: usize, edges: &[Edge], start: usize) -> Answer {\n    // Polje je par (cena, prethodnik). Sa nula ivica se stiže samo do\n    // starta, a on je sam sebi prethodnik.\n    let mut rows = vec![vec![None::<(i64, usize)>; n]];\n    rows[0][start] = Some((0, start));\n    for k in 1..=n {\n        let old = &rows[k - 1];\n        // Put sa najviše k - 1 ivica je i put sa najviše k ivica.\n        let mut row = old.clone();\n        let mut changed = None;\n        for &(u, v, w) in edges {\n            // Čita se samo gornji red, pa put dobija tačno jednu ivicu.\n            let Some((d, _)) = old[u] else {\n                continue;\n            };\n            if row[v].is_none_or(|(best, _)| d + w < best) {\n                row[v] = Some((d + w, u));\n                changed = Some(v);\n            }\n        }\n        // Dva jednaka reda: i svi sledeći bi bili isti.\n        let Some(v) = changed else {\n            break;\n        };\n        rows.push(row);\n        if k == n {\n            return Err(cycle(&rows, v));\n        }\n    }\n    let end = &rows[rows.len() - 1];\n    let dist = end.iter().map(|cell| cell.map(|(d, _)| d)).collect();\n    let prev = (0..n)\n        .map(|v| end[v].map(|(_, u)| u).filter(|&u| u != v))\n        .collect();\n    return Ok((dist, prev));\n\n    /// Put od n ivica ima n + 1 čvor, pa se neki ponavlja: između dva\n    /// njegova pojavljivanja je negativan krug.\n    fn cycle(rows: &[Vec<Option<(i64, usize)>>], mut v: usize) -> Cycle {\n        let mut walk = vec![v];\n        let mut seen_at = vec![None; rows[0].len()];\n        seen_at[v] = Some(0);\n        // Od poslednjeg reda naviše, po jedna ivica za svaki red.\n        for row in rows.iter().rev() {\n            let Some((_, u)) = row[v] else {\n                break;\n            };\n            if let Some(first) = seen_at[u] {\n                // Hodali smo unazad, pa se redosled na kraju okreće.\n                let mut found = walk.split_off(first);\n                found.reverse();\n                return found;\n            }\n            seen_at[u] = Some(walk.len());\n            walk.push(u);\n            v = u;\n        }\n        walk\n    }\n}\n"
 },
 "bench": {
  "redak": [
   {
    "n": 10,
    "table": 666.7,
    "passes": 376.8,
    "queue": 999.4
   },
   {
    "n": 30,
    "table": 2055.7,
    "passes": 1174.5,
    "queue": 3307.4
   },
   {
    "n": 100,
    "table": 9862.7,
    "passes": 5481,
    "queue": 15130.3
   },
   {
    "n": 300,
    "table": 44119.8,
    "passes": 25994.8,
    "queue": 47292.8
   },
   {
    "n": 1000,
    "table": 258811.5,
    "passes": 105287.7,
    "queue": 158554.9
   },
   {
    "n": 3000,
    "table": 1031409.5,
    "passes": 378591.2,
    "queue": 530405.6
   }
  ],
  "los": [
   {
    "n": 10,
    "table": 1287,
    "passes": 645.7,
    "queue": 1086.2,
    "dijkstra": 1161.8
   },
   {
    "n": 30,
    "table": 8027.7,
    "passes": 5368,
    "queue": 4052.1,
    "dijkstra": 3447.5
   },
   {
    "n": 100,
    "table": 76168,
    "passes": 63625.3,
    "queue": 30595,
    "dijkstra": 18714.1
   },
   {
    "n": 300,
    "table": 1160120.8,
    "passes": 515586.9,
    "queue": 105309.5,
    "dijkstra": 61349.3
   },
   {
    "n": 1000,
    "table": 20308437,
    "passes": 5712948.5,
    "queue": 417778.9,
    "dijkstra": 226511.5
   },
   {
    "n": 3000,
    "table": null,
    "passes": 54620207,
    "queue": 1579593.2,
    "dijkstra": 732952.9
   }
  ],
  "dobar": [
   {
    "n": 10,
    "table": 1267.1,
    "passes": 247,
    "queue": 1087.6,
    "dijkstra": 1085.4
   },
   {
    "n": 30,
    "table": 7924.1,
    "passes": 502.8,
    "queue": 4167,
    "dijkstra": 3375.6
   },
   {
    "n": 100,
    "table": 74618.5,
    "passes": 1473,
    "queue": 22779.3,
    "dijkstra": 17853.1
   },
   {
    "n": 300,
    "table": 615738.8,
    "passes": 5118.5,
    "queue": 96492.5,
    "dijkstra": 62476.5
   },
   {
    "n": 1000,
    "table": 18163995,
    "passes": 20084.5,
    "queue": 372473.8,
    "dijkstra": 227003.7
   },
   {
    "n": 3000,
    "table": null,
    "passes": 68436.8,
    "queue": 1271101.9,
    "dijkstra": 742289.4
   }
  ],
  "talasi": [
   {
    "n": 10,
    "table": 1409.9,
    "passes": 548.7,
    "queue": 1526.5,
    "dijkstra": 1439.9
   },
   {
    "n": 30,
    "table": 13012.2,
    "passes": 5152.2,
    "queue": 9696.3,
    "dijkstra": 3972.4
   },
   {
    "n": 100,
    "table": 129338.7,
    "passes": 62417.1,
    "queue": 93353.6,
    "dijkstra": 17211.9
   },
   {
    "n": 300,
    "table": 1058943.1,
    "passes": 530065.1,
    "queue": 642464.8,
    "dijkstra": 50400
   },
   {
    "n": 1000,
    "table": 24051189,
    "passes": 5740918.5,
    "queue": 6703913,
    "dijkstra": 171222.8
   },
   {
    "n": 3000,
    "table": null,
    "passes": 61025249,
    "queue": 70675587,
    "dijkstra": 531160.8
   }
  ],
  "merilo": [
   {
    "n": 10,
    "table": 556.8,
    "passes": 353.7,
    "queue": 1022.7,
    "dijkstra": 1173.6
   },
   {
    "n": 30,
    "table": 1917.5,
    "passes": 1239.3,
    "queue": 2981.7,
    "dijkstra": 3539.3
   },
   {
    "n": 100,
    "table": 10125.5,
    "passes": 5056.3,
    "queue": 16145,
    "dijkstra": 18735.1
   },
   {
    "n": 300,
    "table": 39843.9,
    "passes": 24306.2,
    "queue": 47599.4,
    "dijkstra": 63019.7
   },
   {
    "n": 1000,
    "table": 166657.2,
    "passes": 99872,
    "queue": 155569.3,
    "dijkstra": 220527.3
   },
   {
    "n": 3000,
    "table": 1029266.3,
    "passes": 396295.1,
    "queue": 527149.4,
    "dijkstra": 737413.9
   }
  ]
 },
 "concepts": []
};
