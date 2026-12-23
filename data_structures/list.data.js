// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_LIST = {
 "title": "Data structures",
 "lead": "Strukture podataka napravljene od nule: šta je unutra, kako rastu i gde gube. Svaka ima animaciju, Rust izvedbe i merenje.",
 "store": "leetcode-data_structures",
 "rows": [
  {
   "title": "B-tree",
   "summary": "Uređen skup sa širokim čvorovima: pun čvor se deli, srednji ključ ide gore, i stablo raste od korena naviše, pa je O(log n) za svaki redosled.",
   "page": "b_tree/index.html",
   "group": "Ordered sets",
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "B-stablo"
  },
  {
   "title": "Binary heap",
   "summary": "Red po važnosti kao stablo u običnom nizu: najveći je uvek na vrhu, a ubacivanje i vađenje popravljaju samo jedan put, pa su O(log n).",
   "page": "binary_heap/index.html",
   "group": "Queues",
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Gomila"
  },
  {
   "title": "Bitset",
   "summary": "Skup malih brojeva kao bitovi u nizu u64: presek i unija po 64 broja odjednom, dok je raspon bar malo popunjen.",
   "page": "bitset/index.html",
   "group": "Ordered sets",
   "time": "O(raspon / 64)",
   "space": "raspon / 8 bajtova",
   "solutions": 4,
   "best": "Bitset"
  },
  {
   "title": "Bloom filter",
   "summary": "Skup koji ne pamti šta je u njemu: nekoliko bitova po reči, „ne“ je uvek tačno, a „možda“ je retko pogrešno.",
   "page": "bloom_filter/index.html",
   "group": "Hashing",
   "time": "O(dužina reči + k)",
   "space": "O(n) bitova",
   "solutions": 3,
   "best": "Bloom filter"
  },
  {
   "title": "Count-Min Sketch",
   "summary": "Približno brojanje u stalnoj memoriji: nekoliko redova brojača, a od njih se uzima najmanji. Nikad ne kaže premalo.",
   "page": "count_min_sketch/index.html",
   "group": "Hashing",
   "time": "O(dužina reči + broj redova)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Count-Min Sketch"
  },
  {
   "title": "Fenwick tree",
   "summary": "Zbir dela niza koji se menja: polje i čuva zbir onoliko elemenata kolika je najniža jedinica broja i, pa su i izmena i zbir O(log n).",
   "page": "fenwick_tree/index.html",
   "group": "Range queries",
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Fenwick tree"
  },
  {
   "title": "Gap buffer",
   "summary": "Tekst sa praznim prostorom na mestu gde se kuca: slovo ne pomera ništa, a rupa se prenosi tek kad se kuca negde drugde.",
   "page": "gap_buffer/index.html",
   "group": "Text buffers",
   "time": "O(1) amortizovano, O(n) posle skoka",
   "space": "O(n)",
   "solutions": 3,
   "best": "Gap buffer"
  },
  {
   "title": "Hash map",
   "summary": "Tabela koja od ključa izračuna mesto, napravljena od običnog Vec-a: šta se radi kad dva ključa dobiju isto mesto, kako se briše i kada raste.",
   "page": "hash_map/index.html",
   "group": "Hashing",
   "time": "O(1) prosečno, O(n) najgore",
   "space": "O(n)",
   "solutions": 3,
   "best": "Vraćanje unazad"
  },
  {
   "title": "HyperLogLog",
   "summary": "Približan broj različitih u stalnoj memoriji: najduži niz nula u hešu, po grupama, pa harmonijska sredina.",
   "page": "hyperloglog/index.html",
   "group": "Hashing",
   "time": "O(dužina reči)",
   "space": "O(1)",
   "solutions": 3,
   "best": "HyperLogLog"
  },
  {
   "title": "Indexed heap",
   "summary": "Red po roku u kom se rok menja dok ključ čeka: uz gomilu stoji i niz sa mestom svakog ključa, pa izmena popravi jedan put, bez traženja.",
   "page": "indexed_heap/index.html",
   "group": "Queues",
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": 4,
   "best": "Indexed heap"
  },
  {
   "title": "Interval tree",
   "summary": "Koji se termini preklapaju sa zadatim, dok se termini dodaju: uravnoteženo stablo po početku u kome svaki čvor pamti najveći kraj u svom podstablu.",
   "page": "interval_tree/index.html",
   "group": "Range queries",
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Interval tree"
  },
  {
   "title": "K-d tree",
   "summary": "Najbliža tačka i tačke u pravougaoniku: ravan se deli po medijani, čas po x, čas po y, a polovina koju krug ne dodiruje se preskače.",
   "page": "kd_tree/index.html",
   "group": "Range queries",
   "time": "O(log n) prosečno, O(n) najgore",
   "space": "O(n)",
   "solutions": 3,
   "best": "K-d tree"
  },
  {
   "title": "LRU cache",
   "summary": "Keš sa ograničenim brojem mesta, iz koga ispada ključ koji najduže nije korišćen: hash mapa i dvostruko povezana lista, pa su i čitanje i upis O(1).",
   "page": "lru_cache/index.html",
   "group": "Caches",
   "time": "O(1) prosečno",
   "space": "O(n)",
   "solutions": 3,
   "best": "Mapa i lista"
  },
  {
   "title": "LSM tree",
   "summary": "Izmene se skupljaju u memoriji i izlivaju u uređene delove koji se ne menjaju, a delovi se spajaju. Upiše se mnogo manje strana nego kod izmene na mestu.",
   "page": "lsm_tree/index.html",
   "group": "Ordered sets",
   "time": "O(log² n) prosečno, O(n) najgore",
   "space": "O(n)",
   "solutions": 3,
   "best": "LSM tree"
  },
  {
   "title": "Persistent vector",
   "summary": "Niz čije stare verzije ostaju čitljive: sve dele iste delove, a izmena prepiše samo put od korena do jednog lista.",
   "page": "persistent_vector/index.html",
   "group": "Persistent",
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Persistent vector"
  },
  {
   "title": "Red-black tree",
   "summary": "Binarno stablo pretrage koje se samo ispravlja: jedan bit boje po čvoru i najviše tri rotacije po izmeni drže O(log n) za svaki redosled, i pri brisanju.",
   "page": "red_black_tree/index.html",
   "group": "Ordered sets",
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Red-black tree"
  },
  {
   "title": "Ring buffer",
   "summary": "Red u kome se niko ne pomera: početak obilazi krug, a oslobođena mesta se ponovo koriste. Napravljen od običnog Vec-a, sa maskom i rastom.",
   "page": "ring_buffer/index.html",
   "group": "Queues",
   "time": "O(1), rast u proseku O(1)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Prsten"
  },
  {
   "title": "Rope",
   "summary": "Dugačak tekst kao uravnoteženo stablo kratkih komada: izmena, isecanje i premeštanje koštaju isto ma gde bili.",
   "page": "rope/index.html",
   "group": "Text buffers",
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Rope"
  },
  {
   "title": "Segment tree",
   "summary": "Izmena celog opsega i zbir, najmanji ili najveći u opsegu, sve O(log n): čvorovi drže gotove odgovore za polovine niza, a izmena se deci predaje tek kad zatreba.",
   "page": "segment_tree/index.html",
   "group": "Range queries",
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Segment tree"
  },
  {
   "title": "Skip list",
   "summary": "Uređen skup od povezane liste: svaki čvor dobije nasumičnu visinu, gornje trake preskaču, i pretraga je očekivano O(log n) bez ikakvog uravnotežavanja.",
   "page": "skip_list/index.html",
   "group": "Ordered sets",
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": 2,
   "best": "Skip list"
  },
  {
   "title": "Slab with generations",
   "summary": "Skladište koje samo izdaje ključeve: mesta se koriste ponovo, a stari ključ se prepozna po rednom broju korišćenja.",
   "page": "slab_generations/index.html",
   "group": "Arenas",
   "time": "O(1)",
   "space": "O(n)",
   "solutions": 4,
   "best": "Slab sa generacijama"
  },
  {
   "title": "Suffix array",
   "summary": "Isti dugačak tekst, a mnogo različitih reči: svi završeci uređeni kao u rečniku, pa se svako pojavljivanje nalazi polovljenjem. Niz se pravi udvostručavanjem, O(n log n).",
   "page": "suffix_array/index.html",
   "group": "Strings",
   "time": "O(m · log n)",
   "space": "O(n)",
   "solutions": 4,
   "best": "Suffix array"
  },
  {
   "title": "Timing wheel",
   "summary": "Mnogo isteka od kojih se većina otkaže: tajmer čeka u kanti po najvišoj cifri koja se razlikuje od sata, a finije se razvrstava tek kad se vreme približi.",
   "page": "timing_wheel/index.html",
   "group": "Queues",
   "time": "O(1)",
   "space": "O(n)",
   "solutions": 4,
   "best": "Krugovi po ciframa"
  },
  {
   "title": "Trie",
   "summary": "Skup reči u kome se po ključu hoda slovo po slovo: zajednički počeci se pišu jednom, pa broj reči sa zadatim početkom ne zavisi od veličine skupa.",
   "page": "trie/index.html",
   "group": "Prefix trees",
   "time": "upit i dodavanje O(L)",
   "space": "O(slova)",
   "solutions": 3,
   "best": "Zbijeni trie"
  },
  {
   "title": "Union-Find",
   "summary": "Grupe koje se samo spajaju, zapisane kao stabla roditelja u jednom nizu: manja ide pod veću, a svako penjanje skrati put, pa je poziv u proseku skoro O(1).",
   "page": "union_find/index.html",
   "group": "Disjoint sets",
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Union-Find"
  }
 ],
 "order": [
  "O(1)",
  "O(log n)",
  "O(n)",
  "O(1) amortizovano, O(n) posle skoka",
  "O(1) prosečno",
  "O(1) prosečno, O(n) najgore",
  "O(1), rast u proseku O(1)",
  "O(dužina reči + broj redova)",
  "O(dužina reči + k)",
  "O(dužina reči)",
  "O(log n) prosečno, O(n) najgore",
  "O(log² n) prosečno, O(n) najgore",
  "O(m · log n)",
  "O(n) bitova",
  "O(raspon / 64)",
  "O(slova)",
  "raspon / 8 bajtova",
  "upit i dodavanje O(L)"
 ]
};
