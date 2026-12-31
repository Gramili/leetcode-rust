// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "both_ways": "/// `graph[u]` su čvorovi u koje iz `u` vodi strelica.\npub fn groups(graph: &[Vec<usize>]) -> Vec<Vec<usize>> {\n    type Graph = [Vec<usize>];\n\n    /// Sve do čega se iz `start` stiže; oznaka tih čvorova je `start + 1`.\n    fn reach(g: &Graph, start: usize, mark: &mut [usize]) -> Vec<usize> {\n        mark[start] = start + 1;\n        let mut found = vec![start];\n        let mut next = 0;\n        while next < found.len() {\n            for &v in &g[found[next]] {\n                if mark[v] != start + 1 {\n                    mark[v] = start + 1;\n                    found.push(v);\n                }\n            }\n            next += 1;\n        }\n        found\n    }\n\n    let n = graph.len();\n    // Isti graf sa svim strelicama okrenutim naopako.\n    let mut reversed = vec![Vec::new(); n];\n    for (u, list) in graph.iter().enumerate() {\n        for &v in list {\n            reversed[v].push(u);\n        }\n    }\n    let mut taken = vec![false; n];\n    // Oznaka je broj polaska, pa stare same prestaju da važe i između dva\n    // polaska ništa ne mora da se briše.\n    let (mut ahead, mut behind) = (vec![0; n], vec![0; n]);\n    let mut groups = Vec::new();\n    for u in 0..n {\n        // Čvor je već u nečijoj grupi.\n        if taken[u] {\n            continue;\n        }\n        let forward = reach(graph, u, &mut ahead);\n        // Po okrenutom grafu: svi iz kojih se stiže u `u`.\n        reach(&reversed, u, &mut behind);\n        let mut group = Vec::new();\n        for v in forward {\n            // Od `u` do `v` se stiže, a ovde se pita i za povratak.\n            if behind[v] == u + 1 {\n                taken[v] = true;\n                group.push(v);\n            }\n        }\n        groups.push(group);\n    }\n    groups\n}\n",
  "kosaraju": "/// `graph[u]` su čvorovi u koje iz `u` vodi strelica.\n/// Grupe izlaze tako da svaka strelica vodi u istu ili kasniju grupu.\npub fn groups(graph: &[Vec<usize>]) -> Vec<Vec<usize>> {\n    let n = graph.len();\n    let mut reversed = vec![Vec::new(); n];\n    for (u, list) in graph.iter().enumerate() {\n        for &v in list {\n            reversed[v].push(u);\n        }\n    }\n\n    // Prvi prolaz: ko kad izađe iz pretrage u dubinu.\n    let mut seen = vec![false; n];\n    let mut finished = Vec::with_capacity(n);\n    // Uz čvor stoji i koja je njegova strelica sledeća.\n    let mut path: Vec<(usize, usize)> = Vec::new();\n    for root in 0..n {\n        if seen[root] {\n            continue;\n        }\n        seen[root] = true;\n        path.push((root, 0));\n        while let Some((u, next)) = path.last_mut() {\n            if let Some(&v) = graph[*u].get(*next) {\n                *next += 1;\n                if !seen[v] {\n                    seen[v] = true;\n                    path.push((v, 0));\n                }\n            } else {\n                // Sve iza čvora je pregledano, i on se zapisuje.\n                finished.push(*u);\n                path.pop();\n            }\n        }\n    }\n\n    // Drugi prolaz: od poslednjeg završenog, strelicama unazad.\n    let mut taken = vec![false; n];\n    let mut groups = Vec::new();\n    for &root in finished.iter().rev() {\n        if taken[root] {\n            continue;\n        }\n        taken[root] = true;\n        let mut group = vec![root];\n        let mut next = 0;\n        while next < group.len() {\n            for &v in &reversed[group[next]] {\n                // Ko je slobodan i vodi ovamo, pripada ovoj grupi.\n                if !taken[v] {\n                    taken[v] = true;\n                    group.push(v);\n                }\n            }\n            next += 1;\n        }\n        groups.push(group);\n    }\n    groups\n}\n",
  "recursive": "/// `graph[u]` su čvorovi u koje iz `u` vodi strelica.\n/// Grupe izlaze tako da svaka strelica vodi u istu ili raniju grupu.\npub fn groups(graph: &[Vec<usize>]) -> Vec<Vec<usize>> {\n    struct Search<'a> {\n        graph: &'a [Vec<usize>],\n        /// Redni broj ulaska; 0 znači da čvor još nije viđen.\n        entered: Vec<usize>,\n        /// Najraniji čvor sa steka za koji se zna da se do njega stiže.\n        low: Vec<usize>,\n        /// Ušli su, a grupa im još nije zatvorena.\n        waiting: Vec<usize>,\n        is_waiting: Vec<bool>,\n        clock: usize,\n        groups: Vec<Vec<usize>>,\n    }\n\n    impl Search<'_> {\n        fn visit(&mut self, u: usize) {\n            self.clock += 1;\n            self.entered[u] = self.clock;\n            self.low[u] = self.clock;\n            self.waiting.push(u);\n            self.is_waiting[u] = true;\n            let graph = self.graph;\n            for &v in &graph[u] {\n                if self.entered[v] == 0 {\n                    self.visit(v);\n                    // Dokle stiže `v`, stiže i `u`.\n                    self.low[u] = self.low[u].min(self.low[v]);\n                } else if self.is_waiting[v] {\n                    // Povratak u nekoga čija grupa još nije zatvorena.\n                    self.low[u] = self.low[u].min(self.entered[v]);\n                }\n            }\n            // Niko odavde ne stiže ispred `u`: grupa počinje baš ovde.\n            if self.low[u] == self.entered[u] {\n                let mut group = Vec::new();\n                while let Some(v) = self.waiting.pop() {\n                    self.is_waiting[v] = false;\n                    group.push(v);\n                    if v == u {\n                        break;\n                    }\n                }\n                self.groups.push(group);\n            }\n        }\n    }\n\n    let n = graph.len();\n    let mut search = Search {\n        graph,\n        entered: vec![0; n],\n        low: vec![0; n],\n        waiting: Vec::new(),\n        is_waiting: vec![false; n],\n        clock: 0,\n        groups: Vec::new(),\n    };\n    for root in 0..n {\n        if search.entered[root] == 0 {\n            search.visit(root);\n        }\n    }\n    search.groups\n}\n",
  "tarjan": "/// `graph[u]` su čvorovi u koje iz `u` vodi strelica.\n/// Grupe izlaze tako da svaka strelica vodi u istu ili raniju grupu.\npub fn groups(graph: &[Vec<usize>]) -> Vec<Vec<usize>> {\n    let n = graph.len();\n    // Redni broj ulaska; 0 znači da čvor još nije viđen.\n    let mut entered = vec![0; n];\n    // Najraniji čvor sa steka za koji se zna da se do njega stiže.\n    let mut low = vec![0; n];\n    // Ušli su, a grupa im još nije zatvorena.\n    let mut waiting = Vec::new();\n    let mut is_waiting = vec![false; n];\n    // Put od korena do trenutnog čvora, i koja je čija sledeća strelica.\n    let mut path: Vec<(usize, usize)> = Vec::new();\n    let mut clock = 0;\n    let mut groups = Vec::new();\n    for root in 0..n {\n        if entered[root] == 0 {\n            path.push((root, 0));\n        }\n        while let Some((u, next)) = path.last_mut() {\n            let u = *u;\n            // Prvi dolazak u čvor; kasniji povraci ovo preskaču.\n            if entered[u] == 0 {\n                clock += 1;\n                entered[u] = clock;\n                low[u] = clock;\n                waiting.push(u);\n                is_waiting[u] = true;\n            }\n            if let Some(&v) = graph[u].get(*next) {\n                *next += 1;\n                if entered[v] == 0 {\n                    // Umesto poziva funkcije: novi red na kraju puta.\n                    path.push((v, 0));\n                } else if is_waiting[v] {\n                    low[u] = low[u].min(entered[v]);\n                }\n                continue;\n            }\n            // Strelica više nema: izlazak iz čvora.\n            path.pop();\n            // Ono što bi rekurzija uradila odmah posle povratka.\n            if let Some(&(parent, _)) = path.last() {\n                low[parent] = low[parent].min(low[u]);\n            }\n            // Niko odavde ne stiže ispred `u`: grupa počinje baš ovde.\n            if low[u] == entered[u] {\n                let mut group = Vec::new();\n                while let Some(v) = waiting.pop() {\n                    is_waiting[v] = false;\n                    group.push(v);\n                    if v == u {\n                        break;\n                    }\n                }\n                groups.push(group);\n            }\n        }\n    }\n    groups\n}\n"
 },
 "bench": {
  "slucajan": [
   {
    "n": 10,
    "grupa": 2,
    "najveca": 9,
    "both_ways": 2188.7,
    "kosaraju": 1683.5,
    "recursive": 745.8,
    "tarjan": 972.5
   },
   {
    "n": 100,
    "grupa": 4,
    "najveca": 97,
    "both_ways": 27565.9,
    "kosaraju": 16441.7,
    "recursive": 4114.7,
    "tarjan": 5620.8
   },
   {
    "n": 1000,
    "grupa": 59,
    "najveca": 942,
    "both_ways": 1051914.8,
    "kosaraju": 146082.2,
    "recursive": 37120.2,
    "tarjan": 44359
   },
   {
    "n": 10000,
    "grupa": 602,
    "najveca": 9399,
    "both_ways": 135911386,
    "kosaraju": 1987200.4,
    "recursive": 585948.1,
    "tarjan": 671905.3
   },
   {
    "n": 100000,
    "grupa": 6016,
    "najveca": 93985,
    "both_ways": null,
    "kosaraju": 38377420,
    "recursive": 15882937,
    "tarjan": 11627508
   },
   {
    "n": 1000000,
    "grupa": 59444,
    "najveca": 940557,
    "both_ways": null,
    "kosaraju": 911799327,
    "recursive": 307246891,
    "tarjan": 317753083
   }
  ],
  "moduli": [
   {
    "n": 10,
    "grupa": 6,
    "najveca": 5,
    "both_ways": 3102.5,
    "kosaraju": 1379.6,
    "recursive": 719.5,
    "tarjan": 922.8
   },
   {
    "n": 100,
    "grupa": 80,
    "najveca": 5,
    "both_ways": 109431.5,
    "kosaraju": 15864.3,
    "recursive": 5955.3,
    "tarjan": 7491.9
   },
   {
    "n": 1000,
    "grupa": 800,
    "najveca": 5,
    "both_ways": 3828719,
    "kosaraju": 157316.2,
    "recursive": 67469.3,
    "tarjan": 72426.7
   },
   {
    "n": 10000,
    "grupa": 8000,
    "najveca": 5,
    "both_ways": 208157915,
    "kosaraju": 1582280.6,
    "recursive": 658190.9,
    "tarjan": 694187.9
   },
   {
    "n": 100000,
    "grupa": 80000,
    "najveca": 5,
    "both_ways": null,
    "kosaraju": 24895438,
    "recursive": 9155669,
    "tarjan": 8673997
   },
   {
    "n": 1000000,
    "grupa": 800000,
    "najveca": 5,
    "both_ways": null,
    "kosaraju": 472710432,
    "recursive": 155975723,
    "tarjan": 142066683
   }
  ],
  "lanac": [
   {
    "n": 10,
    "grupa": 10,
    "najveca": 1,
    "both_ways": 4042.1,
    "kosaraju": 1266.8,
    "recursive": 931,
    "tarjan": 1091.8
   },
   {
    "n": 100,
    "grupa": 100,
    "najveca": 1,
    "both_ways": 148439.4,
    "kosaraju": 12333.4,
    "recursive": 9029.7,
    "tarjan": 9335.6
   },
   {
    "n": 1000,
    "grupa": 1000,
    "najveca": 1,
    "both_ways": 7033437,
    "kosaraju": 123668.1,
    "recursive": 87202.3,
    "tarjan": 78308.4
   },
   {
    "n": 10000,
    "grupa": 10000,
    "najveca": 1,
    "both_ways": 596978598,
    "kosaraju": 1226579.1,
    "recursive": 858359.2,
    "tarjan": 761996.1
   },
   {
    "n": 100000,
    "grupa": 100000,
    "najveca": 1,
    "both_ways": null,
    "kosaraju": 13625848,
    "recursive": 10050291,
    "tarjan": 8273338
   },
   {
    "n": 1000000,
    "grupa": 1000000,
    "najveca": 1,
    "both_ways": null,
    "kosaraju": 185411109,
    "recursive": 119810976,
    "tarjan": 110074744
   }
  ]
 },
 "concepts": []
};
