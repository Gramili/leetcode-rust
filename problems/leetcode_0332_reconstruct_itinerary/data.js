// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "/// Prvi put koji potroši sve karte je i najmanji, jer se bira po abecedi.\npub fn find_itinerary(tickets: Vec<Vec<String>>) -> Vec<String> {\n    // true znači da su od poslednjeg aerodroma potrošene sve karte\n    fn fly<'a>(\n        tickets: &[(&'a str, &'a str)],\n        used: &mut [bool],\n        route: &mut Vec<&'a str>,\n    ) -> bool {\n        if route.len() > tickets.len() {\n            return true;\n        }\n        let at = route[route.len() - 1];\n        // karte sa istog aerodroma stoje zajedno, po odredištu\n        let start = tickets.partition_point(|t| t.0 < at);\n        let mut failed = \"\";\n        for (i, &(from, to)) in tickets.iter().enumerate().skip(start) {\n            if from != at {\n                break;\n            }\n            // druga karta za isto mesto bi propala na isti način\n            if used[i] || to == failed {\n                continue;\n            }\n            used[i] = true;\n            route.push(to);\n            if fly(tickets, used, route) {\n                return true;\n            }\n            // odavde se ne može do kraja: karta se vraća\n            route.pop();\n            used[i] = false;\n            failed = to;\n        }\n        false\n    }\n\n    let mut sorted: Vec<(&str, &str)> = tickets\n        .iter()\n        .map(|t| (t[0].as_str(), t[1].as_str()))\n        .collect();\n    sorted.sort_unstable();\n    let mut used = vec![false; sorted.len()];\n    let mut route = Vec::with_capacity(sorted.len() + 1);\n    route.push(\"JFK\");\n    fly(&sorted, &mut used, &mut route);\n    route.into_iter().map(String::from).collect()\n}\n",
  "hierholzer": "/// Aerodrom ulazi u zapis tek kad su sve karte sa njega potrošene.\npub fn find_itinerary(tickets: Vec<Vec<String>>) -> Vec<String> {\n    // tri slova u jedan broj; veći broj je i kasnije po abecedi\n    let number = |s: &str| s.bytes().fold(0, |n, b| n << 8 | u32::from(b));\n    let name = |n: u32| {\n        let [_, a, b, c] = n.to_be_bytes();\n        String::from_iter([a, b, c].map(char::from))\n    };\n\n    let mut sorted: Vec<(u32, u32)> = tickets\n        .iter()\n        .map(|t| (number(&t[0]), number(&t[1])))\n        .collect();\n    sorted.sort_unstable();\n    // karte sa istog aerodroma su zajedno; ovo je mesto prve od njih\n    let first_from = |at: u32| sorted.partition_point(|t| t.0 < at);\n    // na mestu prve karte aerodroma piše koja je sledeća nepotrošena\n    let mut next: Vec<usize> = (0..=sorted.len()).collect();\n\n    let jfk = number(\"JFK\");\n    let mut path = vec![(jfk, first_from(jfk))];\n    let mut route = Vec::with_capacity(sorted.len() + 1);\n    while let Some(&(at, first)) = path.last() {\n        match sorted.get(next[first]) {\n            // ima još karata odavde: leti dalje\n            Some(&(from, to)) if from == at => {\n                next[first] += 1;\n                path.push((to, first_from(to)));\n            }\n            // nema više: iza ovog mesta dolazi samo ono što je već u zapisu\n            _ => {\n                path.pop();\n                route.push(name(at));\n            }\n        }\n    }\n    route.reverse();\n    route\n}\n",
  "look_ahead": "/// Karta se troši samo ako se posle nje stiže do svih preostalih.\npub fn find_itinerary(tickets: Vec<Vec<String>>) -> Vec<String> {\n    // koliko se nepotrošenih karata može doseći sa aerodroma `from`\n    fn reachable(tickets: &[(&str, &str)], used: &[bool], from: &str) -> usize {\n        let mut seen = vec![false; tickets.len()];\n        let mut waiting = vec![from];\n        let mut found = 0;\n        while let Some(at) = waiting.pop() {\n            let start = tickets.partition_point(|t| t.0 < at);\n            for i in start..tickets.len() {\n                // tuđa karta, ili aerodrom koji je već pregledan\n                if tickets[i].0 != at || seen[i] {\n                    break;\n                }\n                seen[i] = true;\n                if !used[i] {\n                    found += 1;\n                    waiting.push(tickets[i].1);\n                }\n            }\n        }\n        found\n    }\n\n    let mut sorted: Vec<(&str, &str)> = tickets\n        .iter()\n        .map(|t| (t[0].as_str(), t[1].as_str()))\n        .collect();\n    sorted.sort_unstable();\n    let n = sorted.len();\n    let mut used = vec![false; n];\n    let mut route = vec![\"JFK\"];\n    for left in (0..n).rev() {\n        let at = route[route.len() - 1];\n        let start = sorted.partition_point(|t| t.0 < at);\n        let mut options = (start..n)\n            .take_while(|&i| sorted[i].0 == at)\n            .filter(|&i| !used[i]);\n        let first = options.next().expect(\"zadatak garantuje put\");\n        let second = options.next();\n        // proba: karta `first` je potrošena, stiže li se do svih ostalih?\n        used[first] = true;\n        let chosen = match second {\n            // najviše jedna karta je pogrešna, pa je sledeća sigurno dobra\n            Some(other) if reachable(&sorted, &used, sorted[first].1) < left => other,\n            // jedina karta se ne proverava: izbora ionako nema\n            _ => first,\n        };\n        used[first] = false;\n        used[chosen] = true;\n        route.push(sorted[chosen].1);\n    }\n    route.into_iter().map(String::from).collect()\n}\n"
 },
 "bench": {
  "hub": [
   {
    "n": 10,
    "backtracking": 1903.5,
    "look_ahead": 4257.5,
    "hierholzer": 1632,
    "hash_map": 2783,
    "recursive": 2541.2,
    "coded_backtracking": 1423.2
   },
   {
    "n": 20,
    "backtracking": 4375.6,
    "look_ahead": 13681.2,
    "hierholzer": 3121.6,
    "hash_map": 5438.8,
    "recursive": 5107,
    "coded_backtracking": 2848.4
   },
   {
    "n": 30,
    "backtracking": 6825.4,
    "look_ahead": 26762.8,
    "hierholzer": 4555.6,
    "hash_map": 10281.5,
    "recursive": 10081.8,
    "coded_backtracking": 4237.2
   },
   {
    "n": 100,
    "backtracking": 36301,
    "look_ahead": 279966,
    "hierholzer": 22442.7,
    "hash_map": 33881.1,
    "recursive": 34517.4,
    "coded_backtracking": 23174.6
   },
   {
    "n": 300,
    "backtracking": 149412.8,
    "look_ahead": 2739806.5,
    "hierholzer": 72058.9,
    "hash_map": 108197.8,
    "recursive": 108989.4,
    "coded_backtracking": 86745
   }
  ],
  "random": [
   {
    "n": 10,
    "backtracking": 1994.4,
    "look_ahead": 6024.8,
    "hierholzer": 1686.5,
    "hash_map": 2476.4,
    "recursive": 2192.2,
    "coded_backtracking": 1463.6
   },
   {
    "n": 20,
    "backtracking": 4615.2,
    "look_ahead": 21841.4,
    "hierholzer": 3191.7,
    "hash_map": 5009.3,
    "recursive": 4172.8,
    "coded_backtracking": 2739.9
   },
   {
    "n": 30,
    "backtracking": null,
    "look_ahead": 39400.7,
    "hierholzer": 4100,
    "hash_map": 6470.4,
    "recursive": 6121.1,
    "coded_backtracking": null
   },
   {
    "n": 100,
    "backtracking": null,
    "look_ahead": 412262.6,
    "hierholzer": 19771.8,
    "hash_map": 26403.6,
    "recursive": 26280,
    "coded_backtracking": null
   },
   {
    "n": 300,
    "backtracking": null,
    "look_ahead": 4247908.2,
    "hierholzer": 59331.5,
    "hash_map": 81500.8,
    "recursive": 85518.6,
    "coded_backtracking": null
   }
  ],
  "trap": [
   {
    "n": 10,
    "backtracking": 4469.6,
    "look_ahead": 3526.3,
    "hierholzer": 1424.1,
    "hash_map": 2391.3,
    "recursive": 2044.3,
    "coded_backtracking": 1881.5
   },
   {
    "n": 20,
    "backtracking": 28615806.4,
    "look_ahead": 12431.7,
    "hierholzer": 3220.5,
    "hash_map": 5506.6,
    "recursive": 5220.7,
    "coded_backtracking": 7498643.2
   },
   {
    "n": 30,
    "backtracking": null,
    "look_ahead": 20190.5,
    "hierholzer": 4045.9,
    "hash_map": 8976.8,
    "recursive": 8901.7,
    "coded_backtracking": null
   },
   {
    "n": 100,
    "backtracking": null,
    "look_ahead": 184390.1,
    "hierholzer": 19685.5,
    "hash_map": 30021.2,
    "recursive": 30692.3,
    "coded_backtracking": null
   },
   {
    "n": 300,
    "backtracking": null,
    "look_ahead": 1723938.8,
    "hierholzer": 61089.1,
    "hash_map": 96465.1,
    "recursive": 94932.9,
    "coded_backtracking": null
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Graph",
     "graf.html"
    ],
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Eulerian path",
     "ojlerov-put.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "Stack",
     "stek.html"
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
     "fold",
     "fold.html"
    ],
    [
     "from_be_bytes and to_be_bytes",
     "from-be-bytes-i-to-be-bytes.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
