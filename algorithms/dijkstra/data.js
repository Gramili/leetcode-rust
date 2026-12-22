// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "dijkstra": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Ivica: dva čvora i cena.\npub type Edge = (usize, usize, u64);\n/// Najmanja cena od starta, ili None ako puta nema.\npub type Dist = Option<u64>;\n\npub fn shortest(n: usize, edges: &[Edge], start: usize) -> Vec<Dist> {\n    // Za svaki čvor spisak (sused, cena). Ivica važi u oba smera.\n    let mut near = vec![Vec::new(); n];\n    for &(a, b, c) in edges {\n        near[a].push((b, c));\n        near[b].push((a, c));\n    }\n    let mut dist: Vec<Dist> = vec![None; n];\n    let mut done = vec![false; n];\n    // BinaryHeap daje najveći element; Reverse ga okreće na najmanji.\n    let mut heap = BinaryHeap::new();\n    dist[start] = Some(0);\n    heap.push(Reverse((0, start)));\n    while let Some(Reverse((d, u))) = heap.pop() {\n        // Zastareo unos: čvor je već završen jeftinijim putem.\n        if done[u] {\n            continue;\n        }\n        // Svi preostali su bar toliko skupi, a negativnih cena nema, pa\n        // bolji put do ovog čvora više ne može da se pojavi.\n        done[u] = true;\n        for &(v, c) in &near[u] {\n            // Da li je do v jeftinije preko u nego kako smo dosad znali?\n            if dist[v].is_none_or(|old| d + c < old) {\n                dist[v] = Some(d + c);\n                // Stari unos za v ostaje unutra; preskočićemo ga gore.\n                heap.push(Reverse((d + c, v)));\n            }\n        }\n    }\n    dist\n}\n",
  "scan": "/// Ivica: dva čvora i cena.\npub type Edge = (usize, usize, u64);\n/// Najmanja cena od starta, ili None ako puta nema.\npub type Dist = Option<u64>;\n\npub fn shortest(n: usize, edges: &[Edge], start: usize) -> Vec<Dist> {\n    // w[a][b] je cena ivice između a i b, ili None ako ivice nema.\n    let mut w = vec![vec![None::<u64>; n]; n];\n    for &(a, b, c) in edges {\n        // Ako između ista dva čvora ima više ivica, važi najjeftinija.\n        let best = w[a][b].map_or(c, |old| old.min(c));\n        w[a][b] = Some(best);\n        w[b][a] = Some(best);\n    }\n    let mut dist: Vec<Dist> = vec![None; n];\n    let mut done = vec![false; n];\n    dist[start] = Some(0);\n    loop {\n        // Pregledamo sve čvorove i uzimamo najbliži koji nije završen.\n        let next = (0..n)\n            .filter(|&v| !done[v])\n            .filter_map(|v| dist[v].map(|d| (d, v)))\n            .min();\n        // Niko više nije dostupan: ostali čvorovi nemaju put od starta.\n        let Some((d, u)) = next else {\n            break;\n        };\n        done[u] = true;\n        for v in 0..n {\n            let Some(c) = w[u][v] else {\n                continue;\n            };\n            // Da li je do v jeftinije preko u nego kako smo dosad znali?\n            if dist[v].is_none_or(|old| d + c < old) {\n                dist[v] = Some(d + c);\n            }\n        }\n    }\n    dist\n}\n"
 },
 "bench": {
  "redak": [
   {
    "n": 10,
    "scan": 870.5,
    "dijkstra": 1633.1
   },
   {
    "n": 30,
    "scan": 7026.3,
    "dijkstra": 7280.6
   },
   {
    "n": 100,
    "scan": 85296.1,
    "dijkstra": 26711.6
   },
   {
    "n": 300,
    "scan": 892811.9,
    "dijkstra": 85778.4
   },
   {
    "n": 1000,
    "scan": 11490428,
    "dijkstra": 354359.6
   },
   {
    "n": 3000,
    "scan": 105407160,
    "dijkstra": 1291005.8
   }
  ],
  "gust": [
   {
    "n": 10,
    "scan": 1129.4,
    "dijkstra": 2750.9
   },
   {
    "n": 30,
    "scan": 8794.8,
    "dijkstra": 18653.1
   },
   {
    "n": 100,
    "scan": 84800.7,
    "dijkstra": 149747.7
   },
   {
    "n": 300,
    "scan": 1134088.8,
    "dijkstra": 1850625.4
   },
   {
    "n": 1000,
    "scan": 17293537,
    "dijkstra": 18909655
   },
   {
    "n": 3000,
    "scan": 176004393,
    "dijkstra": 203066015
   }
  ]
 },
 "concepts": []
};
