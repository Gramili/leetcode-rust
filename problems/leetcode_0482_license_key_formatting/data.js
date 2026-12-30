// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "collect_groups": "/// Višak ide u prvu grupu, a ostatak se deli na jednake delove.\npub fn license_key_formatting(s: String, k: i32) -> String {\n    let k = k as usize;\n    let mut clean = s.replace('-', \"\");\n    clean.make_ascii_uppercase();\n    // tekst ima samo ASCII znakove, pa se bajtovi smeju seći bilo gde\n    let (first, rest) = clean.as_bytes().split_at(clean.len() % k);\n    let mut groups = Vec::new();\n    if !first.is_empty() {\n        groups.push(first);\n    }\n    groups.extend(rest.chunks(k));\n    String::from_utf8(groups.join(&b'-')).unwrap()\n}\n",
  "first_group": "/// Od broja znakova zavisi samo prva grupa; sve ostale imaju k.\npub fn license_key_formatting(s: String, k: i32) -> String {\n    let k = k as usize;\n    let letters = s.bytes().filter(|&c| c != b'-').count();\n    if letters == 0 {\n        // same crtice: nema nijedne grupe\n        return String::new();\n    }\n    // koliko još staje u otvorenu grupu; prva dobija ostatak ili celih k\n    let mut room = (letters - 1) % k + 1;\n    let length = letters + (letters - 1) / k;\n    // mesto više, za poslednji probni upis\n    let mut key = vec![0_u8; length + 1];\n    let mut at = 0;\n    for c in s.bytes() {\n        let real = c != b'-';\n        // grupa je puna, a stigao je još jedan znak: tek sada treba crtica\n        let next_group = real & (room == 0);\n        // upisuje se uvek, a mesto ostaje zauzeto samo kad je potrebno\n        key[at] = b'-';\n        at += usize::from(next_group);\n        room = if next_group { k } else { room };\n        // isto i sam znak: crtica iz ulaza će biti prepisana\n        key[at] = c.to_ascii_uppercase();\n        at += usize::from(real);\n        room -= usize::from(real);\n    }\n    key.truncate(length);\n    String::from_utf8(key).unwrap()\n}\n",
  "from_end": "/// Od kraja su sve grupe pune, pa broj znakova ne mora da se zna unapred.\npub fn license_key_formatting(s: String, k: i32) -> String {\n    let k = k as usize;\n    // najviše jedna crtica na k znakova, i mesto za poslednji probni upis\n    let mut key = vec![0_u8; s.len() + s.len() / k + 1];\n    // room: koliko znakova još staje u otvorenu grupu\n    let (mut at, mut room) = (0, k);\n    for c in s.bytes().rev() {\n        let real = c != b'-';\n        // grupa je puna, a stigao je još jedan znak: tek sada treba crtica\n        let next_group = real & (room == 0);\n        // upisuje se uvek, a mesto ostaje zauzeto samo kad je potrebno\n        key[at] = b'-';\n        at += usize::from(next_group);\n        room = if next_group { k } else { room };\n        // isto i sam znak: crtica iz ulaza će biti prepisana\n        key[at] = c.to_ascii_uppercase();\n        at += usize::from(real);\n        room -= usize::from(real);\n    }\n    key.truncate(at);\n    key.reverse();\n    String::from_utf8(key).unwrap()\n}\n"
 },
 "bench": {
  "tidy": [
   {
    "n": 10,
    "collect_groups": 156.8,
    "first_group": 90.3,
    "from_end": 85.1,
    "chars_push": 107,
    "branches": 82.1,
    "end_branches": 101.9
   },
   {
    "n": 100,
    "collect_groups": 599.3,
    "first_group": 369.8,
    "from_end": 352.6,
    "chars_push": 732.6,
    "branches": 345.8,
    "end_branches": 410.5
   },
   {
    "n": 1000,
    "collect_groups": 3828.2,
    "first_group": 3145.1,
    "from_end": 2748,
    "chars_push": 6939.8,
    "branches": 3015.8,
    "end_branches": 3215.2
   },
   {
    "n": 10000,
    "collect_groups": 32372.6,
    "first_group": 30021.9,
    "from_end": 26512.2,
    "chars_push": 68146.3,
    "branches": 29786.5,
    "end_branches": 29262.1
   },
   {
    "n": 100000,
    "collect_groups": 481511.7,
    "first_group": 305589.3,
    "from_end": 265302.2,
    "chars_push": 679759.8,
    "branches": 294506.2,
    "end_branches": 283078.2
   }
  ],
  "messy": [
   {
    "n": 10,
    "collect_groups": 176.6,
    "first_group": 96.4,
    "from_end": 91.1,
    "chars_push": 121.5,
    "branches": 106.4,
    "end_branches": 94.5
   },
   {
    "n": 100,
    "collect_groups": 1085.2,
    "first_group": 375.7,
    "from_end": 369.5,
    "chars_push": 839,
    "branches": 564.9,
    "end_branches": 512.3
   },
   {
    "n": 1000,
    "collect_groups": 7442.5,
    "first_group": 3183.3,
    "from_end": 2754.5,
    "chars_push": 7800.4,
    "branches": 5040.2,
    "end_branches": 4564
   },
   {
    "n": 10000,
    "collect_groups": 65407.3,
    "first_group": 29825.2,
    "from_end": 26314.9,
    "chars_push": 77366.4,
    "branches": 49598.8,
    "end_branches": 44882.8
   },
   {
    "n": 100000,
    "collect_groups": 645622.6,
    "first_group": 303822.5,
    "from_end": 263288.5,
    "chars_push": 773541.8,
    "branches": 494741.1,
    "end_branches": 452619
   }
  ],
  "ones": [
   {
    "n": 10,
    "collect_groups": 217.1,
    "first_group": 103,
    "from_end": 98.7,
    "chars_push": 124.4,
    "branches": 122.4,
    "end_branches": 127.7
   },
   {
    "n": 100,
    "collect_groups": 1388.4,
    "first_group": 392.7,
    "from_end": 354.6,
    "chars_push": 826.7,
    "branches": 560.6,
    "end_branches": 583.4
   },
   {
    "n": 1000,
    "collect_groups": 9933.4,
    "first_group": 3179,
    "from_end": 2828.1,
    "chars_push": 7897.8,
    "branches": 5153.5,
    "end_branches": 4849.3
   },
   {
    "n": 10000,
    "collect_groups": 91875.1,
    "first_group": 30293.6,
    "from_end": 27098.2,
    "chars_push": 77961.7,
    "branches": 50645.2,
    "end_branches": 46831.3
   },
   {
    "n": 100000,
    "collect_groups": 918839.2,
    "first_group": 314228.3,
    "from_end": 272303.6,
    "chars_push": 778814,
    "branches": 503682.2,
    "end_branches": 465788.6
   }
  ],
  "long": [
   {
    "n": 10,
    "collect_groups": 174.6,
    "first_group": 101,
    "from_end": 96,
    "chars_push": 122.2,
    "branches": 108,
    "end_branches": 95.8
   },
   {
    "n": 100,
    "collect_groups": 916.6,
    "first_group": 386.4,
    "from_end": 340.1,
    "chars_push": 827.1,
    "branches": 515.7,
    "end_branches": 452
   },
   {
    "n": 1000,
    "collect_groups": 6341.8,
    "first_group": 3151.8,
    "from_end": 2734,
    "chars_push": 7721.4,
    "branches": 4628.2,
    "end_branches": 4042.4
   },
   {
    "n": 10000,
    "collect_groups": 56983,
    "first_group": 30445.1,
    "from_end": 26064.1,
    "chars_push": 74142.6,
    "branches": 45403.6,
    "end_branches": 38430
   },
   {
    "n": 100000,
    "collect_groups": 551602.5,
    "first_group": 302439.5,
    "from_end": 260472,
    "chars_push": 741021.2,
    "branches": 456120.9,
    "end_branches": 384125.5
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
     "Auxiliary array",
     "pomocni-niz.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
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
     "chunks",
     "chunks.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "to_ascii_lowercase and eq_ignore_ascii_case",
     "to-ascii-lowercase-i-eq-ignore-ascii-case.html"
    ],
    [
     "truncate",
     "truncate.html"
    ]
   ]
  ]
 ]
};
