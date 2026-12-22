// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn add_operators(num: String, target: i32) -> Vec<String> {\n    struct Search<'a> {\n        num: &'a str,\n        target: i64,\n        /// Izraz koji se upravo gradi; jedan za celu pretragu.\n        text: String,\n        found: Vec<String>,\n    }\n\n    impl Search<'_> {\n        /// Cifre pre `at` su raspoređene i daju `value`, a `last` je\n        /// poslednji sabirak u toj vrednosti, zajedno sa znakom.\n        fn extend(&mut self, at: usize, value: i64, last: i64) {\n            if at == self.num.len() {\n                if value == self.target {\n                    self.found.push(self.text.clone());\n                }\n                return;\n            }\n            let mut number = 0;\n            for end in at + 1..=self.num.len() {\n                let digit = self.num.as_bytes()[end - 1] - b'0';\n                number = number * 10 + i64::from(digit);\n                let times = last * number;\n                let any = [\n                    (\"+\", value + number, number),\n                    (\"-\", value - number, -number),\n                    // Množenje je jače: poslednji sabirak se izvadi iz\n                    // vrednosti, pa se vrati pomnožen.\n                    (\"*\", value - last + times, times),\n                ];\n                // Ispred prvog broja nema znaka.\n                let first = [(\"\", number, number)];\n                let steps = if at == 0 { &first[..] } else { &any[..] };\n                for &(sign, value, last) in steps {\n                    // Dopiši znak i broj, reši ostatak, obriši dopisano.\n                    let length = self.text.len();\n                    self.text.push_str(sign);\n                    self.text.push_str(&self.num[at..end]);\n                    self.extend(end, value, last);\n                    self.text.truncate(length);\n                }\n                // Nula sme da bude broj, ali ne i početak dužeg broja.\n                if number == 0 {\n                    break;\n                }\n            }\n        }\n    }\n\n    let mut search = Search {\n        num: &num,\n        target: i64::from(target),\n        text: String::with_capacity(2 * num.len()),\n        found: Vec::new(),\n    };\n    search.extend(0, 0, 0);\n    search.found\n}\n",
  "brute_force": "pub fn add_operators(num: String, target: i32) -> Vec<String> {\n    /// Vrednost izraza, ili `None` kad neki broj počinje suvišnom nulom.\n    fn value(text: &str) -> Option<i64> {\n        // `last` je sabirak koji još može da se množi (zadatak 227).\n        let (mut sum, mut last, mut before) = (0, 0, '+');\n        let mut rest = text;\n        loop {\n            let end = rest.find(['+', '-', '*']).unwrap_or(rest.len());\n            let number = &rest[..end];\n            if number.len() > 1 && number.starts_with('0') {\n                return None;\n            }\n            // Deset cifara ne staje u i32, pa se računa u i64.\n            let number: i64 = number.parse().ok()?;\n            match before {\n                '+' => (sum, last) = (sum + last, number),\n                '-' => (sum, last) = (sum + last, -number),\n                _ => last *= number,\n            }\n            let Some(sign) = rest[end..].chars().next() else {\n                return Some(sum + last);\n            };\n            (before, rest) = (sign, &rest[end + 1..]);\n        }\n    }\n\n    let mut found = Vec::new();\n    // Po dva bita za svaki razmak između cifara: četiri mogućnosti.\n    for code in 0..1_u32 << (2 * (num.len() - 1)) {\n        let mut text = String::with_capacity(2 * num.len());\n        for (i, digit) in num.chars().enumerate() {\n            if i > 0 {\n                match (code >> (2 * (i - 1))) & 3 {\n                    0 => {} // bez znaka: cifre se spajaju u broj\n                    1 => text.push('+'),\n                    2 => text.push('-'),\n                    _ => text.push('*'),\n                }\n            }\n            text.push(digit);\n        }\n        if value(&text) == Some(i64::from(target)) {\n            found.push(text);\n        }\n    }\n    found\n}\n",
  "meet_in_middle": "pub fn add_operators(num: String, target: i32) -> Vec<String> {\n    // Znaci izraza su jedan broj: po dva bita ispred svake cifre.\n    const PLUS: u32 = 1;\n    const MINUS: u32 = 2;\n    const TIMES: u32 = 3;\n    let mark = |sign: u32, place: usize| sign << (2 * place);\n\n    let (digits, n) = (num.as_bytes(), num.len());\n\n    // Svi sabirci od svakog mesta: (gde se završava, koliki je, znaci).\n    // Ide se od poslednje cifre, pa su kraći sabirci već gotovi.\n    let mut terms: Vec<Vec<(usize, i64, u32)>> = vec![Vec::new(); n + 1];\n    for at in (0..n).rev() {\n        let (mut all, mut number) = (Vec::new(), 0);\n        for end in at + 1..=n {\n            number = number * 10 + i64::from(digits[end - 1] - b'0');\n            all.push((end, number, 0));\n            // Broj puta bilo koji sabirak koji počinje iza njega.\n            for &(last, product, code) in &terms[end] {\n                all.push((last, number * product, code | mark(TIMES, end)));\n            }\n            // Nula sme da bude broj, ali ne i početak dužeg broja.\n            if number == 0 {\n                break;\n            }\n        }\n        terms[at] = all;\n    }\n\n    // Završeci: (vrednost, znaci) svega što može da stoji od `at` do\n    // kraja. Iza poslednje cifre je samo prazan završetak, nula.\n    let middle = n.div_ceil(3);\n    let mut tails = vec![Vec::new(); n + 1];\n    tails[n].push((0, 0));\n    for at in (middle..n).rev() {\n        let mut all = Vec::new();\n        for &(end, product, signs) in &terms[at] {\n            for &(rest, code) in &tails[end] {\n                let code = code | signs;\n                all.push((rest + product, code | mark(PLUS, at)));\n                all.push((rest - product, code | mark(MINUS, at)));\n            }\n        }\n        all.sort_unstable();\n        tails[at] = all;\n    }\n\n    // Počeci: (zbir, znaci) do svakog mesta pre sredine.\n    let mut heads = vec![Vec::new(); middle];\n    heads[0].push((0, 0));\n    let mut found = Vec::new();\n    for at in 0..middle {\n        for (sum, code) in std::mem::take(&mut heads[at]) {\n            for &(end, product, signs) in &terms[at] {\n                for (sign, value) in [(PLUS, product), (MINUS, -product)] {\n                    let (sum, mut code) = (sum + value, code | signs);\n                    if at > 0 {\n                        code |= mark(sign, at);\n                    } else if sign == MINUS {\n                        continue; // ispred prvog broja nema znaka\n                    }\n                    if end < middle {\n                        heads[end].push((sum, code));\n                        continue;\n                    }\n                    // Do cilja nedostaje tačno `need`. Svi takvi završeci\n                    // stoje jedan do drugog, jer je spisak uređen.\n                    let need = i64::from(target) - sum;\n                    let from = tails[end].partition_point(|t| t.0 < need);\n                    let same = tails[end][from..].iter();\n                    let same = same.take_while(|t| t.0 == need);\n                    found.extend(same.map(|t| code | t.1));\n                }\n            }\n        }\n    }\n\n    // Tekst se piše tek sada, i to samo za pogotke.\n    let write = |code: u32| {\n        // Deset cifara i devet znakova staje u dvadeset bajtova.\n        let (mut text, mut length) = ([0; 20], 0);\n        for (i, &digit) in digits.iter().enumerate() {\n            let sign = (code >> (2 * i)) & 3;\n            text[length] = b\" +-*\"[sign as usize];\n            // Kad znaka nema, cifra ide preko razmaka.\n            length += usize::from(sign != 0);\n            text[length] = digit;\n            length += 1;\n        }\n        String::from_utf8_lossy(&text[..length]).into_owned()\n    };\n    found.into_iter().map(write).collect()\n}\n"
 },
 "bench": {
  "small": [
   {
    "n": 1,
    "brute_force": 49.2,
    "backtracking": 57.8,
    "meet_in_middle": 195.3,
    "bounded": 96.8
   },
   {
    "n": 2,
    "brute_force": 202.2,
    "backtracking": 113.6,
    "meet_in_middle": 291.1,
    "bounded": 163.8
   },
   {
    "n": 3,
    "brute_force": 1002.3,
    "backtracking": 366.4,
    "meet_in_middle": 582.5,
    "bounded": 406.3
   },
   {
    "n": 4,
    "brute_force": 4683,
    "backtracking": 1286.8,
    "meet_in_middle": 964.3,
    "bounded": 1379.2
   },
   {
    "n": 5,
    "brute_force": 23511.9,
    "backtracking": 4993.1,
    "meet_in_middle": 2165.7,
    "bounded": 5069.9
   },
   {
    "n": 6,
    "brute_force": 123842.2,
    "backtracking": 19737.1,
    "meet_in_middle": 5638,
    "bounded": 18487.2
   },
   {
    "n": 7,
    "brute_force": 632477.9,
    "backtracking": 78248.1,
    "meet_in_middle": 9311.5,
    "bounded": 69452.2
   },
   {
    "n": 8,
    "brute_force": 2622062.5,
    "backtracking": 317266.5,
    "meet_in_middle": 25510.9,
    "bounded": 236156.7
   },
   {
    "n": 9,
    "brute_force": 11948632,
    "backtracking": 1269477.5,
    "meet_in_middle": 100967,
    "bounded": 987595
   },
   {
    "n": 10,
    "brute_force": 49055449,
    "backtracking": 5021517.5,
    "meet_in_middle": 169380.2,
    "bounded": 3708670.5
   }
  ],
  "large": [
   {
    "n": 1,
    "brute_force": 53.2,
    "backtracking": 62.5,
    "meet_in_middle": 194.9,
    "bounded": 96.5
   },
   {
    "n": 2,
    "brute_force": 201.8,
    "backtracking": 112.4,
    "meet_in_middle": 326,
    "bounded": 136.8
   },
   {
    "n": 3,
    "brute_force": 1038.3,
    "backtracking": 374.2,
    "meet_in_middle": 612.9,
    "bounded": 152.4
   },
   {
    "n": 4,
    "brute_force": 4687.5,
    "backtracking": 1264.9,
    "meet_in_middle": 947.3,
    "bounded": 174
   },
   {
    "n": 5,
    "brute_force": 23539.2,
    "backtracking": 5304.2,
    "meet_in_middle": 2139.8,
    "bounded": 212.7
   },
   {
    "n": 6,
    "brute_force": 130690.7,
    "backtracking": 19473,
    "meet_in_middle": 5488.8,
    "bounded": 279.7
   },
   {
    "n": 7,
    "brute_force": 567747,
    "backtracking": 78120.6,
    "meet_in_middle": 8601,
    "bounded": 496.1
   },
   {
    "n": 8,
    "brute_force": 2615812.5,
    "backtracking": 340459.6,
    "meet_in_middle": 22921.6,
    "bounded": 778
   },
   {
    "n": 9,
    "brute_force": 11095178,
    "backtracking": 1270455.5,
    "meet_in_middle": 89546.6,
    "bounded": 803.8
   },
   {
    "n": 10,
    "brute_force": 48908789.5,
    "backtracking": 4912536,
    "meet_in_middle": 137117.2,
    "bounded": 4669.2
   }
  ],
  "zeros": [
   {
    "n": 1,
    "brute_force": 70.3,
    "backtracking": 102,
    "meet_in_middle": 270.6,
    "bounded": 142
   },
   {
    "n": 2,
    "brute_force": 235.2,
    "backtracking": 200.1,
    "meet_in_middle": 431.3,
    "bounded": 251.3
   },
   {
    "n": 3,
    "brute_force": 1223.6,
    "backtracking": 671.7,
    "meet_in_middle": 1002,
    "bounded": 766.2
   },
   {
    "n": 4,
    "brute_force": 4848.5,
    "backtracking": 1707.5,
    "meet_in_middle": 2006.8,
    "bounded": 1860.6
   },
   {
    "n": 5,
    "brute_force": 24916.8,
    "backtracking": 5942.4,
    "meet_in_middle": 5438.4,
    "bounded": 6069.3
   },
   {
    "n": 6,
    "brute_force": 102460.9,
    "backtracking": 11776.1,
    "meet_in_middle": 17092.8,
    "bounded": 14556.8
   },
   {
    "n": 7,
    "brute_force": 459463.4,
    "backtracking": 37267.6,
    "meet_in_middle": 48930.1,
    "bounded": 42582.7
   },
   {
    "n": 8,
    "brute_force": 1991462,
    "backtracking": 112768.2,
    "meet_in_middle": 135965.7,
    "bounded": 127134
   },
   {
    "n": 9,
    "brute_force": 8592049,
    "backtracking": 373911.9,
    "meet_in_middle": 487180.4,
    "bounded": 418503.5
   },
   {
    "n": 10,
    "brute_force": 36903170.5,
    "backtracking": 1247252.2,
    "meet_in_middle": 1573098.5,
    "bounded": 1370812.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Math",
     "matematika.html"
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Meet in the middle",
     "susret-na-sredini.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "mem::take",
     "mem-take.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "str::find",
     "str-find.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "truncate",
     "truncate.html"
    ]
   ]
  ]
 ]
};
