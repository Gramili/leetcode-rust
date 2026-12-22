// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "insertion": "pub fn sort(v: &mut [i64]) {\n    // Sve levo od i je već sortirano; jedan element je to sam po sebi.\n    for i in 1..v.len() {\n        // Element izvadimo, pa na njegovom mestu ostaje rupa.\n        let x = v[i];\n        let mut hole = i;\n        // Veće elemente pomeramo za jedno mesto udesno, u rupu. Jednake\n        // ne diramo, pa ostaju u istom redosledu (stabilnost).\n        while hole > 0 && v[hole - 1] > x {\n            v[hole] = v[hole - 1];\n            hole -= 1;\n        }\n        // Levo od rupe više nema većeg, pa je ovo pravo mesto.\n        v[hole] = x;\n    }\n}\n",
  "merge_sort": "pub fn sort(v: &mut [i64]) {\n    // Jedan pomoćni niz za sva spajanja, umesto novog na svakom nivou.\n    let mut scratch = vec![0; v.len()];\n    sort_part(v, &mut scratch);\n}\n\nfn sort_part(v: &mut [i64], scratch: &mut [i64]) {\n    let n = v.len();\n    // Jedan element je već sortiran; tu se deljenje završava.\n    if n <= 1 {\n        return;\n    }\n    let mid = n / 2;\n    sort_part(&mut v[..mid], scratch);\n    sort_part(&mut v[mid..], scratch);\n\n    // Obe polovine su sada sortirane. Najmanji preostali element je zato\n    // uvek na početku jedne od njih: i čita levu, a j desnu.\n    let (mut i, mut j) = (0, mid);\n    for slot in &mut scratch[..n] {\n        // Uzimamo levi ako je desna polovina prazna, ili ako levi nije\n        // veći. Kod jednakih prednost ima levi, pa je redosled očuvan.\n        if j == n || (i < mid && v[i] <= v[j]) {\n            *slot = v[i];\n            i += 1;\n        } else {\n            *slot = v[j];\n            j += 1;\n        }\n    }\n    // Spojeni deo se vraća na svoje mesto u nizu.\n    v.copy_from_slice(&scratch[..n]);\n}\n"
 },
 "bench": {
  "slucajan": [
   {
    "n": 10,
    "insertion": 88.5,
    "merge_sort": 254.9,
    "std": 85.5
   },
   {
    "n": 30,
    "insertion": 418.1,
    "merge_sort": 1042.1,
    "std": 365.5
   },
   {
    "n": 100,
    "insertion": 2826,
    "merge_sort": 4354.8,
    "std": 1691
   },
   {
    "n": 1000,
    "insertion": 173767.2,
    "merge_sort": 61359.2,
    "std": 20313.2
   },
   {
    "n": 10000,
    "insertion": 16296557.2,
    "merge_sort": 813678.6,
    "std": 254988.7
   },
   {
    "n": 100000,
    "insertion": 1829453846.5,
    "merge_sort": 10220177.5,
    "std": 3245538
   }
  ],
  "sortiran": [
   {
    "n": 10,
    "insertion": 10.5,
    "merge_sort": 173.4,
    "std": 9.4
   },
   {
    "n": 30,
    "insertion": 39.2,
    "merge_sort": 602.7,
    "std": 53.3
   },
   {
    "n": 100,
    "insertion": 106.7,
    "merge_sort": 2270.7,
    "std": 108.3
   },
   {
    "n": 1000,
    "insertion": 954.5,
    "merge_sort": 28428.1,
    "std": 741
   },
   {
    "n": 10000,
    "insertion": 9732,
    "merge_sort": 363448.4,
    "std": 6259.2
   },
   {
    "n": 100000,
    "insertion": 136891,
    "merge_sort": 4576481.2,
    "std": 119375.8
   }
  ],
  "obrnut": [
   {
    "n": 10,
    "insertion": 41.4,
    "merge_sort": 160.3,
    "std": 43.5
   },
   {
    "n": 30,
    "insertion": 428.1,
    "merge_sort": 553,
    "std": 64
   },
   {
    "n": 100,
    "insertion": 4293.8,
    "merge_sort": 2049.8,
    "std": 129.8
   },
   {
    "n": 1000,
    "insertion": 327208.6,
    "merge_sort": 25828.9,
    "std": 2044
   },
   {
    "n": 10000,
    "insertion": 32604945.5,
    "merge_sort": 332574.7,
    "std": 152211.9
   },
   {
    "n": 100000,
    "insertion": 3832854699,
    "merge_sort": 4263974,
    "std": 2722320.8
   }
  ]
 },
 "concepts": []
};
