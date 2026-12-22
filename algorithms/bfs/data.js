// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bfs": "use std::collections::VecDeque;\n\n/// Za svaki čvor spisak njegovih suseda.\npub type Graph = [Vec<usize>];\n/// Čvorovi redom od starta do cilja.\npub type Path = Vec<usize>;\n\npub fn find_path(graph: &Graph, start: usize, end: usize) -> Option<Path> {\n    let n = graph.len();\n    let mut seen = vec![false; n];\n    // Čvor iz kog smo prvi put stigli; tako se put čita unazad.\n    let mut prev: Vec<Option<usize>> = vec![None; n];\n    let mut queue = VecDeque::new();\n    seen[start] = true;\n    queue.push_back(start);\n    // Iz reda prvo izlazi onaj ko je prvi ušao, dakle najbliži startu.\n    while let Some(u) = queue.pop_front() {\n        if u == end {\n            // Idemo od cilja ka startu, pa redosled na kraju okrenemo.\n            let mut path = vec![end];\n            let mut v = end;\n            while let Some(p) = prev[v] {\n                path.push(p);\n                v = p;\n            }\n            path.reverse();\n            return Some(path);\n        }\n        for &v in &graph[u] {\n            // Čvor obeležavamo čim uđe u red, a ne kad izađe. Inače bi\n            // svaki njegov sused mogao da ga ubaci još jednom.\n            if !seen[v] {\n                seen[v] = true;\n                prev[v] = Some(u);\n                queue.push_back(v);\n            }\n        }\n    }\n    // Obišli smo sve što se iz starta može dosegnuti, a cilja nema.\n    None\n}\n",
  "dfs": "/// Za svaki čvor spisak njegovih suseda.\npub type Graph = [Vec<usize>];\n/// Čvorovi redom od starta do cilja.\npub type Path = Vec<usize>;\n\npub fn find_path(graph: &Graph, start: usize, end: usize) -> Option<Path> {\n    let n = graph.len();\n    let mut visited = vec![false; n];\n    // Čvor iz kog smo stigli; tako se put na kraju čita unazad.\n    let mut prev: Vec<Option<usize>> = vec![None; n];\n    // Na steku je par: čvor, i odakle je stavljen.\n    let mut stack = vec![(start, None)];\n    // Sa steka prvo izlazi onaj ko je poslednji ušao, pa idemo u dubinu.\n    while let Some((u, from)) = stack.pop() {\n        // Isti čvor može da čeka više puta; važi samo prvo izvlačenje.\n        if visited[u] {\n            continue;\n        }\n        visited[u] = true;\n        prev[u] = from;\n        if u == end {\n            // Stajemo na prvom nađenom putu, ma koliko bio dug.\n            let mut path = vec![end];\n            let mut v = end;\n            while let Some(p) = prev[v] {\n                path.push(p);\n                v = p;\n            }\n            path.reverse();\n            return Some(path);\n        }\n        // Susede stavljamo unazad, da prvi sa spiska bude na vrhu.\n        for &v in graph[u].iter().rev() {\n            if !visited[v] {\n                stack.push((v, Some(u)));\n            }\n        }\n    }\n    None\n}\n"
 },
 "bench": {
  "slucajan": [
   {
    "n": 10,
    "dfs": 480.7,
    "dfs_len": 4.1,
    "bfs": 372.4,
    "bfs_len": 1.5
   },
   {
    "n": 100,
    "dfs": 2489.5,
    "dfs_len": 45.2,
    "bfs": 1976.2,
    "bfs_len": 2.6
   },
   {
    "n": 1000,
    "dfs": 29454.3,
    "dfs_len": 442.3,
    "bfs": 19715.2,
    "bfs_len": 4
   },
   {
    "n": 10000,
    "dfs": 363593.5,
    "dfs_len": 4204.4,
    "bfs": 285314,
    "bfs_len": 5.6
   },
   {
    "n": 100000,
    "dfs": 8165701,
    "dfs_len": 41148.1,
    "bfs": 5454522.3,
    "bfs_len": 6.7
   }
  ],
  "mreza": [
   {
    "n": 10,
    "dfs": 337.3,
    "dfs_len": 3.9,
    "bfs": 245.3,
    "bfs_len": 1.6
   },
   {
    "n": 100,
    "dfs": 1671.5,
    "dfs_len": 49,
    "bfs": 1255.3,
    "bfs_len": 7.2
   },
   {
    "n": 1000,
    "dfs": 9244.9,
    "dfs_len": 472.2,
    "bfs": 6342.1,
    "bfs_len": 19.3
   },
   {
    "n": 10000,
    "dfs": 104053,
    "dfs_len": 5526.1,
    "bfs": 82103.2,
    "bfs_len": 63.1
   },
   {
    "n": 100000,
    "dfs": 1140962.3,
    "dfs_len": 54211.2,
    "bfs": 2104912.8,
    "bfs_len": 204.5
   }
  ]
 },
 "concepts": []
};
