// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "kmp": "pub fn find_all(text: &str, word: &str) -> Vec<usize> {\n    let word = word.as_bytes();\n    let mut found = Vec::new();\n    // Prazna reč nema nijedno slovo za poređenje, pa nema ni pogodaka.\n    if word.is_empty() {\n        return found;\n    }\n    let border = borders(word);\n\n    // Koliko slova reči se trenutno poklapa sa krajem pročitanog.\n    let mut matched = 0;\n    // Tekst ide samo napred: svaki bajt se iz njega uzme jednom.\n    for (i, byte) in text.bytes().enumerate() {\n        matched = advance(word, &border, matched, byte);\n        if matched == word.len() {\n            found.push(i + 1 - matched);\n            // Kraj ovog pogotka može da bude početak sledećeg.\n            matched = border[matched - 1];\n        }\n    }\n    found\n}\n\n/// border[k]: dužina najdužeg početka reči koji je i kraj dela word[..=k],\n/// a nije ceo taj deo. Pravi se istom pretragom, samo je tekst sama reč.\npub fn borders(word: &[u8]) -> Vec<usize> {\n    // Od jednog slova ne ostaje ništa kad se ceo deo ne računa.\n    let mut border = vec![0];\n    let mut len = 0;\n    // Kreće se od drugog slova, da reč ne bi našla samu sebe.\n    for &byte in &word[1..] {\n        len = advance(word, &border, len, byte);\n        border.push(len);\n    }\n    border\n}\n\n/// Koliko se slova poklapa kad se pročita još jedan bajt.\nfn advance(word: &[u8], border: &[usize], len: usize, byte: u8) -> usize {\n    let mut len = len;\n    // Dok sledeće slovo ne odgovara, reč klizi na sledeći kraći početak.\n    while len > 0 && word[len] != byte {\n        len = border[len - 1];\n    }\n    // Ili je slovo produžilo poklapanje, ili ni prvo ne odgovara.\n    if word[len] == byte { len + 1 } else { 0 }\n}\n",
  "naive": "pub fn find_all(text: &str, word: &str) -> Vec<usize> {\n    // Porede se bajtovi, pa su i mesta u bajtovima, kao kod str::find.\n    let (text, word) = (text.as_bytes(), word.as_bytes());\n    let mut found = Vec::new();\n    // Prazna reč nema šta da pogodi. Za predugačku nema mesta, a razlika\n    // dužina u petlji bi otišla ispod nule.\n    if word.is_empty() || word.len() > text.len() {\n        return found;\n    }\n    // Poslednje moguće mesto je ono sa kog reč staje tačno do kraja.\n    for start in 0..=text.len() - word.len() {\n        // Svaki krug kreće od nule: što je pročitano, zaboravljeno je.\n        let mut matched = 0;\n        while matched < word.len() && text[start + matched] == word[matched] {\n            matched += 1;\n        }\n        if matched == word.len() {\n            found.push(start);\n        }\n    }\n    found\n}\n",
  "z_function": "pub fn find_all(text: &str, word: &str) -> Vec<usize> {\n    let (text, word) = (text.as_bytes(), word.as_bytes());\n    let mut found = Vec::new();\n    if word.is_empty() {\n        return found;\n    }\n\n    // z[k]: koliko se od mesta k u reči poklapa sa njenim početkom.\n    // Sa mesta 0 se reč poklapa sama sa sobom, cela.\n    let mut z = vec![word.len()];\n    let mut window = (0, 0);\n    for k in 1..word.len() {\n        let len = common(word, word, &z, k, &mut window);\n        z.push(len);\n    }\n\n    // Isto pitanje za svako mesto u tekstu. Cela dužina znači pogodak.\n    let mut window = (0, 0);\n    for start in 0..text.len() {\n        if common(text, word, &z, start, &mut window) == word.len() {\n            found.push(start);\n        }\n    }\n    found\n}\n\n/// Koliko se slova od mesta `at` poklapa sa početkom reči. Prozor je deo\n/// `s[left..right]` koji je već prepoznat kao početak reči.\nfn common(\n    s: &[u8], // reč ili tekst\n    word: &[u8],\n    z: &[usize],\n    at: usize,\n    window: &mut (usize, usize),\n) -> usize {\n    let (left, right) = *window;\n    let mut len = 0;\n    if at < right {\n        // Ovde piše isto što i u reči od mesta at - left, a to je rešeno.\n        len = z[at - left];\n        if len < right - at {\n            return len; // razlika je unutar prozora: ništa se ne čita\n        }\n        // Iza prozora se još ništa ne zna, pa se odgovor skrati do ivice.\n        len = right - at;\n    }\n    // Čitaju se samo slova desno od prozora.\n    while len < word.len() && s.get(at + len) == Some(&word[len]) {\n        len += 1;\n    }\n    // Novi prozor doseže najdalje do sada.\n    if len > 0 {\n        *window = (at, at + len);\n    }\n    len\n}\n"
 },
 "bench": {
  "obican": [
   {
    "n": 100,
    "naive": 289.6,
    "kmp": 562.3,
    "z_function": 654.2,
    "std": 386.3,
    "hits": 1
   },
   {
    "n": 300,
    "naive": 873.5,
    "kmp": 954.3,
    "z_function": 1353.4,
    "std": 586.4,
    "hits": 1.1
   },
   {
    "n": 1000,
    "naive": 2709.5,
    "kmp": 2618.9,
    "z_function": 3379.1,
    "std": 1138.4,
    "hits": 1.3
   },
   {
    "n": 3000,
    "naive": 7723.8,
    "kmp": 6932.5,
    "z_function": 8945.1,
    "std": 2658.5,
    "hits": 1.7
   },
   {
    "n": 10000,
    "naive": 25131.6,
    "kmp": 21829.8,
    "z_function": 28507.6,
    "std": 8105.7,
    "hits": 1.4
   },
   {
    "n": 30000,
    "naive": 83981.1,
    "kmp": 69285.7,
    "z_function": 94095.6,
    "std": 26224.7,
    "hits": 1.2
   },
   {
    "n": 100000,
    "naive": 256887.7,
    "kmp": 221907.7,
    "z_function": 290549.6,
    "std": 82734.4,
    "hits": 1.4
   }
  ],
  "dnk": [
   {
    "n": 100,
    "naive": 565.5,
    "kmp": 725,
    "z_function": 842.2,
    "std": 846.1,
    "hits": 1
   },
   {
    "n": 300,
    "naive": 1760.1,
    "kmp": 1636,
    "z_function": 2123.7,
    "std": 1692.5,
    "hits": 1
   },
   {
    "n": 1000,
    "naive": 5604.6,
    "kmp": 4637.4,
    "z_function": 6202.5,
    "std": 4518.3,
    "hits": 1
   },
   {
    "n": 3000,
    "naive": 16777.2,
    "kmp": 13306.1,
    "z_function": 17805,
    "std": 12651.7,
    "hits": 1
   },
   {
    "n": 10000,
    "naive": 54726.7,
    "kmp": 42257.6,
    "z_function": 57390.6,
    "std": 43427.4,
    "hits": 1
   },
   {
    "n": 30000,
    "naive": 166423.7,
    "kmp": 132017.6,
    "z_function": 173639.9,
    "std": 122641.3,
    "hits": 1
   },
   {
    "n": 100000,
    "naive": 561348.1,
    "kmp": 432538.7,
    "z_function": 584010.5,
    "std": 415242.9,
    "hits": 1
   }
  ],
  "najgore": [
   {
    "n": 100,
    "naive": 1067.3,
    "kmp": 742.7,
    "z_function": 697.8,
    "std": 358.5,
    "hits": 1
   },
   {
    "n": 300,
    "naive": 8185.1,
    "kmp": 1833.3,
    "z_function": 1726.4,
    "std": 941.3,
    "hits": 1
   },
   {
    "n": 1000,
    "naive": 92824.9,
    "kmp": 7628.6,
    "z_function": 5011.7,
    "std": 3063,
    "hits": 1
   },
   {
    "n": 3000,
    "naive": 807500.4,
    "kmp": 15771.8,
    "z_function": 14304.1,
    "std": 9036,
    "hits": 1
   },
   {
    "n": 10000,
    "naive": 8594667,
    "kmp": 62846.4,
    "z_function": 45431.2,
    "std": 29708.9,
    "hits": 1
   },
   {
    "n": 30000,
    "naive": 76606977,
    "kmp": 151652.9,
    "z_function": 134913.7,
    "std": 89125.7,
    "hits": 1
   },
   {
    "n": 100000,
    "naive": 849340121,
    "kmp": 506730.5,
    "z_function": 449590,
    "std": 296843.7,
    "hits": 1
   }
  ],
  "preklapanja": [
   {
    "n": 100,
    "naive": 1435.3,
    "kmp": 851.7,
    "z_function": 1078.3,
    "std": 7803.2,
    "hits": 91
   },
   {
    "n": 300,
    "naive": 8910.2,
    "kmp": 1747.2,
    "z_function": 2423.4,
    "std": 58609.2,
    "hits": 271
   },
   {
    "n": 1000,
    "naive": 94802.7,
    "kmp": 4093.1,
    "z_function": 6328.3,
    "std": 621028.9,
    "hits": 901
   },
   {
    "n": 3000,
    "naive": 793545.9,
    "kmp": 11141.7,
    "z_function": 17610.9,
    "std": 5325941,
    "hits": 2701
   },
   {
    "n": 10000,
    "naive": 8615130,
    "kmp": 45650.2,
    "z_function": 58097.2,
    "std": 58361763,
    "hits": 9001
   },
   {
    "n": 30000,
    "naive": 76681773,
    "kmp": 96417.2,
    "z_function": 158992.5,
    "std": 521078728,
    "hits": 27001
   },
   {
    "n": 100000,
    "naive": 855688664,
    "kmp": 312157.8,
    "z_function": 532378.4,
    "std": 5780395869,
    "hits": 90001
   }
  ]
 },
 "concepts": []
};
