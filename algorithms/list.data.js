// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_LIST = {
 "title": "Algorithms",
 "lead": "Poznati algoritmi sami za sebe, nezavisno od zadataka. Svaki ima animaciju, Rust izvedbe i merenje.",
 "store": "leetcode-algorithms",
 "rows": [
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
   "title": "Reservoir sampling",
   "summary": "Pošten uzorak od k elemenata iz toka nepoznate dužine: i-ti ulazi sa šansom k/i i izbacuje slučajnog, pa su posle svakog koraka sve šanse jednake. Jedan prolaz, O(k) memorije.",
   "page": "reservoir_sampling/index.html",
   "group": "Randomized",
   "time": "O(n)",
   "space": "O(k)",
   "solutions": 3,
   "best": "Algoritam R"
  }
 ],
 "order": [
  "O(1)",
  "O(log n)",
  "O(k)",
  "O(n)",
  "O(n log n)",
  "O((V + E) log V)",
  "O(E log E)",
  "O(V + E)",
  "O(V · E)",
  "O(V)",
  "O(V²)",
  "O(V³)",
  "O(W) brojeva i n · W bitova",
  "O(m + n)",
  "O(m · n)",
  "O(m)",
  "O(n + m)",
  "O(n + q)",
  "O(n · W)",
  "O(n²)"
 ]
};
