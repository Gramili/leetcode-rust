// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "dinic": "/// Cev: odakle, dokle, i koliko najviše propušta.\npub type Edge = (usize, usize, u64);\n/// Najveći protok, i za svaki čvor da li je sa izvorove strane reza.\npub type Flow = (u64, Vec<bool>);\n\n/// `n` je broj čvorova, `s` izvor, a `t` ponor.\npub fn max_flow(n: usize, edges: &[Edge], s: usize, t: usize) -> Flow {\n    // Cev i njena povratna su susedi u nizu: broj druge je `e ^ 1`.\n    let (mut to, mut left) = (Vec::new(), Vec::new());\n    let mut out = vec![Vec::new(); n];\n    for &(a, b, room) in edges {\n        out[a].push(to.len());\n        to.push(b);\n        left.push(room);\n        out[b].push(to.len());\n        to.push(a);\n        left.push(0);\n    }\n    let mut total = 0;\n    loop {\n        // Nivo je broj cevi od izvora; None znači nedostupno.\n        let mut level = vec![None; n];\n        level[s] = Some(0);\n        let mut queue = vec![s];\n        let mut head = 0;\n        while head < queue.len() {\n            let u = queue[head];\n            head += 1;\n            for &e in &out[u] {\n                if left[e] > 0 && level[to[e]].is_none() {\n                    level[to[e]] = level[u].map(|l| l + 1);\n                    queue.push(to[e]);\n                }\n            }\n        }\n        if level[t].is_none() {\n            let side = level.iter().map(Option::is_some).collect();\n            return (total, side);\n        }\n        // Prva cev svakog čvora za koju se ne zna da je beskorisna. Važi\n        // do kraja faze, i zato se nijedna ne gleda iznova.\n        let mut next = vec![0; n];\n        let mut path: Vec<usize> = Vec::new();\n        loop {\n            let u = path.last().map_or(s, |&e| to[e]);\n            if u == t {\n                let room = path.iter().map(|&e| left[e]).min().unwrap_or(0);\n                for &e in &path {\n                    left[e] -= room;\n                    left[e ^ 1] += room;\n                }\n                total += room;\n                // Nastavlja se od prve cevi koja se napunila, a ne od\n                // izvora: deo puta ispred nje i dalje vredi.\n                let full = path.iter().position(|&e| left[e] == 0);\n                path.truncate(full.unwrap_or(0));\n            } else if let Some(&e) = out[u].get(next[u]) {\n                // Ide se samo nivo po nivo, nikad u stranu ni nazad.\n                if left[e] > 0 && level[to[e]] == level[u].map(|l| l + 1) {\n                    path.push(e);\n                } else {\n                    next[u] += 1;\n                }\n            } else if let Some(e) = path.pop() {\n                // Ćorsokak: cev do ovog čvora se više ne isprobava.\n                next[to[e ^ 1]] += 1;\n            } else {\n                break;\n            }\n        }\n    }\n}\n",
  "edmonds_karp": "use std::collections::VecDeque;\n\n/// Cev: odakle, dokle, i koliko najviše propušta.\npub type Edge = (usize, usize, u64);\n/// Najveći protok, i za svaki čvor da li je sa izvorove strane reza.\npub type Flow = (u64, Vec<bool>);\n\n/// `n` je broj čvorova, `s` izvor, a `t` ponor.\npub fn max_flow(n: usize, edges: &[Edge], s: usize, t: usize) -> Flow {\n    // Cev i njena povratna su susedi u nizu: broj druge je `e ^ 1`.\n    let (mut to, mut left) = (Vec::new(), Vec::new());\n    let mut out = vec![Vec::new(); n];\n    for &(a, b, room) in edges {\n        out[a].push(to.len());\n        to.push(b);\n        left.push(room);\n        out[b].push(to.len());\n        to.push(a);\n        left.push(0);\n    }\n    let mut total = 0;\n    loop {\n        // Pretraga u širinu: prvi dolazak je najkraćim putem.\n        let mut came = vec![None; n];\n        let mut seen = vec![false; n];\n        let mut queue = VecDeque::from([s]);\n        seen[s] = true;\n        while let Some(u) = queue.pop_front() {\n            // Ponor je dostignut, dalje ne mora.\n            if seen[t] {\n                break;\n            }\n            for &e in &out[u] {\n                if left[e] > 0 && !seen[to[e]] {\n                    seen[to[e]] = true;\n                    came[to[e]] = Some(e);\n                    queue.push_back(to[e]);\n                }\n            }\n        }\n        if !seen[t] {\n            return (total, seen);\n        }\n        let mut path = Vec::new();\n        let mut v = t;\n        while let Some(e) = came[v] {\n            path.push(e);\n            v = to[e ^ 1];\n        }\n        let room = path.iter().map(|&e| left[e]).min().unwrap_or(0);\n        for e in path {\n            left[e] -= room;\n            left[e ^ 1] += room;\n        }\n        total += room;\n    }\n}\n",
  "ford_fulkerson": "/// Cev: odakle, dokle, i koliko najviše propušta.\npub type Edge = (usize, usize, u64);\n/// Najveći protok, i za svaki čvor da li je sa izvorove strane reza.\npub type Flow = (u64, Vec<bool>);\n\n/// `n` je broj čvorova, `s` izvor, a `t` ponor.\npub fn max_flow(n: usize, edges: &[Edge], s: usize, t: usize) -> Flow {\n    // Cev i njena povratna su susedi u nizu: broj druge je `e ^ 1`.\n    let (mut to, mut left) = (Vec::new(), Vec::new());\n    let mut out = vec![Vec::new(); n];\n    for &(a, b, room) in edges {\n        out[a].push(to.len());\n        to.push(b);\n        left.push(room);\n        // Povratna je na početku prazna: nema šta da se vrati.\n        out[b].push(to.len());\n        to.push(a);\n        left.push(0);\n    }\n    let mut total = 0;\n    loop {\n        // Pretraga u dubinu, kroz obične i povratne cevi podjednako.\n        let mut came = vec![None; n];\n        let mut seen = vec![false; n];\n        let mut stack = vec![(s, None)];\n        while let Some((u, by)) = stack.pop() {\n            if seen[u] {\n                continue;\n            }\n            seen[u] = true;\n            came[u] = by;\n            if u == t {\n                break;\n            }\n            for &e in out[u].iter().rev() {\n                if left[e] > 0 {\n                    stack.push((to[e], Some(e)));\n                }\n            }\n        }\n        if !seen[t] {\n            return (total, seen);\n        }\n        let mut path = Vec::new();\n        let mut v = t;\n        while let Some(e) = came[v] {\n            path.push(e);\n            v = to[e ^ 1];\n        }\n        let room = path.iter().map(|&e| left[e]).min().unwrap_or(0);\n        for e in path {\n            left[e] -= room;\n            // Koliko je poslato, toliko sme i da se povuče.\n            left[e ^ 1] += room;\n        }\n        total += room;\n    }\n}\n",
  "greedy": "/// Cev: odakle, dokle, i koliko najviše propušta.\npub type Edge = (usize, usize, u64);\n/// Protok, i za svaki čvor da li se do njega od izvora još može stići.\npub type Flow = (u64, Vec<bool>);\n\n/// `n` je broj čvorova, `s` izvor, a `t` ponor.\npub fn max_flow(n: usize, edges: &[Edge], s: usize, t: usize) -> Flow {\n    let mut out = vec![Vec::new(); n];\n    // Koliko u kojoj cevi još ima mesta.\n    let mut left = Vec::new();\n    for (e, &(a, _, room)) in edges.iter().enumerate() {\n        out[a].push(e);\n        left.push(room);\n    }\n    let mut total = 0;\n    loop {\n        // Pretraga u dubinu; uz čvor stoji cev kojom se u njega ušlo.\n        let mut came = vec![None; n];\n        let mut seen = vec![false; n];\n        let mut stack = vec![(s, None)];\n        while let Some((u, by)) = stack.pop() {\n            if seen[u] {\n                continue;\n            }\n            seen[u] = true;\n            came[u] = by;\n            if u == t {\n                break;\n            }\n            for &e in out[u].iter().rev() {\n                if left[e] > 0 {\n                    stack.push((edges[e].1, Some(e)));\n                }\n            }\n        }\n        if !seen[t] {\n            return (total, seen);\n        }\n        // Put se čita unazad, od ponora ka izvoru.\n        let mut path = Vec::new();\n        let mut v = t;\n        while let Some(e) = came[v] {\n            path.push(e);\n            v = edges[e].0;\n        }\n        // Kroz put staje onoliko koliko kroz najužu cev na njemu.\n        let room = path.iter().map(|&e| left[e]).min().unwrap_or(0);\n        for e in path {\n            left[e] -= room;\n        }\n        total += room;\n    }\n}\n"
 },
 "bench": {
  "slucajna": [
   {
    "n": 10,
    "greedy_protok": 795.8,
    "greedy": 23095.7,
    "ford_fulkerson_protok": 902.6,
    "ford_fulkerson": 82378.5,
    "edmonds_karp_protok": 902.6,
    "edmonds_karp": 21482.1,
    "dinic_protok": 902.6,
    "dinic": 13096.2
   },
   {
    "n": 30,
    "greedy_protok": 708.1,
    "greedy": 86357.5,
    "ford_fulkerson_protok": 1022.7,
    "ford_fulkerson": 809846.4,
    "edmonds_karp_protok": 1022.7,
    "edmonds_karp": 68305.8,
    "dinic_protok": 1022.7,
    "dinic": 43902.2
   },
   {
    "n": 100,
    "greedy_protok": 565.7,
    "greedy": 363226.5,
    "ford_fulkerson_protok": 910.3,
    "ford_fulkerson": 4888438,
    "edmonds_karp_protok": 910.3,
    "edmonds_karp": 208732.2,
    "dinic_protok": 910.3,
    "dinic": 119685.3
   },
   {
    "n": 300,
    "greedy_protok": 698.7,
    "greedy": 1796764.2,
    "ford_fulkerson_protok": 1014.7,
    "ford_fulkerson": 17458687.7,
    "edmonds_karp_protok": 1014.7,
    "edmonds_karp": 706281.5,
    "dinic_protok": 1014.7,
    "dinic": 353911.9
   },
   {
    "n": 1000,
    "greedy_protok": 629.3,
    "greedy": 10379972.3,
    "ford_fulkerson_protok": 1053.7,
    "ford_fulkerson": 102358410.3,
    "edmonds_karp_protok": 1053.7,
    "edmonds_karp": 3991999.7,
    "dinic_protok": 1053.7,
    "dinic": 1449542.3
   },
   {
    "n": 3000,
    "greedy_protok": 624,
    "greedy": 46368683,
    "ford_fulkerson_protok": 1040.3,
    "ford_fulkerson": 301152402.7,
    "edmonds_karp_protok": 1040.3,
    "edmonds_karp": 14066059.3,
    "dinic_protok": 1040.3,
    "dinic": 4715496.3
   },
   {
    "n": 10000,
    "greedy_protok": 697,
    "greedy": 174719125.3,
    "ford_fulkerson_protok": 987,
    "ford_fulkerson": 1031082411.7,
    "edmonds_karp_protok": 987,
    "edmonds_karp": 54377289.3,
    "dinic_protok": 987,
    "dinic": 17590332
   }
  ],
  "slojevi": [
   {
    "n": 10,
    "greedy_protok": 1600,
    "greedy": 2430.3,
    "ford_fulkerson_protok": 1600,
    "ford_fulkerson": 2771.7,
    "edmonds_karp_protok": 1600,
    "edmonds_karp": 2941.5,
    "dinic_protok": 1600,
    "dinic": 1531.2
   },
   {
    "n": 30,
    "greedy_protok": 927.3,
    "greedy": 15892.7,
    "ford_fulkerson_protok": 956.8,
    "ford_fulkerson": 38830.7,
    "edmonds_karp_protok": 956.8,
    "edmonds_karp": 32299.6,
    "dinic_protok": 956.8,
    "dinic": 11114.4
   },
   {
    "n": 100,
    "greedy_protok": 599,
    "greedy": 81677.2,
    "ford_fulkerson_protok": 671.7,
    "ford_fulkerson": 2054454.2,
    "edmonds_karp_protok": 671.7,
    "edmonds_karp": 325327.9,
    "dinic_protok": 671.7,
    "dinic": 55875.7
   },
   {
    "n": 300,
    "greedy_protok": 546.3,
    "greedy": 357185.6,
    "ford_fulkerson_protok": 632,
    "ford_fulkerson": 8443486,
    "edmonds_karp_protok": 632,
    "edmonds_karp": 2747373.3,
    "dinic_protok": 632,
    "dinic": 328691.7
   },
   {
    "n": 1000,
    "greedy_protok": 467,
    "greedy": 1775137.8,
    "ford_fulkerson_protok": 526.7,
    "ford_fulkerson": 25455397.7,
    "edmonds_karp_protok": 526.7,
    "edmonds_karp": 18398774.7,
    "dinic_protok": 526.7,
    "dinic": 1595142.5
   },
   {
    "n": 3000,
    "greedy_protok": 501.3,
    "greedy": 8931652.3,
    "ford_fulkerson_protok": 544.3,
    "ford_fulkerson": 82270376.3,
    "edmonds_karp_protok": 544.3,
    "edmonds_karp": 76983676.7,
    "dinic_protok": 544.3,
    "dinic": 6270994
   },
   {
    "n": 10000,
    "greedy_protok": 427.7,
    "greedy": 29739785.7,
    "ford_fulkerson_protok": 482.7,
    "ford_fulkerson": 248852978.7,
    "edmonds_karp_protok": 482.7,
    "edmonds_karp": 235015405.3,
    "dinic_protok": 482.7,
    "dinic": 27270343.3
   }
  ],
  "uparivanje": [
   {
    "n": 10,
    "greedy_protok": 3.5,
    "greedy": 1517.1,
    "ford_fulkerson_protok": 4,
    "ford_fulkerson": 2336.9,
    "edmonds_karp_protok": 4,
    "edmonds_karp": 2457.1,
    "dinic_protok": 4,
    "dinic": 2007.3
   },
   {
    "n": 30,
    "greedy_protok": 12,
    "greedy": 6287.8,
    "ford_fulkerson_protok": 13.4,
    "ford_fulkerson": 10398.1,
    "edmonds_karp_protok": 13.4,
    "edmonds_karp": 12499.6,
    "dinic_protok": 13.4,
    "dinic": 7471.8
   },
   {
    "n": 100,
    "greedy_protok": 38.7,
    "greedy": 37952.5,
    "ford_fulkerson_protok": 44.7,
    "ford_fulkerson": 64173.3,
    "edmonds_karp_protok": 44.7,
    "edmonds_karp": 84446.3,
    "dinic_protok": 44.7,
    "dinic": 33595.4
   },
   {
    "n": 300,
    "greedy_protok": 121.3,
    "greedy": 182001.7,
    "ford_fulkerson_protok": 141.7,
    "ford_fulkerson": 319126.9,
    "edmonds_karp_protok": 141.7,
    "edmonds_karp": 545183.1,
    "dinic_protok": 141.7,
    "dinic": 158043
   },
   {
    "n": 1000,
    "greedy_protok": 411.7,
    "greedy": 1178757.8,
    "ford_fulkerson_protok": 468.3,
    "ford_fulkerson": 2111278.8,
    "edmonds_karp_protok": 468.3,
    "edmonds_karp": 4829076,
    "dinic_protok": 468.3,
    "dinic": 614113.1
   },
   {
    "n": 3000,
    "greedy_protok": 1233.3,
    "greedy": 10444363,
    "ford_fulkerson_protok": 1407.7,
    "ford_fulkerson": 18912921,
    "edmonds_karp_protok": 1407.7,
    "edmonds_karp": 53600832.7,
    "dinic_protok": 1407.7,
    "dinic": 2607488.3
   },
   {
    "n": 10000,
    "greedy_protok": 4118.3,
    "greedy": 139922828,
    "ford_fulkerson_protok": 4687.7,
    "ford_fulkerson": 217506621.7,
    "edmonds_karp_protok": 4687.7,
    "edmonds_karp": 697987736,
    "dinic_protok": 4687.7,
    "dinic": 10482983.3
   }
  ]
 },
 "concepts": []
};
