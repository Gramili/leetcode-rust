// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "append_merge": "pub fn insert(mut intervals: Vec<Vec<i32>>, new_interval: Vec<i32>) -> Vec<Vec<i32>> {\n    intervals.push(new_interval);\n\n    // Sada samo poslednji stoji na pogrešnom mestu, ali se sortira sve.\n    intervals.sort_unstable_by_key(|it| it[0]);\n\n    let mut merged: Vec<Vec<i32>> = Vec::with_capacity(intervals.len());\n    for it in intervals {\n        match merged.last_mut() {\n            // Počinje pre kraja poslednjeg, ili baš na njemu: produži ga.\n            Some(group) if it[0] <= group[1] => group[1] = group[1].max(it[1]),\n            // Između je rupa, ili je ovo prvi.\n            _ => merged.push(it),\n        }\n    }\n    merged\n}\n",
  "three_parts": "pub fn insert(intervals: Vec<Vec<i32>>, new_interval: Vec<i32>) -> Vec<Vec<i32>> {\n    let mut result = Vec::with_capacity(intervals.len() + 1);\n    let (mut start, mut end) = (new_interval[0], new_interval[1]);\n\n    // next_if uzima sledeći samo ako ispunjava uslov; inače on ostaje.\n    let mut rest = intervals.into_iter().peekable();\n\n    // Završavaju se pre početka novog: prepisuju se kakvi jesu.\n    while let Some(it) = rest.next_if(|it| it[1] < start) {\n        result.push(it);\n    }\n\n    // Počinju pre kraja novog, ili baš na njemu: utapaju se u njega.\n    while let Some(it) = rest.next_if(|it| it[0] <= end) {\n        start = start.min(it[0]);\n        end = end.max(it[1]);\n    }\n    result.push(vec![start, end]);\n\n    // Ostali su celi desno.\n    result.extend(rest);\n    result\n}\n",
  "two_searches": "pub fn insert(mut intervals: Vec<Vec<i32>>, mut new_interval: Vec<i32>) -> Vec<Vec<i32>> {\n    // Koliko se njih završava pre početka novog? Ti ostaju levo.\n    let from = intervals.partition_point(|it| it[1] < new_interval[0]);\n    // Koliko ih počinje najkasnije na kraju novog? Iza njih su desni.\n    let to = intervals.partition_point(|it| it[0] <= new_interval[1]);\n\n    // Od from do to su svi koji dodiruju nov. Bitna su samo dva krajnja:\n    // prvi od njih ima najmanji početak, a poslednji najveći kraj.\n    if from < to {\n        new_interval[0] = new_interval[0].min(intervals[from][0]);\n        new_interval[1] = new_interval[1].max(intervals[to - 1][1]);\n    }\n\n    // Ceo taj deo zameni jednim; kad je prazan, ovo je obično umetanje.\n    intervals.splice(from..to, [new_interval]);\n    intervals\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "append_merge": 190.6,
    "three_parts": 128.3,
    "two_searches": 106.8
   },
   {
    "n": 30,
    "append_merge": 497.4,
    "three_parts": 171.5,
    "two_searches": 143.9
   },
   {
    "n": 100,
    "append_merge": 1823.5,
    "three_parts": 488.1,
    "two_searches": 261.3
   },
   {
    "n": 300,
    "append_merge": 6344.9,
    "three_parts": 1181.9,
    "two_searches": 384.6
   },
   {
    "n": 1000,
    "append_merge": 25587.7,
    "three_parts": 3320,
    "two_searches": 937.7
   },
   {
    "n": 3000,
    "append_merge": 90591,
    "three_parts": 9703.6,
    "two_searches": 2670.9
   },
   {
    "n": 10000,
    "append_merge": 361364.5,
    "three_parts": 32115.6,
    "two_searches": 5690.6
   }
  ],
  "long": [
   {
    "n": 10,
    "append_merge": 237.4,
    "three_parts": 174.4,
    "two_searches": 133
   },
   {
    "n": 30,
    "append_merge": 771.2,
    "three_parts": 329.1,
    "two_searches": 269.5
   },
   {
    "n": 100,
    "append_merge": 2680.4,
    "three_parts": 1278.8,
    "two_searches": 774.4
   },
   {
    "n": 300,
    "append_merge": 8790.2,
    "three_parts": 3442,
    "two_searches": 2016.9
   },
   {
    "n": 1000,
    "append_merge": 33739.3,
    "three_parts": 11135.3,
    "two_searches": 6093.6
   },
   {
    "n": 3000,
    "append_merge": 114958.1,
    "three_parts": 33809.3,
    "two_searches": 17724.4
   },
   {
    "n": 10000,
    "append_merge": 441223.8,
    "three_parts": 111038.7,
    "two_searches": 58800.6
   }
  ],
  "first": [
   {
    "n": 10,
    "append_merge": 179.5,
    "three_parts": 99.8,
    "two_searches": 141.7
   },
   {
    "n": 30,
    "append_merge": 444.9,
    "three_parts": 139.8,
    "two_searches": 189.9
   },
   {
    "n": 100,
    "append_merge": 1805.4,
    "three_parts": 382.5,
    "two_searches": 413.5
   },
   {
    "n": 300,
    "append_merge": 6194.9,
    "three_parts": 896.2,
    "two_searches": 875.5
   },
   {
    "n": 1000,
    "append_merge": 25500.4,
    "three_parts": 2718.1,
    "two_searches": 2565.1
   },
   {
    "n": 3000,
    "append_merge": 90097.1,
    "three_parts": 7971.4,
    "two_searches": 7389.8
   },
   {
    "n": 10000,
    "append_merge": 364565.3,
    "three_parts": 26119.4,
    "two_searches": 24902.3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Intervals",
     "intervali.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "last_mut",
     "last-mut.html"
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
     "peekable",
     "peekable.html"
    ],
    [
     "splice",
     "splice.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
