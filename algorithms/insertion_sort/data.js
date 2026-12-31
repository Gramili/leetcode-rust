// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary": "pub fn sort<T: Ord + Copy>(v: &mut [T]) {\n    for i in 1..v.len() {\n        let x = v[i];\n        // Prvo mesto u uređenom delu na kom stoji neko veći od x.\n        let (mut low, mut high) = (0, i);\n        while low < high {\n            let mid = low + (high - low) / 2;\n            if v[mid] <= x {\n                // I jednak ostaje levo: x ide iza njega.\n                low = mid + 1;\n            } else {\n                high = mid;\n            }\n        }\n        // Svi veći odjednom za jedno mesto udesno.\n        v.copy_within(low..i, low + 1);\n        v[low] = x;\n    }\n}\n",
  "shell": "pub fn sort<T: Ord + Copy>(v: &mut [T]) {\n    let n = v.len();\n    // Najveći razmak je oko trećine niza.\n    let mut gap = 1;\n    while gap < n / 3 {\n        gap = 3 * gap + 1;\n    }\n    loop {\n        // Isto umetanje, samo je levi sused udaljen gap mesta.\n        for i in gap..n {\n            let x = v[i];\n            let mut hole = i;\n            while hole >= gap && v[hole - gap] > x {\n                v[hole] = v[hole - gap];\n                hole -= gap;\n            }\n            v[hole] = x;\n        }\n        if gap == 1 {\n            return;\n        }\n        // 40 / 3 = 13, 13 / 3 = 4, 4 / 3 = 1: isti niz unazad.\n        gap /= 3;\n    }\n}\n",
  "shifts": "pub fn sort<T: Ord + Copy>(v: &mut [T]) {\n    for i in 1..v.len() {\n        // Element čeka sa strane, a njegovo mesto je sada rupa.\n        let x = v[i];\n        let mut hole = i;\n        // Strogo veći prelaze u rupu; na jednakom se staje.\n        while hole > 0 && v[hole - 1] > x {\n            v[hole] = v[hole - 1];\n            hole -= 1;\n        }\n        // Jedan jedini upis za element koji se umeće.\n        v[hole] = x;\n    }\n}\n",
  "swaps": "pub fn sort<T: Ord>(v: &mut [T]) {\n    // Levo od i je uređen deo; na početku je to samo prvi element.\n    for i in 1..v.len() {\n        let mut at = i;\n        // Strogo veći: pored jednakog se staje, pa redosled ostaje.\n        while at > 0 && v[at - 1] > v[at] {\n            // Par suseda dolazi u red, i ništa drugo se ne menja.\n            v.swap(at - 1, at);\n            at -= 1;\n        }\n    }\n}\n"
 },
 "bench": {
  "slucajan": [
   {
    "n": 10,
    "swaps": 67.6,
    "shifts": 75.8,
    "binary": 143.3,
    "shell": 101.7,
    "std": 72.1
   },
   {
    "n": 30,
    "swaps": 321,
    "shifts": 352.9,
    "binary": 722.5,
    "shell": 547.7,
    "std": 287.7
   },
   {
    "n": 100,
    "swaps": 2162,
    "shifts": 2380.9,
    "binary": 3672.4,
    "shell": 2617.1,
    "std": 1237.7
   },
   {
    "n": 1000,
    "swaps": 144271.2,
    "shifts": 146315.3,
    "binary": 96413.7,
    "shell": 45020.4,
    "std": 17206.1
   },
   {
    "n": 10000,
    "swaps": 15199461.5,
    "shifts": 16183952.8,
    "binary": 7335863.6,
    "shell": 775248,
    "std": 257328.3
   },
   {
    "n": 100000,
    "swaps": 2113630065.5,
    "shifts": 1839648146.2,
    "binary": 961130688.2,
    "shell": 11376219.8,
    "std": 3253146
   }
  ],
  "skoro": [
   {
    "n": 10,
    "swaps": 63.8,
    "shifts": 68.1,
    "binary": 118.4,
    "shell": 84.5,
    "std": 59.2
   },
   {
    "n": 30,
    "swaps": 184.5,
    "shifts": 214.9,
    "binary": 479.4,
    "shell": 330.6,
    "std": 224.3
   },
   {
    "n": 100,
    "swaps": 605.4,
    "shifts": 728.9,
    "binary": 1868.8,
    "shell": 1214.6,
    "std": 1175.8
   },
   {
    "n": 1000,
    "swaps": 7133.7,
    "shifts": 8657.1,
    "binary": 27580.2,
    "shell": 17425.3,
    "std": 17547.2
   },
   {
    "n": 10000,
    "swaps": 72118.1,
    "shifts": 86638.8,
    "binary": 325593.8,
    "shell": 203258.6,
    "std": 222438
   },
   {
    "n": 100000,
    "swaps": 786037.7,
    "shifts": 915063.1,
    "binary": 3638547,
    "shell": 2401298,
    "std": 2851661.4
   }
  ],
  "dodati": [
   {
    "n": 10,
    "swaps": 20.1,
    "shifts": 25.3,
    "binary": 77.6,
    "shell": 45.4,
    "std": 20.6
   },
   {
    "n": 30,
    "swaps": 46,
    "shifts": 62.8,
    "binary": 259.3,
    "shell": 166.4,
    "std": 140.9
   },
   {
    "n": 100,
    "swaps": 132.4,
    "shifts": 155.9,
    "binary": 1010,
    "shell": 687,
    "std": 334.7
   },
   {
    "n": 1000,
    "swaps": 3707,
    "shifts": 3893.5,
    "binary": 14324.7,
    "shell": 16505.8,
    "std": 4091
   },
   {
    "n": 10000,
    "swaps": 407419.6,
    "shifts": 351423,
    "binary": 335068.1,
    "shell": 361788.3,
    "std": 44366.6
   },
   {
    "n": 100000,
    "swaps": 43583581.1,
    "shifts": 38059676.5,
    "binary": 23324088.9,
    "shell": 6059391.1,
    "std": 510048.5
   }
  ],
  "sortiran": [
   {
    "n": 10,
    "swaps": 10.3,
    "shifts": 10.7,
    "binary": 62.7,
    "shell": 29.3,
    "std": 8.5
   },
   {
    "n": 30,
    "swaps": 26.4,
    "shifts": 39.1,
    "binary": 204,
    "shell": 123.5,
    "std": 46.4
   },
   {
    "n": 100,
    "swaps": 65.6,
    "shifts": 94.3,
    "binary": 823.7,
    "shell": 497.9,
    "std": 92.4
   },
   {
    "n": 1000,
    "swaps": 554.5,
    "shifts": 824.9,
    "binary": 11519.5,
    "shell": 7466.8,
    "std": 617.7
   },
   {
    "n": 10000,
    "swaps": 5234.9,
    "shifts": 8307.4,
    "binary": 153012.2,
    "shell": 99914.4,
    "std": 5242.4
   },
   {
    "n": 100000,
    "swaps": 105799.9,
    "shifts": 114063.7,
    "binary": 2381593,
    "shell": 1315796.8,
    "std": 107141
   }
  ],
  "obrnut": [
   {
    "n": 10,
    "swaps": 33,
    "shifts": 35.9,
    "binary": 55.6,
    "shell": 33.4,
    "std": 39.3
   },
   {
    "n": 30,
    "swaps": 295.7,
    "shifts": 360,
    "binary": 260.6,
    "shell": 158.5,
    "std": 54.5
   },
   {
    "n": 100,
    "swaps": 3342.4,
    "shifts": 3651,
    "binary": 1655,
    "shell": 724.6,
    "std": 110.4
   },
   {
    "n": 1000,
    "swaps": 274021.2,
    "shifts": 277731.8,
    "binary": 111941.7,
    "shell": 12006.7,
    "std": 2255.1
   },
   {
    "n": 10000,
    "swaps": 32222633.1,
    "shifts": 27685360.9,
    "binary": 12191603.1,
    "shell": 166322.2,
    "std": 122465.6
   },
   {
    "n": 100000,
    "swaps": 3683050171.2,
    "shifts": 3218040342.9,
    "binary": 1719606765.2,
    "shell": 2148001.8,
    "std": 2280061.9
   }
  ],
  "krizanje": [
   {
    "n": 5,
    "insertion": 25.1,
    "merge": 76.6,
    "quick": 43.5
   },
   {
    "n": 10,
    "insertion": 75.6,
    "merge": 201.2,
    "quick": 126
   },
   {
    "n": 15,
    "insertion": 130.8,
    "merge": 355.1,
    "quick": 229.3
   },
   {
    "n": 20,
    "insertion": 195.6,
    "merge": 510.1,
    "quick": 340.3
   },
   {
    "n": 30,
    "insertion": 353,
    "merge": 879,
    "quick": 574.4
   },
   {
    "n": 40,
    "insertion": 565.1,
    "merge": 1228.9,
    "quick": 808.3
   },
   {
    "n": 60,
    "insertion": 1056.1,
    "merge": 2041.3,
    "quick": 1333.8
   },
   {
    "n": 80,
    "insertion": 1663.9,
    "merge": 2873.8,
    "quick": 1902.8
   },
   {
    "n": 120,
    "insertion": 3213.1,
    "merge": 4681.8,
    "quick": 3103.9
   },
   {
    "n": 200,
    "insertion": 7624.3,
    "merge": 8565.4,
    "quick": 5622.6
   }
  ],
  "granica": [
   {
    "cutoff": 1,
    "ns": 8949033
   },
   {
    "cutoff": 4,
    "ns": 8203308
   },
   {
    "cutoff": 8,
    "ns": 7832797
   },
   {
    "cutoff": 16,
    "ns": 7663123
   },
   {
    "cutoff": 24,
    "ns": 7543684
   },
   {
    "cutoff": 32,
    "ns": 7217485
   },
   {
    "cutoff": 48,
    "ns": 7196289
   },
   {
    "cutoff": 64,
    "ns": 7244540
   },
   {
    "cutoff": 128,
    "ns": 7548979
   },
   {
    "cutoff": 256,
    "ns": 8386577
   }
  ],
  "vrste": [
   {
    "kind": "broj",
    "n": 30,
    "swaps": 323.2,
    "shifts": 360.5,
    "binary": 719.7,
    "shell": 536.9,
    "std": 293.6
   },
   {
    "kind": "zapis",
    "n": 30,
    "swaps": 1780.5,
    "shifts": 869.8,
    "binary": 1392.3,
    "shell": 1274.9,
    "std": 873.3
   },
   {
    "kind": "tekst",
    "n": 30,
    "swaps": 1827.4,
    "shifts": 1748.4,
    "binary": 1939,
    "shell": 1830.7,
    "std": 1460.5
   },
   {
    "kind": "broj",
    "n": 100,
    "swaps": 2180.8,
    "shifts": 2426.9,
    "binary": 3655.1,
    "shell": 2632.8,
    "std": 1238.4
   },
   {
    "kind": "zapis",
    "n": 100,
    "swaps": 17917.9,
    "shifts": 6905.9,
    "binary": 9261,
    "shell": 6204.1,
    "std": 4474.6
   },
   {
    "kind": "tekst",
    "n": 100,
    "swaps": 15828.3,
    "shifts": 15158.2,
    "binary": 9816.9,
    "shell": 9152.8,
    "std": 7295.4
   }
  ]
 },
 "concepts": []
};
