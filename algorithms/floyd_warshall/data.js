// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "doubling": "/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.\npub type Edge = (usize, usize, i32);\n/// Dve matrice V × V u ravnom nizu, polje i→j je na mestu i * n + j:\n/// najmanja cena, i čvor u koji se iz i prvo ide.\npub type Paths = (Vec<i32>, Vec<u32>);\n\n/// Nema puta. Pola opsega, da zbir sa cenom ne prekorači tip.\npub const NO_PATH: i32 = i32::MAX / 2;\n\n/// Err je čvor iz kog se u njega vraća za manje od nule.\n/// Cena svakog puta mora da bude manja od 2^29 po veličini.\npub fn all_pairs(n: usize, edges: &[Edge]) -> Result<Paths, usize> {\n    let mut dist = vec![NO_PATH; n * n];\n    let mut next = vec![u32::MAX; n * n];\n    for v in 0..n {\n        dist[v * n + v] = 0;\n    }\n    for &(u, v, w) in edges {\n        // Negativna petlja je krug od jednog čvora.\n        if u == v && w < 0 {\n            return Err(v);\n        }\n        if w < dist[u * n + v] {\n            dist[u * n + v] = w;\n            next[u * n + v] = v as u32;\n        }\n    }\n    // Matrica sada zna sve puteve sa najviše jednom ivicom.\n    let mut reach = 1;\n    // Do n, a ne do n - 1: krug može da ima svih n ivica.\n    while reach < n {\n        let mut new = dist.clone();\n        let mut steps = next.clone();\n        for i in 0..n {\n            let row = &mut new[i * n..(i + 1) * n];\n            let hops = &mut steps[i * n..(i + 1) * n];\n            for k in 0..n {\n                // Obe polovine se čitaju iz stare matrice.\n                let first = dist[i * n + k];\n                if first == NO_PATH {\n                    continue;\n                }\n                let step = next[i * n + k];\n                let halves = &dist[k * n..(k + 1) * n];\n                let cells = row.iter_mut().zip(hops.iter_mut());\n                for ((d, s), &second) in cells.zip(halves) {\n                    let sum = match second {\n                        NO_PATH => NO_PATH,\n                        cost => first + cost,\n                    };\n                    *s = if sum < *d { step } else { *s };\n                    *d = sum.min(*d);\n                }\n            }\n        }\n        if let Some(v) = (0..n).find(|&v| new[v * n + v] < 0) {\n            return Err(v);\n        }\n        // Ni duplo duži putevi ne pomažu, pa neće ni oni posle.\n        if new == dist {\n            break;\n        }\n        dist = new;\n        next = steps;\n        reach *= 2;\n    }\n    Ok((dist, next))\n}\n",
  "floyd": "/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.\npub type Edge = (usize, usize, i32);\n/// Dve matrice V × V u ravnom nizu, polje i→j je na mestu i * n + j:\n/// najmanja cena, i čvor u koji se iz i prvo ide.\npub type Paths = (Vec<i32>, Vec<u32>);\n\n/// Nema puta. Pola opsega, da zbir sa cenom ne prekorači tip.\npub const NO_PATH: i32 = i32::MAX / 2;\n\n/// Err je čvor na negativnom krugu: tada najmanje cene ne postoje.\n/// Cena svakog puta mora da bude manja od 2^29 po veličini.\npub fn all_pairs(n: usize, edges: &[Edge]) -> Result<Paths, usize> {\n    let mut dist = vec![NO_PATH; n * n];\n    let mut next = vec![u32::MAX; n * n];\n    for v in 0..n {\n        // Stajanje u mestu ne košta ništa.\n        dist[v * n + v] = 0;\n    }\n    for &(u, v, w) in edges {\n        // Petlja vredi samo ako je negativna, a tada je već krug.\n        if u == v && w < 0 {\n            return Err(v);\n        }\n        // Od više ivica između istih čvorova ostaje najjeftinija.\n        if w < dist[u * n + v] {\n            dist[u * n + v] = w;\n            next[u * n + v] = v as u32;\n        }\n    }\n    let mut row_k = vec![0; n];\n    // Spoljna petlja je čvor koji se upravo dozvoljava, uvek.\n    for k in 0..n {\n        // Red k se u ovom koraku ne menja, pa je kopija uvek tačna.\n        row_k.copy_from_slice(&dist[k * n..(k + 1) * n]);\n        for i in 0..n {\n            let to_k = dist[i * n + k];\n            // Ne stiže se do k, pa ni preko njega.\n            if to_k == NO_PATH {\n                continue;\n            }\n            let step = next[i * n + k];\n            let row = &mut dist[i * n..(i + 1) * n];\n            let steps = &mut next[i * n..(i + 1) * n];\n            for ((d, s), &from_k) in row.iter_mut().zip(steps).zip(&row_k) {\n                // Iz k nema puta do j: ni zbir ne sme da liči na put.\n                let sum = match from_k {\n                    NO_PATH => NO_PATH,\n                    cost => to_k + cost,\n                };\n                // Oba upisa uvek, bez skoka: procesor tako obradi po\n                // nekoliko polja odjednom. Ka j se kreće isto kao ka k.\n                *s = if sum < *d { step } else { *s };\n                *d = sum.min(*d);\n            }\n            // Povratak u i jeftiniji od nule. Dalje bi cene samo tonule.\n            if dist[i * n + i] < 0 {\n                return Err(k);\n            }\n        }\n    }\n    Ok((dist, next))\n}\n\n/// Čvorovi na putu, od prvog do poslednjeg, ili None ako puta nema.\npub fn path(n: usize, p: &Paths, i: usize, j: usize) -> Option<Vec<usize>> {\n    let (dist, next) = p;\n    if dist[i * n + j] == NO_PATH {\n        return None;\n    }\n    let mut nodes = vec![i];\n    let mut at = i;\n    // Svaki čvor sam zna kuda se iz njega ide ka cilju.\n    while at != j {\n        at = next[at * n + j] as usize;\n        nodes.push(at);\n    }\n    Some(nodes)\n}\n",
  "johnson": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.\npub type Edge = (usize, usize, i32);\n/// Dve matrice V × V u ravnom nizu, polje i→j je na mestu i * n + j:\n/// najmanja cena, i čvor u koji se iz i prvo ide.\npub type Paths = (Vec<i32>, Vec<u32>);\n\n/// Nema puta. Pola opsega, kao i u ostalim rešenjima.\npub const NO_PATH: i32 = i32::MAX / 2;\n\n/// Err je čvor na negativnom krugu.\n/// Cena svakog puta mora da bude manja od 2^29 po veličini.\npub fn all_pairs(n: usize, edges: &[Edge]) -> Result<Paths, usize> {\n    let height = heights(n, edges)?;\n    // Ivice se pamte po čvoru u koji ulaze, jer se od cilja ide unazad.\n    let mut into = vec![Vec::new(); n];\n    for &(u, v, w) in edges {\n        // Za prave visine ovo nikad nije manje od nule.\n        into[v].push((u, w + height[u] - height[v]));\n    }\n    let mut dist = vec![NO_PATH; n * n];\n    let mut next = vec![u32::MAX; n * n];\n    let mut heap = BinaryHeap::new();\n    for goal in 0..n {\n        // Cene do cilja, po pomerenim ivicama.\n        let mut best = vec![NO_PATH; n];\n        best[goal] = 0;\n        heap.push(Reverse((0, goal)));\n        while let Some(Reverse((d, v))) = heap.pop() {\n            // Zastareo unos: čvor je već izašao sa manjom cenom.\n            if d > best[v] {\n                continue;\n            }\n            for &(u, c) in &into[v] {\n                if d + c < best[u] {\n                    best[u] = d + c;\n                    // Put iz u počinje baš ovom ivicom.\n                    next[u * n + goal] = v as u32;\n                    heap.push(Reverse((d + c, u)));\n                }\n            }\n        }\n        for (v, &d) in best.iter().enumerate() {\n            if d != NO_PATH {\n                // Visine se na putu ponište, ostaju samo krajevi.\n                dist[v * n + goal] = d - height[v] + height[goal];\n            }\n        }\n    }\n    return Ok((dist, next));\n\n    /// Bellman-Ford kao da iz pomoćnog čvora ivica cene nula vodi u svaki:\n    /// zato svi počinju od nule. Cene koje ostanu su visine.\n    fn heights(n: usize, edges: &[Edge]) -> Result<Vec<i32>, usize> {\n        let mut height = vec![0; n];\n        let mut prev: Vec<usize> = (0..n).collect();\n        let mut changed = None;\n        for _ in 0..n {\n            changed = None;\n            for &(u, v, w) in edges {\n                if height[u] + w < height[v] {\n                    height[v] = height[u] + w;\n                    prev[v] = u;\n                    changed = Some(v);\n                }\n            }\n            if changed.is_none() {\n                break;\n            }\n        }\n        let Some(mut v) = changed else {\n            return Ok(height);\n        };\n        // Promena i u n-tom prolazu: n koraka unazad dovodi na krug.\n        for _ in 0..n {\n            v = prev[v];\n        }\n        Err(v)\n    }\n}\n"
 },
 "bench": {
  "redak": [
   {
    "n": 10,
    "doubling": 4540.7,
    "floyd": 1493.7,
    "johnson": 4337.6,
    "bellman": 3079.1
   },
   {
    "n": 30,
    "doubling": 66181.2,
    "floyd": 17727.9,
    "johnson": 55186.9,
    "bellman": 37704.3
   },
   {
    "n": 100,
    "doubling": 1705301.1,
    "floyd": 449286.7,
    "johnson": 707457.6,
    "bellman": 491226.5
   },
   {
    "n": 200,
    "doubling": 12386864,
    "floyd": 3798481.8,
    "johnson": 3473421.5,
    "bellman": 2350376.2
   },
   {
    "n": 300,
    "doubling": 53580104,
    "floyd": 12674875,
    "johnson": 7782837,
    "bellman": 5359498
   },
   {
    "n": 1000,
    "doubling": null,
    "floyd": 499315925,
    "johnson": 103118412,
    "bellman": 72258383
   }
  ],
  "gust": [
   {
    "n": 10,
    "doubling": 4378.4,
    "floyd": 1601.7,
    "johnson": 10404.7,
    "bellman": 7397.9
   },
   {
    "n": 30,
    "doubling": 83785.3,
    "floyd": 24833.9,
    "johnson": 193983.4,
    "bellman": 226950.2
   },
   {
    "n": 100,
    "doubling": 3029113,
    "floyd": 621068.2,
    "johnson": 4371117.5,
    "bellman": 10259603
   },
   {
    "n": 200,
    "doubling": 24760179,
    "floyd": 5253519,
    "johnson": 27524293,
    "bellman": 85654405
   },
   {
    "n": 300,
    "doubling": 80601564,
    "floyd": 17532798,
    "johnson": 82798036,
    "bellman": 283042282
   },
   {
    "n": 1000,
    "doubling": null,
    "floyd": 661090608,
    "johnson": 2789072999,
    "bellman": null
   }
  ],
  "gustina": [
   {
    "n": 3,
    "floyd": 14702339,
    "johnson": 8991067,
    "bellman": 6304229.5
   },
   {
    "n": 6,
    "floyd": 14269204,
    "johnson": 11215963,
    "bellman": 9337184
   },
   {
    "n": 10,
    "floyd": 14886012,
    "johnson": 14494152,
    "bellman": 14924493
   },
   {
    "n": 20,
    "floyd": 15578594,
    "johnson": 20719081,
    "bellman": 26032206
   },
   {
    "n": 40,
    "floyd": 16016897,
    "johnson": 28680598,
    "bellman": 49537470
   },
   {
    "n": 100,
    "floyd": 16457155,
    "johnson": 43787089,
    "bellman": 110039066
   },
   {
    "n": 299,
    "floyd": 17609969,
    "johnson": 82434600,
    "bellman": 291926079
   }
  ],
  "oblici": [
   {
    "n": 100,
    "floyd": 544578.2,
    "costs": 377598.1,
    "branch": 1623390.1,
    "columns": 1575455.1,
    "nested": 2803973,
    "closure": 43715.2
   },
   {
    "n": 300,
    "floyd": 14725804,
    "costs": 9832963,
    "branch": 36923632,
    "columns": 41787980,
    "nested": 67271121,
    "closure": 446360
   }
  ]
 },
 "concepts": []
};
