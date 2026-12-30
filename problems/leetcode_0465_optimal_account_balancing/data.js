// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "/// Najmanje plaćanja posle kojih niko nikome ne duguje.\npub fn min_transfers(transactions: Vec<Vec<i32>>) -> i32 {\n    /// Najmanje plaćanja za ljude od `from` nadalje; svi pre su na nuli.\n    fn settle(balances: &mut [i32], from: usize) -> i32 {\n        let open = balances[from..].iter().position(|b| *b != 0);\n        let Some(skip) = open else {\n            return 0; // svi su izravnati\n        };\n        let first = from + skip;\n        let amount = balances[first];\n        let rest = first + 1..balances.len();\n        // Tačno suprotan saldo: jedno plaćanje izravna dvoje, i to je\n        // uvek bar jednako dobro kao svaki drugi izbor.\n        if let Some(j) = rest.clone().find(|&j| balances[j] == -amount) {\n            balances[j] = 0;\n            let count = 1 + settle(balances, first + 1);\n            balances[j] = -amount;\n            return count;\n        }\n        let mut best = i32::MAX;\n        for j in rest {\n            let other = balances[j];\n            // isti znak ne pomaže, a jednak saldo je već isproban\n            let repeated = balances[first + 1..j].contains(&other);\n            if amount.signum() * other.signum() >= 0 || repeated {\n                continue;\n            }\n            // ceo saldo prelazi na j, pa je `first` završen\n            balances[j] += amount;\n            best = best.min(1 + settle(balances, first + 1));\n            balances[j] = other; // povuci izbor\n        }\n        best\n    }\n\n    // od svih plaćanja je važan samo saldo svakog čoveka\n    let mut balances = [0; 12];\n    for t in &transactions {\n        balances[t[0] as usize] += t[2]; // dao je, pa mu se duguje\n        balances[t[1] as usize] -= t[2];\n    }\n    settle(&mut balances, 0)\n}\n",
  "zero_groups": "/// Najmanje plaćanja posle kojih niko nikome ne duguje.\npub fn min_transfers(transactions: Vec<Vec<i32>>) -> i32 {\n    // od svih plaćanja je važan samo saldo svakog čoveka\n    let mut all = [0; 12];\n    for t in &transactions {\n        all[t[0] as usize] += t[2]; // dao je, pa mu se duguje\n        all[t[1] as usize] -= t[2];\n    }\n    // Dvoje sa tačno suprotnim saldom se izravnaju odmah.\n    let mut payments = 0;\n    let mut balances: Vec<i32> = Vec::with_capacity(12);\n    for balance in all.into_iter().filter(|b| *b != 0) {\n        match balances.iter().position(|b| *b == -balance) {\n            Some(i) => {\n                balances.swap_remove(i);\n                payments += 1;\n            }\n            None => balances.push(balance),\n        }\n    }\n    let n = balances.len();\n\n    // sums[set]: zbir salda u skupu\n    let mut sums = vec![0; 1 << n];\n    // groups[set]: najviše grupa na koje se deli skup sa zbirom nula\n    let mut groups = vec![0; 1 << n];\n    for set in 1..1_usize << n {\n        let rest = set & (set - 1); // skup bez najnižeg čoveka\n        sums[set] = sums[rest] + balances[set.trailing_zeros() as usize];\n        if sums[set] != 0 {\n            continue; // takav skup ne može da se izravna sam\n        }\n        // Najniži čovek je u nekoj grupi; `others` su ostali iz nje.\n        let lowest = set ^ rest;\n        let mut others = rest;\n        while others != 0 {\n            let group = lowest | others;\n            if sums[group] == 0 {\n                // ostatak skupa je manji broj, pa je već rešen\n                groups[set] = groups[set].max(1 + groups[set ^ group]);\n            }\n            others = (others - 1) & rest; // sledeći podskup\n        }\n    }\n    // grupa od k ljudi se izravna sa k − 1 plaćanja\n    payments + n as i32 - groups[(1 << n) - 1]\n}\n",
  "zero_moments": "/// Najmanje plaćanja posle kojih niko nikome ne duguje.\npub fn min_transfers(transactions: Vec<Vec<i32>>) -> i32 {\n    // od svih plaćanja je važan samo saldo svakog čoveka\n    let mut all = [0; 12];\n    for t in &transactions {\n        all[t[0] as usize] += t[2]; // dao je, pa mu se duguje\n        all[t[1] as usize] -= t[2];\n    }\n    // Dvoje sa tačno suprotnim saldom se izravnaju odmah.\n    let mut payments = 0;\n    let mut balances: Vec<i32> = Vec::with_capacity(12);\n    for balance in all.into_iter().filter(|b| *b != 0) {\n        match balances.iter().position(|b| *b == -balance) {\n            Some(i) => {\n                balances.swap_remove(i);\n                payments += 1;\n            }\n            None => balances.push(balance),\n        }\n    }\n    // Poslednji uvek ulazi na kraju, pa ne mora da bude u tabeli.\n    if balances.pop().is_none() {\n        return payments;\n    }\n    let n = balances.len();\n\n    // sums[set]: zbir salda u skupu\n    let mut sums = vec![0; 1 << n];\n    // zeros[set]: najviše puta da je zbir bio nula, po svim redosledima\n    // kojim su ljudi iz skupa mogli da uđu\n    let mut zeros = vec![0; 1 << n];\n    for set in 1..1_usize << n {\n        let mut best = 0;\n        let mut left = set;\n        while left != 0 {\n            let last = 1 << left.trailing_zeros(); // ušao je poslednji\n            best = best.max(zeros[set ^ last]);\n            left &= left - 1;\n        }\n        let lowest = set.trailing_zeros() as usize;\n        sums[set] = sums[set & (set - 1)] + balances[lowest];\n        zeros[set] = best + i32::from(sums[set] == 0);\n    }\n    // n + 1 ljudi u redu ima n plaćanja, a svaka nula štedi jedno\n    payments + n as i32 - zeros[(1 << n) - 1]\n}\n"
 },
 "bench": {
  "spread": [
   {
    "n": 3,
    "backtracking": 135.3,
    "zero_groups": 169.3,
    "zero_moments": 159.5,
    "greedy": 100
   },
   {
    "n": 6,
    "backtracking": 1299.4,
    "zero_groups": 375.4,
    "zero_moments": 398.3,
    "greedy": 234.1
   },
   {
    "n": 9,
    "backtracking": 43458.5,
    "zero_groups": 1392.3,
    "zero_moments": 1929.8,
    "greedy": 381.6
   },
   {
    "n": 12,
    "backtracking": 507895.7,
    "zero_groups": 2144.2,
    "zero_moments": 2901.5,
    "greedy": 457.9
   }
  ],
  "small": [
   {
    "n": 3,
    "backtracking": 123,
    "zero_groups": 163.4,
    "zero_moments": 151.7,
    "greedy": 99
   },
   {
    "n": 6,
    "backtracking": 396,
    "zero_groups": 276.7,
    "zero_moments": 257.2,
    "greedy": 205.5
   },
   {
    "n": 9,
    "backtracking": 1271.4,
    "zero_groups": 621.7,
    "zero_moments": 549.9,
    "greedy": 317.2
   },
   {
    "n": 12,
    "backtracking": 1210.6,
    "zero_groups": 820.2,
    "zero_moments": 615.8,
    "greedy": 370.9
   }
  ],
  "trios": [
   {
    "n": 3,
    "backtracking": 119.7,
    "zero_groups": 164.9,
    "zero_moments": 161.2,
    "greedy": 100
   },
   {
    "n": 6,
    "backtracking": 202.5,
    "zero_groups": 431.1,
    "zero_moments": 416.9,
    "greedy": 159.1
   },
   {
    "n": 9,
    "backtracking": 295.5,
    "zero_groups": 3304.5,
    "zero_moments": 2052.4,
    "greedy": 210.9
   },
   {
    "n": 12,
    "backtracking": 288.6,
    "zero_groups": 68107.2,
    "zero_moments": 17773.5,
    "greedy": 265.7
   }
  ],
  "linked": [
   {
    "n": 3,
    "backtracking": 129.6,
    "zero_groups": 163.7,
    "zero_moments": 159.8,
    "greedy": 98.5
   },
   {
    "n": 6,
    "backtracking": 1305.4,
    "zero_groups": 390.3,
    "zero_moments": 417.4,
    "greedy": 236.1
   },
   {
    "n": 9,
    "backtracking": 43221.2,
    "zero_groups": 1392.4,
    "zero_moments": 1906.8,
    "greedy": 381.4
   },
   {
    "n": 12,
    "backtracking": 3309123,
    "zero_groups": 8072.4,
    "zero_moments": 14547.6,
    "greedy": 535.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Subsets",
     "podskupovi.html"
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
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Bitmask DP",
     "dp-nad-podskupovima.html"
    ],
    [
     "Clearing the lowest set bit",
     "brisanje-najnizeg-bita.html"
    ],
    [
     "Complement lookup",
     "trazenje-dopune.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
    ],
    [
     "Skipping duplicates",
     "preskakanje-duplikata.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Bitmask",
     "bitmaska.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
