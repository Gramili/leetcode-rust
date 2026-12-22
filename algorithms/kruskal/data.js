// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "kruskal": "/// Ivica: dva čvora i cena. Cena sme da bude i negativna.\npub type Edge = (usize, usize, i64);\n/// Ukupna cena i uzete ivice.\npub type Tree = (i64, Vec<Edge>);\n\npub fn spanning_tree(n: usize, edges: &[Edge]) -> Option<Tree> {\n    // Ivice idu na red od najjeftinije ka najskupljoj.\n    let mut order = edges.to_vec();\n    order.sort_unstable_by_key(|&(_, _, w)| w);\n    // Svaki čvor je na početku sam u svojoj grupi i sam svoj roditelj.\n    let mut parent: Vec<usize> = (0..n).collect();\n    // Broj članova grupe; važi samo u zapisu njenog predstavnika.\n    let mut size = vec![1; n];\n    let (mut total, mut tree) = (0, Vec::new());\n    for (a, b, w) in order {\n        // Sa n − 1 ivica je sve povezano, pa ostale ne treba ni gledati.\n        if tree.len() + 1 >= n {\n            break;\n        }\n        // Porede se predstavnici grupa, a ne neposredni roditelji.\n        let (x, y) = (find(&mut parent, a), find(&mut parent, b));\n        // Ista grupa: put već postoji, pa bi ivica zatvorila krug.\n        if x == y {\n            continue;\n        }\n        // Manja grupa ide pod veću, da stabla ostanu plitka.\n        let (big, small) = if size[x] >= size[y] { (x, y) } else { (y, x) };\n        parent[small] = big;\n        size[big] += size[small];\n        total += w;\n        tree.push((a, b, w));\n    }\n    // Premalo ivica znači da mesta ne mogu sva da se povežu.\n    (tree.len() + 1 >= n).then_some((total, tree))\n}\n\n/// Predstavnik grupe: penje se po roditeljima dok ne dođe do korena.\nfn find(parent: &mut [usize], mut x: usize) -> usize {\n    while parent[x] != x {\n        // Usput čvor prevežemo na dedu, pa je sledeći put kraći.\n        parent[x] = parent[parent[x]];\n        x = parent[x];\n    }\n    x\n}\n",
  "naive": "/// Ivica: dva čvora i cena. Cena sme da bude i negativna.\npub type Edge = (usize, usize, i64);\n/// Ukupna cena i uzete ivice.\npub type Tree = (i64, Vec<Edge>);\n\npub fn spanning_tree(n: usize, edges: &[Edge]) -> Option<Tree> {\n    // Ivice idu na red od najjeftinije ka najskupljoj.\n    let mut order = edges.to_vec();\n    order.sort_unstable_by_key(|&(_, _, w)| w);\n    // Susedi samo preko uzetih ivica. Na početku nije uzeta nijedna.\n    let mut near = vec![Vec::new(); n];\n    let (mut total, mut tree) = (0, Vec::new());\n    for (a, b, w) in order {\n        // Sa n − 1 ivica je sve povezano, pa ostale ne treba ni gledati.\n        if tree.len() + 1 >= n {\n            break;\n        }\n        // Između a i b već postoji put: nova ivica bi zatvorila krug.\n        if connected(&near, a, b) {\n            continue;\n        }\n        near[a].push(b);\n        near[b].push(a);\n        total += w;\n        tree.push((a, b, w));\n    }\n    // Premalo ivica znači da mesta ne mogu sva da se povežu.\n    (tree.len() + 1 >= n).then_some((total, tree))\n}\n\n/// Da li se od a do b stiže već uzetim ivicama?\nfn connected(near: &[Vec<usize>], a: usize, b: usize) -> bool {\n    // Uzete ivice nemaju krug, pa je dovoljno da se ne vraćamo čvoru iz\n    // kog smo došli; spisak posećenih nije potreban.\n    let mut stack = vec![(a, a)];\n    while let Some((u, from)) = stack.pop() {\n        if u == b {\n            return true;\n        }\n        for &v in &near[u] {\n            if v != from {\n                stack.push((v, u));\n            }\n        }\n    }\n    false\n}\n",
  "prim": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Ivica: dva čvora i cena. Cena sme da bude i negativna.\npub type Edge = (usize, usize, i64);\n/// Ukupna cena i uzete ivice.\npub type Tree = (i64, Vec<Edge>);\n\npub fn spanning_tree(n: usize, edges: &[Edge]) -> Option<Tree> {\n    // Za svaki čvor spisak (sused, cena). Ivica važi u oba smera.\n    let mut near = vec![Vec::new(); n];\n    for &(a, b, w) in edges {\n        near[a].push((b, w));\n        near[b].push((a, w));\n    }\n    // Ko je već u stablu.\n    let mut inside = vec![false; n];\n    // Ivice koje vode iz stabla napolje; Reverse daje najjeftiniju prvu.\n    let mut heap = BinaryHeap::new();\n    let (mut total, mut tree) = (0, Vec::new());\n    // Kreće se od čvora 0, a moglo bi i od bilo kog drugog.\n    let mut u = 0;\n    while tree.len() + 1 < n {\n        inside[u] = true;\n        for &(v, w) in &near[u] {\n            if !inside[v] {\n                heap.push(Reverse((w, u, v)));\n            }\n        }\n        // Najjeftinija ivica do nekog čvora koji još nije u stablu.\n        let (w, from, to) = loop {\n            // Prazna gomila: do preostalih mesta ne vodi nijedna ivica.\n            let Reverse(edge) = heap.pop()?;\n            // Dok je ivica čekala, njen drugi kraj je možda već pripojen.\n            if !inside[edge.2] {\n                break edge;\n            }\n        };\n        total += w;\n        tree.push((from, to, w));\n        // U sledećem krugu se dodaju ivice upravo pripojenog čvora.\n        u = to;\n    }\n    Some((total, tree))\n}\n"
 },
 "bench": {
  "redak": [
   {
    "n": 10,
    "naive": 2262.5,
    "kruskal": 765.7,
    "prim": 2841.4,
    "lazy": 1107.1,
    "sort": 377.8,
    "uf": 220.1
   },
   {
    "n": 30,
    "naive": 14774.2,
    "kruskal": 2528.2,
    "prim": 9745.7,
    "lazy": 3656.7,
    "sort": 1595.7,
    "uf": 706.7
   },
   {
    "n": 100,
    "naive": 119292.7,
    "kruskal": 9544.7,
    "prim": 36519.5,
    "lazy": 14459.4,
    "sort": 6697.2,
    "uf": 2683.4
   },
   {
    "n": 300,
    "naive": 822738.5,
    "kruskal": 32434,
    "prim": 117876.5,
    "lazy": 55162.9,
    "sort": 23833.5,
    "uf": 8870.1
   },
   {
    "n": 1000,
    "naive": 10150692.4,
    "kruskal": 119586.2,
    "prim": 474482.1,
    "lazy": 225982.8,
    "sort": 91398.2,
    "uf": 30938.5
   },
   {
    "n": 3000,
    "naive": 135875491.6,
    "kruskal": 331914,
    "prim": 1412521.9,
    "lazy": 753633.3,
    "sort": 279078.5,
    "uf": 87203.7
   },
   {
    "n": 10000,
    "naive": null,
    "kruskal": 1256844.4,
    "prim": 6012552.7,
    "lazy": 3296892.8,
    "sort": 999589.6,
    "uf": 302832.8
   }
  ],
  "uredjen": [
   {
    "n": 10,
    "naive": 1601.5,
    "kruskal": 394.4,
    "prim": 2319,
    "lazy": 762.4,
    "sort": 69.7,
    "uf": 201.1
   },
   {
    "n": 30,
    "naive": 12002.9,
    "kruskal": 986.6,
    "prim": 8079.3,
    "lazy": 2727.6,
    "sort": 207.9,
    "uf": 642.6
   },
   {
    "n": 100,
    "naive": 92740.3,
    "kruskal": 2842.4,
    "prim": 31428.7,
    "lazy": 10995.2,
    "sort": 486.6,
    "uf": 2205.9
   },
   {
    "n": 300,
    "naive": 642848.4,
    "kruskal": 8700.4,
    "prim": 102062.3,
    "lazy": 41177.9,
    "sort": 1480,
    "uf": 7348.7
   },
   {
    "n": 1000,
    "naive": 9854847.1,
    "kruskal": 33633.9,
    "prim": 361562.6,
    "lazy": 185767.4,
    "sort": 5871.8,
    "uf": 26065.9
   },
   {
    "n": 3000,
    "naive": 123602079.6,
    "kruskal": 95325.5,
    "prim": 1276608.9,
    "lazy": 585328.2,
    "sort": 19872.4,
    "uf": 81438.4
   },
   {
    "n": 10000,
    "naive": null,
    "kruskal": 338043.3,
    "prim": 5699266.8,
    "lazy": 2321879.1,
    "sort": 72719.1,
    "uf": 294330
   }
  ],
  "gust": [
   {
    "n": 10,
    "naive": 2286.2,
    "kruskal": 999.6,
    "prim": 3437.4,
    "lazy": 1082.3,
    "sort": 653.8,
    "uf": 170
   },
   {
    "n": 30,
    "naive": 20136.9,
    "kruskal": 9501.1,
    "prim": 21680.7,
    "lazy": 6101.1,
    "sort": 8502.6,
    "uf": 668.9
   },
   {
    "n": 100,
    "naive": 238398.6,
    "kruskal": 135044.3,
    "prim": 202394.8,
    "lazy": 57687.5,
    "sort": 132046.5,
    "uf": 2283.9
   },
   {
    "n": 300,
    "naive": 2500114.7,
    "kruskal": 1655251,
    "prim": 1669905.2,
    "lazy": 557294.7,
    "sort": 1645520.2,
    "uf": 7195.8
   },
   {
    "n": 1000,
    "naive": 34022361.5,
    "kruskal": 22749410,
    "prim": 19121541.5,
    "lazy": 7393666.5,
    "sort": 22732998,
    "uf": 26626.9
   },
   {
    "n": 3000,
    "naive": 469133970,
    "kruskal": 296161463.5,
    "prim": 293696779.5,
    "lazy": 124575833,
    "sort": 283261777.5,
    "uf": 99835.4
   }
  ],
  "lanac": [
   {
    "n": 100,
    "plain": 8434.5,
    "by_size": 661.8,
    "shorten": 489.6,
    "both": 674.6
   },
   {
    "n": 1000,
    "plain": 799748.5,
    "by_size": 6379.2,
    "shorten": 4401.8,
    "both": 7374.5
   },
   {
    "n": 10000,
    "plain": 83126632,
    "by_size": 63941.5,
    "shorten": 44153.4,
    "both": 69044
   },
   {
    "n": 100000,
    "plain": null,
    "by_size": 704751.5,
    "shorten": 475172.6,
    "both": 708544.6
   }
  ]
 },
 "concepts": []
};
