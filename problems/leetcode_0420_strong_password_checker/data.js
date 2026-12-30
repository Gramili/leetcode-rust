// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "remainders": "pub fn strong_password_checker(password: String) -> i32 {\n    let bytes = password.as_bytes();\n    let has = |kind: fn(&u8) -> bool| bytes.iter().any(kind);\n    let kinds = [\n        has(u8::is_ascii_lowercase),\n        has(u8::is_ascii_uppercase),\n        has(u8::is_ascii_digit),\n    ];\n    let missing = kinds.iter().filter(|found| !**found).count();\n\n    // Prekratka: ubačeni znakovi usput donose vrste i prekidaju niz.\n    if bytes.len() < 6 {\n        return missing.max(6 - bytes.len()) as i32;\n    }\n\n    // Koliko zamena traže svi nizovi, i koliko nizova ima koji ostatak.\n    let mut replace = 0;\n    let mut with_remainder = [0; 3];\n    for same in bytes.chunk_by(|a, b| a == b) {\n        if same.len() >= 3 {\n            replace += same.len() / 3;\n            with_remainder[same.len() % 3] += 1;\n        }\n    }\n\n    // Višak se mora obrisati. Prvo tamo gde jedno brisanje štedi zamenu.\n    let excess = bytes.len().saturating_sub(20);\n    let by_one = with_remainder[0].min(excess);\n    let left = excess - by_one;\n    // Zatim gde štede dva, pa svuda gde štede tri.\n    let by_two = with_remainder[1].min(left / 2);\n    let left = left - 2 * by_two;\n    // Brisanja može biti više nego što ima šta da se uštedi.\n    let replace = (replace - by_one - by_two).saturating_sub(left / 3);\n\n    (excess + missing.max(replace)) as i32\n}\n",
  "run_heap": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\npub fn strong_password_checker(password: String) -> i32 {\n    let bytes = password.as_bytes();\n    let has = |kind: fn(&u8) -> bool| bytes.iter().any(kind);\n    let kinds = [\n        has(u8::is_ascii_lowercase),\n        has(u8::is_ascii_uppercase),\n        has(u8::is_ascii_digit),\n    ];\n    let missing = kinds.iter().filter(|found| !**found).count();\n\n    // Prekratka: ubačeni znakovi usput donose vrste i prekidaju niz.\n    if bytes.len() < 6 {\n        return missing.max(6 - bytes.len()) as i32;\n    }\n\n    // Na vrhu je niz sa najmanjim ostatkom pri deljenju sa 3.\n    let same = bytes.chunk_by(|a, b| a == b).map(<[u8]>::len);\n    let long = same.filter(|&run| run >= 3);\n    let mut runs: BinaryHeap<_> = long.map(|run| Reverse((run % 3, run))).collect();\n\n    let excess = bytes.len().saturating_sub(20);\n    for _ in 0..excess {\n        // Kad dugih nizova više nema, briše se bilo šta, bez uštede.\n        let Some(Reverse((_, run))) = runs.pop() else {\n            break;\n        };\n        let left = run - 1;\n        if left >= 3 {\n            runs.push(Reverse((left % 3, left)));\n        }\n    }\n\n    // Preostali nizovi se prekidaju zamenom svakog trećeg znaka.\n    let replace: usize = runs.iter().map(|Reverse((_, run))| run / 3).sum();\n    (excess + missing.max(replace)) as i32\n}\n",
  "state_search": "use std::collections::HashSet;\n\npub fn strong_password_checker(password: String) -> i32 {\n    /// Sve što o lozinki treba znati. Znakovi sami nisu važni.\n    #[derive(Clone, PartialEq, Eq, Hash)]\n    struct State {\n        len: usize,\n        missing: usize,\n        /// Dužine nizova od bar tri ista znaka, uređene.\n        runs: Vec<usize>,\n    }\n\n    impl State {\n        /// Stanja posle poteza koji od jednog niza skine `by` znakova: po\n        /// jedno za svaki niz, i još jedno kad potez nije ni u jednom.\n        fn hit(&self, by: usize) -> Vec<State> {\n            let mut after = vec![self.clone()];\n            for run in 0..self.runs.len() {\n                let mut next = self.clone();\n                next.runs[run] -= by;\n                // niz od dva ista znaka više ništa ne kvari\n                next.runs.retain(|&r| r >= 3);\n                next.runs.sort_unstable();\n                after.push(next);\n            }\n            after\n        }\n    }\n\n    let has = |kind: fn(&u8) -> bool| password.as_bytes().iter().any(kind);\n    let kinds = [\n        has(u8::is_ascii_lowercase),\n        has(u8::is_ascii_uppercase),\n        has(u8::is_ascii_digit),\n    ];\n    let same = password.as_bytes().chunk_by(|a, b| a == b);\n    let mut runs: Vec<usize> = same.map(<[u8]>::len).filter(|&r| r >= 3).collect();\n    runs.sort_unstable();\n    let start = State {\n        len: password.len(),\n        missing: kinds.iter().filter(|found| !**found).count(),\n        runs,\n    };\n\n    let mut seen = HashSet::from([start.clone()]);\n    let mut layer = vec![start];\n    for steps in 0.. {\n        let mut next_layer = Vec::new();\n        for state in layer {\n            let State { len, missing, .. } = state;\n            if (6..=20).contains(&len) && missing == 0 && state.runs.is_empty() {\n                return steps;\n            }\n            // Nov znak može odmah da bude i jedna od vrsta koje nedostaju.\n            let filled = missing.saturating_sub(1);\n            let mut moves = Vec::new();\n\n            if len > 6 {\n                // Brisanje: niz je kraći za jedan.\n                for next in state.hit(1) {\n                    moves.push(State {\n                        len: len - 1,\n                        ..next\n                    });\n                }\n            }\n            // Predugačka samo briše: višak mora napolje, a redosled poteza\n            // ne menja njihov broj, pa brisanja mogu da budu prva.\n            if (1..=20).contains(&len) {\n                // Zamena: xxxxx postaje xx?xx, pa niz gubi tri znaka.\n                for next in state.hit(3) {\n                    moves.push(State {\n                        missing: filled,\n                        ..next\n                    });\n                }\n            }\n            if len < 20 {\n                // Ubacivanje: xxxxx postaje xx?xxx, pa niz gubi dva.\n                for next in state.hit(2) {\n                    let len = len + 1;\n                    moves.push(State {\n                        len,\n                        missing: filled,\n                        ..next\n                    });\n                }\n            }\n\n            for next in moves {\n                if seen.insert(next.clone()) {\n                    next_layer.push(next);\n                }\n            }\n        }\n        layer = next_layer;\n    }\n    unreachable!(\"jaka lozinka se uvek može napraviti\")\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 5,
    "state_search": 857.2,
    "run_heap": 129.5,
    "remainders": 123.6
   },
   {
    "n": 10,
    "state_search": 478.6,
    "run_heap": 157,
    "remainders": 152.4
   },
   {
    "n": 20,
    "state_search": 350.3,
    "run_heap": 181,
    "remainders": 177.6
   },
   {
    "n": 30,
    "state_search": 2509,
    "run_heap": 202.4,
    "remainders": 193.9
   },
   {
    "n": 40,
    "state_search": 4860,
    "run_heap": 219.9,
    "remainders": 213.8
   },
   {
    "n": 50,
    "state_search": 7859.7,
    "run_heap": 236.5,
    "remainders": 229.9
   }
  ],
  "runs": [
   {
    "n": 5,
    "state_search": 5358.3,
    "run_heap": 126.2,
    "remainders": 116.3
   },
   {
    "n": 10,
    "state_search": 59226.8,
    "run_heap": 184.9,
    "remainders": 149.4
   },
   {
    "n": 20,
    "state_search": 687300.4,
    "run_heap": 242.2,
    "remainders": 189.5
   },
   {
    "n": 30,
    "state_search": 3808397.4,
    "run_heap": 548.6,
    "remainders": 222
   },
   {
    "n": 40,
    "state_search": 15707085.9,
    "run_heap": 799,
    "remainders": 248.2
   },
   {
    "n": 50,
    "state_search": 69896483.3,
    "run_heap": 998.3,
    "remainders": 272.5
   }
  ],
  "same": [
   {
    "n": 5,
    "state_search": 6668.3,
    "run_heap": 125.1,
    "remainders": 113.9
   },
   {
    "n": 10,
    "state_search": 70098.3,
    "run_heap": 162.5,
    "remainders": 134.3
   },
   {
    "n": 20,
    "state_search": 179808.4,
    "run_heap": 187,
    "remainders": 153.2
   },
   {
    "n": 30,
    "state_search": 466905.2,
    "run_heap": 279.9,
    "remainders": 173.9
   },
   {
    "n": 40,
    "state_search": 779193.9,
    "run_heap": 398.6,
    "remainders": 205.9
   },
   {
    "n": 50,
    "state_search": 1202354.6,
    "run_heap": 499,
    "remainders": 241.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Modular arithmetic",
     "modularna-aritmetika.html"
    ],
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Canonical form",
     "kanonski-oblik.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "String",
     "string.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "is_ascii_alphanumeric",
     "is-ascii-alphanumeric.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "retain",
     "retain.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ]
   ]
  ]
 ]
};
