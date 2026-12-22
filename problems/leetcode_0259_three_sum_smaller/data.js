// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "pub fn three_sum_smaller(mut nums: Vec<i32>, target: i32) -> i32 {\n    // Broje se izbori mesta, a njih ima isto i kad se niz preuredi.\n    nums.sort_unstable();\n\n    let mut count = 0;\n    for i in 0..nums.len() {\n        for j in i + 1..nums.len() {\n            // Treći broj mora da bude manji od ovoga.\n            let limit = target - nums[i] - nums[j];\n\n            // Samo desno od j, da se ista trojka ne prebroji više puta.\n            let rest = &nums[j + 1..];\n\n            // Svi koji odgovaraju su na početku ostatka, pa je granica\n            // ujedno i njihov broj.\n            count += rest.partition_point(|&x| x < limit) as i32;\n        }\n    }\n    count\n}\n",
  "brute_force": "pub fn three_sum_smaller(nums: Vec<i32>, target: i32) -> i32 {\n    let mut count = 0;\n    // i < j < k: svaki izbor tri mesta se pogleda tačno jednom.\n    for i in 0..nums.len() {\n        for j in i + 1..nums.len() {\n            for k in j + 1..nums.len() {\n                // Strogo manje: zbir jednak cilju se ne broji.\n                if nums[i] + nums[j] + nums[k] < target {\n                    count += 1;\n                }\n            }\n        }\n    }\n    count\n}\n",
  "grouped_values": "pub fn three_sum_smaller(mut nums: Vec<i32>, target: i32) -> i32 {\n    nums.sort_unstable();\n\n    // Različite vrednosti redom, i koliko brojeva stoji pre svake grupe.\n    // Od -100 do 100 ih je najviše 201; kad bi ih bilo više, Vec poraste.\n    let room = nums.len().min(201);\n    let mut values = Vec::with_capacity(room);\n    let mut before = Vec::with_capacity(room + 1);\n    before.push(0_i64);\n    for group in nums.chunk_by(|a, b| a == b) {\n        before.push(before[values.len()] + group.len() as i64);\n        values.push(group[0]);\n    }\n\n    let mut count = 0;\n    for i in 0..values.len() {\n        let a = before[i + 1] - before[i];\n        // Drugi broj sme da bude i iz iste grupe, pa l kreće od i.\n        let (mut l, mut end) = (i, values.len());\n\n        while l < end {\n            if values[i] + values[l] + values[end - 1] >= target {\n                end -= 1;\n                continue;\n            }\n            // Treći je iz neke od grupa posle l, zaključno sa poslednjom.\n            let more = before[end] - before[l + 1];\n            if l == i {\n                // Dva iz grupe i jedan veći, ili sva tri iz grupe.\n                count += a * (a - 1) / 2 * more;\n                count += a * (a - 1) * (a - 2) / 6;\n            } else {\n                // Jedan iz prve grupe, pa jedan ili dva iz druge.\n                let b = before[l + 1] - before[l];\n                count += a * (b * more + b * (b - 1) / 2);\n            }\n            l += 1;\n        }\n    }\n    count as i32\n}\n",
  "two_pointers": "pub fn three_sum_smaller(mut nums: Vec<i32>, target: i32) -> i32 {\n    nums.sort_unstable();\n\n    let mut count = 0;\n    for i in 0..nums.len() {\n        // Kad iza i nema dva broja, uslov petlje odmah ne važi.\n        let (mut l, mut r) = (i + 1, nums.len() - 1);\n\n        while l < r {\n            if nums[i] + nums[l] + nums[r] < target {\n                // Sa najvećim preostalim je zbir dovoljno mali, pa je i\n                // sa svakim između: treći sme da bude od l + 1 do r.\n                count += (r - l) as i32;\n                l += 1;\n            } else {\n                // I sa najmanjim preostalim je previše: r ne odgovara\n                // nijednom drugom broju.\n                r -= 1;\n            }\n        }\n    }\n    count\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "brute_force": 17.4,
    "binary_search": 30.1,
    "two_pointers": 27,
    "grouped_values": 107
   },
   {
    "n": 10,
    "brute_force": 144.9,
    "binary_search": 222.1,
    "two_pointers": 176.9,
    "grouped_values": 382
   },
   {
    "n": 30,
    "brute_force": 2132.5,
    "binary_search": 2398.3,
    "two_pointers": 1490.7,
    "grouped_values": 1773.1
   },
   {
    "n": 100,
    "brute_force": 41692.1,
    "binary_search": 38282.8,
    "two_pointers": 16704.3,
    "grouped_values": 10656
   },
   {
    "n": 300,
    "brute_force": 799182.8,
    "binary_search": 444385.4,
    "two_pointers": 152383.9,
    "grouped_values": 33197.7
   },
   {
    "n": 1000,
    "brute_force": 25501417.3,
    "binary_search": 6337647.7,
    "two_pointers": 1653132.7,
    "grouped_values": 50391.9
   },
   {
    "n": 3500,
    "brute_force": null,
    "binary_search": 97395415,
    "two_pointers": 19833468,
    "grouped_values": 89316.4
   }
  ],
  "distinct": [
   {
    "n": 3,
    "brute_force": 17.8,
    "binary_search": 30.3,
    "two_pointers": 27.3,
    "grouped_values": 108.2
   },
   {
    "n": 10,
    "brute_force": 151.6,
    "binary_search": 229,
    "two_pointers": 182.9,
    "grouped_values": 401.1
   },
   {
    "n": 30,
    "brute_force": 2234.7,
    "binary_search": 2471.6,
    "two_pointers": 1393.8,
    "grouped_values": 2125.4
   },
   {
    "n": 100,
    "brute_force": 42297.9,
    "binary_search": 39403.1,
    "two_pointers": 16761.7,
    "grouped_values": 15589.9
   },
   {
    "n": 201,
    "brute_force": 259432.8,
    "binary_search": 182825.6,
    "two_pointers": 67102.2,
    "grouped_values": 40086.9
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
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
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
