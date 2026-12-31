// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "heap": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Za svako slovo dužina zapisa u bitovima; 0 za slovo kog nema.\npub fn code_lengths(counts: &[u64]) -> Vec<u32> {\n    let mut lengths = vec![0; counts.len()];\n    let occurs = |&i: &usize| counts[i] > 0;\n    let used: Vec<usize> = (0..counts.len()).filter(occurs).collect();\n    // Jedino slovo nema para, a zapis od nula bitova se ne vidi.\n    if let [only] = used[..] {\n        lengths[only] = 1;\n        return lengths;\n    }\n    // `BinaryHeap` daje najveći, a `Reverse` okrene poredak.\n    let mut heap: BinaryHeap<Reverse<(u64, usize)>> = used\n        .iter()\n        .enumerate()\n        .map(|(id, &i)| Reverse((counts[i], id)))\n        .collect();\n    let mut parent = vec![0; used.len()];\n    while heap.len() > 1 {\n        let Reverse((first, a)) = heap.pop().unwrap();\n        // Drugi se ne vadi, nego se na njegovo mesto upiše zbir.\n        let mut top = heap.peek_mut().unwrap();\n        let Reverse((second, b)) = *top;\n        let joined = parent.len();\n        *top = Reverse((first + second, joined));\n        parent[a] = joined;\n        parent[b] = joined;\n        parent.push(0);\n    }\n    write_depths(&parent, &used, &mut lengths);\n    lengths\n}\n\n/// Roditelj uvek ima veći broj od deteta, pa se ide od korena unazad.\nfn write_depths(parent: &[usize], used: &[usize], lengths: &mut [u32]) {\n    let mut depth = vec![0; parent.len()];\n    for id in (0..parent.len().saturating_sub(1)).rev() {\n        depth[id] = depth[parent[id]] + 1;\n    }\n    for (id, &i) in used.iter().enumerate() {\n        lengths[i] = depth[id];\n    }\n}\n",
  "scan": "/// Za svako slovo dužina zapisa u bitovima; 0 za slovo kog nema.\npub fn code_lengths(counts: &[u64]) -> Vec<u32> {\n    let mut lengths = vec![0; counts.len()];\n    let occurs = |&i: &usize| counts[i] > 0;\n    let used: Vec<usize> = (0..counts.len()).filter(occurs).collect();\n    // Jedino slovo nema para, a zapis od nula bitova se ne vidi.\n    if let [only] = used[..] {\n        lengths[only] = 1;\n        return lengths;\n    }\n    // Čvorovi bez roditelja: (težina, redni broj čvora).\n    let mut alive: Vec<(u64, usize)> = used\n        .iter()\n        .enumerate()\n        .map(|(id, &i)| (counts[i], id))\n        .collect();\n    let mut parent = vec![0; used.len()];\n    while alive.len() > 1 {\n        let (first, a) = take_smallest(&mut alive);\n        let (second, b) = take_smallest(&mut alive);\n        // Spojeni par je od sada jedno slovo, sa zbirom pojavljivanja.\n        let joined = parent.len();\n        parent[a] = joined;\n        parent[b] = joined;\n        parent.push(0);\n        alive.push((first + second, joined));\n    }\n    write_depths(&parent, &used, &mut lengths);\n    lengths\n}\n\n/// Pregleda sve preostale i vadi najmanji.\nfn take_smallest(alive: &mut Vec<(u64, usize)>) -> (u64, usize) {\n    let mut best = 0;\n    for i in 1..alive.len() {\n        if alive[i] < alive[best] {\n            best = i;\n        }\n    }\n    alive.swap_remove(best)\n}\n\n/// Roditelj uvek ima veći broj od deteta, pa se ide od korena unazad.\nfn write_depths(parent: &[usize], used: &[usize], lengths: &mut [u32]) {\n    let mut depth = vec![0; parent.len()];\n    for id in (0..parent.len().saturating_sub(1)).rev() {\n        depth[id] = depth[parent[id]] + 1;\n    }\n    for (id, &i) in used.iter().enumerate() {\n        lengths[i] = depth[id];\n    }\n}\n",
  "two_queues": "/// Za svako slovo dužina zapisa u bitovima; 0 za slovo kog nema.\npub fn code_lengths(counts: &[u64]) -> Vec<u32> {\n    let mut lengths = vec![0; counts.len()];\n    // Prvi red: slova od najređeg.\n    let mut letters: Vec<(u64, usize)> = (0..counts.len())\n        .filter(|&i| counts[i] > 0)\n        .map(|i| (counts[i], i))\n        .collect();\n    letters.sort_unstable();\n    let k = letters.len();\n    // Jedino slovo nema para, a zapis od nula bitova se ne vidi.\n    if k <= 1 {\n        for &(_, i) in &letters {\n            lengths[i] = 1;\n        }\n        return lengths;\n    }\n    // Drugi red: spojeni parovi. Svaki novi je bar koliko prethodni.\n    let mut pairs: Vec<u64> = Vec::with_capacity(k - 1);\n    let mut parent = vec![0; 2 * k - 1];\n    let (mut next_letter, mut next_pair) = (0, 0);\n    while pairs.len() < k - 1 {\n        let joined = k + pairs.len();\n        let mut sum = 0;\n        for _ in 0..2 {\n            // Najređi je na čelu jednog od dva reda.\n            let heads = (letters.get(next_letter), pairs.get(next_pair));\n            let from_letters = match heads {\n                (Some(letter), Some(&pair)) => letter.0 <= pair,\n                // Jedan red je prazan: uzima se iz drugog.\n                (letter, _) => letter.is_some(),\n            };\n            if from_letters {\n                sum += letters[next_letter].0;\n                parent[next_letter] = joined;\n                next_letter += 1;\n            } else {\n                sum += pairs[next_pair];\n                parent[k + next_pair] = joined;\n                next_pair += 1;\n            }\n        }\n        pairs.push(sum);\n    }\n    // Roditelj ima veći broj od deteta: od korena ka slovima.\n    let mut depth = vec![0; 2 * k - 1];\n    for id in (0..2 * k - 2).rev() {\n        depth[id] = depth[parent[id]] + 1;\n    }\n    for (id, &(_, i)) in letters.iter().enumerate() {\n        lengths[i] = depth[id];\n    }\n    lengths\n}\n"
 },
 "bench": {
  "slucajan": [
   {
    "n": 4,
    "scan": 310.6,
    "heap": 338.4,
    "two_queues": 258.9
   },
   {
    "n": 16,
    "scan": 1307.4,
    "heap": 1063.7,
    "two_queues": 801
   },
   {
    "n": 64,
    "scan": 9808.7,
    "heap": 4499.2,
    "two_queues": 2445.5
   },
   {
    "n": 256,
    "scan": 107453.7,
    "heap": 21741.1,
    "two_queues": 9218.2
   },
   {
    "n": 1024,
    "scan": 1477366.9,
    "heap": 112904.9,
    "two_queues": 38317
   },
   {
    "n": 4096,
    "scan": 23732378.2,
    "heap": 599876.4,
    "two_queues": 207878.8
   },
   {
    "n": 65536,
    "scan": null,
    "heap": 15803357.8,
    "two_queues": 3750728
   }
  ],
  "zipf": [
   {
    "n": 4,
    "scan": 273.5,
    "heap": 278.3,
    "two_queues": 211.8
   },
   {
    "n": 16,
    "scan": 1279.3,
    "heap": 1076.2,
    "two_queues": 687.4
   },
   {
    "n": 64,
    "scan": 9747.6,
    "heap": 4751.2,
    "two_queues": 2254.9
   },
   {
    "n": 256,
    "scan": 110177.9,
    "heap": 22738.8,
    "two_queues": 8637.2
   },
   {
    "n": 1024,
    "scan": 1498100,
    "heap": 107646.8,
    "two_queues": 35252.3
   },
   {
    "n": 4096,
    "scan": 22676046.2,
    "heap": 535699.8,
    "two_queues": 163933.4
   },
   {
    "n": 65536,
    "scan": null,
    "heap": 15959218.5,
    "two_queues": 3751548.5
   }
  ],
  "uredjen": [
   {
    "n": 4,
    "scan": 252.5,
    "heap": 269.3,
    "two_queues": 200.6
   },
   {
    "n": 16,
    "scan": 1142,
    "heap": 1025.1,
    "two_queues": 604.1
   },
   {
    "n": 64,
    "scan": 9758.7,
    "heap": 4197.7,
    "two_queues": 1472.4
   },
   {
    "n": 256,
    "scan": 107944.2,
    "heap": 20819.9,
    "two_queues": 4522.3
   },
   {
    "n": 1024,
    "scan": 1543398.6,
    "heap": 102373.5,
    "two_queues": 15772.2
   },
   {
    "n": 4096,
    "scan": 22876341,
    "heap": 503220.8,
    "two_queues": 62579.6
   },
   {
    "n": 65536,
    "scan": null,
    "heap": 12310436.5,
    "two_queues": 1634929.8
   }
  ],
  "jednake": [
   {
    "n": 4,
    "scan": 245.3,
    "heap": 261.4,
    "two_queues": 190
   },
   {
    "n": 16,
    "scan": 947,
    "heap": 1010,
    "two_queues": 515.6
   },
   {
    "n": 64,
    "scan": 7223.9,
    "heap": 3897.1,
    "two_queues": 1232.1
   },
   {
    "n": 256,
    "scan": 108531.8,
    "heap": 19230.5,
    "two_queues": 3576
   },
   {
    "n": 1024,
    "scan": 1628731.6,
    "heap": 99026.2,
    "two_queues": 13205.9
   },
   {
    "n": 4096,
    "scan": 25061025.8,
    "heap": 496656.1,
    "two_queues": 51856
   },
   {
    "n": 65536,
    "scan": null,
    "heap": 12384429.5,
    "two_queues": 1403443.6
   }
  ],
  "tekst": [
   {
    "text": "page",
    "kinds": 98,
    "longest": 13,
    "entropy": 4.96,
    "bits": 4.999,
    "by_bit": 15.7,
    "by_table": 6.58
   },
   {
    "text": "random",
    "kinds": 256,
    "longest": 8,
    "entropy": 7.998,
    "bits": 8,
    "by_bit": 15.56,
    "by_table": 4.66
   },
   {
    "text": "few",
    "kinds": 10,
    "longest": 9,
    "entropy": 1.993,
    "bits": 1.993,
    "by_bit": 11.75,
    "by_table": 6
   },
   {
    "text": "rare",
    "kinds": 2,
    "longest": 1,
    "entropy": 0.081,
    "bits": 1,
    "by_bit": 3.1,
    "by_table": 4.53
   }
  ]
 },
 "concepts": []
};
