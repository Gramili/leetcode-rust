// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "from_end": "pub fn simplify_path(path: String) -> String {\n    // Koliko imena još treba preskočiti.\n    let mut skip = 0;\n    // Imena koja ostaju, od poslednjeg ka prvom.\n    let mut kept = Vec::new();\n\n    for part in path.rsplit('/') {\n        match part {\n            \"\" | \".\" => {}\n            // Poništava ime koje tek dolazi, jer se čita unazad.\n            \"..\" => skip += 1,\n            // Neko \"..\" desno odavde je ovo ime već napustilo.\n            _ if skip > 0 => skip -= 1,\n            // Ništa desno ga ne poništava, pa je odluka konačna.\n            name => kept.push(name),\n        }\n    }\n\n    // Ako je skip ostao veći od nule, to su pokušaji da se izađe iznad\n    // korena, i oni se ne računaju.\n    let mut out = String::with_capacity(path.len());\n    for name in kept.iter().rev() {\n        out.push('/');\n        out.push_str(name);\n    }\n    if out.is_empty() {\n        out.push('/');\n    }\n    out\n}\n",
  "in_place": "pub fn simplify_path(path: String) -> String {\n    let mut text = path.into_bytes();\n    // text[..write] je skraćena putanja dosad, u obliku \"/a/b\". Za koren\n    // je prazna.\n    let mut write = 0;\n    let mut read = 0;\n\n    while read < text.len() {\n        // Deo između dve kose crte: text[read..end].\n        let rest = &text[read..];\n        let length = rest.iter().position(|&c| c == b'/');\n        let end = read + length.unwrap_or(rest.len());\n\n        match &text[read..end] {\n            b\"\" | b\".\" => {}\n            b\"..\" => {\n                // Skini poslednje ime zajedno sa crtom ispred njega. Za\n                // koren crte nema, i write ostaje 0.\n                let last = text[..write].iter().rposition(|&c| c == b'/');\n                write = last.unwrap_or(0);\n            }\n            _ => {\n                // Upisano nikad nije duže od pročitanog, pa se preko\n                // nepročitanog dela ne prelazi.\n                text[write] = b'/';\n                text.copy_within(read..end, write + 1);\n                write += 1 + end - read;\n            }\n        }\n        // Preskoči i kosu crtu iza dela.\n        read = end + 1;\n    }\n\n    if write == 0 {\n        return \"/\".to_string();\n    }\n    text.truncate(write);\n    // Sečeno je samo na kosim crtama, pa je tekst i dalje ispravan UTF-8.\n    String::from_utf8(text).unwrap()\n}\n",
  "remove_pairs": "pub fn simplify_path(path: String) -> String {\n    // Prazni delovi nastaju od kosih crta zaredom, a tačka znači \"ostani\n    // ovde\". Ni jedno ni drugo ne menja mesto, pa odmah otpadaju.\n    let mut parts: Vec<&str> = path\n        .split('/')\n        .filter(|&part| !part.is_empty() && part != \".\")\n        .collect();\n\n    // Ispred prvog \"..\" stoje samo obična imena, jer je prvi.\n    while let Some(at) = parts.iter().position(|&part| part == \"..\") {\n        // Ime ispred njega se poništava. Na početku spiska imena nema: iz\n        // korena se ne može naviše, pa nestaje samo \"..\".\n        let from = at.saturating_sub(1);\n        // Sve iza obrisanog mesta se pomera ulevo. Zato je sporo.\n        parts.drain(from..=at);\n    }\n\n    // Ostala su samo imena.\n    format!(\"/{}\", parts.join(\"/\"))\n}\n",
  "stack": "pub fn simplify_path(path: String) -> String {\n    // Folderi od korena do mesta na kom smo sada.\n    let mut folders = Vec::new();\n\n    for part in path.split('/') {\n        match part {\n            // Dve kose crte zaredom i tačka: ostajemo gde jesmo.\n            \"\" | \".\" => {}\n            // Nivo naviše. Na praznom steku pop samo vrati None, što je\n            // tačno ono što treba: iznad korena nema ničega.\n            \"..\" => {\n                folders.pop();\n            }\n            // Sve ostalo je ime, pa i \"...\" ili \".git\".\n            name => folders.push(name),\n        }\n    }\n\n    // Između imena ide po jedna crta, a ispred svega jedna za koren.\n    format!(\"/{}\", folders.join(\"/\"))\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 10,
    "remove_pairs": 206.3,
    "stack": 154.4,
    "from_end": 155.5,
    "in_place": 45.3
   },
   {
    "n": 30,
    "remove_pairs": 522.9,
    "stack": 376.2,
    "from_end": 342.8,
    "in_place": 113.4
   },
   {
    "n": 100,
    "remove_pairs": 1291.6,
    "stack": 893.2,
    "from_end": 1008.3,
    "in_place": 346.4
   },
   {
    "n": 300,
    "remove_pairs": 3136.4,
    "stack": 1906.9,
    "from_end": 2631.3,
    "in_place": 917.7
   },
   {
    "n": 1000,
    "remove_pairs": 12034.5,
    "stack": 5115.7,
    "from_end": 7886.1,
    "in_place": 3227.8
   },
   {
    "n": 3000,
    "remove_pairs": 51407.1,
    "stack": 14874.8,
    "from_end": 22802.4,
    "in_place": 8761.9
   },
   {
    "n": 10000,
    "remove_pairs": 385026.9,
    "stack": 47764.9,
    "from_end": 69430.5,
    "in_place": 32064.1
   }
  ],
  "names": [
   {
    "n": 10,
    "remove_pairs": 202.2,
    "stack": 165.4,
    "from_end": 141,
    "in_place": 39.8
   },
   {
    "n": 30,
    "remove_pairs": 468,
    "stack": 342,
    "from_end": 368.2,
    "in_place": 96.1
   },
   {
    "n": 100,
    "remove_pairs": 1101.5,
    "stack": 880.9,
    "from_end": 1007,
    "in_place": 269.2
   },
   {
    "n": 300,
    "remove_pairs": 2368,
    "stack": 1731.6,
    "from_end": 2276.1,
    "in_place": 719.7
   },
   {
    "n": 1000,
    "remove_pairs": 6779.4,
    "stack": 5170.7,
    "from_end": 7293.9,
    "in_place": 2321.3
   },
   {
    "n": 3000,
    "remove_pairs": 18945.4,
    "stack": 14181.1,
    "from_end": 19860.2,
    "in_place": 7415
   },
   {
    "n": 10000,
    "remove_pairs": 57515.9,
    "stack": 45901.7,
    "from_end": 68907.9,
    "in_place": 24749.4
   }
  ],
  "up": [
   {
    "n": 10,
    "remove_pairs": 146.1,
    "stack": 95.1,
    "from_end": 110,
    "in_place": 42.6
   },
   {
    "n": 30,
    "remove_pairs": 551.1,
    "stack": 261.6,
    "from_end": 244.4,
    "in_place": 100
   },
   {
    "n": 100,
    "remove_pairs": 1245.2,
    "stack": 596.9,
    "from_end": 732.7,
    "in_place": 273.8
   },
   {
    "n": 300,
    "remove_pairs": 4590.3,
    "stack": 1514.1,
    "from_end": 2085,
    "in_place": 692.8
   },
   {
    "n": 1000,
    "remove_pairs": 28578,
    "stack": 3656.5,
    "from_end": 6837.8,
    "in_place": 2201.6
   },
   {
    "n": 3000,
    "remove_pairs": 200391.4,
    "stack": 11421.9,
    "from_end": 20019.4,
    "in_place": 5808.6
   },
   {
    "n": 10000,
    "remove_pairs": 2212747.9,
    "stack": 35414.2,
    "from_end": 68450.5,
    "in_place": 21463.3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Read and write pointers",
     "citanje-i-pisanje.html"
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
     "copy_within",
     "copy-within.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "split",
     "split.html"
    ],
    [
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "Vec::drain",
     "drain.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
