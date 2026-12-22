// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "reach": "use std::cmp::Reverse;\n\n/// Za svaki čvor spisak čvorova u koje iz njega vodi strelica.\npub type Graph = [Vec<usize>];\n/// Svi čvorovi, tako da svaka strelica ide sleva udesno.\npub type Order = Vec<usize>;\n/// Čvorovi kruga: iz svakog strelica u sledeći, iz poslednjeg u prvi.\npub type Cycle = Vec<usize>;\n\npub fn order(graph: &Graph) -> Result<Order, Cycle> {\n    let n = graph.len();\n    // Koliko čvorova se nalazi iza svakog.\n    let mut behind = Vec::with_capacity(n);\n    let mut seen = vec![false; n];\n    let mut prev = vec![0usize; n];\n    for origin in 0..n {\n        // Nova pretraga ne zna ništa o prethodnim: zato je ovo sporo, i\n        // zato su ovde dovoljne dve boje, viđen i neviđen.\n        seen.fill(false);\n        let mut count = 0usize;\n        let mut stack = vec![origin];\n        while let Some(u) = stack.pop() {\n            for &v in &graph[u] {\n                if v == origin {\n                    // Vratili smo se na polazak. Zapisi nas vode unazad.\n                    let (mut cycle, mut x) = (vec![u], u);\n                    while x != origin {\n                        x = prev[x];\n                        cycle.push(x);\n                    }\n                    cycle.reverse();\n                    return Err(cycle);\n                }\n                // Viđen čvor samo znači da do njega vode dva puta.\n                if !seen[v] {\n                    seen[v] = true;\n                    prev[v] = u;\n                    count += 1;\n                    stack.push(v);\n                }\n            }\n        }\n        behind.push(count);\n    }\n    // Za strelicu u -> v, iza u je v i sve što je iza v, dakle bar za\n    // jedan više. Zato opadajući broj daje ispravan redosled.\n    let mut order: Vec<usize> = (0..n).collect();\n    order.sort_by_key(|&v| Reverse(behind[v]));\n    Ok(order)\n}\n",
  "recursive": "/// Za svaki čvor spisak čvorova u koje iz njega vodi strelica.\npub type Graph = [Vec<usize>];\n/// Svi čvorovi, tako da svaka strelica ide sleva udesno.\npub type Order = Vec<usize>;\n/// Čvorovi kruga: iz svakog strelica u sledeći, iz poslednjeg u prvi.\npub type Cycle = Vec<usize>;\n\n#[derive(Clone, Copy, PartialEq)]\nenum Color {\n    New,    // još nismo ušli\n    OnPath, // ušli smo, a nismo izašli: deo puta kojim se sada ide\n    Done,   // izašli smo, i sve iza njega je pregledano\n}\n\nstruct Walk<'a> {\n    graph: &'a Graph,\n    color: Vec<Color>,\n    path: Vec<usize>,\n    finished: Vec<usize>,\n}\n\nimpl Walk<'_> {\n    fn visit(&mut self, u: usize) -> Result<(), Cycle> {\n        self.color[u] = Color::OnPath;\n        self.path.push(u);\n        // Kopija reference: petlja tako ne drži pozajmljen ceo self.\n        let graph = self.graph;\n        for &v in &graph[u] {\n            match self.color[v] {\n                // Znak pitanja prosleđuje nađeni krug kroz sve pozive.\n                Color::New => self.visit(v)?,\n                // Od v se stiglo do u, a sada i od u do v.\n                Color::OnPath => {\n                    let before = self.path.iter().take_while(|&&x| x != v);\n                    return Err(self.path[before.count()..].to_vec());\n                }\n                // Iz v se do u ne stiže: videlo bi se dok je v bio na putu.\n                Color::Done => {}\n            }\n        }\n        // Svi u koje u vodi su završeni, dakle već zapisani pre njega.\n        self.path.pop();\n        self.color[u] = Color::Done;\n        self.finished.push(u);\n        Ok(())\n    }\n}\n\npub fn order(graph: &Graph) -> Result<Order, Cycle> {\n    let n = graph.len();\n    let mut walk = Walk {\n        graph,\n        color: vec![Color::New; n],\n        path: Vec::new(),\n        finished: Vec::with_capacity(n),\n    };\n    // Iz jednog čvora se ne mora stići u sve, pa krećemo iz svakog.\n    for root in 0..n {\n        if walk.color[root] == Color::New {\n            walk.visit(root)?;\n        }\n    }\n    // Prvi završen ide na kraj.\n    walk.finished.reverse();\n    Ok(walk.finished)\n}\n",
  "stack": "/// Za svaki čvor spisak čvorova u koje iz njega vodi strelica.\npub type Graph = [Vec<usize>];\n/// Svi čvorovi, tako da svaka strelica ide sleva udesno.\npub type Order = Vec<usize>;\n/// Čvorovi kruga: iz svakog strelica u sledeći, iz poslednjeg u prvi.\npub type Cycle = Vec<usize>;\n\npub fn order(graph: &Graph) -> Result<Order, Cycle> {\n    #[derive(Clone, Copy, PartialEq)]\n    enum Color {\n        New,    // još nismo ušli\n        OnPath, // na steku je\n        Done,   // skinut sa steka, i sve iza njega je pregledano\n    }\n\n    let n = graph.len();\n    let mut color = vec![Color::New; n];\n    let mut finished = Vec::with_capacity(n);\n    // Par: čvor, i iterator kroz njegove susede. Iterator sam pamti dokle\n    // se stiglo, kao što bi to pamtio prekinuti rekurzivni poziv.\n    let mut stack = Vec::new();\n    for root in 0..n {\n        if color[root] != Color::New {\n            continue;\n        }\n        color[root] = Color::OnPath;\n        stack.push((root, graph[root].iter()));\n        // Vrh se samo gleda, ne skida: možda još ima suseda.\n        while let Some((u, rest)) = stack.last_mut() {\n            let u = *u;\n            // Dalje po susedima čvora u, od mesta gde je stao. Završene\n            // preskačemo: iz njih se do u ne stiže.\n            let ahead = rest.find(|&&v| color[v] != Color::Done);\n            match ahead {\n                Some(&v) if color[v] == Color::New => {\n                    color[v] = Color::OnPath;\n                    stack.push((v, graph[v].iter()));\n                }\n                // Nije ni nov ni završen, dakle čeka na steku. Na steku je\n                // tačno trenutni put, a krug je njegov deo od v do vrha.\n                Some(&v) => {\n                    let path = stack.iter().map(|&(x, _)| x);\n                    return Err(path.skip_while(|&x| x != v).collect());\n                }\n                // Suseda više nema, pa je u završen i tek sad se skida.\n                None => {\n                    color[u] = Color::Done;\n                    finished.push(u);\n                    stack.pop();\n                }\n            }\n        }\n    }\n    // Prvi završen ide na kraj.\n    finished.reverse();\n    Ok(finished)\n}\n"
 },
 "bench": {
  "lanac": [
   {
    "n": 10,
    "reach": 893.5,
    "recursive": 292.7,
    "stack": 329.7
   },
   {
    "n": 100,
    "reach": 35315.1,
    "recursive": 1578.2,
    "stack": 1669.6
   },
   {
    "n": 1000,
    "reach": 3980504.5,
    "recursive": 18174,
    "stack": 17936.4
   },
   {
    "n": 10000,
    "reach": 840146099,
    "recursive": 261263.5,
    "stack": 223814
   },
   {
    "n": 100000,
    "reach": null,
    "recursive": 8517288,
    "stack": 4807605
   }
  ],
  "redak": [
   {
    "n": 10,
    "reach": 1867.3,
    "recursive": 310.6,
    "stack": 373.8
   },
   {
    "n": 100,
    "reach": 42570.4,
    "recursive": 3331.7,
    "stack": 3719.8
   },
   {
    "n": 1000,
    "reach": 780913.2,
    "recursive": 33962.2,
    "stack": 36120.8
   },
   {
    "n": 10000,
    "reach": 16035371.5,
    "recursive": 448704,
    "stack": 444321.7
   },
   {
    "n": 100000,
    "reach": null,
    "recursive": 9191852.5,
    "stack": 9261621
   }
  ],
  "gust": [
   {
    "n": 10,
    "reach": 1803.9,
    "recursive": 329.1,
    "stack": 400.1
   },
   {
    "n": 100,
    "reach": 212774,
    "recursive": 8670.7,
    "stack": 8509.7
   },
   {
    "n": 1000,
    "reach": 127083502,
    "recursive": 524674.6,
    "stack": 446117.4
   },
   {
    "n": 3000,
    "reach": null,
    "recursive": 3986229.8,
    "stack": 3303040.8
   }
  ],
  "dubina": [
   {
    "n": 2,
    "recursive": 21730
   },
   {
    "n": 8,
    "recursive": 86851
   }
  ]
 },
 "concepts": []
};
