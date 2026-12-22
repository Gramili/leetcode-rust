// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "ranges": "/// Sve vrednosti svih delova stoje u jednom nizu, jedan deo za drugim.\npub fn diff_ways_to_compute(expression: String) -> Vec<i32> {\n    /// Svaki levi sa svakim desnim, redom u `target`.\n    fn pairs<F>(target: &mut [i32], lefts: &[i32], rights: &[i32], join: F)\n    where\n        F: Fn(i32, i32) -> i32,\n    {\n        let rows = target.chunks_exact_mut(rights.len());\n        for (row, &a) in rows.zip(lefts) {\n            for (slot, &b) in row.iter_mut().zip(rights) {\n                *slot = join(a, b);\n            }\n        }\n    }\n\n    let signs = expression.bytes().filter(|b| !b.is_ascii_digit());\n    let signs: Vec<u8> = signs.collect();\n    let n = signs.len() + 1;\n\n    // koliko vrednosti ima deo od len brojeva: 1, 1, 2, 5, 14...\n    let mut ways = vec![0, 1];\n    // gde u nizu počinju delovi te dužine; ima ih n + 1 - len\n    let mut first = vec![0, 0];\n    for len in 2..=n {\n        ways.push((1..len).map(|k| ways[k] * ways[len - k]).sum());\n        first.push(first[len - 1] + (n + 2 - len) * ways[len - 1]);\n    }\n\n    let mut known = vec![0; first[n] + ways[n]];\n    // delovi od jednog broja: sami brojevi\n    let numbers = expression.split(['+', '-', '*']);\n    for (slot, number) in known.iter_mut().zip(numbers) {\n        *slot = number.parse().unwrap();\n    }\n    for len in 2..=n {\n        for low in 0..=n - len {\n            // sve kraće je levo od reza, a ovaj deo počinje na njemu\n            let cut = first[len] + low * ways[len];\n            let (done, mut free) = known.split_at_mut(cut);\n            // levo ide k brojeva, a desno ostatak\n            for k in 1..len {\n                let m = len - k;\n                let left = first[k] + low * ways[k];\n                let right = first[m] + (low + k) * ways[m];\n                let lefts = &done[left..left + ways[k]];\n                let rights = &done[right..right + ways[m]];\n                let (target, later) = free.split_at_mut(ways[k] * ways[m]);\n                // znak je isti za sve parove, pa se bira pre petlje\n                match signs[low + k - 1] {\n                    b'+' => pairs(target, lefts, rights, i32::wrapping_add),\n                    b'-' => pairs(target, lefts, rights, i32::wrapping_sub),\n                    _ => pairs(target, lefts, rights, i32::wrapping_mul),\n                }\n                free = later;\n            }\n        }\n    }\n    // na kraju niza je najduži deo, dakle ceo izraz\n    known.split_off(first[n])\n}\n",
  "shift_reduce": "/// Vraćanje unazad: svaki redosled računanja prođe se tačno jednom.\npub fn diff_ways_to_compute(expression: String) -> Vec<i32> {\n    /// Brojevi koji čekaju, i znaci između njih.\n    struct Stack {\n        values: Vec<i32>,\n        signs: Vec<u8>,\n    }\n\n    /// `rest` je nepročitani deo: znak i broj iza njega.\n    fn step(rest: &[(u8, i32)], stack: &mut Stack, all: &mut Vec<i32>) {\n        // prvi izbor: sledeći znak i broj idu na stek\n        if let Some((&(sign, number), later)) = rest.split_first() {\n            stack.signs.push(sign);\n            stack.values.push(number);\n            step(later, stack, all);\n            stack.values.pop();\n            stack.signs.pop();\n        } else if stack.signs.is_empty() {\n            // ništa ne čeka ni u izrazu ni na steku\n            all.push(stack.values[0]);\n        }\n        // drugi izbor: dva gornja broja se spoje u jedan\n        if let Some(sign) = stack.signs.pop() {\n            let b = stack.values.pop().unwrap();\n            let a = stack.values.pop().unwrap();\n            stack.values.push(match sign {\n                b'+' => a.wrapping_add(b),\n                b'-' => a.wrapping_sub(b),\n                _ => a.wrapping_mul(b),\n            });\n            step(rest, stack, all);\n            // stek se vrati kakav je bio, zbog onog ko je pozvao\n            stack.values.pop();\n            stack.values.push(a);\n            stack.values.push(b);\n            stack.signs.push(sign);\n        }\n    }\n\n    let numbers = expression.split(['+', '-', '*']);\n    let mut numbers = numbers.map(|n| n.parse().unwrap());\n    // prvi broj nema znak ispred, pa odmah ide na stek\n    let mut stack = Stack {\n        values: vec![numbers.next().unwrap()],\n        signs: Vec::new(),\n    };\n    let signs = expression.bytes().filter(|b| !b.is_ascii_digit());\n    let rest: Vec<(u8, i32)> = signs.zip(numbers).collect();\n    let mut all = Vec::new();\n    step(&rest, &mut stack, &mut all);\n    all\n}\n",
  "split_recursion": "/// Sve što levi deo može da bude, sa svim što može desni.\npub fn diff_ways_to_compute(expression: String) -> Vec<i32> {\n    fn values(text: &str) -> Vec<i32> {\n        let mut all = Vec::new();\n        for (i, sign) in text.bytes().enumerate() {\n            if sign.is_ascii_digit() {\n                continue;\n            }\n            // ovaj znak je poslednji, pa se delovi računaju pre njega\n            let lefts = values(&text[..i]);\n            let rights = values(&text[i + 1..]);\n            for &a in &lefts {\n                for &b in &rights {\n                    // međurezultat sme da se prelije: ostatak je tačan\n                    all.push(match sign {\n                        b'+' => a.wrapping_add(b),\n                        b'-' => a.wrapping_sub(b),\n                        _ => a.wrapping_mul(b),\n                    });\n                }\n            }\n        }\n        // nijedan znak: ceo tekst je jedan broj\n        if all.is_empty() {\n            all.push(text.parse().unwrap());\n        }\n        all\n    }\n    values(&expression)\n}\n",
  "value_counts": "/// Umesto spiska vrednosti, spisak (vrednost, na koliko načina).\npub fn diff_ways_to_compute(expression: String) -> Vec<i32> {\n    type Counted = Vec<(i32, u32)>;\n\n    /// Iste vrednosti dovede jednu do druge, pa im sabere brojeve.\n    fn merge_equal(mut all: Counted) -> Counted {\n        all.sort_unstable_by_key(|&(value, _)| value);\n        all.dedup_by(|next, kept| {\n            let same = next.0 == kept.0;\n            if same {\n                kept.1 += next.1;\n            }\n            same\n        });\n        all\n    }\n\n    let signs = expression.bytes().filter(|b| !b.is_ascii_digit());\n    let signs: Vec<u8> = signs.collect();\n    let numbers = expression.split(['+', '-', '*']);\n    let single = numbers.map(|n| vec![(n.parse().unwrap(), 1)]).collect();\n    let n = signs.len() + 1;\n    let mut known: Vec<Vec<Counted>> = vec![Vec::new(), single];\n    for len in 2..=n {\n        let mut row = Vec::with_capacity(n + 1 - len);\n        for low in 0..=n - len {\n            let mut all = Counted::new();\n            for k in 1..len {\n                let sign = signs[low + k - 1];\n                for &(a, ways_a) in &known[k][low] {\n                    for &(b, ways_b) in &known[len - k][low + k] {\n                        let value = match sign {\n                            b'+' => a.wrapping_add(b),\n                            b'-' => a.wrapping_sub(b),\n                            _ => a.wrapping_mul(b),\n                        };\n                        // svaki način levo ide uz svaki način desno\n                        all.push((value, ways_a * ways_b));\n                    }\n                }\n            }\n            row.push(merge_equal(all));\n        }\n        known.push(row);\n    }\n    // zadatak traži svaki način posebno, pa se brojevi razviju\n    let mut answer = Vec::new();\n    for &(value, ways) in &known[n][0] {\n        answer.resize(answer.len() + ways as usize, value);\n    }\n    answer\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 2,
    "split_recursion": 125.4,
    "shift_reduce": 184.8,
    "ranges": 262.6,
    "value_counts": 288.9,
    "text_memo": 386.1
   },
   {
    "n": 4,
    "split_recursion": 952.1,
    "shift_reduce": 400,
    "ranges": 529.7,
    "value_counts": 839.6,
    "text_memo": 2442.1
   },
   {
    "n": 6,
    "split_recursion": 9130,
    "shift_reduce": 2457.4,
    "ranges": 1269.7,
    "value_counts": 3554.5,
    "text_memo": 9637
   },
   {
    "n": 8,
    "split_recursion": 81141.1,
    "shift_reduce": 17792.8,
    "ranges": 3425.1,
    "value_counts": 11156.6,
    "text_memo": 22453.3
   },
   {
    "n": 10,
    "split_recursion": 756052,
    "shift_reduce": 177986,
    "ranges": 15884.8,
    "value_counts": 47162.9,
    "text_memo": 60271.5
   }
  ],
  "spread": [
   {
    "n": 2,
    "split_recursion": 118.9,
    "shift_reduce": 169.9,
    "ranges": 246.5,
    "value_counts": 271.6,
    "text_memo": 377.2
   },
   {
    "n": 4,
    "split_recursion": 929.6,
    "shift_reduce": 371.6,
    "ranges": 509.2,
    "value_counts": 789.7,
    "text_memo": 2475.4
   },
   {
    "n": 6,
    "split_recursion": 8798.2,
    "shift_reduce": 1811.7,
    "ranges": 971.2,
    "value_counts": 3152.3,
    "text_memo": 9574
   },
   {
    "n": 8,
    "split_recursion": 79003.4,
    "shift_reduce": 16341.7,
    "ranges": 3010.4,
    "value_counts": 18350.6,
    "text_memo": 23475.5
   },
   {
    "n": 10,
    "split_recursion": 739964.9,
    "shift_reduce": 172019,
    "ranges": 14582.3,
    "value_counts": 126738.2,
    "text_memo": 58058.3
   }
  ],
  "same": [
   {
    "n": 2,
    "split_recursion": 115.3,
    "shift_reduce": 169.9,
    "ranges": 249.4,
    "value_counts": 275.5,
    "text_memo": 393.5
   },
   {
    "n": 4,
    "split_recursion": 943.9,
    "shift_reduce": 365,
    "ranges": 503.5,
    "value_counts": 735.7,
    "text_memo": 2457
   },
   {
    "n": 6,
    "split_recursion": 8562.4,
    "shift_reduce": 1815,
    "ranges": 976.6,
    "value_counts": 1423.7,
    "text_memo": 7653.4
   },
   {
    "n": 8,
    "split_recursion": 80050.9,
    "shift_reduce": 14775.4,
    "ranges": 2846.1,
    "value_counts": 2893.5,
    "text_memo": 21653.2
   },
   {
    "n": 10,
    "split_recursion": 722092.7,
    "shift_reduce": 167710.7,
    "ranges": 13476.1,
    "value_counts": 6026.9,
    "text_memo": 56544.9
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Catalan numbers",
     "katalanovi-brojevi.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Interval DP",
     "dp-po-intervalima.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Stack",
     "stek.html"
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
     "dedup",
     "dedup.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split_at_mut",
     "split-at-mut.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
