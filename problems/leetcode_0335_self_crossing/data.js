// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_pair": "/// Deonica je pravougaonik debljine nula, pa je presek poređenje po osama.\npub fn is_self_crossing(distance: Vec<i32>) -> bool {\n    // (levo, desno, dole, gore), redom kojim su nacrtane\n    let mut lines: Vec<(i64, i64, i64, i64)> = Vec::new();\n    let (mut x, mut y) = (0_i64, 0_i64);\n    for (i, &d) in distance.iter().enumerate() {\n        let (from_x, from_y) = (x, y);\n        match i % 4 {\n            0 => y += i64::from(d),\n            1 => x -= i64::from(d),\n            2 => y -= i64::from(d),\n            _ => x += i64::from(d),\n        }\n        let new = (from_x.min(x), from_x.max(x), from_y.min(y), from_y.max(y));\n        // dve prethodne se preskaču: jedna se nastavlja, druga je uporedna\n        let earlier = &lines[..i.saturating_sub(2)];\n        if earlier\n            .iter()\n            .any(|old| new.0 <= old.1 && old.0 <= new.1 && new.2 <= old.3 && old.2 <= new.3)\n        {\n            return true;\n        }\n        lines.push(new);\n    }\n    false\n}\n",
  "three_shapes": "/// Za svaku deonicu tri provere, bez koordinata i bez pamćenja puta.\npub fn is_self_crossing(distance: Vec<i32>) -> bool {\n    let d = distance;\n    (3..d.len()).any(|i| {\n        // seče deonicu tri ranije\n        let fourth = d[i] >= d[i - 2] && d[i - 1] <= d[i - 3];\n        // naleže na deonicu četiri ranije, sa suprotne strane\n        let fifth = i >= 4 && d[i - 1] == d[i - 3] && d[i] + d[i - 4] >= d[i - 2];\n        // seče deonicu pet ranije, koja viri iza prethodne uporedne\n        let sixth = i >= 5\n            && d[i - 2] >= d[i - 4]\n            && d[i] + d[i - 4] >= d[i - 2]\n            && d[i - 1] <= d[i - 3]\n            && d[i - 1] + d[i - 5] >= d[i - 3];\n        fourth || fifth || sixth\n    })\n}\n",
  "two_phases": "/// U svakoj fazi je dovoljno jedno poređenje po deonici.\npub fn is_self_crossing(distance: Vec<i32>) -> bool {\n    let d = distance;\n    let n = d.len();\n    // širenje: svaka deonica je duža od prethodne uporedne\n    let mut i = 2;\n    while i < n && d[i] > d[i - 2] {\n        i += 1;\n    }\n    if i >= n {\n        return false;\n    }\n    // prelom: sledeća skreće unutra, a zid pred njom je na d[i - 1]\n    let inner = if i >= 4 { d[i - 4] } else { 0 };\n    let mut limit = d[i - 1];\n    if d[i] >= d[i - 2] - inner {\n        // stala je iznad starijeg kruga, a on je bliži za d[i - 3]\n        limit -= if i >= 3 { d[i - 3] } else { 0 };\n    }\n    i += 1;\n    // skupljanje: svaka mora da stane pre zida, pa zid prelazi na bližu\n    while i < n && d[i] < limit {\n        limit = d[i - 1];\n        i += 1;\n    }\n    i < n\n}\n"
 },
 "bench": {
  "grow": [
   {
    "n": 10,
    "every_pair": 174.4,
    "three_shapes": 27.4,
    "two_phases": 22,
    "last_three": 98.3
   },
   {
    "n": 100,
    "every_pair": 6456.4,
    "three_shapes": 223.4,
    "two_phases": 129.7,
    "last_three": 1087
   },
   {
    "n": 1000,
    "every_pair": 489240,
    "three_shapes": 2021.6,
    "two_phases": 1030.1,
    "last_three": 10738.5
   },
   {
    "n": 10000,
    "every_pair": 58916912.4,
    "three_shapes": 21358.7,
    "two_phases": 9682,
    "last_three": 123624.6
   },
   {
    "n": 100000,
    "every_pair": null,
    "three_shapes": 215868.6,
    "two_phases": 96134.1,
    "last_three": 1233522.7
   }
  ],
  "shrink": [
   {
    "n": 10,
    "every_pair": 233.9,
    "three_shapes": 32.4,
    "two_phases": 24.4,
    "last_three": 112.8
   },
   {
    "n": 100,
    "every_pair": 15498.7,
    "three_shapes": 229.1,
    "two_phases": 100.2,
    "last_three": 1250.2
   },
   {
    "n": 1000,
    "every_pair": 2322760.7,
    "three_shapes": 2059,
    "two_phases": 738.1,
    "last_three": 12768.2
   },
   {
    "n": 10000,
    "every_pair": 237376400.8,
    "three_shapes": 20075.1,
    "two_phases": 6636.6,
    "last_three": 124702.5
   },
   {
    "n": 100000,
    "every_pair": null,
    "three_shapes": 201389.1,
    "two_phases": 66523.5,
    "last_three": 1241949.3
   }
  ],
  "random": [
   {
    "n": 10,
    "every_pair": 136,
    "three_shapes": 36,
    "two_phases": 35.8,
    "last_three": 75.4
   },
   {
    "n": 100,
    "every_pair": 152.9,
    "three_shapes": 45.4,
    "two_phases": 45,
    "last_three": 87.1
   },
   {
    "n": 1000,
    "every_pair": 173.1,
    "three_shapes": 57.8,
    "two_phases": 57.7,
    "last_three": 99.1
   },
   {
    "n": 10000,
    "every_pair": 294.5,
    "three_shapes": 165.7,
    "two_phases": 167.7,
    "last_three": 208.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Intervals",
     "intervali.html"
    ],
    [
     "Math",
     "matematika.html"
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
     "Simulation",
     "simulacija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
