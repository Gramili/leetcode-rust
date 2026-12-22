// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn min_meeting_rooms(intervals: Vec<Vec<i32>>) -> i32 {\n    let mut rooms = 0;\n    for meeting in &intervals {\n        // Gužva raste samo kad neko počne, pa su to jedina bitna mesta.\n        let now = meeting[0];\n        let running = intervals\n            .iter()\n            // Ko se završava baš sada, sobu je već oslobodio.\n            .filter(|m| m[0] <= now && now < m[1])\n            .count();\n        rooms = rooms.max(running);\n    }\n    rooms as i32\n}\n",
  "difference_array": "pub fn min_meeting_rooms(intervals: Vec<Vec<i32>>) -> i32 {\n    let last = intervals.iter().map(|m| m[1]).max().unwrap_or(0);\n    // Za svaki trenutak: koliko sastanaka počne, manje koliko se završi.\n    let mut change = vec![0_i32; last as usize + 1];\n    for meeting in &intervals {\n        change[meeting[0] as usize] += 1;\n        change[meeting[1] as usize] -= 1;\n    }\n    let (mut running, mut rooms) = (0, 0);\n    for delta in change {\n        // Zbir svega do sada je broj sastanaka koji upravo traju.\n        running += delta;\n        rooms = rooms.max(running);\n    }\n    rooms\n}\n",
  "room_heap": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\npub fn min_meeting_rooms(intervals: Vec<Vec<i32>>) -> i32 {\n    let pairs = intervals.iter().map(|m| (m[0], m[1]));\n    let mut meetings: Vec<(i32, i32)> = pairs.collect();\n    meetings.sort_unstable_by_key(|meeting| meeting.0);\n    // Za svaku sobu trenutak kad se prazni. Reverse: najraniji je na vrhu.\n    let mut rooms: BinaryHeap<Reverse<i32>> = BinaryHeap::new();\n    for (start, end) in meetings {\n        // Dovoljno je pitati za jednu sobu, onu koja se prva prazni.\n        if rooms.peek().is_some_and(|free_at| free_at.0 <= start) {\n            rooms.pop();\n        }\n        // Ista soba sa novim krajem, ili nova soba.\n        rooms.push(Reverse(end));\n    }\n    // Sobe se ne zatvaraju, pa ih je na kraju onoliko koliko je trebalo.\n    rooms.len() as i32\n}\n",
  "two_sorted_arrays": "pub fn min_meeting_rooms(intervals: Vec<Vec<i32>>) -> i32 {\n    // Jedan prolaz, dva niza: parovi se ovde namerno rastavljaju.\n    let pairs = intervals.iter().map(|m| (m[0], m[1]));\n    let (mut starts, mut ends): (Vec<i32>, Vec<i32>) = pairs.unzip();\n    starts.sort_unstable();\n    ends.sort_unstable();\n\n    // Koliko je soba otvoreno, i koliko puta je neka već preuzeta.\n    let (mut rooms, mut reused) = (0, 0);\n    for start in starts {\n        if ends[reused] <= start {\n            // Najraniji neiskorišćeni kraj je prošao: ta soba je slobodna.\n            reused += 1;\n        } else {\n            // Od otvorenih soba nijedna nije slobodna, pa treba još jedna.\n            rooms += 1;\n        }\n    }\n    rooms\n}\n"
 },
 "bench": {
  "few": [
   {
    "n": 10,
    "brute_force": 597,
    "room_heap": 444.1,
    "difference_array": 1010350.2,
    "two_sorted_arrays": 359.7,
    "events": 419.8
   },
   {
    "n": 100,
    "brute_force": 24433.8,
    "room_heap": 3661.1,
    "difference_array": 964074.9,
    "two_sorted_arrays": 3288.1,
    "events": 5936.3
   },
   {
    "n": 1000,
    "brute_force": 2459791.3,
    "room_heap": 46357.7,
    "difference_array": 981337.4,
    "two_sorted_arrays": 46882.2,
    "events": 68320.1
   },
   {
    "n": 10000,
    "brute_force": 316903408.5,
    "room_heap": 476852.9,
    "difference_array": 1254742.2,
    "two_sorted_arrays": 524246.9,
    "events": 771219.5
   }
  ],
  "many": [
   {
    "n": 10,
    "brute_force": 509.8,
    "room_heap": 422.1,
    "difference_array": 960840.4,
    "two_sorted_arrays": 347.4,
    "events": 417.9
   },
   {
    "n": 100,
    "brute_force": 24558.1,
    "room_heap": 4518.4,
    "difference_array": 968423.7,
    "two_sorted_arrays": 3019.3,
    "events": 5366.1
   },
   {
    "n": 1000,
    "brute_force": 2449731.1,
    "room_heap": 56952.8,
    "difference_array": 975052,
    "two_sorted_arrays": 42404.2,
    "events": 59675.6
   },
   {
    "n": 10000,
    "brute_force": 315969501,
    "room_heap": 659130,
    "difference_array": 1183402.8,
    "two_sorted_arrays": 463081,
    "events": 661251.1
   }
  ],
  "day": [
   {
    "n": 10,
    "brute_force": 515.4,
    "room_heap": 337,
    "difference_array": 1615.8,
    "two_sorted_arrays": 357.6,
    "events": 478.8
   },
   {
    "n": 100,
    "brute_force": 24338.5,
    "room_heap": 4107.3,
    "difference_array": 3750.5,
    "two_sorted_arrays": 3298,
    "events": 5964.1
   },
   {
    "n": 1000,
    "brute_force": 2452699.3,
    "room_heap": 54468.3,
    "difference_array": 24682.6,
    "two_sorted_arrays": 46230.6,
    "events": 67736.9
   },
   {
    "n": 10000,
    "brute_force": 315550892.5,
    "room_heap": 674505.8,
    "difference_array": 229142,
    "two_sorted_arrays": 600343.8,
    "events": 885800.3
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Difference array",
     "niz-razlika.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Sweep line",
     "pokretna-linija.html"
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
     "BinaryHeap",
     "binaryheap.html"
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
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
