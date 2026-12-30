// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_pairs": "use std::collections::HashMap;\n\npub fn calc_equation(\n    equations: Vec<Vec<String>>,\n    values: Vec<f64>,\n    queries: Vec<Vec<String>>,\n) -> Vec<f64> {\n    let mut ids: HashMap<&str, usize> = HashMap::new();\n    for name in equations.iter().flatten() {\n        let fresh = ids.len();\n        ids.entry(name).or_insert(fresh);\n    }\n    let size = ids.len();\n    // table[a * size + b] je a / b. Nula znači da odnos još nije poznat;\n    // pravi odnos nikad nije nula.\n    let mut table = vec![0.0; size * size];\n    for (pair, value) in equations.iter().zip(values) {\n        let (a, b) = (ids[pair[0].as_str()], ids[pair[1].as_str()]);\n        table[a * size + b] = value;\n        table[b * size + a] = 1.0 / value;\n    }\n    for v in 0..size {\n        table[v * size + v] = 1.0;\n    }\n\n    // Posle kruga k poznati su svi odnosi preko prvih k + 1 imena.\n    for k in 0..size {\n        for a in 0..size {\n            let first = table[a * size + k];\n            if first == 0.0 {\n                continue;\n            }\n            for b in 0..size {\n                let second = table[k * size + b];\n                // Poznat odnos se ne dira: jednačine nisu protivrečne.\n                if second != 0.0 && table[a * size + b] == 0.0 {\n                    table[a * size + b] = first * second;\n                }\n            }\n        }\n    }\n\n    let answer = |pair: &Vec<String>| {\n        let ids = (ids.get(pair[0].as_str()), ids.get(pair[1].as_str()));\n        let known = match ids {\n            (Some(a), Some(b)) => table[a * size + b],\n            _ => 0.0,\n        };\n        // Nula: nepoznato ime, ili imena iz dve nepovezane grupe.\n        if known == 0.0 { -1.0 } else { known }\n    };\n    queries.iter().map(answer).collect()\n}\n",
  "one_unit": "use std::collections::HashMap;\n\npub fn calc_equation(\n    equations: Vec<Vec<String>>,\n    values: Vec<f64>,\n    queries: Vec<Vec<String>>,\n) -> Vec<f64> {\n    let mut ids: HashMap<&str, usize> = HashMap::new();\n    // next[x] su parovi (y, y / x).\n    let mut next: Vec<Vec<(usize, f64)>> = Vec::new();\n    for (pair, value) in equations.iter().zip(values) {\n        let [a, b] = [&pair[0], &pair[1]].map(|name| {\n            let fresh = ids.len();\n            *ids.entry(name).or_insert(fresh)\n        });\n        next.resize(ids.len(), Vec::new());\n        next[a].push((b, 1.0 / value));\n        next[b].push((a, value));\n    }\n\n    // Za svako ime: (jedinica njegove grupe, ime / jedinica).\n    let mut known: Vec<Option<(usize, f64)>> = vec![None; next.len()];\n    let mut stack = Vec::new();\n    for unit in 0..next.len() {\n        if known[unit].is_some() {\n            continue;\n        }\n        // Prvo neviđeno ime postaje jedinica nove grupe.\n        known[unit] = Some((unit, 1.0));\n        stack.push((unit, 1.0));\n        while let Some((here, size)) = stack.pop() {\n            for &(there, ratio) in &next[here] {\n                if known[there].is_none() {\n                    // there / unit = there / here · here / unit\n                    let size = size * ratio;\n                    known[there] = Some((unit, size));\n                    stack.push((there, size));\n                }\n            }\n        }\n    }\n\n    let find = |name: &String| ids.get(name.as_str()).and_then(|&v| known[v]);\n    let answer = |pair: &Vec<String>| match (find(&pair[0]), find(&pair[1])) {\n        // Ista jedinica se u količniku skrati.\n        (Some((u, a)), Some((v, b))) if u == v => a / b,\n        _ => -1.0,\n    };\n    queries.iter().map(answer).collect()\n}\n",
  "union_find": "use std::collections::HashMap;\n\npub fn calc_equation(\n    equations: Vec<Vec<String>>,\n    values: Vec<f64>,\n    queries: Vec<Vec<String>>,\n) -> Vec<f64> {\n    /// Za svako ime: roditelj i odnos ime / roditelj. Koren je sam sebi\n    /// roditelj, sa odnosom 1.\n    type Links = Vec<(usize, f64)>;\n\n    /// Vrati koren i odnos x / koren, i usput skrati put.\n    fn find(links: &mut Links, mut x: usize) -> (usize, f64) {\n        let mut ratio = 1.0;\n        while links[x].0 != x {\n            let (up, to_up) = links[x];\n            let (above, up_to_above) = links[up];\n            // Preveži na dedu: x / deda = x / otac · otac / deda.\n            links[x] = (above, to_up * up_to_above);\n            ratio *= links[x].1;\n            x = above;\n        }\n        (x, ratio)\n    }\n\n    let mut ids: HashMap<&str, usize> = HashMap::new();\n    let mut links: Links = Vec::new();\n    // Broj imena u grupi; važi samo kod korena.\n    let mut size: Vec<u32> = Vec::new();\n    for (pair, value) in equations.iter().zip(values) {\n        let [a, b] = [&pair[0], &pair[1]].map(|name| {\n            *ids.entry(name).or_insert_with(|| {\n                links.push((links.len(), 1.0));\n                size.push(1);\n                links.len() - 1\n            })\n        });\n        let (root_a, a) = find(&mut links, a);\n        let (root_b, b) = find(&mut links, b);\n        if root_a == root_b {\n            continue;\n        }\n        // a / b = value, pa je root_a / root_b = value · b / a.\n        if size[root_a] <= size[root_b] {\n            links[root_a] = (root_b, value * b / a);\n            size[root_b] += size[root_a];\n        } else {\n            links[root_b] = (root_a, a / (value * b));\n            size[root_a] += size[root_b];\n        }\n    }\n\n    let answer = |pair: &Vec<String>| {\n        let known = (ids.get(pair[0].as_str()), ids.get(pair[1].as_str()));\n        let (Some(&a), Some(&b)) = known else {\n            return -1.0;\n        };\n        let (root_a, a) = find(&mut links, a);\n        let (root_b, b) = find(&mut links, b);\n        // Koren se u količniku skrati, ali samo ako je zajednički.\n        if root_a == root_b { a / b } else { -1.0 }\n    };\n    queries.iter().map(answer).collect()\n}\n",
  "walk": "use std::collections::HashMap;\n\npub fn calc_equation(\n    equations: Vec<Vec<String>>,\n    values: Vec<f64>,\n    queries: Vec<Vec<String>>,\n) -> Vec<f64> {\n    // Svako ime dobija redni broj, da posle rade obični nizovi.\n    let mut ids: HashMap<&str, usize> = HashMap::new();\n    // next[x] su parovi (y, x / y).\n    let mut next: Vec<Vec<(usize, f64)>> = Vec::new();\n    for (pair, value) in equations.iter().zip(values) {\n        let [a, b] = [&pair[0], &pair[1]].map(|name| {\n            let fresh = ids.len();\n            *ids.entry(name).or_insert(fresh)\n        });\n        next.resize(ids.len(), Vec::new());\n        next[a].push((b, value));\n        // Isti odnos važi i u drugom smeru.\n        next[b].push((a, 1.0 / value));\n    }\n\n    // a / b, ili -1 kad od a do b nema puta.\n    let ratio = |from: usize, to: usize| -> f64 {\n        let mut seen = vec![false; next.len()];\n        seen[from] = true;\n        // Uz svako ime ide i from / ime, jer se računa usput.\n        let mut stack = vec![(from, 1.0)];\n        while let Some((here, so_far)) = stack.pop() {\n            if here == to {\n                return so_far;\n            }\n            for &(there, value) in &next[here] {\n                if !seen[there] {\n                    seen[there] = true;\n                    // from / there = from / here · here / there\n                    stack.push((there, so_far * value));\n                }\n            }\n        }\n        -1.0\n    };\n\n    let answer = |pair: &Vec<String>| {\n        // Nepoznato ime nema broj, pa ni x / x nije 1.\n        match (ids.get(pair[0].as_str()), ids.get(pair[1].as_str())) {\n            (Some(&a), Some(&b)) => ratio(a, b),\n            _ => -1.0,\n        }\n    };\n    queries.iter().map(answer).collect()\n}\n"
 },
 "bench": {
  "groups": [
   {
    "n": 5,
    "walk": 2065.4,
    "all_pairs": 1972.6,
    "one_unit": 1742.7,
    "union_find": 1532.3
   },
   {
    "n": 20,
    "walk": 8926.5,
    "all_pairs": 16091.1,
    "one_unit": 7071.9,
    "union_find": 6178.1
   },
   {
    "n": 100,
    "walk": 72835.9,
    "all_pairs": 305028.4,
    "one_unit": 40840.2,
    "union_find": 32211
   },
   {
    "n": 200,
    "walk": 185751.7,
    "all_pairs": 1525493.4,
    "one_unit": 82408.7,
    "union_find": 64092.9
   },
   {
    "n": 1000,
    "walk": 2418368,
    "all_pairs": null,
    "one_unit": 403280.9,
    "union_find": 319857.3
   },
   {
    "n": 10000,
    "walk": null,
    "all_pairs": null,
    "one_unit": 5430939,
    "union_find": 4131397.5
   }
  ],
  "chain": [
   {
    "n": 5,
    "walk": 2115.5,
    "all_pairs": 1981.4,
    "one_unit": 1730,
    "union_find": 1519.9
   },
   {
    "n": 20,
    "walk": 10008.2,
    "all_pairs": 18886.3,
    "one_unit": 6880,
    "union_find": 6016.3
   },
   {
    "n": 100,
    "walk": 84187.9,
    "all_pairs": 263977,
    "one_unit": 38144.3,
    "union_find": 31488.1
   },
   {
    "n": 200,
    "walk": 256793.7,
    "all_pairs": 1015124.7,
    "one_unit": 78430,
    "union_find": 64358.8
   },
   {
    "n": 1000,
    "walk": 6150828.3,
    "all_pairs": null,
    "one_unit": 387707,
    "union_find": 328847
   },
   {
    "n": 10000,
    "walk": null,
    "all_pairs": null,
    "one_unit": 5309841,
    "union_find": 4256966
   }
  ],
  "asked": [
   {
    "n": 5,
    "walk": 21020.1,
    "all_pairs": 11103.4,
    "one_unit": 10736.2,
    "union_find": 10989.2
   },
   {
    "n": 20,
    "walk": 137236.8,
    "all_pairs": 67677.8,
    "one_unit": 54475.1,
    "union_find": 53899.5
   },
   {
    "n": 100,
    "walk": 1331285.5,
    "all_pairs": 1057973.4,
    "one_unit": 273874,
    "union_find": 270651.6
   },
   {
    "n": 200,
    "walk": 4164074.9,
    "all_pairs": 5907405.2,
    "one_unit": 573959.2,
    "union_find": 556569.5
   },
   {
    "n": 1000,
    "walk": null,
    "all_pairs": null,
    "one_unit": 2895453.7,
    "union_find": 2845729
   },
   {
    "n": 10000,
    "walk": null,
    "all_pairs": null,
    "one_unit": 43465326,
    "union_find": 43307702
   }
  ],
  "few": [
   {
    "n": 5,
    "walk": 1329.1,
    "all_pairs": 1677.4,
    "one_unit": 1289.4,
    "union_find": 1091.9
   },
   {
    "n": 20,
    "walk": 5034,
    "all_pairs": 20309.4,
    "one_unit": 5222,
    "union_find": 4046.2
   },
   {
    "n": 100,
    "walk": 27104.8,
    "all_pairs": 779702.9,
    "one_unit": 27910.8,
    "union_find": 19288.8
   },
   {
    "n": 200,
    "walk": 55498.5,
    "all_pairs": 5514027.6,
    "one_unit": 56911.5,
    "union_find": 39105.5
   },
   {
    "n": 1000,
    "walk": 270631.6,
    "all_pairs": null,
    "one_unit": 281974.1,
    "union_find": 201614.2
   },
   {
    "n": 10000,
    "walk": 3030648.5,
    "all_pairs": null,
    "one_unit": 3204230,
    "union_find": 2260395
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
     "Math",
     "matematika.html"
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Union-Find",
     "disjunktni-skupovi.html"
    ],
    [
     "Weighted Union-Find",
     "union-find-sa-tezinama.html"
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
     "entry",
     "entry.html"
    ],
    [
     "f64",
     "f64.html"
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
     "match guards",
     "match-sa-uslovom.html"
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
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
