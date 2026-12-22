// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "always": "/// Menja znakove koje bi pregledač pročitao kao HTML. Uvek nov tekst.\npub fn escape(text: &str) -> String {\n    let mut out = String::with_capacity(text.len());\n    for c in text.chars() {\n        match c {\n            '&' => out.push_str(\"&amp;\"),\n            '<' => out.push_str(\"&lt;\"),\n            // Najčešći slučaj: znak se samo prepiše.\n            _ => out.push(c),\n        }\n    }\n    out\n}\n\n/// Po jedan nov tekst za svaki komentar, i za onaj koji je već čist.\npub fn escape_all(texts: &[String]) -> Vec<String> {\n    texts.iter().map(|text| escape(text)).collect()\n}\n",
  "buffer": "/// Dopisuje sređen komentar na kraj teksta koji pripada pozivaocu.\npub fn escape_into(out: &mut String, text: &str) {\n    for c in text.chars() {\n        match c {\n            '&' => out.push_str(\"&amp;\"),\n            '<' => out.push_str(\"&lt;\"),\n            _ => out.push(c),\n        }\n    }\n}\n\n/// Cela strana u jednom tekstu, svaki komentar u svom redu.\npub fn page(texts: &[String]) -> String {\n    // Zbir dužina je donja granica; svaka zamena doda još malo.\n    let size = texts.iter().map(|text| text.len() + 1).sum();\n    let mut out = String::with_capacity(size);\n    for text in texts {\n        escape_into(&mut out, text);\n        out.push('\\n');\n    }\n    out\n}\n",
  "cow": "use std::borrow::Cow;\n\n/// Menja znakove koje bi pregledač pročitao kao HTML.\n/// Nov tekst pravi samo ako zaista ima šta da se promeni.\npub fn escape(text: &str) -> Cow<'_, str> {\n    let special = |b| matches!(b, b'&' | b'<');\n    let Some(first) = text.bytes().position(special) else {\n        // Nema šta da se menja: vraća se pogled na isti tekst.\n        return Cow::Borrowed(text);\n    };\n    // Sve pre prvog posebnog znaka je čisto i prepisuje se odjednom.\n    let (clean, rest) = text.split_at(first);\n    let mut out = String::with_capacity(text.len());\n    out.push_str(clean);\n    for c in rest.chars() {\n        match c {\n            '&' => out.push_str(\"&amp;\"),\n            '<' => out.push_str(\"&lt;\"),\n            _ => out.push(c),\n        }\n    }\n    Cow::Owned(out)\n}\n\n/// Rezultat pozajmljuje `texts`, pa ne može da ga nadživi.\npub fn escape_all(texts: &[String]) -> Vec<Cow<'_, str>> {\n    texts.iter().map(|text| escape(text)).collect()\n}\n"
 },
 "bench": {
  "cisti": [
   {
    "n": 10,
    "always": 1048.1,
    "cow": 441.3,
    "buffer": 911.3
   },
   {
    "n": 100,
    "always": 12359.1,
    "cow": 4220.7,
    "buffer": 8932.4
   },
   {
    "n": 1000,
    "always": 127979,
    "cow": 41803.2,
    "buffer": 88989.8
   },
   {
    "n": 10000,
    "always": 1530885.8,
    "cow": 429658,
    "buffer": 906264.4
   }
  ],
  "retko": [
   {
    "n": 10,
    "always": 1091.2,
    "cow": 484.4,
    "buffer": 947.1
   },
   {
    "n": 100,
    "always": 13832.9,
    "cow": 5098,
    "buffer": 9148
   },
   {
    "n": 1000,
    "always": 132746.5,
    "cow": 49079.9,
    "buffer": 89484.2
   },
   {
    "n": 10000,
    "always": 1347696.7,
    "cow": 498051.1,
    "buffer": 910380.6
   }
  ],
  "svi": [
   {
    "n": 10,
    "always": 1550.4,
    "cow": 1422.8,
    "buffer": 1087.3
   },
   {
    "n": 100,
    "always": 20814.6,
    "cow": 20339.2,
    "buffer": 9881
   },
   {
    "n": 1000,
    "always": 209845.4,
    "cow": 204259.5,
    "buffer": 97543.3
   },
   {
    "n": 10000,
    "always": 1765707,
    "cow": 1650653.4,
    "buffer": 989314.8
   }
  ]
 },
 "concepts": []
};
