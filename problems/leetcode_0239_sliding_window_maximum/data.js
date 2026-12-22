// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "blocks": "/// Vreme O(n), dodatna memorija O(k).\npub fn max_sliding_window(nums: Vec<i32>, k: i32) -> Vec<i32> {\n    let k = k as usize;\n    let mut result = Vec::with_capacity(nums.len() + 1 - k);\n    // tail[j]: najveći od mesta j do kraja tekućeg bloka.\n    let mut tail = vec![0; k];\n    // Poslednji, nepotpun blok nije početak nijednog prozora.\n    for start in (0..=nums.len() - k).step_by(k) {\n        let (block, next) = nums[start..].split_at(k);\n        let mut top = i32::MIN;\n        for (slot, &x) in tail.iter_mut().zip(block).rev() {\n            top = top.max(x);\n            *slot = top;\n        }\n        // Prozor koji se poklapa sa blokom.\n        result.push(tail[0]);\n        // Ostali: u svakom koraku uđe jedan broj iz sledećeg bloka, a\n        // rep se skrati za jedan.\n        let mut head = i32::MIN;\n        result.extend(next.iter().zip(&tail[1..]).map(|(&x, &rest)| {\n            head = head.max(x);\n            head.max(rest)\n        }));\n    }\n    result\n}\n",
  "brute_force": "/// Vreme O(n · k), dodatna memorija O(1).\npub fn max_sliding_window(nums: Vec<i32>, k: i32) -> Vec<i32> {\n    nums.windows(k as usize)\n        // Prozor ima bar jedan broj, pa je donja granica uvek nadmašena.\n        .map(|window| window.iter().fold(i32::MIN, |top, &x| top.max(x)))\n        .collect()\n}\n",
  "lazy_heap": "use std::collections::BinaryHeap;\n\n/// Vreme O(n log n), dodatna memorija O(n).\npub fn max_sliding_window(nums: Vec<i32>, k: i32) -> Vec<i32> {\n    let k = k as usize;\n    let mut result = Vec::with_capacity(nums.len() + 1 - k);\n    // (vrednost, mesto); na vrhu je najveća, a od jednakih ona novija.\n    let mut heap: BinaryHeap<(i32, usize)> = BinaryHeap::new();\n    for (i, &x) in nums.iter().enumerate() {\n        heap.push((x, i));\n        // Prvih k − 1 brojeva još ne čini ceo prozor.\n        if i + 1 < k {\n            continue;\n        }\n        // Smeta samo onaj na vrhu. Ostali izašli ne menjaju odgovor.\n        while heap.peek().is_some_and(|&(_, at)| at + k <= i) {\n            heap.pop();\n        }\n        result.extend(heap.peek().map(|&(top, _)| top));\n    }\n    result\n}\n",
  "monotone_queue": "use std::collections::VecDeque;\n\n/// Vreme O(n), dodatna memorija O(k).\npub fn max_sliding_window(nums: Vec<i32>, k: i32) -> Vec<i32> {\n    let k = k as usize;\n    let mut result = Vec::with_capacity(nums.len() + 1 - k);\n    // Mesta, a ne vrednosti: iz mesta se vidi i ko je izašao iz prozora.\n    let mut queue: VecDeque<usize> = VecDeque::with_capacity(k);\n    for (i, &x) in nums.iter().enumerate() {\n        // Prozor se pomera za jedno mesto, pa može da izađe samo jedan.\n        if queue.front().is_some_and(|&at| at + k == i) {\n            queue.pop_front();\n        }\n        // Stariji i manji više nikad ne može da bude najveći.\n        while queue.back().is_some_and(|&at| nums[at] <= x) {\n            queue.pop_back();\n        }\n        queue.push_back(i);\n        // Od prvog celog prozora nadalje svaki korak daje jedan odgovor.\n        if i + 1 >= k {\n            result.push(nums[queue[0]]);\n        }\n    }\n    result\n}\n"
 },
 "bench": {
  "wide_random": [
   {
    "n": 10,
    "brute_force": 65.6,
    "lazy_heap": 305.3,
    "monotone_queue": 201.6,
    "blocks": 128.1
   },
   {
    "n": 100,
    "brute_force": 888.7,
    "lazy_heap": 2274.5,
    "monotone_queue": 1656.7,
    "blocks": 327.2
   },
   {
    "n": 1000,
    "brute_force": 62218.5,
    "lazy_heap": 18941.4,
    "monotone_queue": 16476.8,
    "blocks": 1518.9
   },
   {
    "n": 10000,
    "brute_force": 6054215.1,
    "lazy_heap": 188488.9,
    "monotone_queue": 163965.3,
    "blocks": 12533.9
   },
   {
    "n": 100000,
    "brute_force": null,
    "lazy_heap": 1856639,
    "monotone_queue": 1604280,
    "blocks": 131328.6
   }
  ],
  "wide_rising": [
   {
    "n": 10,
    "brute_force": 70.8,
    "lazy_heap": 285.3,
    "monotone_queue": 127.7,
    "blocks": 107.3
   },
   {
    "n": 100,
    "brute_force": 916.8,
    "lazy_heap": 1944.6,
    "monotone_queue": 703.8,
    "blocks": 250.6
   },
   {
    "n": 1000,
    "brute_force": 61683.6,
    "lazy_heap": 22355.8,
    "monotone_queue": 6552.2,
    "blocks": 1488.4
   },
   {
    "n": 10000,
    "brute_force": 6114932.1,
    "lazy_heap": 301832.2,
    "monotone_queue": 60446.1,
    "blocks": 12510.3
   },
   {
    "n": 100000,
    "brute_force": null,
    "lazy_heap": 4026850,
    "monotone_queue": 635077.2,
    "blocks": 132464.8
   }
  ],
  "wide_falling": [
   {
    "n": 10,
    "brute_force": 65.7,
    "lazy_heap": 273.3,
    "monotone_queue": 124.8,
    "blocks": 103.1
   },
   {
    "n": 100,
    "brute_force": 862.4,
    "lazy_heap": 2368.2,
    "monotone_queue": 720.4,
    "blocks": 261.5
   },
   {
    "n": 1000,
    "brute_force": 61636.8,
    "lazy_heap": 30222.3,
    "monotone_queue": 7332.3,
    "blocks": 1602.5
   },
   {
    "n": 10000,
    "brute_force": 6003491.8,
    "lazy_heap": 417085.6,
    "monotone_queue": 106686.6,
    "blocks": 26608.2
   },
   {
    "n": 100000,
    "brute_force": null,
    "lazy_heap": 5239794,
    "monotone_queue": 1089586.7,
    "blocks": 250159.2
   }
  ],
  "narrow_random": [
   {
    "n": 10,
    "brute_force": 59.8,
    "lazy_heap": 346.5,
    "monotone_queue": 200.1,
    "blocks": 114.7
   },
   {
    "n": 100,
    "brute_force": 542.7,
    "lazy_heap": 3611.9,
    "monotone_queue": 1850.2,
    "blocks": 545
   },
   {
    "n": 1000,
    "brute_force": 6753.3,
    "lazy_heap": 48483.5,
    "monotone_queue": 16838.3,
    "blocks": 4313
   },
   {
    "n": 10000,
    "brute_force": 50439.2,
    "lazy_heap": 671735.3,
    "monotone_queue": 167883.2,
    "blocks": 41397.2
   },
   {
    "n": 100000,
    "brute_force": 513192,
    "lazy_heap": 9175576,
    "monotone_queue": 1686340,
    "blocks": 413885.4
   }
  ],
  "narrow_rising": [
   {
    "n": 10,
    "brute_force": 67,
    "lazy_heap": 288.1,
    "monotone_queue": 128.7,
    "blocks": 104.1
   },
   {
    "n": 100,
    "brute_force": 535.1,
    "lazy_heap": 2080.5,
    "monotone_queue": 874.2,
    "blocks": 395.4
   },
   {
    "n": 1000,
    "brute_force": 5178.8,
    "lazy_heap": 24158.3,
    "monotone_queue": 7325.3,
    "blocks": 2681.6
   },
   {
    "n": 10000,
    "brute_force": 50747.7,
    "lazy_heap": 313641.7,
    "monotone_queue": 72304.5,
    "blocks": 26108.3
   },
   {
    "n": 100000,
    "brute_force": 524494,
    "lazy_heap": 3927331,
    "monotone_queue": 786402.4,
    "blocks": 264295.7
   }
  ],
  "narrow_falling": [
   {
    "n": 10,
    "brute_force": 65.5,
    "lazy_heap": 291.8,
    "monotone_queue": 124,
    "blocks": 102.1
   },
   {
    "n": 100,
    "brute_force": 524.4,
    "lazy_heap": 2328.7,
    "monotone_queue": 943,
    "blocks": 383.1
   },
   {
    "n": 1000,
    "brute_force": 5154,
    "lazy_heap": 23697.7,
    "monotone_queue": 8471.3,
    "blocks": 2816.5
   },
   {
    "n": 10000,
    "brute_force": 50793.1,
    "lazy_heap": 258312.7,
    "monotone_queue": 121236.2,
    "blocks": 39029.8
   },
   {
    "n": 100000,
    "brute_force": 505777.3,
    "lazy_heap": 3165051,
    "monotone_queue": 1228191.3,
    "blocks": 411126.5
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
     "Sliding window",
     "klizni-prozor.html"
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
     "Lazy deletion",
     "lenjo-brisanje.html"
    ],
    [
     "Monotonic queue",
     "monotoni-red.html"
    ],
    [
     "Prefix maxima",
     "prefiksni-maksimumi.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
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
    ],
    [
     "VecDeque",
     "vecdeque.html"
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
     "extend",
     "extend.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "step_by",
     "step-by.html"
    ],
    [
     "windows",
     "windows.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
