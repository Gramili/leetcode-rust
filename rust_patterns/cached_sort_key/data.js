// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "borrowed": "/// Reč i broj kao pogledi u ime, bez ijednog novog teksta.\npub fn parts(name: &str) -> (&str, u32) {\n    let digits = name.find(|c: char| c.is_ascii_digit());\n    let (word, number) = name.split_at(digits.unwrap_or(name.len()));\n    (word, number.parse().unwrap_or(0))\n}\n\n/// Mala slova jedno po jedno, samo dok ih neko traži.\nfn lower(word: &str) -> impl Iterator<Item = char> + '_ {\n    word.chars().flat_map(char::to_lowercase)\n}\n\n/// Ređa imena fajlova onako kako bi ih poređao čovek.\npub fn sort(names: &mut [&str]) {\n    names.sort_by(|a, b| {\n        let ((a, i), (b, j)) = (parts(a), parts(b));\n        // Staje na prvom slovu koje se razlikuje.\n        lower(a).cmp(lower(b)).then(i.cmp(&j))\n    });\n}\n",
  "cached": "/// Reč malim slovima, pa broj: zato je slika2 ispred slika10.\npub fn key(name: &str) -> (String, u32) {\n    let digits = name.find(|c: char| c.is_ascii_digit());\n    let (word, number) = name.split_at(digits.unwrap_or(name.len()));\n    // Mala slova traže nov tekst, a broj se čita cifru po cifru.\n    (word.to_lowercase(), number.parse().unwrap_or(0))\n}\n\n/// Ređa imena fajlova onako kako bi ih poređao čovek.\npub fn sort(names: &mut [&str]) {\n    // Svi ključevi nastanu pre prvog poređenja, po jedan za ime.\n    names.sort_by_cached_key(|name| key(name));\n}\n",
  "every_compare": "/// Reč malim slovima, pa broj: zato je slika2 ispred slika10.\npub fn key(name: &str) -> (String, u32) {\n    let digits = name.find(|c: char| c.is_ascii_digit());\n    let (word, number) = name.split_at(digits.unwrap_or(name.len()));\n    // Mala slova traže nov tekst, a broj se čita cifru po cifru.\n    (word.to_lowercase(), number.parse().unwrap_or(0))\n}\n\n/// Ređa imena fajlova onako kako bi ih poređao čovek.\npub fn sort(names: &mut [&str]) {\n    // Svako poređenje iznova pravi ključ za oba imena.\n    names.sort_by_key(|name| key(name));\n}\n"
 },
 "bench": {
  "imena": [
   {
    "n": 10,
    "borrowed": 2854.3,
    "cached": 1044.7,
    "every_compare": 3109.7
   },
   {
    "n": 100,
    "borrowed": 103363.8,
    "cached": 16587.3,
    "every_compare": 76426.1
   },
   {
    "n": 1000,
    "borrowed": 1844399.8,
    "cached": 181778.1,
    "every_compare": 1168587.8
   },
   {
    "n": 10000,
    "borrowed": 25570705,
    "cached": 2164204.8,
    "every_compare": 15725665
   },
   {
    "n": 100000,
    "borrowed": 335049951,
    "cached": 30348451,
    "every_compare": 203548589
   }
  ],
  "uredjena": [
   {
    "n": 10,
    "borrowed": 1210.2,
    "cached": 600.1,
    "every_compare": 913.3
   },
   {
    "n": 100,
    "borrowed": 17939.5,
    "cached": 7755.2,
    "every_compare": 9462.6
   },
   {
    "n": 1000,
    "borrowed": 194450.4,
    "cached": 79355.4,
    "every_compare": 98525.9
   },
   {
    "n": 10000,
    "borrowed": 1981046.2,
    "cached": 819250.2,
    "every_compare": 1025498.9
   },
   {
    "n": 100000,
    "borrowed": 21333504,
    "cached": 10385305,
    "every_compare": 11632819
   }
  ],
  "jeftin": [
   {
    "n": 10,
    "borrowed": 65.9,
    "cached": 153.1,
    "every_compare": 65.6
   },
   {
    "n": 100,
    "borrowed": 1133.7,
    "cached": 2751.7,
    "every_compare": 1140.4
   },
   {
    "n": 1000,
    "borrowed": 7153.1,
    "cached": 31404.9,
    "every_compare": 7160.2
   },
   {
    "n": 10000,
    "borrowed": 82337.2,
    "cached": 383933.5,
    "every_compare": 82269.5
   },
   {
    "n": 100000,
    "borrowed": 1242310.4,
    "cached": 5062789,
    "every_compare": 1237736
   }
  ]
 },
 "concepts": []
};
