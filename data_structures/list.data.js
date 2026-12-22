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
  "O(n) bitova",
  "O(slova)",
  "upit i dodavanje O(L)"
 ]
};
