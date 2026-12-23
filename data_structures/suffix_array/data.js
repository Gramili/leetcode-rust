// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "scan": "pub struct Text {\n    text: String,\n}\n\nimpl Text {\n    pub fn new(text: &str) -> Self {\n        Self {\n            text: text.to_string(),\n        }\n    }\n\n    /// Mesta (u bajtovima) na kojima reč počinje, i ona koja se preklapaju.\n    pub fn find_all(&self, word: &str) -> Vec<usize> {\n        let mut places = Vec::new();\n        // Prazna reč nema prvo slovo, a ni smislen odgovor.\n        let Some(first) = word.chars().next() else {\n            return places;\n        };\n        let mut from = 0;\n        while let Some(skipped) = self.text[from..].find(word) {\n            let at = from + skipped;\n            places.push(at);\n            // Samo jedno slovo dalje, da se ne preskoči preklopljena reč.\n            from = at + first.len_utf8();\n        }\n        places\n    }\n}\n",
  "sorted": "pub struct Text {\n    text: Vec<u8>,\n    /// Počeci završetaka, po redosledu u rečniku.\n    order: Vec<u32>,\n}\n\nimpl Text {\n    pub fn new(text: &str) -> Self {\n        let text = text.as_bytes().to_vec();\n        // Mesta su u 32 bita, pa tekst sme da ima do 4 GB.\n        let len = u32::try_from(text.len()).expect(\"tekst do 4 GB\");\n        let mut order: Vec<u32> = (0..len).collect();\n        // Završetak je isečak teksta od svog početka do kraja. Ništa se ne\n        // kopira, ali svako poređenje čita slova od početka isečaka.\n        order.sort_unstable_by_key(|&at| &text[at as usize..]);\n        Self { text, order }\n    }\n\n    /// Mesta (u bajtovima) na kojima reč počinje, i ona koja se preklapaju.\n    pub fn find_all(&self, word: &str) -> Vec<usize> {\n        let word = word.as_bytes();\n        if word.is_empty() {\n            return Vec::new();\n        }\n        let tail = |at: &u32| &self.text[*at as usize..];\n        // Prvi završetak koji nije ispred reči.\n        let first = self.order.partition_point(|at| tail(at) < word);\n        let rest = &self.order[first..];\n        // Oni koji počinju tom reči stoje zajedno, odmah od te granice.\n        let count = rest.partition_point(|at| tail(at).starts_with(word));\n        let mut places = Vec::new();\n        places.extend(rest[..count].iter().map(|&at| at as usize));\n        // U nizu su po rečniku, a odgovor je po mestu u tekstu.\n        places.sort_unstable();\n        places\n    }\n}\n",
  "suffix_array": "pub struct Text {\n    text: String,\n    /// Počeci završetaka, po redosledu u rečniku.\n    order: Vec<u32>,\n}\n\nimpl Text {\n    pub fn new(text: &str) -> Self {\n        // Mesta su u 32 bita, pa tekst sme da ima do 4 GB.\n        assert!(u32::try_from(text.len()).is_ok());\n        Self {\n            text: text.to_string(),\n            order: Self::sort(text.as_bytes()),\n        }\n    }\n\n    fn sort(text: &[u8]) -> Vec<u32> {\n        let n = text.len();\n        let mut order: Vec<u32> = (0..n as u32).collect();\n        // Prvi krug: samo prvo slovo.\n        order.sort_by_key(|&at| text[at as usize]);\n        let mut rank = vec![0; n];\n        let letter = |at: usize| (text[at], 0);\n        let mut groups = Self::number_groups(&order, &mut rank, letter);\n        let mut len = 1;\n        while groups < n {\n            // Po drugoj polovini je već uređeno: to je stari redosled,\n            // pomeren za `len`. Ko drugu polovinu nema, ide prvi.\n            let short = n as u32 - len as u32..n as u32;\n            let shifted = order\n                .iter()\n                .filter(|&&at| at as usize >= len)\n                .map(|&at| at - len as u32);\n            // Broj grupe je i mesto njenog prvog člana, pa svako odmah\n            // zna gde staje, bez ijednog poređenja.\n            let mut free: Vec<u32> = (0..n as u32).collect();\n            let mut next = vec![0; n];\n            for at in short.chain(shifted) {\n                let place = &mut free[rank[at as usize] as usize];\n                next[*place as usize] = at;\n                *place += 1;\n            }\n            order = next;\n            // Nova grupa: ista prva i ista druga polovina.\n            let old = rank.clone();\n            groups = Self::number_groups(&order, &mut rank, |at| {\n                (old[at], old.get(at + len).map_or(0, |r| r + 1))\n            });\n            len *= 2;\n        }\n        order\n    }\n\n    /// Jednaki susedi dobijaju isti broj: mesto prvog među njima. Vraća\n    /// koliko ima različitih.\n    fn number_groups<K: PartialEq>(\n        order: &[u32],\n        rank: &mut [u32],\n        halves: impl Fn(usize) -> K,\n    ) -> usize {\n        let (mut groups, mut start, mut last) = (0, 0, None);\n        for (place, &at) in order.iter().enumerate() {\n            let now = Some(halves(at as usize));\n            if now != last {\n                (groups, start, last) = (groups + 1, place as u32, now);\n            }\n            rank[at as usize] = start;\n        }\n        groups\n    }\n\n    /// Mesta (u bajtovima) na kojima reč počinje, i ona koja se preklapaju.\n    pub fn find_all(&self, word: &str) -> Vec<usize> {\n        let (text, word) = (self.text.as_bytes(), word.as_bytes());\n        if word.is_empty() {\n            return Vec::new();\n        }\n        let tail = |at: &u32| &text[*at as usize..];\n        // Prvi završetak koji nije ispred reči.\n        let first = self.order.partition_point(|at| tail(at) < word);\n        let rest = &self.order[first..];\n        // Oni koji počinju tom reči stoje zajedno, odmah od te granice.\n        let count = rest.partition_point(|at| tail(at).starts_with(word));\n        let mut places = Vec::new();\n        places.extend(rest[..count].iter().map(|&at| at as usize));\n        // U nizu su po rečniku, a odgovor je po mestu u tekstu.\n        places.sort_unstable();\n        places\n    }\n\n    /// Najduži deo koji se u tekstu javlja bar dvaput, sme i preklopljen.\n    pub fn longest_repeat(&self) -> &str {\n        let text = self.text.as_bytes();\n        let mut place = vec![0; text.len()];\n        for (k, &at) in self.order.iter().enumerate() {\n            place[at as usize] = k;\n        }\n        let (mut best, mut common) = (\"\", 0);\n        for at in 0..text.len() {\n            // Najsličniji završetak je uvek sused u uređenom nizu.\n            let Some(before) = place[at].checked_sub(1) else {\n                common = 0;\n                continue;\n            };\n            let other = self.order[before] as usize;\n            let limit = text.len() - at.max(other);\n            let same = |k: usize| text[at + k] == text[other + k];\n            while common < limit && same(common) {\n                common += 1;\n            }\n            // Isti bajtovi mogu da stanu usred slova, pa se tu skrati.\n            if self.text.is_char_boundary(at) {\n                let mut end = at + common;\n                while !self.text.is_char_boundary(end) {\n                    end -= 1;\n                }\n                if end - at > best.len() {\n                    best = &self.text[at..end];\n                }\n            }\n            // Bez prvog slova slaže se bar jedno slovo manje.\n            common = common.saturating_sub(1);\n        }\n        best\n    }\n}\n",
  "trigrams": "use std::collections::HashMap;\n\npub struct Text {\n    text: Vec<u8>,\n    places: HashMap<[u8; 3], Vec<u32>>,\n}\n\nimpl Text {\n    pub fn new(text: &str) -> Self {\n        let text = text.as_bytes().to_vec();\n        // Mesta su u 32 bita, pa tekst sme da ima do 4 GB.\n        assert!(u32::try_from(text.len()).is_ok());\n        let mut places: HashMap<_, Vec<u32>> = HashMap::new();\n        for (at, triple) in text.windows(3).enumerate() {\n            let triple = [triple[0], triple[1], triple[2]];\n            places.entry(triple).or_default().push(at as u32);\n        }\n        Self { text, places }\n    }\n\n    /// Mesta (u bajtovima) na kojima reč počinje, i ona koja se preklapaju.\n    pub fn find_all(&self, word: &str) -> Vec<usize> {\n        let word = word.as_bytes();\n        if word.len() < 3 {\n            return self.scan(word);\n        }\n        // Najređa trojka ostavlja najmanje mesta za proveru.\n        let mut rarest: (usize, &[u32]) = (0, &[]);\n        for (skip, triple) in word.windows(3).enumerate() {\n            let Some(places) = self.places.get(triple) else {\n                // Jedne trojke nema nigde, pa nema ni reči.\n                return Vec::new();\n            };\n            if skip == 0 || places.len() < rarest.1.len() {\n                rarest = (skip, places);\n            }\n        }\n        let (skip, places) = rarest;\n        places\n            .iter()\n            // Trojka je usred reči, pa se od njenog mesta ide unazad.\n            .filter_map(|&at| (at as usize).checked_sub(skip))\n            .filter(|&at| self.text[at..].starts_with(word))\n            .collect()\n    }\n\n    /// Za reč od jednog ili dva bajta indeks ne zna ništa.\n    fn scan(&self, word: &[u8]) -> Vec<usize> {\n        if word.is_empty() {\n            return Vec::new();\n        }\n        (0..self.text.len())\n            .filter(|&at| self.text[at..].starts_with(word))\n            .collect()\n    }\n}\n"
 },
 "bench": {
  "retka": [
   {
    "n": 100,
    "scan": 259.65,
    "trigrams": 341.01,
    "sorted": 149.12,
    "suffix_array": 158.93
   },
   {
    "n": 1000,
    "scan": 1120.4,
    "trigrams": 366.48,
    "sorted": 232.85,
    "suffix_array": 227.66
   },
   {
    "n": 10000,
    "scan": 10058.77,
    "trigrams": 487.95,
    "sorted": 290.91,
    "suffix_array": 272.03
   },
   {
    "n": 100000,
    "scan": 92334.96,
    "trigrams": 937.92,
    "sorted": 494.65,
    "suffix_array": 486.24
   },
   {
    "n": 1000000,
    "scan": 905579.12,
    "trigrams": 4488.28,
    "sorted": 1143.04,
    "suffix_array": 1284.82
   }
  ],
  "nema": [
   {
    "n": 100,
    "scan": 147.81,
    "trigrams": 355.94,
    "sorted": 152.48,
    "suffix_array": 150.35
   },
   {
    "n": 1000,
    "scan": 1004.42,
    "trigrams": 372.64,
    "sorted": 196.11,
    "suffix_array": 189.63
   },
   {
    "n": 10000,
    "scan": 9104.64,
    "trigrams": 388.36,
    "sorted": 252.62,
    "suffix_array": 253.07
   },
   {
    "n": 100000,
    "scan": 86606.07,
    "trigrams": 395.11,
    "sorted": 417.31,
    "suffix_array": 411.62
   },
   {
    "n": 1000000,
    "scan": 853501.94,
    "trigrams": 397.09,
    "sorted": 644.14,
    "suffix_array": 663.27
   }
  ],
  "cesta": [
   {
    "n": 100,
    "scan": 104.5,
    "trigrams": 329.69,
    "sorted": 116.84,
    "suffix_array": 121.08
   },
   {
    "n": 1000,
    "scan": 1090.98,
    "trigrams": 3210.53,
    "sorted": 284.51,
    "suffix_array": 300.86
   },
   {
    "n": 10000,
    "scan": 13607.07,
    "trigrams": 31613.92,
    "sorted": 2006.66,
    "suffix_array": 1990.55
   },
   {
    "n": 100000,
    "scan": 181802.2,
    "trigrams": 313624.47,
    "sorted": 21933.32,
    "suffix_array": 22025.94
   },
   {
    "n": 1000000,
    "scan": 1850887.25,
    "trigrams": 3115031.5,
    "sorted": 287391.62,
    "suffix_array": 251245.06
   }
  ],
  "pravljenje": [
   {
    "n": 100,
    "scan": 0.71,
    "trigrams": 109.9,
    "sorted": 53.32,
    "suffix_array": 40.19
   },
   {
    "n": 1000,
    "scan": 0.39,
    "trigrams": 74.64,
    "sorted": 69.54,
    "suffix_array": 31.88
   },
   {
    "n": 10000,
    "scan": 0.36,
    "trigrams": 50.87,
    "sorted": 96.77,
    "suffix_array": 47.32
   },
   {
    "n": 100000,
    "scan": 0.36,
    "trigrams": 37.73,
    "sorted": 116.15,
    "suffix_array": 73.89
   },
   {
    "n": 1000000,
    "scan": 0.5,
    "trigrams": 35.14,
    "sorted": 149.43,
    "suffix_array": 212.61
   }
  ],
  "isti_znak": [
   {
    "n": 100,
    "scan": 0.7,
    "trigrams": 31.61,
    "sorted": 7.88,
    "suffix_array": 40.86
   },
   {
    "n": 1000,
    "scan": 0.38,
    "trigrams": 28.62,
    "sorted": 20.12,
    "suffix_array": 44.58
   },
   {
    "n": 10000,
    "scan": 0.36,
    "trigrams": 29.06,
    "sorted": 142.6,
    "suffix_array": 60.25
   },
   {
    "n": 100000,
    "scan": 0.36,
    "trigrams": 28.89,
    "sorted": 1806.31,
    "suffix_array": 84.43
   },
   {
    "n": 1000000,
    "scan": 0.57,
    "trigrams": 32.43,
    "sorted": null,
    "suffix_array": 132.14
   }
  ]
 },
 "concepts": []
};
