// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "letter_sum": "use std::collections::HashMap;\n\npub fn find_any(text: &str, words: &[&str]) -> Vec<(usize, usize)> {\n    let text = text.as_bytes();\n    let m = words.first().map_or(0, |word| word.len());\n    assert!(words.iter().all(|word| word.len() == m), \"ista dužina\");\n    let mut found = Vec::new();\n    if m == 0 || m > text.len() {\n        return found;\n    }\n    let sum_of = |part: &[u8]| part.iter().map(|&b| b as u64).sum::<u64>();\n\n    // Reči sa istim zbirom dele ključ, a takvih ume da bude mnogo.\n    let mut by_sum: HashMap<u64, Vec<usize>> = HashMap::new();\n    for (w, word) in words.iter().enumerate() {\n        by_sum.entry(sum_of(word.as_bytes())).or_default().push(w);\n    }\n\n    let mut sum = sum_of(&text[..m]);\n    for (start, window) in text.windows(m).enumerate() {\n        for &w in by_sum.get(&sum).into_iter().flatten() {\n            // Isti zbir imaju i kosa i soka, pa slova moraju da se provere.\n            if window == words[w].as_bytes() {\n                found.push((start, w));\n            }\n        }\n        // Jedno slovo ulazi, jedno izlazi; kod poslednjeg prozora nema šta.\n        if let Some(&next) = text.get(start + m) {\n            sum = sum + u64::from(next) - u64::from(window[0]);\n        }\n    }\n    found\n}\n",
  "rabin_karp": "use std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\n/// Prost broj 2^61 - 1. Proizvod dva ostatka staje u u128.\nconst MOD: u64 = (1 << 61) - 1;\n\npub fn find_any(text: &str, words: &[&str]) -> Vec<(usize, usize)> {\n    let text = text.as_bytes();\n    let m = words.first().map_or(0, |word| word.len());\n    assert!(words.iter().all(|word| word.len() == m), \"ista dužina\");\n    let mut found = Vec::new();\n    if m == 0 || m > text.len() {\n        return found;\n    }\n    // Osnova se bira pri svakom pozivu, da niko ne može da namesti slova.\n    // Veća je od svakog bajta i manja od modula.\n    let base = 256 + RandomState::new().hash_one(0) % (MOD - 256);\n    let hash_of = |part: &[u8]| part.iter().fold(0, |h, &b| push(h, base, b));\n\n    // Heš je već dobro izmešan broj, pa mu ne treba još jedno heširanje:\n    // njegovi najniži bitovi su odmah mesto u tabeli.\n    let mask = (words.len() * 4).next_power_of_two() - 1;\n    let mut slots = vec![Vec::new(); mask + 1];\n    let mut hashes = Vec::new();\n    for (w, word) in words.iter().enumerate() {\n        let hash = hash_of(word.as_bytes());\n        hashes.push(hash);\n        slots[hash as usize & mask].push(w);\n    }\n\n    // Prvo slovo prozora vredi osnova na m - 1. Za svaki bajt se unapred\n    // zapiše koliko treba dodati da bi njegov udeo nestao.\n    let top = (1..m).fold(1, |power, _| push(power, base, 0));\n    let mut gone = [0; 256];\n    for (byte, cancel) in (0..=u8::MAX).zip(&mut gone) {\n        *cancel = MOD - push(top, u64::from(byte), 0);\n    }\n\n    // Samo se prvi prozor računa od početka.\n    let mut hash = hash_of(&text[..m]);\n    for (start, window) in text.windows(m).enumerate() {\n        for &w in &slots[hash as usize & mask] {\n            // Isti broj je samo sumnja, a pogodak potvrđuju slova.\n            if hashes[w] == hash && window == words[w].as_bytes() {\n                found.push((start, w));\n            }\n        }\n        if let Some(&next) = text.get(start + m) {\n            let without = hash + gone[usize::from(window[0])];\n            hash = push(without, base, next);\n        }\n    }\n    found\n}\n\n/// Ostatak broja hash · base + byte po modulu 2^61 - 1, bez deljenja.\nfn push(hash: u64, base: u64, byte: u8) -> u64 {\n    let wide = u128::from(hash) * u128::from(base) + u128::from(byte);\n    // 2^61 daje ostatak 1, pa se gornji bitovi samo dodaju na donje.\n    let once = (wide as u64 & MOD) + (wide >> 61) as u64;\n    let twice = (once & MOD) + (once >> 61);\n    if twice >= MOD { twice - MOD } else { twice }\n}\n",
  "window_map": "use std::collections::HashMap;\n\npub fn find_any(text: &str, words: &[&str]) -> Vec<(usize, usize)> {\n    let text = text.as_bytes();\n    let m = words.first().map_or(0, |word| word.len());\n    assert!(words.iter().all(|word| word.len() == m), \"ista dužina\");\n    let mut found = Vec::new();\n    if m == 0 || m > text.len() {\n        return found;\n    }\n    // Ista reč može da bude zadata dvaput, pa ključ čuva spisak brojeva.\n    let mut places: HashMap<&[u8], Vec<usize>> = HashMap::new();\n    for (w, word) in words.iter().enumerate() {\n        places.entry(word.as_bytes()).or_default().push(w);\n    }\n    for (start, window) in text.windows(m).enumerate() {\n        // Broj reči više nije bitan, ali tabela za svako traženje pročita\n        // svih m slova prozora, od početka.\n        if let Some(same) = places.get(window) {\n            found.extend(same.iter().map(|&w| (start, w)));\n        }\n    }\n    found\n}\n",
  "word_by_word": "pub fn find_any(text: &str, words: &[&str]) -> Vec<(usize, usize)> {\n    let text = text.as_bytes();\n    let m = words.first().map_or(0, |word| word.len());\n    assert!(words.iter().all(|word| word.len() == m), \"ista dužina\");\n    let mut found = Vec::new();\n    // Prazna reč ne traži ništa, a predugačka nema gde da stane.\n    if m == 0 || m > text.len() {\n        return found;\n    }\n    // Isečak od mesta start do kraja reči zove se prozor.\n    for (start, window) in text.windows(m).enumerate() {\n        // Svaka nova reč je još jedno čitanje istog prozora.\n        for (w, word) in words.iter().enumerate() {\n            // Poređenje isečaka staje na prvom različitom slovu.\n            if window == word.as_bytes() {\n                found.push((start, w));\n            }\n        }\n    }\n    found\n}\n"
 },
 "bench": {
  "obican": [
   {
    "n": 1,
    "word_by_word": 225934,
    "window_map": 1260896,
    "letter_sum": 1071932,
    "rabin_karp": 424116,
    "std": 29927,
    "kmp": 93178,
    "hits": 1
   },
   {
    "n": 3,
    "word_by_word": 516014,
    "window_map": 1278783,
    "letter_sum": 1085690,
    "rabin_karp": 374398,
    "std": 115540,
    "kmp": 286752,
    "hits": 4
   },
   {
    "n": 10,
    "word_by_word": 1631900,
    "window_map": 1327180,
    "letter_sum": 1166492,
    "rabin_karp": 355981,
    "std": 407628,
    "kmp": 1036088,
    "hits": 10
   },
   {
    "n": 30,
    "word_by_word": 4696489,
    "window_map": 1303986,
    "letter_sum": 1189198,
    "rabin_karp": 406650,
    "std": 1126493,
    "kmp": 2730188,
    "hits": 39
   },
   {
    "n": 100,
    "word_by_word": 14979864,
    "window_map": 1459453,
    "letter_sum": 1359830,
    "rabin_karp": 391923,
    "std": 3880102,
    "kmp": 9543130,
    "hits": 73
   },
   {
    "n": 300,
    "word_by_word": 44267124,
    "window_map": 1377900,
    "letter_sum": 1757251,
    "rabin_karp": 404005,
    "std": 11454731,
    "kmp": 27890783,
    "hits": 432
   },
   {
    "n": 1000,
    "word_by_word": 146952332,
    "window_map": 1593202,
    "letter_sum": 2396625,
    "rabin_karp": 578056,
    "std": 39974403,
    "kmp": 94230152,
    "hits": 1560
   }
  ],
  "dnk": [
   {
    "n": 1,
    "word_by_word": 225629,
    "window_map": 1332610,
    "letter_sum": 1087942,
    "rabin_karp": 430995,
    "std": 133610,
    "kmp": 180113,
    "hits": 1
   },
   {
    "n": 3,
    "word_by_word": 519410,
    "window_map": 1346752,
    "letter_sum": 1108536,
    "rabin_karp": 372999,
    "std": 449747,
    "kmp": 543941,
    "hits": 2
   },
   {
    "n": 10,
    "word_by_word": 1539392,
    "window_map": 1379384,
    "letter_sum": 1260948,
    "rabin_karp": 356782,
    "std": 1492111,
    "kmp": 1815600,
    "hits": 5
   },
   {
    "n": 30,
    "word_by_word": 4665341,
    "window_map": 1380284,
    "letter_sum": 1465398,
    "rabin_karp": 412218,
    "std": 4122317,
    "kmp": 5360786,
    "hits": 15
   },
   {
    "n": 100,
    "word_by_word": 14960101,
    "window_map": 1527973,
    "letter_sum": 1679643,
    "rabin_karp": 395145,
    "std": 13996757,
    "kmp": 18133811,
    "hits": 50
   },
   {
    "n": 300,
    "word_by_word": 44353304,
    "window_map": 1443478,
    "letter_sum": 2141350,
    "rabin_karp": 415374,
    "std": 41612799,
    "kmp": 53939454,
    "hits": 150
   },
   {
    "n": 1000,
    "word_by_word": 147399435,
    "window_map": 1544245,
    "letter_sum": 3684870,
    "rabin_karp": 580837,
    "std": 140133018,
    "kmp": 178395976,
    "hits": 500
   }
  ],
  "duge": [
   {
    "n": 1,
    "word_by_word": 225481,
    "window_map": 8949438,
    "letter_sum": 1067620,
    "rabin_karp": 425515,
    "std": 12120,
    "kmp": 95253,
    "hits": 1
   },
   {
    "n": 3,
    "word_by_word": 520549,
    "window_map": 8894126,
    "letter_sum": 1065306,
    "rabin_karp": 380391,
    "std": 35348,
    "kmp": 267413,
    "hits": 2
   },
   {
    "n": 10,
    "word_by_word": 1551264,
    "window_map": 8987011,
    "letter_sum": 1103534,
    "rabin_karp": 376838,
    "std": 130599,
    "kmp": 924897,
    "hits": 6
   },
   {
    "n": 30,
    "word_by_word": 4679972,
    "window_map": 8963824,
    "letter_sum": 1104765,
    "rabin_karp": 468972,
    "std": 351319,
    "kmp": 2862844,
    "hits": 15
   },
   {
    "n": 100,
    "word_by_word": 14943618,
    "window_map": 9112020,
    "letter_sum": 1244929,
    "rabin_karp": 597314,
    "std": 1179639,
    "kmp": 9769753,
    "hits": 52
   },
   {
    "n": 300,
    "word_by_word": 44446538,
    "window_map": 9137232,
    "letter_sum": 1237587,
    "rabin_karp": 1017354,
    "std": 3712893,
    "kmp": 27585872,
    "hits": 152
   },
   {
    "n": 1000,
    "word_by_word": 166450984,
    "window_map": 11407939,
    "letter_sum": 1833775,
    "rabin_karp": 3108132,
    "std": 15031824,
    "kmp": 114825048,
    "hits": 514
   }
  ],
  "anagrami": [
   {
    "n": 1,
    "word_by_word": 266713,
    "window_map": 1574302,
    "letter_sum": 1668382,
    "rabin_karp": 324656,
    "std": 91107,
    "kmp": 104446,
    "hits": 0
   },
   {
    "n": 3,
    "word_by_word": 613543,
    "window_map": 1585886,
    "letter_sum": 2106152,
    "rabin_karp": 314207,
    "std": 273313,
    "kmp": 296143,
    "hits": 0
   },
   {
    "n": 10,
    "word_by_word": 1827979,
    "window_map": 1627012,
    "letter_sum": 3556962,
    "rabin_karp": 309423,
    "std": 678614,
    "kmp": 1005660,
    "hits": 0
   },
   {
    "n": 30,
    "word_by_word": 5522740,
    "window_map": 1618404,
    "letter_sum": 8394088,
    "rabin_karp": 274428,
    "std": 2109522,
    "kmp": 2671122,
    "hits": 0
   },
   {
    "n": 100,
    "word_by_word": 14915683,
    "window_map": 1445320,
    "letter_sum": 20049531,
    "rabin_karp": 277976,
    "std": 6943242,
    "kmp": 10355413,
    "hits": 0
   },
   {
    "n": 300,
    "word_by_word": 52266628,
    "window_map": 1701031,
    "letter_sum": 67625782,
    "rabin_karp": 303773,
    "std": 20330140,
    "kmp": 26526851,
    "hits": 0
   },
   {
    "n": 1000,
    "word_by_word": 147262693,
    "window_map": 1529876,
    "letter_sum": 188591112,
    "rabin_karp": 399870,
    "std": 69306569,
    "kmp": 88387172,
    "hits": 0
   }
  ]
 },
 "concepts": []
};
