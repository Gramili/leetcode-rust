// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "kth_element": "pub fn find_median_sorted_arrays(nums1: Vec<i32>, nums2: Vec<i32>) -> f64 {\n    /// Skida najmanji preostali broj sa početka jednog od dva isečka.\n    /// Oznaka 'a kaže da oba gledaju u podatke koji jednako dugo žive,\n    /// pa source sme da bude bilo koji od njih.\n    fn take_smallest<'a>(a: &mut &'a [i32], b: &mut &'a [i32]) -> i32 {\n        let from_a = !a.is_empty() && (b.is_empty() || a[0] <= b[0]);\n        let source = if from_a { a } else { b };\n        let smallest = source[0];\n        *source = &source[1..];\n        smallest\n    }\n\n    let total = nums1.len() + nums2.len();\n\n    // Isečci su samo pogledi: skraćivanje ne briše i ne pomera brojeve.\n    let (mut a, mut b) = (&nums1[..], &nums2[..]);\n\n    // Toliko najmanjih brojeva treba odbaciti da sredina dođe na početak.\n    let mut skip = (total - 1) / 2;\n\n    while skip > 0 {\n        // Pola od traženog broja iz svakog niza, ili koliko ih ima.\n        let half = skip.div_ceil(2);\n        let from_a = half.min(a.len());\n        let from_b = half.min(b.len());\n\n        // Kad je jedan niz potrošen, sve preostalo se odbacuje iz drugog.\n        // Inače: deo čiji je poslednji broj manji sigurno je pre sredine.\n        if from_b == 0 {\n            a = &a[skip..];\n            skip = 0;\n        } else if from_a == 0 {\n            b = &b[skip..];\n            skip = 0;\n        } else if a[from_a - 1] <= b[from_b - 1] {\n            a = &a[from_a..];\n            skip -= from_a;\n        } else {\n            b = &b[from_b..];\n            skip -= from_b;\n        }\n    }\n\n    // Sada je srednji broj najmanji od svih preostalih.\n    let middle = f64::from(take_smallest(&mut a, &mut b));\n    if total % 2 == 1 {\n        return middle;\n    }\n    // Kod parnog broja treba i onaj neposredno posle njega.\n    (middle + f64::from(take_smallest(&mut a, &mut b))) / 2.0\n}\n",
  "merge_sort": "pub fn find_median_sorted_arrays(nums1: Vec<i32>, nums2: Vec<i32>) -> f64 {\n    // Prvi niz je naš, pa drugi dodajemo na njegov kraj.\n    let mut all = nums1;\n    all.extend(nums2);\n\n    // Dva uređena dela jedan iza drugog nisu uređena celina. Ovde je\n    // sort bolji od sort_unstable: prepoznaje već uređene delove.\n    all.sort();\n\n    // Zadatak garantuje bar jedan element, pa sredina postoji.\n    let half = all.len() / 2;\n    if all.len() % 2 == 1 {\n        // Neparan broj elemenata: srednji je tačno jedan.\n        f64::from(all[half])\n    } else {\n        // Paran: prosek dva srednja. Pretvaranje u f64 ide pre\n        // sabiranja, pa zbir ne može da prekorači i32.\n        (f64::from(all[half - 1]) + f64::from(all[half])) / 2.0\n    }\n}\n",
  "partition": "pub fn find_median_sorted_arrays(nums1: Vec<i32>, nums2: Vec<i32>) -> f64 {\n    let (mut a, mut b) = (nums1, nums2);\n\n    // Neka a bude kraći: manje koraka, a j ispod nikad nije negativno.\n    if a.len() > b.len() {\n        std::mem::swap(&mut a, &mut b);\n    }\n\n    let total = a.len() + b.len();\n    // Veličina leve polovine; kod neparnog zbira ima jedan više.\n    let half = total.div_ceil(2);\n\n    // Koliko elemenata iz a ide levo? Odgovor je između low i high.\n    let (mut low, mut high) = (0, a.len());\n\n    loop {\n        let i = (low + high) / 2;\n        // Ostatak leve polovine mora da dođe iz b.\n        let j = half - i;\n\n        // Susedi podele. Kad sa neke strane nema ničega, uzimamo\n        // graničnu vrednost koja nikad ne kvari poređenje.\n        let a_left = if i > 0 { a[i - 1] } else { i32::MIN };\n        let a_right = if i < a.len() { a[i] } else { i32::MAX };\n        let b_left = if j > 0 { b[j - 1] } else { i32::MIN };\n        let b_right = if j < b.len() { b[j] } else { i32::MAX };\n\n        if a_left > b_right {\n            // Iz a je uzeto previše: granica mora ulevo.\n            high = i - 1;\n        } else if b_left > a_right {\n            // Iz a je uzeto premalo: granica mora udesno.\n            low = i + 1;\n        } else {\n            // Sve levo je manje ili jednako od svega desno.\n            let left = f64::from(a_left.max(b_left));\n            if total % 2 == 1 {\n                return left;\n            }\n            let right = f64::from(a_right.min(b_right));\n            return (left + right) / 2.0;\n        }\n    }\n}\n",
  "two_pointers": "pub fn find_median_sorted_arrays(nums1: Vec<i32>, nums2: Vec<i32>) -> f64 {\n    let total = nums1.len() + nums2.len();\n\n    // i i j su položaji prvih nepročitanih elemenata.\n    let (mut i, mut j) = (0, 0);\n    // Poslednja dva pročitana, gledano u zajedničkom redosledu.\n    let (mut previous, mut current) = (0, 0);\n\n    // Za medijanu je dovoljno stići do elementa na mestu total / 2.\n    for _ in 0..=total / 2 {\n        previous = current;\n\n        // Iz prvog uzimamo ako ga još ima i ako nije veći od\n        // sledećeg u drugom, ili ako je drugi niz potrošen.\n        if i < nums1.len() && (j == nums2.len() || nums1[i] <= nums2[j]) {\n            current = nums1[i];\n            i += 1;\n        } else {\n            current = nums2[j];\n            j += 1;\n        }\n    }\n\n    if total % 2 == 1 {\n        f64::from(current)\n    } else {\n        // Dva srednja elementa su baš poslednja dva pročitana.\n        (f64::from(previous) + f64::from(current)) / 2.0\n    }\n}\n"
 },
 "bench": {
  "equal": [
   {
    "n": 10,
    "merge_sort": 126.1,
    "two_pointers": 60.3,
    "kth_element": 61.7,
    "partition": 52
   },
   {
    "n": 30,
    "merge_sort": 256.8,
    "two_pointers": 81.1,
    "kth_element": 65.1,
    "partition": 60.3
   },
   {
    "n": 100,
    "merge_sort": 673,
    "two_pointers": 168.3,
    "kth_element": 85.2,
    "partition": 79.2
   },
   {
    "n": 300,
    "merge_sort": 1521.4,
    "two_pointers": 371.7,
    "kth_element": 93,
    "partition": 77.5
   },
   {
    "n": 1000,
    "merge_sort": 4495.9,
    "two_pointers": 1238.2,
    "kth_element": 133.6,
    "partition": 119.3
   },
   {
    "n": 3000,
    "merge_sort": 13195.1,
    "two_pointers": 6848.1,
    "kth_element": 243.3,
    "partition": 235.1
   },
   {
    "n": 10000,
    "merge_sort": 54472.6,
    "two_pointers": 25580,
    "kth_element": 457.6,
    "partition": 434.7
   },
   {
    "n": 30000,
    "merge_sort": 185445,
    "two_pointers": 82536.9,
    "kth_element": 1195.3,
    "partition": 1169.7
   }
  ],
  "one_short": [
   {
    "n": 10,
    "merge_sort": 114.7,
    "two_pointers": 61.2,
    "kth_element": 61.1,
    "partition": 51
   },
   {
    "n": 30,
    "merge_sort": 276.9,
    "two_pointers": 83.4,
    "kth_element": 64.5,
    "partition": 51.1
   },
   {
    "n": 100,
    "merge_sort": 939.1,
    "two_pointers": 173.3,
    "kth_element": 75.7,
    "partition": 55.7
   },
   {
    "n": 300,
    "merge_sort": 1895.6,
    "two_pointers": 402.2,
    "kth_element": 93.3,
    "partition": 65.3
   },
   {
    "n": 1000,
    "merge_sort": 4449,
    "two_pointers": 1218,
    "kth_element": 142.7,
    "partition": 113.5
   },
   {
    "n": 3000,
    "merge_sort": 11855.7,
    "two_pointers": 3494.1,
    "kth_element": 233.9,
    "partition": 196.7
   },
   {
    "n": 10000,
    "merge_sort": 49415,
    "two_pointers": 11377.5,
    "kth_element": 449.7,
    "partition": 402.7
   },
   {
    "n": 30000,
    "merge_sort": 169182.2,
    "two_pointers": 34032.3,
    "kth_element": 1179.3,
    "partition": 1132.4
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Quickselect",
     "izbor-k-tog-elementa.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
