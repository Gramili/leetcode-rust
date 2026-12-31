// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_LIST = {
 "title": "Algorithms",
 "lead": "Poznati algoritmi sami za sebe, nezavisno od zadataka. Svaki ima animaciju, Rust izvedbe i merenje.",
 "store": "leetcode-algorithms",
 "rows": [
  {
   "title": "Aho-Corasick",
   "summary": "Sve reči sa spiska jednim prolazom kroz tekst: stablo slova u kom svaki čvor zna gde da nastavi posle promašaja i koje se kraće reči u njemu završavaju.",
   "page": "aho_corasick/index.html",
   "group": "Strings",
   "time": "O(M · A + n + z)",
   "space": "O(M · A)",
   "solutions": 4,
   "best": "Aho-Corasick sa tabelom"
  },
  {
   "title": "A* search",
   "summary": "Najjeftiniji put do jednog cilja: Dijkstra koji plaćenoj ceni doda i najmanje što još preostaje, pa polja na pogrešnoj strani ne dira.",
   "page": "astar/index.html",
   "group": "Graphs",
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "A*"
  },
  {
   "title": "Bellman-Ford",
   "summary": "Najjeftiniji putevi od jednog čvora i kad su neke cene negativne: popravi sve ivice najviše n puta, i usput otkrij negativan krug.",
   "page": "bellman_ford/index.html",
   "group": "Graphs",
   "time": "O(V · E)",
   "space": "O(V)",
   "solutions": 3,
   "best": "Bellman-Ford"
  },
  {
   "title": "Breadth-first search",
   "summary": "Najkraći put u grafu u kom sve ivice vrede isto: obilazi čvorove sloj po sloj, pa je prvi dolazak do cilja i najkraći.",
   "page": "bfs/index.html",
   "group": "Graphs",
   "time": "O(V + E)",
   "space": "O(V)",
   "solutions": 2,
   "best": "Pretraga u širinu"
  },
  {
   "title": "Binary search",
   "summary": "Nađi broj u sortiranom nizu tako što svako čitanje odbaci polovinu preostalih polja: dvadesetak čitanja i za milion brojeva.",
   "page": "binary_search/index.html",
   "group": "Searching",
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": 2,
   "best": "Binarna pretraga"
  },
  {
   "title": "Counting and radix sort",
   "summary": "Uredi cele brojeve bez ijednog poređenja: prebroj koliko ima manjih, a kad je raspon velik, radi to cifru po cifru, od najniže.",
   "page": "counting_radix_sort/index.html",
   "group": "Sorting",
   "time": "O(n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Radix, od najniže cifre"
  },
  {
   "title": "Depth-first search",
   "summary": "Redosled u kom sve zavisnosti idu unapred, ili krug ako ga nema: čvor se zapisuje tek kad je završeno sve iza njega.",
   "page": "dfs/index.html",
   "group": "Graphs",
   "time": "O(V + E)",
   "space": "O(V)",
   "solutions": 3,
   "best": "Sopstveni stek"
  },
  {
   "title": "Dijkstra's algorithm",
   "summary": "Najjeftiniji putevi od jednog čvora do svih ostalih kad cene nisu negativne: uvek završi najbliži preostali čvor.",
   "page": "dijkstra/index.html",
   "group": "Graphs",
   "time": "O((V + E) log V)",
   "space": "O(V + E)",
   "solutions": 2,
   "best": "Gomila"
  },
  {
   "title": "Edit distance",
   "summary": "Najmanji broj izmena od jednog teksta do drugog, i same izmene: tabela početaka sa povratkom, a po Hiršbergu isti spisak uz memoriju srazmernu dužini teksta.",
   "page": "edit_distance/index.html",
   "group": "Dynamic programming",
   "time": "O(m · n)",
   "space": "O(m + n)",
   "solutions": 3,
   "best": "Hiršberg"
  },
  {
   "title": "Euclidean algorithm",
   "summary": "Najveći zajednički delilac kao popločavanje poda: kvadrati, ostatak pri deljenju i binarni postupak bez deljenja, sa najgorim parom i obrnutim brojem po modulu.",
   "page": "euclid/index.html",
   "group": "Numbers",
   "time": "O(log a)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Binarni postupak"
  },
  {
   "title": "Fast exponentiation",
   "summary": "Stepen po modulu u najviše dva množenja po bitu izložioca, u oba smera čitanja bitova; sa prekoračenjem kao zamkom, i istim postupkom za matrice.",
   "page": "fast_exponentiation/index.html",
   "group": "Numbers",
   "time": "O(log e)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Od najnižeg bita"
  },
  {
   "title": "Floyd-Warshall",
   "summary": "Najjeftiniji put između svaka dva čvora, i sa negativnim cenama: dozvoljavaj usput po jedan čvor više i za svaki par pitaj da li je preko njega jeftinije.",
   "page": "floyd_warshall/index.html",
   "group": "Graphs",
   "time": "O(V³)",
   "space": "O(V²)",
   "solutions": 3,
   "best": "Floyd-Warshall"
  },
  {
   "title": "Heapsort",
   "summary": "Drži najveći na vrhu gomile i skidaj ga na kraj niza: O(n log n) za svaki ulaz, bez dodatne memorije, ali nestabilno i sa skokovima po memoriji.",
   "page": "heapsort/index.html",
   "group": "Sorting",
   "time": "O(n log n)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Gomila odozdo"
  },
  {
   "title": "Huffman coding",
   "summary": "Češća slova dobijaju kraći zapis: dva najređa se spajaju dok ne ostane jedan koren. Prolaz, gomila i dva reda, pa kanonski zapis i čitanje preko tabele.",
   "page": "huffman/index.html",
   "group": "Compression",
   "time": "O(k log k)",
   "space": "O(k)",
   "solutions": 3,
   "best": "Dva reda"
  },
  {
   "title": "Insertion sort",
   "summary": "Ubacuj brojeve jedan po jedan u uređen deo: posla ima tačno koliko i nereda, pa je na kratkim i skoro uređenim nizovima među najbržima, a na izmešanim kvadratan.",
   "page": "insertion_sort/index.html",
   "group": "Sorting",
   "time": "O(n²)",
   "space": "O(1)",
   "solutions": 4,
   "best": "Pomeranje u rupu"
  },
  {
   "title": "Knuth-Morris-Pratt",
   "summary": "Sva pojavljivanja reči u tekstu za O(n + m): posle promašaja se zna šta je pročitano, pa reč klizi tačno koliko treba, a u tekstu se nikad ne ide unazad.",
   "page": "kmp/index.html",
   "group": "Strings",
   "time": "O(n + m)",
   "space": "O(m)",
   "solutions": 3,
   "best": "Knut-Moris-Prat"
  },
  {
   "title": "Knapsack",
   "summary": "Najvredniji izbor predmeta koji staje u ranac, svaki najviše jednom: za svaki predmet uporedi „uzmi“ i „preskoči“, a isto preostalo pitanje reši samo jednom.",
   "page": "knapsack/index.html",
   "group": "Dynamic programming",
   "time": "O(n · W)",
   "space": "O(W) brojeva i n · W bitova",
   "solutions": 4,
   "best": "Jedan red i bitovi"
  },
  {
   "title": "Kruskal's algorithm",
   "summary": "Najjeftinije povezivanje svih čvorova: uzimaj ivice od najjeftinije, a preskoči onu koja zatvara krug. Krug otkriva union-find.",
   "page": "kruskal/index.html",
   "group": "Graphs",
   "time": "O(E log E)",
   "space": "O(V + E)",
   "solutions": 3,
   "best": "Kruskal sa union-find"
  },
  {
   "title": "Max flow",
   "summary": "Koliko najviše može da prođe kroz mrežu od izvora do ponora, i koji rez to ograničava: povratne cevi ispravljaju ranije odluke.",
   "page": "max_flow/index.html",
   "group": "Graphs",
   "time": "O(V² · E)",
   "space": "O(V + E)",
   "solutions": 4,
   "best": "Dinic"
  },
  {
   "title": "Merge sort",
   "summary": "Sortiraj tako što polovine sortiraš istim postupkom, pa ih spojiš: O(n log n) za svaki ulaz, i jednaki zadrže redosled.",
   "page": "merge_sort/index.html",
   "group": "Sorting",
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": 2,
   "best": "Spajanje"
  },
  {
   "title": "Myers diff",
   "summary": "Najmanje obrisanih i umetnutih redova između dva teksta: talas po dijagonalama koji isto preskače besplatno, pa posao zavisi od broja izmena, a ne od veličine tekstova.",
   "page": "myers_diff/index.html",
   "group": "Strings",
   "time": "O((n + m) · D)",
   "space": "O(n + m)",
   "solutions": 3,
   "best": "Majers sa oba kraja"
  },
  {
   "title": "Prefix sums",
   "summary": "Zbirovi raspona u nizu koji se ne menja: jedan prolaz zapiše zbirove od početka, pa je svaki upit jedno oduzimanje.",
   "page": "prefix_sums/index.html",
   "group": "Arrays",
   "time": "O(n + q)",
   "space": "O(n)",
   "solutions": 2,
   "best": "Prefiksni zbirovi"
  },
  {
   "title": "Quickselect",
   "summary": "Nađi broj na mestu k bez uređivanja: posle svake podele nastavi samo u jednoj strani, i čuvaj se pivota sa ivice.",
   "page": "quickselect/index.html",
   "group": "Searching",
   "time": "O(n)",
   "space": "O(log n)",
   "solutions": 4,
   "best": "Jeftin pivot sa zaštitom"
  },
  {
   "title": "Quicksort",
   "summary": "Podeli niz oko pivota, pa uredi svaku stranu za sebe: bez pomoćnog niza, u proseku O(n log n), a izbor pivota i jednake vrednosti odlučuju da li je O(n²).",
   "page": "quicksort/index.html",
   "group": "Sorting",
   "time": "O(n²)",
   "space": "O(log n)",
   "solutions": 3,
   "best": "Nasumičan pivot i tri dela"
  },
  {
   "title": "Rabin-Karp",
   "summary": "Mnogo reči iste dužine jednim prolazom: prozor teksta je broj koji se popravlja u stalnom broju koraka, a slova se proveravaju samo kad se broj poklopi.",
   "page": "rabin_karp/index.html",
   "group": "Strings",
   "time": "O(n + k · m)",
   "space": "O(k)",
   "solutions": 4,
   "best": "Rabin-Karp"
  },
  {
   "title": "Reservoir sampling",
   "summary": "Pošten uzorak od k elemenata iz toka nepoznate dužine: i-ti ulazi sa šansom k/i i izbacuje slučajnog, pa su posle svakog koraka sve šanse jednake. Jedan prolaz, O(k) memorije.",
   "page": "reservoir_sampling/index.html",
   "group": "Randomized",
   "time": "O(n)",
   "space": "O(k)",
   "solutions": 3,
   "best": "Algoritam R"
  },
  {
   "title": "Sieve of Eratosthenes",
   "summary": "Svi prosti brojevi do granice: od probnog deljenja do sita po segmentima, gde isti broj upisa traje različito, zavisno od toga da li niz staje u keš.",
   "page": "sieve/index.html",
   "group": "Numbers",
   "time": "O(n log log n)",
   "space": "O(√n)",
   "solutions": 4,
   "best": "Sito po segmentima"
  },
  {
   "title": "Tarjan's SCC",
   "summary": "Grupe čvorova koji se međusobno dosežu, na primer moduli koji zavise jedan od drugog: jedan prolaz u dubinu, jedan broj po čvoru.",
   "page": "tarjan_scc/index.html",
   "group": "Graphs",
   "time": "O(V + E)",
   "space": "O(V)",
   "solutions": 4,
   "best": "Tarjan bez rekurzije"
  }
 ],
 "order": [
  "O(1)",
  "O(log n)",
  "O(k)",
  "O(n)",
  "O(n log n)",
  "O((V + E) log V)",
  "O((n + m) · D)",
  "O(E log E)",
  "O(M · A + n + z)",
  "O(M · A)",
  "O(V + E)",
  "O(V · E)",
  "O(V)",
  "O(V² · E)",
  "O(V²)",
  "O(V³)",
  "O(W) brojeva i n · W bitova",
  "O(k log k)",
  "O(log a)",
  "O(log e)",
  "O(m + n)",
  "O(m · n)",
  "O(m)",
  "O(n + k · m)",
  "O(n + m)",
  "O(n + q)",
  "O(n log log n)",
  "O(n · W)",
  "O(n²)",
  "O(√n)"
 ]
};
