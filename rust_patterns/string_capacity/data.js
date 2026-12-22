// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "with_format": "/// Reči u jedan red, svaka sa zarezom iza. Svaki krug pravi nov tekst.\npub fn line(words: &[&str]) -> String {\n    let mut line = String::new();\n    for word in words {\n        // Sve dosad napisano prepisuje se u nov tekst, pa se stari baca.\n        line = format!(\"{line}{word},\");\n    }\n    line\n}\n",
  "with_push": "/// Reči u jedan red, dopisivanjem na kraj istog teksta.\npub fn line(words: &[&str]) -> String {\n    // Prazan tekst još nema svoju memoriju.\n    let mut line = String::new();\n    for word in words {\n        // Ako nema mesta, tekst sam pređe u bar dvostruko veći prostor.\n        line.push_str(word);\n        line.push(',');\n    }\n    line\n}\n",
  "with_reserve": "/// Reči u jedan red, sa mestom zauzetim unapred.\npub fn line(words: &[&str]) -> String {\n    // Konačna dužina se zna: svaka reč i po jedan zarez.\n    let bytes = words.iter().map(|word| word.len() + 1).sum();\n    let mut line = String::with_capacity(bytes);\n    for word in words {\n        line.push_str(word);\n        line.push(',');\n    }\n    line\n}\n"
 },
 "bench": {
  "kratke": [
   {
    "n": 10,
    "with_format": 1176.9,
    "with_push": 295.1,
    "with_reserve": 58.2,
    "join": 59.4
   },
   {
    "n": 100,
    "with_format": 15056.1,
    "with_push": 655.4,
    "with_reserve": 405.7,
    "join": 445.8
   },
   {
    "n": 1000,
    "with_format": 255144,
    "with_push": 3919.6,
    "with_reserve": 3874.6,
    "join": 4035.9
   },
   {
    "n": 10000,
    "with_format": 40833726,
    "with_push": 36279.1,
    "with_reserve": 40317.7,
    "join": 41869.7
   },
   {
    "n": 100000,
    "with_format": null,
    "with_push": 364294.1,
    "with_reserve": 415286.6,
    "join": 423086.7
   }
  ],
  "duge": [
   {
    "n": 10,
    "with_format": 1427,
    "with_push": 306,
    "with_reserve": 59.8,
    "join": 60.4
   },
   {
    "n": 100,
    "with_format": 25763.5,
    "with_push": 700.6,
    "with_reserve": 452.2,
    "join": 473.1
   },
   {
    "n": 1000,
    "with_format": 1827858.4,
    "with_push": 6962.5,
    "with_reserve": 6934.1,
    "join": 6437.1
   },
   {
    "n": 10000,
    "with_format": 278635933,
    "with_push": 87451.2,
    "with_reserve": 91558.6,
    "join": 88552.3
   },
   {
    "n": 100000,
    "with_format": null,
    "with_push": 1309364.5,
    "with_reserve": 1327819,
    "join": 1303794.9
   }
  ]
 },
 "concepts": []
};
