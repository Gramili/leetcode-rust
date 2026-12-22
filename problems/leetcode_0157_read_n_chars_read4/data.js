// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "buffer_and_copy": "pub fn read(mut read4: impl FnMut(&mut [u8; 4]) -> usize, buf: &mut [u8], n: usize) -> usize {\n    let mut buf4 = [0u8; 4];\n    let mut total = 0;\n    while total < n {\n        let got = read4(&mut buf4);\n        // Ne više nego što je stiglo, i ne više nego što još fali do n.\n        let take = got.min(n - total);\n        buf[total..total + take].copy_from_slice(&buf4[..take]);\n        total += take;\n        // Manje od 4 znaka znači da je fajl potrošen.\n        if got < 4 {\n            break;\n        }\n    }\n    total\n}\n",
  "direct_into_buf": "pub fn read(mut read4: impl FnMut(&mut [u8; 4]) -> usize, buf: &mut [u8], n: usize) -> usize {\n    let mut total = 0;\n    while n - total >= 4 {\n        // Četiri mesta iz `buf`, viđena kao niz tačne dužine koju read4\n        // traži. Provera dužine uvek prolazi, jer je uslov petlje već ista.\n        let chunk: &mut [u8; 4] = (&mut buf[total..total + 4]).try_into().unwrap();\n        let got = read4(chunk);\n        total += got;\n        if got < 4 {\n            return total;\n        }\n    }\n    // Ostalo je manje od 4 mesta, a read4 može da donese svih 4: višak\n    // ne sme da pređe granicu n, pa ide kroz privremeni bafer.\n    if total < n {\n        let mut buf4 = [0u8; 4];\n        let take = read4(&mut buf4).min(n - total);\n        buf[total..total + take].copy_from_slice(&buf4[..take]);\n        total += take;\n    }\n    total\n}\n",
  "read_all_then_copy": "pub fn read(mut read4: impl FnMut(&mut [u8; 4]) -> usize, buf: &mut [u8], n: usize) -> usize {\n    let mut file = Vec::new();\n    let mut buf4 = [0u8; 4];\n    loop {\n        let got = read4(&mut buf4);\n        file.extend_from_slice(&buf4[..got]);\n        // Kratko čitanje je kraj fajla.\n        if got < 4 {\n            break;\n        }\n    }\n    // Fajl može da bude i kraći od n.\n    let total = file.len().min(n);\n    buf[..total].copy_from_slice(&file[..total]);\n    total\n}\n"
 },
 "bench": {
  "same": [
   {
    "n": 4,
    "read_all_then_copy": 49.1,
    "buffer_and_copy": 17.1,
    "direct_into_buf": 17.1
   },
   {
    "n": 10,
    "read_all_then_copy": 73.3,
    "buffer_and_copy": 31.8,
    "direct_into_buf": 26.6
   },
   {
    "n": 30,
    "read_all_then_copy": 166.3,
    "buffer_and_copy": 70.9,
    "direct_into_buf": 54.7
   },
   {
    "n": 100,
    "read_all_then_copy": 438.7,
    "buffer_and_copy": 208.7,
    "direct_into_buf": 156.6
   },
   {
    "n": 300,
    "read_all_then_copy": 863,
    "buffer_and_copy": 593.7,
    "direct_into_buf": 432.4
   },
   {
    "n": 500,
    "read_all_then_copy": 1289.8,
    "buffer_and_copy": 977.2,
    "direct_into_buf": 708.1
   },
   {
    "n": 1000,
    "read_all_then_copy": 2298.6,
    "buffer_and_copy": 1940.5,
    "direct_into_buf": 1398.6
   }
  ],
  "max_file": [
   {
    "n": 4,
    "read_all_then_copy": 1335.9,
    "buffer_and_copy": 17.4,
    "direct_into_buf": 16.2
   },
   {
    "n": 10,
    "read_all_then_copy": 1325.6,
    "buffer_and_copy": 31.6,
    "direct_into_buf": 26
   },
   {
    "n": 30,
    "read_all_then_copy": 1331.9,
    "buffer_and_copy": 70.7,
    "direct_into_buf": 54.9
   },
   {
    "n": 100,
    "read_all_then_copy": 1328.1,
    "buffer_and_copy": 208.2,
    "direct_into_buf": 157.1
   },
   {
    "n": 300,
    "read_all_then_copy": 1330.5,
    "buffer_and_copy": 593.9,
    "direct_into_buf": 432.1
   },
   {
    "n": 500,
    "read_all_then_copy": 1334.6,
    "buffer_and_copy": 980.6,
    "direct_into_buf": 707.3
   },
   {
    "n": 1000,
    "read_all_then_copy": 1371,
    "buffer_and_copy": 996.9,
    "direct_into_buf": 715.7
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Chunked reading",
     "citanje-u-delovima.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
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
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "impl Fn",
     "impl-fn.html"
    ],
    [
     "try_from",
     "try-from.html"
    ]
   ]
  ]
 ]
};
