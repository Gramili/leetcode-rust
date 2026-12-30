// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn max_points(points: Vec<Vec<i32>>) -> i32 {\n    let n = points.len();\n    // Jedna tačka je sama na svakoj pravoj kroz nju.\n    let mut best = n.min(1);\n    for i in 0..n {\n        for j in i + 1..n {\n            let (a, b) = (&points[i], &points[j]);\n            let (dx, dy) = (b[0] - a[0], b[1] - a[1]);\n            // Tačka p je na pravoj kroz a i b kad je vektorski proizvod\n            // (b − a) × (p − a) nula. Proizvodi staju u i32: do 4 · 10⁸.\n            let on_line = points\n                .iter()\n                .filter(|p| dx * (p[1] - a[1]) == dy * (p[0] - a[0]))\n                .count();\n            best = best.max(on_line);\n        }\n    }\n    best as i32\n}\n",
  "slope_hash": "use std::collections::HashMap;\nuse std::hash::{BuildHasherDefault, Hasher};\n\npub fn max_points(points: Vec<Vec<i32>>) -> i32 {\n    // Binarni NZD (Stein): samo pomeranja i oduzimanja, bez deljenja.\n    // Zajednički činioci 2 se izdvoje, a nzd(a, b) = nzd(a, b − a).\n    fn gcd(mut a: u32, mut b: u32) -> u32 {\n        if a == 0 || b == 0 {\n            return a | b;\n        }\n        let shift = (a | b).trailing_zeros();\n        a >>= a.trailing_zeros();\n        loop {\n            b >>= b.trailing_zeros();\n            if a > b {\n                std::mem::swap(&mut a, &mut b);\n            }\n            b -= a;\n            if b == 0 {\n                return a << shift;\n            }\n        }\n    }\n    // Ključ je jedan broj, pa je dovoljan prost heš umesto SipHash-a:\n    // pomnoži neparnim brojem i spusti gornje bitove dole.\n    #[derive(Default)]\n    struct Mix(u64);\n    impl Hasher for Mix {\n        fn finish(&self) -> u64 {\n            self.0\n        }\n        fn write(&mut self, _: &[u8]) {\n            unreachable!(\"ključevi su samo u64\")\n        }\n        fn write_u64(&mut self, x: u64) {\n            let h = x.wrapping_mul(0x9E37_79B9_7F4A_7C15);\n            self.0 = h ^ (h >> 29);\n        }\n    }\n\n    let n = points.len();\n    let mut best = n.min(1);\n    let mut count: HashMap<u64, usize, BuildHasherDefault<Mix>> =\n        HashMap::with_capacity_and_hasher(n, Default::default());\n    for i in 0..n {\n        // Prava sa više od n - i tačaka bi morala da sadrži neku raniju\n        // tačku kao sidro, a te su već obrađene.\n        if best >= n - i {\n            break;\n        }\n        count.clear();\n        for j in i + 1..n {\n            let (a, b) = (&points[i], &points[j]);\n            let (mut dx, mut dy) = (b[0] - a[0], b[1] - a[1]);\n            // Tačke su različite, pa nzd nije nula. Posle deljenja je smer\n            // najkraći celobrojni: (4, 2) i (2, 1) postaju isti ključ.\n            let g = gcd(dx.unsigned_abs(), dy.unsigned_abs()) as i32;\n            (dx, dy) = (dx / g, dy / g);\n            // (−2, −1) i (2, 1) su ista prava: x mora da bude pozitivan,\n            // a kod uspravne prave y.\n            if dx < 0 || (dx == 0 && dy < 0) {\n                (dx, dy) = (-dx, -dy);\n            }\n            // Smer kao jedan broj: dx u gornjih, dy u donjih 32 bita.\n            let key = (u64::from(dx as u32) << 32) | u64::from(dy as u32);\n            let c = count.entry(key).or_insert(0);\n            *c += 1;\n            // Sidro plus sve tačke u istom smeru.\n            best = best.max(*c + 1);\n        }\n    }\n    best as i32\n}\n",
  "slope_sort": "pub fn max_points(points: Vec<Vec<i32>>) -> i32 {\n    let n = points.len();\n    let mut best = n.min(1);\n    let mut dirs: Vec<(i32, i32)> = Vec::with_capacity(n);\n    for i in 0..n {\n        if best >= n - i {\n            break;\n        }\n        dirs.clear();\n        for p in &points[i + 1..] {\n            let (dx, dy) = (p[0] - points[i][0], p[1] - points[i][1]);\n            // Svi smerovi u istu poluravan: x > 0, ili x = 0 i y > 0.\n            // Tada nijedna dva nisu suprotna, pa je ugao jednoznačan.\n            if dx < 0 || (dx == 0 && dy < 0) {\n                dirs.push((-dx, -dy));\n            } else {\n                dirs.push((dx, dy));\n            }\n        }\n        // a × b > 0 znači da je ugao smera a manji od ugla smera b.\n        let cross = |a: &(i32, i32), b: &(i32, i32)| a.0 * b.1 - a.1 * b.0;\n        dirs.sort_unstable_by(|a, b| 0.cmp(&cross(a, b)));\n        // Uzastopni smerovi sa proizvodom nula leže na istoj pravoj.\n        let mut run = 0;\n        for k in 0..dirs.len() {\n            if k > 0 && cross(&dirs[k - 1], &dirs[k]) == 0 {\n                run += 1;\n            } else {\n                run = 1;\n            }\n            best = best.max(run + 1);\n        }\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "brute_force": 147.3,
    "slope_sort": 163.9,
    "slope_hash": 263.3
   },
   {
    "n": 10,
    "brute_force": 1016.7,
    "slope_sort": 663.7,
    "slope_hash": 2639.2
   },
   {
    "n": 30,
    "brute_force": 20691.6,
    "slope_sort": 8313.4,
    "slope_hash": 26897.2
   },
   {
    "n": 100,
    "brute_force": 779809.7,
    "slope_sort": 120323.7,
    "slope_hash": 307175.3
   },
   {
    "n": 300,
    "brute_force": 20569658.1,
    "slope_sort": 1211956.6,
    "slope_hash": 2750215.4
   },
   {
    "n": 1000,
    "brute_force": null,
    "slope_sort": 15020404,
    "slope_hash": 30692372
   }
  ],
  "lines": [
   {
    "n": 3,
    "brute_force": 149.4,
    "slope_sort": 206.9,
    "slope_hash": 254.7
   },
   {
    "n": 10,
    "brute_force": 1031.4,
    "slope_sort": 678.1,
    "slope_hash": 2336.8
   },
   {
    "n": 30,
    "brute_force": 20726.1,
    "slope_sort": 7944.8,
    "slope_hash": 23146.3
   },
   {
    "n": 100,
    "brute_force": 779866.4,
    "slope_sort": 113919.6,
    "slope_hash": 255628.4
   },
   {
    "n": 300,
    "brute_force": 20577968.9,
    "slope_sort": 1055479.7,
    "slope_hash": 2246824.1
   },
   {
    "n": 1000,
    "brute_force": null,
    "slope_sort": 12602081.3,
    "slope_hash": 25043745
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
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
     "Canonical form",
     "kanonski-oblik.html"
    ],
    [
     "Cross product",
     "vektorski-proizvod.html"
    ],
    [
     "Greatest common divisor",
     "najveci-zajednicki-delilac.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashMap",
     "hashmap.html"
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
     "entry",
     "entry.html"
    ],
    [
     "Hasher and BuildHasherDefault",
     "hasher-i-buildhasherdefault.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "unsigned_abs",
     "unsigned-abs.html"
    ]
   ]
  ]
 ]
};
