// Generisano: node scripts/dev/paths.mjs. Ne menjati ručno.
window.LC_PATHS = [
 {
  "id": "sliding_window",
  "group": "Algorithms and data structures",
  "title": "Sliding window",
  "serbian": "Klizni prozor",
  "summary": "Od dva pokazivača na uređenom nizu do najvećeg broja u svakom prozoru.",
  "intro": "Svaka stanica pita isto: kada neki deo niza sme da se odbaci, a da se odgovor ne izgubi? Prvo se odbacuje po jedan broj sa kraja, zatim početak prozora, a na kraju i brojevi unutar njega.",
  "steps": [
   {
    "page": "concepts/dva-pokazivaca",
    "kind": "Pojam",
    "title": "Two pointers",
    "href": "concepts/dva-pokazivaca.html",
    "why": "Osnova cele putanje: dva indeksa umesto dve petlje. Obrati pažnju na odeljak „Zašto se rešenje ne preskoči“, jer se isto rezonovanje vraća na svakoj stanici."
   },
   {
    "page": 167,
    "kind": "Zadatak",
    "title": "167. Two Sum II - Input Array Is Sorted",
    "href": "problems/leetcode_0167_two_sum_sorted/index.html",
    "difficulty": "Srednje",
    "scene": "dva_pokazivaca",
    "tab": "4. Dva pokazivača",
    "why": "Najčistiji primer. Niz je uređen, pa jedno poređenje odbacuje broj zajedno sa svim njegovim parovima."
   },
   {
    "page": 11,
    "kind": "Zadatak",
    "title": "11. Container With Most Water",
    "href": "problems/leetcode_0011_container_with_most_water/index.html",
    "difficulty": "Srednje",
    "scene": "dva_pokazivaca",
    "tab": "3. Dva pokazivača",
    "why": "Niz više nije uređen, a odbacivanje i dalje radi. Razlog za pomeranje sada moraš da nađeš u samom zadatku: voda ne može da poraste dok je niža linija u paru."
   },
   {
    "page": "concepts/klizni-prozor",
    "kind": "Pojam",
    "title": "Sliding window",
    "href": "concepts/klizni-prozor.html",
    "why": "Oba pokazivača od sada idu u istom smeru, a između njih je deo niza koji se pamti. Pogledaj razliku između prozora stalne i promenljive dužine."
   },
   {
    "page": 219,
    "kind": "Zadatak",
    "title": "219. Contains Duplicate II",
    "href": "problems/leetcode_0219_contains_duplicate_2/index.html",
    "difficulty": "Lako",
    "scene": "prozor",
    "tab": "3. Prozor kao skup",
    "why": "Prvo prozor čija je širina zadata. Nema odluke kada se skraćuje: jedan broj uđe, jedan izađe. Vežbaš samo održavanje sadržaja."
   },
   {
    "page": 209,
    "kind": "Zadatak",
    "title": "209. Minimum Size Subarray Sum",
    "href": "problems/leetcode_0209_minimum_size_subarray_sum/index.html",
    "difficulty": "Srednje",
    "scene": "prozor",
    "tab": "4. Klizni prozor",
    "why": "Širina se sada menja. Desni kraj širi prozor dok zbir nije dovoljan, a levi ga skraćuje dok jeste. Radi samo zato što su brojevi pozitivni."
   },
   {
    "page": 3,
    "kind": "Zadatak",
    "title": "3. Longest Substring Without Repeating Characters",
    "href": "problems/leetcode_0003_longest_substring/index.html",
    "difficulty": "Srednje",
    "scene": "prozor_skup",
    "tab": "2. Prozor sa skupom",
    "why": "Obrnut cilj: traži se najduži deo, a ne najkraći, pa se prozor skraćuje tek kad postane neispravan. Posle pogledaj i izabrano rešenje, gde levi kraj skače umesto da korača."
   },
   {
    "page": 159,
    "kind": "Zadatak",
    "title": "159. Longest Substring with At Most Two Distinct Characters",
    "href": "problems/leetcode_0159_longest_two_distinct/index.html",
    "difficulty": "Srednje",
    "scene": "prozor_tabela",
    "tab": "3. Prozor sa tabelom",
    "why": "Skup više nije dovoljan. Da bi se znalo kad je znak potpuno izašao, mora da se broji koliko ga puta ima u prozoru."
   },
   {
    "page": 76,
    "kind": "Zadatak",
    "title": "76. Minimum Window Substring",
    "href": "problems/leetcode_0076_minimum_window/index.html",
    "difficulty": "Teško",
    "scene": "prozor",
    "tab": "3. Klizni prozor",
    "why": "Sve dosadašnje zajedno: brojači, promenljiva širina i najkraći deo. Novo je što jedan broj, ukupan manjak, zamenjuje proveru cele tabele u svakom koraku."
   },
   {
    "page": "concepts/monotoni-red",
    "kind": "Pojam",
    "title": "Monotonic queue",
    "href": "concepts/monotoni-red.html",
    "why": "Zbir i brojači se lako isprave kad broj izađe iz prozora. Najveći broj ne može, pa treba zapamtiti ko je sledeći."
   },
   {
    "page": 239,
    "kind": "Zadatak",
    "title": "239. Sliding Window Maximum",
    "href": "problems/leetcode_0239_sliding_window_maximum/index.html",
    "difficulty": "Teško",
    "scene": "monotoni",
    "tab": "3. Monotoni red",
    "why": "Završna stanica. Odbacuju se i brojevi unutar prozora, čim je jasno da nikad neće biti odgovor. Izabrano rešenje na stranici je drugo, blokovi dužine k; uporedi ih u tabu „Uporedo“."
   }
  ]
 },
 {
  "id": "binary_search",
  "group": "Algorithms and data structures",
  "title": "Binary search",
  "serbian": "Binarna pretraga",
  "summary": "Od traženja broja u uređenom nizu do pretrage tamo gde uređenog niza nema.",
  "intro": "Binarnoj pretrazi ne treba uređen niz. Treba joj pitanje posle kog polovina mogućnosti sigurno otpada. Na početku je to pitanje „da li je broj manji“, a svaka sledeća stanica ga menja.",
  "steps": [
   {
    "page": "concepts/binarna-pretraga",
    "kind": "Pojam",
    "title": "Binary search",
    "href": "concepts/binarna-pretraga.html",
    "why": "Ideja, osnovni oblik i traženje granice. Odeljak „Pretraga po odgovoru“ ti sada ne mora biti jasan; vratićeš mu se kod korena."
   },
   {
    "page": "algorithms/binary_search",
    "kind": "Algoritam",
    "title": "Binary search",
    "href": "algorithms/binary_search/index.html",
    "scene": "binarna",
    "tab": "2. Polovljenjem",
    "why": "Ista ideja korak po korak: opseg [lo, hi) i zašto se baš tako pomeraju njegove granice. Najviše grešaka nastaje upravo tu."
   },
   {
    "page": 35,
    "kind": "Zadatak",
    "title": "35. Search Insert Position",
    "href": "problems/leetcode_0035_search_insert/index.html",
    "difficulty": "Lako",
    "scene": "tri_ishoda",
    "tab": "2. Tri ishoda",
    "why": "Prvi zadatak. Kad broja nema, pretraga ipak nešto zna: mesto na kom bi stajao."
   },
   {
    "page": "concepts/partition-point",
    "kind": "Pojam",
    "title": "partition_point",
    "href": "concepts/partition-point.html",
    "why": "Korak od „gde je broj“ ka „gde se odgovor menja sa da na ne“. Ostatak putanje je napisan tim rečnikom, a Rust za to ima gotovu metodu."
   },
   {
    "page": 34,
    "kind": "Zadatak",
    "title": "34. Find First and Last Position of Element in Sorted Array",
    "href": "problems/leetcode_0034_first_last_position/index.html",
    "difficulty": "Srednje",
    "scene": "dve_granice",
    "tab": "3. Dve granice",
    "why": "Brojevi se ponavljaju, pa pretraga ne sme da stane na prvom pogotku. Dva pitanja daju dve granice, početak i kraj grupe."
   },
   {
    "page": 69,
    "kind": "Zadatak",
    "title": "69. Sqrt(x)",
    "href": "problems/leetcode_0069_sqrt/index.html",
    "difficulty": "Lako",
    "scene": "polovljenje",
    "tab": "2. Binarna pretraga",
    "why": "Niza više nema. Pretražuju se mogući odgovori 0, 1, 2 i dalje, uz pitanje „da li je prevelik“. Njutnova metoda je na stranici izabrana kao brža, ali je ovde bitno polovljenje."
   },
   {
    "page": 162,
    "kind": "Zadatak",
    "title": "162. Find Peak Element",
    "href": "problems/leetcode_0162_find_peak_element/index.html",
    "difficulty": "Srednje",
    "scene": "polovljenje",
    "tab": "3. Polovljenje po nagibu",
    "why": "Niz postoji, ali nije uređen. Ne zna se gde su svi vrhovi, ali nagib na sredini kaže na kojoj strani ga sigurno ima."
   },
   {
    "page": "concepts/rotiran-niz",
    "kind": "Pojam",
    "title": "Rotated array",
    "href": "concepts/rotiran-niz.html",
    "why": "Priprema za naredna tri zadatka: uređen niz sa jednim prekidom. Zapamti tri činjenice, jer se na njih oslanja sve što sledi."
   },
   {
    "page": 153,
    "kind": "Zadatak",
    "title": "153. Find Minimum in Rotated Sorted Array",
    "href": "problems/leetcode_0153_find_min_rotated/index.html",
    "difficulty": "Srednje",
    "scene": "granica",
    "tab": "4. Granica",
    "why": "Traži se samo prekid. Pitanje „da li je broj bar koliki prvi“ ima odgovor „da“ ispred prekida i „ne“ iza njega, pa je ovo opet obična granica."
   },
   {
    "page": 33,
    "kind": "Zadatak",
    "title": "33. Search in Rotated Sorted Array",
    "href": "problems/leetcode_0033_search_rotated/index.html",
    "difficulty": "Srednje",
    "scene": "sortirana_polovina",
    "tab": "3. Sortirana polovina",
    "why": "Sada se traži broj, a prekid se usput i ne nalazi. Dovoljno je znati da je bar jedna polovina uređena, jer se za nju odmah vidi da li sadrži traženi broj."
   },
   {
    "page": 81,
    "kind": "Zadatak",
    "title": "81. Search in Rotated Sorted Array II",
    "href": "problems/leetcode_0081_search_rotated_2/index.html",
    "difficulty": "Srednje",
    "scene": "sortirana_polovina",
    "tab": "2. Sortirana polovina",
    "why": "Isto rešenje, ali sa ponavljanjima. Kad su oba kraja i sredina jednaki, ne zna se gde je prekid, pa otpadaju samo krajevi. Zato je najgori slučaj O(n)."
   },
   {
    "page": 4,
    "kind": "Zadatak",
    "title": "4. Median of Two Sorted Arrays",
    "href": "problems/leetcode_0004_median/index.html",
    "difficulty": "Teško",
    "scene": "podela",
    "tab": "4. Podela na pola",
    "why": "Završna stanica. Ne traži se ni broj ni mesto u jednom nizu, nego koliko brojeva kraći niz daje levoj polovini. Ako shvatiš zašto jedno poređenje odbacuje pola podela, cela putanja je savladana."
   }
  ]
 },
 {
  "id": "stack",
  "group": "Algorithms and data structures",
  "title": "Stack",
  "serbian": "Stek",
  "summary": "Od zagrada, preko računanja izraza, do monotonog steka.",
  "intro": "Stek pamti ono što je započeto, a nije završeno. Na svakoj stanici pitaj šta je to i šta ga završava.",
  "steps": [
   {
    "page": "concepts/stek",
    "kind": "Pojam",
    "title": "Stack",
    "href": "concepts/stek.html",
    "why": "Šta je stek, zašto je u Rustu to običan Vec, i po čemu se zadatak za stek prepoznaje."
   },
   {
    "page": 20,
    "kind": "Zadatak",
    "title": "20. Valid Parentheses",
    "href": "problems/leetcode_0020_valid_parentheses/index.html",
    "difficulty": "Lako",
    "scene": "stek",
    "tab": "3. Stek",
    "why": "Najčistiji primer: na steku su otvorene zagrade, a zatvorena sme da odgovara samo poslednjoj."
   },
   {
    "page": 155,
    "kind": "Zadatak",
    "title": "155. Min Stack",
    "href": "problems/leetcode_0155_min_stack/index.html",
    "difficulty": "Srednje",
    "scene": "par",
    "tab": "3. Par sa minimumom",
    "why": "Uz svaku vrednost stoji i najmanja do nje. Radi zato što se ono ispod vrha ne menja dok vrh ne ode."
   },
   {
    "page": 71,
    "kind": "Zadatak",
    "title": "71. Simplify Path",
    "href": "problems/leetcode_0071_simplify_path/index.html",
    "difficulty": "Srednje",
    "scene": "stek",
    "tab": "2. Stek",
    "why": "Stek kao trenutno mesto: ulazak u folder dodaje ime, a dve tačke ga skidaju."
   },
   {
    "page": 232,
    "kind": "Zadatak",
    "title": "232. Implement Queue using Stacks",
    "href": "problems/leetcode_0232_implement_queue_using_stacks/index.html",
    "difficulty": "Lako",
    "scene": "lenjo",
    "tab": "3. Lenjo presipanje",
    "why": "Dva steka zajedno daju red. Presipa se samo kad mora, pa je cena po naredbi u proseku stalna."
   },
   {
    "page": 150,
    "kind": "Zadatak",
    "title": "150. Evaluate Reverse Polish Notation",
    "href": "problems/leetcode_0150_evaluate_rpn/index.html",
    "difficulty": "Srednje",
    "scene": "stek",
    "tab": "1. Stek",
    "why": "Računanje počinje ovde, jer je zapis već složen za stek: operator uzima dva broja sa vrha."
   },
   {
    "page": 227,
    "kind": "Zadatak",
    "title": "227. Basic Calculator II",
    "href": "problems/leetcode_0227_basic_calculator_2/index.html",
    "difficulty": "Srednje",
    "scene": "dva_steka",
    "tab": "2. Dva steka",
    "why": "Običan zapis izraza. Operator mora da čeka dok se ne vidi da li je sledeći jači, pa i on ide na stek."
   },
   {
    "page": 224,
    "kind": "Zadatak",
    "title": "224. Basic Calculator",
    "href": "problems/leetcode_0224_basic_calculator/index.html",
    "difficulty": "Teško",
    "scene": "zbirovi",
    "tab": "3. Stek zbirova",
    "why": "Dolaze zagrade. Na stek se odlaže ceo započet račun, zbir i znak, a unutrašnji kreće od nule."
   },
   {
    "page": "concepts/monotoni-stek",
    "kind": "Pojam",
    "title": "Monotonic stack",
    "href": "concepts/monotoni-stek.html",
    "why": "Novo pravilo: na steku ostaju samo vrednosti po redu. Ko skine element, taj je za njega prvi veći ili prvi manji."
   },
   {
    "page": 42,
    "kind": "Zadatak",
    "title": "42. Trapping Rain Water",
    "href": "problems/leetcode_0042_trapping_rain_water/index.html",
    "difficulty": "Teško",
    "scene": "stek",
    "tab": "3. Monotoni stek",
    "why": "Voda se deli na vodoravne slojeve. Kad stigne viši stub, udubina ispod njega je zatvorena i može da se izračuna. Izabrano rešenje je bez steka, ali se ideja ovde najbolje vidi."
   },
   {
    "page": 84,
    "kind": "Zadatak",
    "title": "84. Largest Rectangle in Histogram",
    "href": "problems/leetcode_0084_largest_rectangle/index.html",
    "difficulty": "Teško",
    "scene": "stek",
    "tab": "4. Stek u jednom prolazu",
    "why": "Obrnut uslov: skida se kad stigne niži stub. U tom trenutku su poznate i leva i desna granica pravougaonika."
   },
   {
    "page": 85,
    "kind": "Zadatak",
    "title": "85. Maximal Rectangle",
    "href": "problems/leetcode_0085_maximal_rectangle/index.html",
    "difficulty": "Teško",
    "scene": "histogrami",
    "tab": "4. Histogram po redu",
    "why": "Završna stanica: svaki red tabele je jedan histogram, pa se prethodni zadatak reši po jednom za svaki red."
   }
  ]
 },
 {
  "id": "linked_list",
  "group": "Algorithms and data structures",
  "title": "Linked list",
  "serbian": "Povezana lista",
  "summary": "Od premeštanja jednog čvora do sortiranja cele liste bez niza.",
  "intro": "U listi se do čvora stiže samo redom, a briše se i umeće promenom jedne veze. Na svakoj stanici se pitaj isto: ko posle ovog koraka drži ostatak liste?",
  "steps": [
   {
    "page": "concepts/povezana-lista",
    "kind": "Pojam",
    "title": "Linked list",
    "href": "concepts/povezana-lista.html",
    "why": "Kako lista izgleda u Rustu i tri osnovna načina da se kroz nju prođe. Bez toga je svaki sledeći kod teško čitati."
   },
   {
    "page": "concepts/cuvar-na-pocetku-liste",
    "kind": "Pojam",
    "title": "Dummy head node",
    "href": "concepts/cuvar-na-pocetku-liste.html",
    "why": "Prvi čvor je poseban slučaj, jer ispred njega nema nikoga. Ovde vidiš kako se taj slučaj uklanja, i kada u Rustu postoji kraći način."
   },
   {
    "page": 21,
    "kind": "Zadatak",
    "title": "21. Merge Two Sorted Lists",
    "href": "problems/leetcode_0021_merge_two_lists/index.html",
    "difficulty": "Lako",
    "scene": "cvor_po_cvor",
    "tab": "3. Čvor po čvor",
    "why": "Prvo građenje: čvorovi se skidaju sa dve liste i dodaju na kraj treće. Zapamti spajanje, vraća se na poslednjoj stanici."
   },
   {
    "page": 19,
    "kind": "Zadatak",
    "title": "19. Remove Nth Node From End of List",
    "href": "problems/leetcode_0019_remove_nth/index.html",
    "difficulty": "Srednje",
    "scene": "dva_prolaza",
    "tab": "4. Dva prolaza",
    "why": "Prvo brisanje. Teško je samo to što se ne zna gde je kraj; kad se čvorovi izbroje, ostaje promena jedne veze."
   },
   {
    "page": "concepts/obrtanje-povezane-liste",
    "kind": "Pojam",
    "title": "Reversing a linked list",
    "href": "concepts/obrtanje-povezane-liste.html",
    "why": "Najčešći potez nad listom. Redosled je bitan: prvo se sačuva ostatak, pa se tek onda okrene veza."
   },
   {
    "page": 206,
    "kind": "Zadatak",
    "title": "206. Reverse Linked List",
    "href": "problems/leetcode_0206_reverse_linked_list/index.html",
    "difficulty": "Lako",
    "scene": "petlja",
    "tab": "3. Petlja",
    "why": "Isto to kao zadatak, u najčistijem obliku: skini prvi i stavi ga ispred već skinutih."
   },
   {
    "page": 92,
    "kind": "Zadatak",
    "title": "92. Reverse Linked List II",
    "href": "problems/leetcode_0092_reverse_list_2/index.html",
    "difficulty": "Srednje",
    "scene": "isecanje",
    "tab": "4. Iseci i vrati",
    "why": "Obrće se samo deo u sredini. Obrtanje je isto, a novo je isecanje tog dela i vraćanje na isto mesto."
   },
   {
    "page": "concepts/spori-i-brzi-pokazivac",
    "kind": "Pojam",
    "title": "Slow and fast pointers",
    "href": "concepts/spori-i-brzi-pokazivac.html",
    "why": "Druga važna ideja: dva pokazivača kroz istu listu. Razlika među njima otkriva ono što jedan ne vidi."
   },
   {
    "page": 141,
    "kind": "Zadatak",
    "title": "141. Linked List Cycle",
    "href": "problems/leetcode_0141_linked_list_cycle/index.html",
    "difficulty": "Lako",
    "scene": "flojd",
    "tab": "3. Spori i brzi",
    "why": "Najkraća primena: ako krug postoji, brzi kad-tad sustigne sporog."
   },
   {
    "page": 142,
    "kind": "Zadatak",
    "title": "142. Linked List Cycle II",
    "href": "problems/leetcode_0142_linked_list_cycle_2/index.html",
    "difficulty": "Srednje",
    "scene": "flojd",
    "tab": "3. Spori i brzi",
    "why": "Susret samo kaže da krug postoji. Sada iz mesta susreta treba naći gde krug počinje, i dokaz je važniji od koda."
   },
   {
    "page": 143,
    "kind": "Zadatak",
    "title": "143. Reorder List",
    "href": "problems/leetcode_0143_reorder_list/index.html",
    "difficulty": "Srednje",
    "scene": "preplitanje",
    "tab": "3. Preseci, obrni, isprepleti",
    "why": "Tri dela zaredom: preseci na pola, obrni drugu polovinu kao u 206, pa ih isprepleti."
   },
   {
    "page": 148,
    "kind": "Zadatak",
    "title": "148. Sort List",
    "href": "problems/leetcode_0148_sort_list/index.html",
    "difficulty": "Srednje",
    "scene": "odozgo",
    "tab": "2. Odozgo",
    "why": "Završna stanica. Lista se deli dok ne ostane po jedan čvor, a zatim se delovi spajaju postupkom sa treće stanice. Izabrano rešenje na stranici spaja isto, ali bez rekurzije."
   }
  ]
 },
 {
  "id": "binary_tree",
  "group": "Algorithms and data structures",
  "title": "Binary tree",
  "serbian": "Binarno stablo",
  "summary": "Obilasci, podaci koji putuju niz stablo i uz njega, pa stablo pretrage.",
  "intro": "Za skoro svaki zadatak sa stablom odgovori na jedno pitanje: da li podatak ide od roditelja ka deci ili od dece ka roditelju? Kad to znaš, kod je kratak.",
  "steps": [
   {
    "page": "concepts/binarno-stablo",
    "kind": "Pojam",
    "title": "Binary tree",
    "href": "concepts/binarno-stablo.html",
    "why": "Šta je stablo, kako je zapisano u Rustu i zašto visina odlučuje o ceni."
   },
   {
    "page": 104,
    "kind": "Zadatak",
    "title": "104. Maximum Depth of Binary Tree",
    "href": "problems/leetcode_0104_max_depth/index.html",
    "difficulty": "Lako",
    "scene": "rekurzija",
    "tab": "4. Rekurzija",
    "why": "Najkraća rekurzija nad stablom: visina čvora se dobija iz visina njegove dece. Isti oblik se vraća do kraja putanje."
   },
   {
    "page": "concepts/obilazak-stabla",
    "kind": "Pojam",
    "title": "Tree traversal",
    "href": "concepts/obilazak-stabla.html",
    "why": "Četiri redosleda kojima se čvorovi posećuju i kada koji treba."
   },
   {
    "page": 94,
    "kind": "Zadatak",
    "title": "94. Binary Tree Inorder Traversal",
    "href": "problems/leetcode_0094_inorder_traversal/index.html",
    "difficulty": "Lako",
    "scene": "rekurzija",
    "tab": "1. Rekurzija",
    "why": "Redosled levo, čvor, desno. Pogledaj i tab sa stekom, da vidiš šta rekurzija pamti umesto tebe."
   },
   {
    "page": 102,
    "kind": "Zadatak",
    "title": "102. Binary Tree Level Order Traversal",
    "href": "problems/leetcode_0102_level_order/index.html",
    "difficulty": "Srednje",
    "scene": "red",
    "tab": "4. Red",
    "why": "Četvrti redosled, nivo po nivo. Rekurzija ovde nije prirodna, pa posao preuzima red."
   },
   {
    "page": 112,
    "kind": "Zadatak",
    "title": "112. Path Sum",
    "href": "problems/leetcode_0112_path_sum/index.html",
    "difficulty": "Lako",
    "scene": "rekurzija",
    "tab": "4. Rekurzija",
    "why": "Podatak putuje naniže: svako dete dobije preostali zbir, a odgovor se vidi tek na listu."
   },
   {
    "page": "concepts/od-dece-ka-roditelju",
    "kind": "Pojam",
    "title": "Bottom-up tree recursion",
    "href": "concepts/od-dece-ka-roditelju.html",
    "why": "Suprotan smer, podatak putuje naviše. Najvažnije je odlučiti šta dete treba da vrati."
   },
   {
    "page": 110,
    "kind": "Zadatak",
    "title": "110. Balanced Binary Tree",
    "href": "problems/leetcode_0110_balanced_tree/index.html",
    "difficulty": "Lako",
    "scene": "od_dece",
    "tab": "3. Od dece ka roditelju",
    "why": "Iz visine se usput dobija i provera. Prvo rešenje na stranici iste visine računa iznova, pa se vidi šta se štedi."
   },
   {
    "page": 124,
    "kind": "Zadatak",
    "title": "124. Binary Tree Maximum Path Sum",
    "href": "problems/leetcode_0124_max_path_sum/index.html",
    "difficulty": "Teško",
    "scene": "rekurzija",
    "tab": "2. Rekurzija",
    "why": "Najteži oblik istog smera: dete vraća jedno, najbolji krak naniže, a odgovor se računa iz nečeg drugog, puta preko čvora."
   },
   {
    "page": "concepts/binarno-stablo-pretrage",
    "kind": "Pojam",
    "title": "Binary search tree",
    "href": "concepts/binarno-stablo-pretrage.html",
    "why": "Stablu se dodaje poredak: levo manje, desno veće. Od sada smeš da preskočiš celu stranu."
   },
   {
    "page": 98,
    "kind": "Zadatak",
    "title": "98. Validate Binary Search Tree",
    "href": "problems/leetcode_0098_validate_bst/index.html",
    "difficulty": "Srednje",
    "scene": "granice",
    "tab": "4. Granice",
    "why": "Poredak važi za celo podstablo, a ne samo za decu. Zato granice putuju naniže, kao ostatak zbira u 112."
   },
   {
    "page": 230,
    "kind": "Zadatak",
    "title": "230. Kth Smallest Element in a BST",
    "href": "problems/leetcode_0230_kth_smallest_element_in_a_bst/index.html",
    "difficulty": "Srednje",
    "scene": "stani",
    "tab": "2. Stani kod k",
    "why": "Završna stanica spaja dve stvari: obilazak levo, čvor, desno i poredak. Zajedno daju brojeve od najmanjeg, pa se staje kod k-tog."
   }
  ]
 },
 {
  "id": "graphs",
  "group": "Algorithms and data structures",
  "title": "Graphs",
  "serbian": "Grafovi",
  "summary": "Obilasci, najkraći i najjeftiniji put, redosled zavisnosti i povezane grupe.",
  "intro": "Graf retko piše u zadatku. Na svakoj stanici prvo odredi šta je čvor, a šta veza; tek onda biraj algoritam.",
  "steps": [
   {
    "page": "concepts/graf",
    "kind": "Pojam",
    "title": "Graph",
    "href": "concepts/graf.html",
    "why": "Šta je graf, kako se čuva i zašto se pamti šta je već viđeno. Pročitaj i deo o grafu koji nigde nije zapisan."
   },
   {
    "page": "algorithms/bfs",
    "kind": "Algoritam",
    "title": "Breadth-first search",
    "href": "algorithms/bfs/index.html",
    "scene": "bfs",
    "tab": "2. U širinu (BFS)",
    "why": "Obilazak sloj po sloj. Kad sve veze vrede isto, prvi dolazak do cilja je i najkraći."
   },
   {
    "page": 200,
    "kind": "Zadatak",
    "title": "200. Number of Islands",
    "href": "problems/leetcode_0200_number_of_islands/index.html",
    "difficulty": "Srednje",
    "scene": "poplava",
    "tab": "1. Poplava",
    "why": "Prvi graf koji nije zapisan: čvor je polje mreže. Ne traži se put, nego koliko ima odvojenih delova."
   },
   {
    "page": 130,
    "kind": "Zadatak",
    "title": "130. Surrounded Regions",
    "href": "problems/leetcode_0130_surrounded_regions/index.html",
    "difficulty": "Srednje",
    "scene": "dubina",
    "tab": "2. Od ivice u dubinu",
    "why": "Isti obilazak, ali pitanje okrenuto: umesto da tražiš opkoljene, kreni od ivice i označi sve što nije opkoljeno."
   },
   {
    "page": 127,
    "kind": "Zadatak",
    "title": "127. Word Ladder",
    "href": "problems/leetcode_0127_word_ladder/index.html",
    "difficulty": "Teško",
    "scene": "zamena-slova",
    "tab": "2. Zamena slova",
    "why": "Najkraći put među rečima. Susedi se prave usput, menjanjem po jednog slova. Posle pogledaj dvosmernu pretragu, koja je izabrana."
   },
   {
    "page": "algorithms/dijkstra",
    "kind": "Algoritam",
    "title": "Dijkstra's algorithm",
    "href": "algorithms/dijkstra/index.html",
    "scene": "gomila",
    "tab": "2. Gomila",
    "why": "Veze sada imaju cenu, pa sloj po sloj više nije tačno. Uzima se uvek najjeftiniji poznat čvor, iz gomile umesto iz reda."
   },
   {
    "page": "concepts/dfs-sa-tri-boje",
    "kind": "Pojam",
    "title": "Three-color DFS",
    "href": "concepts/dfs-sa-tri-boje.html",
    "why": "Veze dobijaju smer, i pojavljuje se novo pitanje: ima li kruga? „Viđen“ više nije dovoljno, mora da se zna i da li je čvor još na putu."
   },
   {
    "page": 207,
    "kind": "Zadatak",
    "title": "207. Course Schedule",
    "href": "problems/leetcode_0207_course_schedule/index.html",
    "difficulty": "Srednje",
    "scene": "tri-boje",
    "tab": "2. Tri boje",
    "why": "Isto pitanje kao zadatak: predmeti se ne mogu položiti tačno onda kad u zavisnostima postoji krug."
   },
   {
    "page": "algorithms/dfs",
    "kind": "Algoritam",
    "title": "Depth-first search",
    "href": "algorithms/dfs/index.html",
    "scene": "rekurzivno",
    "tab": "2. Rekurzivno",
    "why": "Iz istog obilaska se dobija i redosled: čvor se zapiše tek kad je gotovo sve iza njega."
   },
   {
    "page": 210,
    "kind": "Zadatak",
    "title": "210. Course Schedule II",
    "href": "problems/leetcode_0210_course_schedule_2/index.html",
    "difficulty": "Srednje",
    "scene": "kan",
    "tab": "3. Kanov algoritam",
    "why": "Drugi put do istog redosleda, od početka: na red ide ko više nikoga ne čeka. Ako neko nikad ne dođe na red, postoji krug."
   },
   {
    "page": "data_structures/union_find",
    "kind": "Struktura",
    "title": "Union-Find",
    "href": "data_structures/union_find/index.html",
    "scene": "union-find",
    "tab": "3. Union-Find",
    "why": "Kad se grupe samo spajaju, obilazak nije potreban. Pitanje „jesu li u istoj grupi“ košta skoro ništa."
   },
   {
    "page": "algorithms/kruskal",
    "kind": "Algoritam",
    "title": "Kruskal's algorithm",
    "href": "algorithms/kruskal/index.html",
    "scene": "union-find",
    "tab": "2. Union-find",
    "why": "Završna stanica: najjeftinije povezivanje svih čvorova. Union-Find kaže da li bi nova veza zatvorila krug."
   }
  ]
 },
 {
  "id": "backtracking",
  "group": "Algorithms and data structures",
  "title": "Backtracking",
  "serbian": "Vraćanje unazad",
  "summary": "Izaberi, reši ostatak, povuci izbor: od podskupova do dama na tabli.",
  "intro": "Kostur koda je na svim stanicama isti. Menjaju se samo tri stvari: šta se bira, od čega se bira i kada se odustaje.",
  "steps": [
   {
    "page": "concepts/vracanje-unazad",
    "kind": "Pojam",
    "title": "Backtracking",
    "href": "concepts/vracanje-unazad.html",
    "why": "Kostur i stablo izbora. Nacrtaj to stablo za tri broja, jer se sve ostale stanice čitaju preko njega."
   },
   {
    "page": 78,
    "kind": "Zadatak",
    "title": "78. Subsets",
    "href": "problems/leetcode_0078_subsets/index.html",
    "difficulty": "Srednje",
    "scene": "vracanje",
    "tab": "1. Vraćanje unazad",
    "why": "Najprostije stablo: svaki čvor je već jedan odgovor. Sledeći broj se uzima samo desno od prethodnog. Izabrano rešenje na stranici je drugo, bez vraćanja."
   },
   {
    "page": 77,
    "kind": "Zadatak",
    "title": "77. Combinations",
    "href": "problems/leetcode_0077_combinations/index.html",
    "difficulty": "Srednje",
    "scene": "vracanje",
    "tab": "2. Vraćanje unazad",
    "why": "Dodaje se uslov za kraj, tačno k brojeva, i prvo odustajanje: ne počinji izbor koji nema od čega da se dovrši."
   },
   {
    "page": 39,
    "kind": "Zadatak",
    "title": "39. Combination Sum",
    "href": "problems/leetcode_0039_combination_sum/index.html",
    "difficulty": "Srednje",
    "scene": "vracanje",
    "tab": "3. Vraćanje unazad",
    "why": "Isti broj sme ponovo, pa se sledeći izbor ne pomera udesno. U kodu je to mala razlika, a menja celo stablo."
   },
   {
    "page": "concepts/preskakanje-duplikata",
    "kind": "Pojam",
    "title": "Skipping duplicates",
    "href": "concepts/preskakanje-duplikata.html",
    "why": "Kad u ulazu ima jednakih brojeva, isti odgovor nastaje više puta. Uredi ih i preskoči ponovljen izbor za isto mesto."
   },
   {
    "page": 90,
    "kind": "Zadatak",
    "title": "90. Subsets II",
    "href": "problems/leetcode_0090_subsets_2/index.html",
    "difficulty": "Srednje",
    "scene": "vracanje",
    "tab": "3. Vraćanje unazad",
    "why": "Zadatak 78 sa uređenim ulazom i tim jednim uslovom. Uporedi dva koda red po red."
   },
   {
    "page": 46,
    "kind": "Zadatak",
    "title": "46. Permutations",
    "href": "problems/leetcode_0046_permutations/index.html",
    "difficulty": "Srednje",
    "scene": "oznake",
    "tab": "2. Oznake",
    "why": "Sada je redosled bitan, pa se ne bira samo desno, nego od svih koji nisu uzeti. Zato se uz svaki broj pamti da li je zauzet."
   },
   {
    "page": 47,
    "kind": "Zadatak",
    "title": "47. Permutations II",
    "href": "problems/leetcode_0047_permutations_2/index.html",
    "difficulty": "Srednje",
    "scene": "oznake",
    "tab": "2. Preskakanje",
    "why": "Oznake i preskakanje jednakih zajedno. Pazi na uslov: jednak levi sused smeta samo ako nije uzet."
   },
   {
    "page": "concepts/odsecanje",
    "kind": "Pojam",
    "title": "Pruning",
    "href": "concepts/odsecanje.html",
    "why": "Do sada su skoro sve grane vodile do odgovora. Ovde je pitanje kako da se loša grana prepozna pre ulaska."
   },
   {
    "page": 22,
    "kind": "Zadatak",
    "title": "22. Generate Parentheses",
    "href": "problems/leetcode_0022_generate_parentheses/index.html",
    "difficulty": "Srednje",
    "scene": "vracanje",
    "tab": "4. Vraćanje unazad",
    "why": "Dva kratka pravila o broju zagrada uklone sve neispravne tekstove, pa nijedna grana ne propadne."
   },
   {
    "page": 79,
    "kind": "Zadatak",
    "title": "79. Word Search",
    "href": "problems/leetcode_0079_word_search/index.html",
    "difficulty": "Srednje",
    "scene": "oznaka",
    "tab": "2. Oznaka u tabli",
    "why": "Izbor je sada sledeće polje na tabli. Povlačenje izbora je vraćanje slova na mesto, i lako se zaboravi."
   },
   {
    "page": 51,
    "kind": "Zadatak",
    "title": "51. N-Queens",
    "href": "problems/leetcode_0051_n_queens/index.html",
    "difficulty": "Teško",
    "scene": "oznake",
    "tab": "3. Oznake",
    "why": "Završna stanica: izbor po redovima, oznake za kolone i dijagonale, i odustajanje čim u redu nema slobodnog polja."
   }
  ]
 },
 {
  "id": "dynamic_programming",
  "group": "Algorithms and data structures",
  "title": "Dynamic programming",
  "serbian": "Dinamičko programiranje",
  "summary": "Od jednog broja po koraku do tabela nad dva teksta.",
  "intro": "Na svakoj stanici prvo rečima napiši šta znači jedno polje: „najbolji zbir za prvih i kuća“. Tek onda traži iz kojih se polja računa.",
  "steps": [
   {
    "page": "concepts/dinamicko-programiranje",
    "kind": "Pojam",
    "title": "Dynamic programming",
    "href": "concepts/dinamicko-programiranje.html",
    "why": "Kako se od rekurzije stiže do tabele, u koracima. Vraćaj se na odeljak „Kako se dolazi do rešenja“ kad zapneš."
   },
   {
    "page": 70,
    "kind": "Zadatak",
    "title": "70. Climbing Stairs",
    "href": "problems/leetcode_0070_climbing_stairs/index.html",
    "difficulty": "Lako",
    "scene": "pamcenje",
    "tab": "2. Pamćenje",
    "why": "Ista pitanja se ponavljaju, pa se odgovor zapiše. Posle pogledaj i izabrano rešenje, u kom od cele tabele ostanu dva broja."
   },
   {
    "page": 198,
    "kind": "Zadatak",
    "title": "198. House Robber",
    "href": "problems/leetcode_0198_house_robber/index.html",
    "difficulty": "Srednje",
    "scene": "dva_zbira",
    "tab": "4. Dva zbira",
    "why": "Prva prava odluka: uzmi ili preskoči. Opet su dovoljna dva prethodna odgovora, ali se sada bira bolji."
   },
   {
    "page": 213,
    "kind": "Zadatak",
    "title": "213. House Robber II",
    "href": "problems/leetcode_0213_house_robber_2/index.html",
    "difficulty": "Srednje",
    "scene": "dva_reza",
    "tab": "3. Dva reza",
    "why": "Ulica postaje krug. Ne traži se novo pravilo, nego način da se nov zadatak svede na prethodni."
   },
   {
    "page": 53,
    "kind": "Zadatak",
    "title": "53. Maximum Subarray",
    "href": "problems/leetcode_0053_maximum_subarray/index.html",
    "difficulty": "Srednje",
    "scene": "kadane",
    "tab": "3. Kadane",
    "why": "Ovde je sve u izboru pitanja: ne „najbolji deo do sada“, nego „najbolji deo koji se završava baš ovde“."
   },
   {
    "page": 139,
    "kind": "Zadatak",
    "title": "139. Word Break",
    "href": "problems/leetcode_0139_word_break/index.html",
    "difficulty": "Srednje",
    "scene": "prefiksi",
    "tab": "3. DP nad prefiksima",
    "why": "Polje više ne zavisi od jednog ili dva prethodna, nego od bilo kog ranijeg početka, a odgovor je da ili ne."
   },
   {
    "page": 62,
    "kind": "Zadatak",
    "title": "62. Unique Paths",
    "href": "problems/leetcode_0062_unique_paths/index.html",
    "difficulty": "Srednje",
    "scene": "pamcenje",
    "tab": "2. Pamćenje",
    "why": "Pitanje sada ima dva broja, red i kolonu, pa je tabela prvi put prava tabela."
   },
   {
    "page": "concepts/jedan-red-tabele",
    "kind": "Pojam",
    "title": "Rolling array",
    "href": "concepts/jedan-red-tabele.html",
    "why": "Kad polje gleda samo red iznad i svoj red, cela tabela nije potrebna. Važno je znati šta je u nizu staro, a šta novo."
   },
   {
    "page": 64,
    "kind": "Zadatak",
    "title": "64. Minimum Path Sum",
    "href": "problems/leetcode_0064_minimum_path_sum/index.html",
    "difficulty": "Srednje",
    "scene": "jedan_red",
    "tab": "4. Jedan red",
    "why": "Primena toga: umesto broja puteva računa se najjeftiniji, i to u jednom redu."
   },
   {
    "page": "algorithms/knapsack",
    "kind": "Algoritam",
    "title": "Knapsack",
    "href": "algorithms/knapsack/index.html",
    "scene": "tabela",
    "tab": "2. Tabela",
    "why": "Uzmi ili preskoči iz 198, ali sa ograničenim mestom. Preostalo mesto zato postaje druga strana tabele."
   },
   {
    "page": 221,
    "kind": "Zadatak",
    "title": "221. Maximal Square",
    "href": "problems/leetcode_0221_maximal_square/index.html",
    "difficulty": "Srednje",
    "scene": "tabela",
    "tab": "2. Cela tabela",
    "why": "Prvi put trebaju tri suseda, i onaj ukoso. Razlog zašto je odgovor najmanji od njih vredi nacrtati."
   },
   {
    "page": 72,
    "kind": "Zadatak",
    "title": "72. Edit Distance",
    "href": "problems/leetcode_0072_edit_distance/index.html",
    "difficulty": "Srednje",
    "scene": "jedan_red",
    "tab": "2. Jedan red",
    "why": "Završna stanica: dva teksta, tri suseda i po jedno značenje za svakog, dodavanje, brisanje i zamena. Izabrano rešenje na stranici je brže, ali se oslanja na ovu tabelu."
   }
  ]
 },
 {
  "id": "hashing",
  "group": "Algorithms and data structures",
  "title": "Hashing",
  "serbian": "Heširanje",
  "summary": "Od traženja dopune u mapi do skupa koji sme da pogreši.",
  "intro": "Heš tabela odgovara na jedno pitanje: „da li sam ovo već video, i šta sam uz to zapisao?“ Na svakoj stanici prvo odredi šta je ključ. Zadaci se razlikuju najviše po tome.",
  "steps": [
   {
    "page": "concepts/hes-tabela",
    "kind": "Pojam",
    "title": "Hash table",
    "href": "concepts/hes-tabela.html",
    "why": "Kako se od ključa stiže pravo do mesta, i zašto uz O(1) uvek piše „u proseku“. Na kolizije se vraćaš već kod treće stanice."
   },
   {
    "page": 1,
    "kind": "Zadatak",
    "title": "1. Two Sum",
    "href": "problems/leetcode_0001_two_sum/index.html",
    "difficulty": "Lako",
    "scene": "hash_jedan_prolaz",
    "tab": "4. HashMap, jedan prolaz",
    "why": "Najčistija upotreba. Ključ je broj, a uz njega je zapisano gde stoji. Umesto drugog broja za svaki par, tabela se pita za tačno jednu vrednost: dopunu."
   },
   {
    "page": "data_structures/hash_map",
    "kind": "Struktura",
    "title": "Hash map",
    "href": "data_structures/hash_map/index.html",
    "scene": "unazad",
    "tab": "Vraćanje unazad",
    "why": "Sad kad znaš čemu služi, pogledaj šta je unutra: šta biva kad dva ključa dobiju isto mesto, i zašto je brisanje teže od upisa. Vredi pogledati i ulančavanje, prostiji oblik."
   },
   {
    "page": 49,
    "kind": "Zadatak",
    "title": "49. Group Anagrams",
    "href": "problems/leetcode_0049_group_anagrams/index.html",
    "difficulty": "Srednje",
    "scene": "broj_slova",
    "tab": "4. Broj slova",
    "why": "Ključ više nije dat u ulazu, nego ga praviš. Dve reči pripadaju istoj grupi tačno onda kad im je napravljeni ključ jednak."
   },
   {
    "page": 128,
    "kind": "Zadatak",
    "title": "128. Longest Consecutive Sequence",
    "href": "problems/leetcode_0128_longest_consecutive/index.html",
    "difficulty": "Srednje",
    "scene": "pocetci",
    "tab": "3. Skup i početci",
    "why": "Vrednosti uz ključ više nema, dovoljan je skup. Novo je pitanje „ima li prethodnika?“, zbog kog se svaki niz broji samo od početka. Izabrano rešenje na stranici je drugo, sortiranje po bajtovima, jer u merenju pobeđuje; pogledaj zašto."
   },
   {
    "page": 380,
    "kind": "Zadatak",
    "title": "380. Insert Delete GetRandom O(1)",
    "href": "problems/leetcode_0380_insert_delete_getrandom_o1/index.html",
    "difficulty": "Srednje",
    "scene": "niz_i_mapa",
    "tab": "3. Niz i mapa",
    "why": "Šta tabela ne ume: da izvuče slučajnog člana. Zato radi u paru sa nizom, i pamti gde je ko. Mnoge složenije strukture su baš ovakav spoj."
   },
   {
    "page": 187,
    "kind": "Zadatak",
    "title": "187. Repeated DNA Sequences",
    "href": "problems/leetcode_0187_repeated_dna_sequences/index.html",
    "difficulty": "Srednje",
    "scene": "hes",
    "tab": "2. Tekst kao ključ",
    "why": "Ključ je sada deo teksta, i to po jedan za svako mesto. Radi, ali se heš svaki put računa iz svih deset slova, iako se susedni prozori razlikuju samo na krajevima."
   },
   {
    "page": "algorithms/rabin_karp",
    "kind": "Algoritam",
    "title": "Rabin-Karp",
    "href": "algorithms/rabin_karp/index.html",
    "scene": "rabin_karp",
    "tab": "4. Rabin-Karp",
    "why": "Odgovor na taj višak posla: heš prozora se popravi umesto da se računa iz početka. Ovde se vidi i zašto se posle poklapanja brojeva proveravaju i sama slova."
   },
   {
    "page": "data_structures/bloom_filter",
    "kind": "Struktura",
    "title": "Bloom filter",
    "href": "data_structures/bloom_filter/index.html",
    "scene": "bloom",
    "tab": "Bloom filter",
    "why": "Završna stanica. Šta ako se ključevi uopšte ne čuvaju, nego samo nekoliko bitova po ključu? Odgovor „ne“ ostaje tačan, „da“ postaje „možda“, a memorije treba višestruko manje."
   }
  ]
 },
 {
  "id": "sorting",
  "group": "Algorithms and data structures",
  "title": "Sorting",
  "serbian": "Sortiranje",
  "summary": "Od umetanja do uređivanja bez poređenja, i šta se usput dobija osim reda.",
  "intro": "U programu ćeš skoro uvek pozvati gotov sort. Ovi postupci se uče zbog delova od kojih su napravljeni: spajanje, podela i brojanje rešavaju i zadatke u kojima se red uopšte ne traži.",
  "steps": [
   {
    "page": "algorithms/insertion_sort",
    "kind": "Algoritam",
    "title": "Insertion sort",
    "href": "algorithms/insertion_sort/index.html",
    "scene": "pomeranja",
    "tab": "2. Pomeranja",
    "why": "Polazna tačka: posla ima koliko i nereda. Zapamti pojam para u pogrešnom redu, jer se vraća dve stanice kasnije."
   },
   {
    "page": "algorithms/merge_sort",
    "kind": "Algoritam",
    "title": "Merge sort",
    "href": "algorithms/merge_sort/index.html",
    "scene": "spajanje",
    "tab": "2. Spajanje",
    "why": "Umetanje je na dugom izmešanom nizu kvadratno. Ovde se niz podeli, a dva uređena dela se spoje u jednom prolazu, pa je O(n log n) za svaki ulaz."
   },
   {
    "page": 493,
    "kind": "Zadatak",
    "title": "493. Reverse Pairs",
    "href": "problems/leetcode_0493_reverse_pairs/index.html",
    "difficulty": "Teško",
    "scene": "spajanje",
    "tab": "4. Sortiranje spajanjem",
    "why": "Isti postupak, a red je samo sredstvo: dok su dve polovine uređene, parovi između njih mogu da se prebroje bez poređenja svakog sa svakim. Pazi zašto se broji pre spajanja, a ne tokom njega."
   },
   {
    "page": 75,
    "kind": "Zadatak",
    "title": "75. Sort Colors",
    "href": "problems/leetcode_0075_sort_colors/index.html",
    "difficulty": "Srednje",
    "scene": "zastava",
    "tab": "2. Holandska zastava",
    "why": "Druga velika ideja, podela. Tri vrste brojeva razdvajaju se u jednom prolazu, u istom nizu. Prebrojavanje je ovde brže i zato je izabrano, ali ti za sledeću stanicu treba baš zastava."
   },
   {
    "page": "algorithms/quicksort",
    "kind": "Algoritam",
    "title": "Quicksort",
    "href": "algorithms/quicksort/index.html",
    "scene": "tri_dela",
    "tab": "3. Tri dela",
    "why": "Ista podela na tri dela, sada oko izabranog broja, pa ponovljena na obe strane. Pogledaj i prva dva rešenja: na njima se vidi koji ulaz pokvari koji izbor pivota."
   },
   {
    "page": "algorithms/quickselect",
    "kind": "Algoritam",
    "title": "Quickselect",
    "href": "algorithms/quickselect/index.html",
    "scene": "nasumican",
    "tab": "2. Nasumičan pivot",
    "why": "Kad se traži samo broj na jednom mestu, posle podele se nastavlja u jednoj strani, a druga se baca. Zato je u proseku O(n). Izabrano rešenje dodaje zaštitu za najgori slučaj."
   },
   {
    "page": "algorithms/heapsort",
    "kind": "Algoritam",
    "title": "Heapsort",
    "href": "algorithms/heapsort/index.html",
    "scene": "odozdo",
    "tab": "3. Gomila odozdo",
    "why": "Spajanje traži drugi niz, a quicksort ima loš najgori slučaj. Heapsort nema nijednu od te dve mane, a plaća skokovima po memoriji. Uporedi sva tri u tabeli."
   },
   {
    "page": "algorithms/counting_radix_sort",
    "kind": "Algoritam",
    "title": "Counting and radix sort",
    "href": "algorithms/counting_radix_sort/index.html",
    "scene": "najniza",
    "tab": "2. Od najniže cifre",
    "why": "Svi dosadašnji porede brojeve, i zato ne mogu ispod n log n. Ovde poređenja nema: broj sam kaže gde pripada. Radi zato što je svaki prolaz stabilan."
   },
   {
    "page": 164,
    "kind": "Zadatak",
    "title": "164. Maximum Gap",
    "href": "problems/leetcode_0164_maximum_gap/index.html",
    "difficulty": "Srednje",
    "scene": "kante",
    "tab": "4. Kante",
    "why": "Korak dalje: ne mora ni da se uredi. Brojevi se podele u kante po vrednosti, a najveći razmak ne može da bude unutar kante, pa se gledaju samo njihove ivice."
   },
   {
    "page": 179,
    "kind": "Zadatak",
    "title": "179. Largest Number",
    "href": "problems/leetcode_0179_largest_number/index.html",
    "difficulty": "Srednje",
    "scene": "tekst",
    "tab": "2. Spoj kao tekst",
    "why": "Završna stanica se vraća gotovom sortiranju, a pitanje je po čemu se poredi. Pravilo „ab ili ba“ se ovde najlakše vidi; izabrano rešenje isto pravilo pretvara u ključ koji se računa jednom."
   }
  ]
 },
 {
  "id": "range_queries",
  "group": "Algorithms and data structures",
  "title": "Prefix sums and range queries",
  "serbian": "Prefiksni zbirovi i pitanja nad opsegom",
  "summary": "Zbir dela niza: prvo kad se niz ne menja, a zatim kad se menja između pitanja.",
  "intro": "Na svakoj stanici pitaj dvoje: šta se dešava češće, izmena ili pitanje, i da li dolaze pomešano. Od toga zavisi šta se isplati pripremiti unapred.",
  "steps": [
   {
    "page": "concepts/prefiksni-zbirovi",
    "kind": "Pojam",
    "title": "Prefix sums",
    "href": "concepts/prefiksni-zbirovi.html",
    "why": "Osnova: zbir bilo kog dela je razlika dva gotova broja. Obrati pažnju na nulu na početku, jer se bez nje greši na skoro svakoj sledećoj stanici."
   },
   {
    "page": 303,
    "kind": "Zadatak",
    "title": "303. Range Sum Query - Immutable",
    "href": "problems/leetcode_0303_range_sum_query_immutable/index.html",
    "difficulty": "Lako",
    "scene": "prefiksi",
    "tab": "3. Prefiksni zbirovi",
    "why": "Ideja u najčistijem obliku. Niz se ne menja, priprema se plati jednom, a svako pitanje je jedno oduzimanje."
   },
   {
    "page": 304,
    "kind": "Zadatak",
    "title": "304. Range Sum Query 2D - Immutable",
    "href": "problems/leetcode_0304_range_sum_query_2d_immutable/index.html",
    "difficulty": "Srednje",
    "scene": "uglovi",
    "tab": "3. Zbirovi od ugla",
    "why": "Isto u tabeli. Zbirovi se pamte od gornjeg levog ugla, pa se oduzmu dva dela, a ono što je oduzeto dvaput vrati se nazad."
   },
   {
    "page": 325,
    "kind": "Zadatak",
    "title": "325. Maximum Size Subarray Sum Equals k",
    "href": "problems/leetcode_0325_maximum_size_subarray_sum_equals_k/index.html",
    "difficulty": "Srednje",
    "scene": "mapa",
    "tab": "3. Mapa prvih mesta",
    "why": "Pitanje je okrenuto: zbir je zadat, a traži se deo. Pošto je deo razlika dva zbira, dovoljno je u mapi naći gde se potreban zbir prvi put pojavio. Izabrana je ista ideja sa sopstvenom tabelom."
   },
   {
    "page": "concepts/niz-razlika",
    "kind": "Pojam",
    "title": "Difference array",
    "href": "concepts/niz-razlika.html",
    "why": "Obrnut postupak. Kad se menjaju celi opsezi, a čita tek na kraju, pamte se promene između suseda. Zbir od početka zatim vrati vrednosti."
   },
   {
    "page": 370,
    "kind": "Zadatak",
    "title": "370. Range Addition",
    "href": "problems/leetcode_0370_range_addition/index.html",
    "difficulty": "Srednje",
    "scene": "niz_razlika",
    "tab": "4. Niz razlika",
    "why": "Niz razlika kao zadatak: naredba nad opsegom postaje dva upisa, ma koliko opseg bio dug. Radi samo zato što usput niko ništa ne pita."
   },
   {
    "page": "data_structures/fenwick_tree",
    "kind": "Struktura",
    "title": "Fenwick tree",
    "href": "data_structures/fenwick_tree/index.html",
    "scene": "fenwick",
    "tab": "3. Fenwick tree",
    "why": "Izmene i pitanja sada dolaze pomešano. Gotovi zbirovi se kvare pri svakoj izmeni, a običan niz se sabira pri svakom pitanju. Fenwick tree čuva zbirove različitih dužina, pa su obe operacije O(log n)."
   },
   {
    "page": 307,
    "kind": "Zadatak",
    "title": "307. Range Sum Query - Mutable",
    "href": "problems/leetcode_0307_range_sum_query_mutable/index.html",
    "difficulty": "Srednje",
    "scene": "fenwick",
    "tab": "5. Fenwick tree",
    "why": "Isto kao zadatak, sa svih pet pristupa na jednom mestu. U poređenju vidi i kada prostiji pobeđuju: kratak niz, ili jedna od dve operacije koja je retka."
   },
   {
    "page": "data_structures/segment_tree",
    "kind": "Struktura",
    "title": "Segment tree",
    "href": "data_structures/segment_tree/index.html",
    "scene": "odlozeno",
    "tab": "3. Segment tree",
    "why": "Do sada je sve počivalo na oduzimanju, a najmanji broj se oduzimanjem ne dobija. Segment tree umesto toga sklapa odgovor od gotovih delova, i ume da izmeni ceo opseg odjednom."
   },
   {
    "page": 315,
    "kind": "Zadatak",
    "title": "315. Count of Smaller Numbers After Self",
    "href": "problems/leetcode_0315_count_of_smaller_numbers_after_self/index.html",
    "difficulty": "Teško",
    "scene": "fenwick",
    "tab": "4. Fenvikovo stablo",
    "why": "Završna stanica: opseg koji nigde ne piše. Stablo se pravi nad vrednostima, a ne nad mestima, pa „koliko je manjih desno“ postaje zbir od početka."
   }
  ]
 },
 {
  "id": "heap",
  "group": "Algorithms and data structures",
  "title": "Heap",
  "serbian": "Hip (gomila)",
  "summary": "Uvek spreman najveći ili najmanji, i šta se od toga može napraviti.",
  "intro": "Gomila zna samo jedno: ko je na vrhu. Na svakoj stanici odredi šta treba da bude na vrhu, najmanji ili najveći, i zašto se ostali ne moraju uređivati.",
  "steps": [
   {
    "page": "data_structures/binary_heap",
    "kind": "Struktura",
    "title": "Binary heap",
    "href": "data_structures/binary_heap/index.html",
    "scene": "gomila",
    "tab": "3. Gomila",
    "why": "Šta je unutra: stablo u običnom nizu, u kom roditelj nije manji od dece. Zato ubacivanje i vađenje popravljaju samo jedan put, a ne ceo niz."
   },
   {
    "page": "concepts/binaryheap",
    "kind": "Pojam",
    "title": "BinaryHeap",
    "href": "concepts/binaryheap.html",
    "why": "Gotov tip iz biblioteke, koji ćeš stvarno koristiti. Najvažnije za dalje: na vrhu je najveći, a za najmanji treba Reverse."
   },
   {
    "page": 215,
    "kind": "Zadatak",
    "title": "215. Kth Largest Element in an Array",
    "href": "problems/leetcode_0215_kth_largest_element_in_an_array/index.html",
    "difficulty": "Srednje",
    "scene": "gomila",
    "tab": "2. Gomila od k",
    "why": "Prvi obrt: za k najvećih čuva se gomila sa najmanjim na vrhu, jer je on prvi za izbacivanje. Izabrana je gotova metoda za izbor, ali za malo k gomila je u merenju brža."
   },
   {
    "page": 347,
    "kind": "Zadatak",
    "title": "347. Top K Frequent Elements",
    "href": "problems/leetcode_0347_top_k_frequent_elements/index.html",
    "difficulty": "Srednje",
    "scene": "gomila",
    "tab": "2. Gomila od k",
    "why": "Isto pravilo, ali se poredi po broju pojavljivanja, a ne po vrednosti. U gomilu ide par. Izabrano rešenje je bez gomile; pogledaj na šta ovde zapravo odlazi vreme."
   },
   {
    "page": 23,
    "kind": "Zadatak",
    "title": "23. Merge k Sorted Lists",
    "href": "problems/leetcode_0023_merge_k_lists/index.html",
    "difficulty": "Teško",
    "scene": "hip",
    "tab": "3. Hip",
    "why": "U gomili sada stoji po jedan predstavnik svake liste. Koji god izađe, na njegovo mesto dolazi sledeći iz iste liste. Spajanje u parovima je izabrano, ali hip ostaje rešenje kad liste nisu cele u memoriji."
   },
   {
    "page": 253,
    "kind": "Zadatak",
    "title": "253. Meeting Rooms II",
    "href": "problems/leetcode_0253_meeting_rooms_2/index.html",
    "difficulty": "Srednje",
    "scene": "gomila",
    "tab": "2. Gomila soba",
    "why": "Gomila kao raspored: na vrhu je soba koja se prva prazni, i samo nju treba pitati. Veličina gomile je broj zauzetih soba. Izabrana su dva uređena niza, koja istu gužvu broje drugačije."
   },
   {
    "page": 295,
    "kind": "Zadatak",
    "title": "295. Find Median from Data Stream",
    "href": "problems/leetcode_0295_find_median_from_data_stream/index.html",
    "difficulty": "Teško",
    "scene": "dva_hipa",
    "tab": "3. Dva hipa",
    "why": "Traži se sredina, a gomila vidi samo vrh. Rešenje su dve, okrenute jedna ka drugoj: vrh manje i vrh veće polovine stoje baš oko sredine."
   },
   {
    "page": "concepts/lenjo-brisanje",
    "kind": "Pojam",
    "title": "Lazy deletion",
    "href": "concepts/lenjo-brisanje.html",
    "why": "Ono što gomila ne ume: da izbaci nekog iz sredine. Zastareo zapis se zato ostavi, i baci tek kad izađe na vrh."
   },
   {
    "page": 480,
    "kind": "Zadatak",
    "title": "480. Sliding Window Median",
    "href": "problems/leetcode_0480_sliding_window_median/index.html",
    "difficulty": "Teško",
    "scene": "dva_hipa",
    "tab": "3. Dva hipa",
    "why": "Završna stanica spaja prethodne dve: dva hipa za sredinu i lenjo brisanje za brojeve koji su izašli iz prozora. Na stranici je izabrano drugo rešenje, liste po blokovima; uporedi ih u tabu „Uporedo“."
   }
  ]
 },
 {
  "id": "ownership_and_memory",
  "group": "Rust",
  "title": "Ownership and memory",
  "serbian": "Vlasništvo i memorija",
  "summary": "Ko je vlasnik vrednosti, ko samo gleda, i šta se pritom dešava na stack-u i heap-u.",
  "intro": "Na ovim stranicama prođi sve tabove redom. Poslednji program na skoro svakoj namerno ne radi, i iz njega se najviše nauči: pokušaj da pogodiš grešku pre nego što je pročitaš.",
  "steps": [
   {
    "page": "memory/moves",
    "kind": "Memorija",
    "title": "Move, clone and copy",
    "href": "memory/moves/index.html",
    "why": "Polazna tačka svega: kod let b = a prepiše se samo ono na stack-u, a vlasnik ostaje jedan."
   },
   {
    "page": "memory/drop_order",
    "kind": "Memorija",
    "title": "Drop order",
    "href": "memory/drop_order/index.html",
    "why": "Ako je vlasnik jedan, zna se i ko oslobađa memoriju. Ovde vidiš kada i kojim redom."
   },
   {
    "page": "memory/borrowing",
    "kind": "Memorija",
    "title": "Shared and exclusive borrows",
    "href": "memory/borrowing/index.html",
    "why": "Vrednost može da se koristi i bez preuzimanja. Pravilo „ili mnogo čitalaca, ili jedan koji menja“ je razlog za većinu grešaka koje slede."
   },
   {
    "page": "memory/string_slices",
    "kind": "Memorija",
    "title": "String, &str and bytes",
    "href": "memory/string_slices/index.html",
    "why": "Pogled ne mora da bude na celu vrednost. Isečak je adresa i dužina, i važi isto pravilo."
   },
   {
    "page": "memory/static_memory",
    "kind": "Memorija",
    "title": "Static memory",
    "href": "memory/static_memory/index.html",
    "why": "Odakle dolazi tekst između navodnika, ako nije ni na stack-u ni na heap-u. Dopunjuje prethodnu stanicu."
   },
   {
    "page": "memory/vec_growth",
    "kind": "Memorija",
    "title": "Vec growth and reallocation",
    "href": "memory/vec_growth/index.html",
    "why": "Zašto pravilo iz pozajmljivanja nije preterano: push može da preseli ceo niz, i stari pogled bi gledao u prazno."
   },
   {
    "page": "memory/vec_of_strings",
    "kind": "Memorija",
    "title": "Vec of Strings",
    "href": "memory/vec_of_strings/index.html",
    "why": "Vlasništvo u dva nivoa. Jedan element ne može samo da se iznese, jer bi u nizu ostala rupa."
   },
   {
    "page": "memory/for_loop",
    "kind": "Memorija",
    "title": "for loop: v, &v and &mut v",
    "href": "memory/for_loop/index.html",
    "why": "Tri prethodna načina, pogled, pogled za izmenu i preuzimanje, u najčešćem kodu koji pišeš."
   },
   {
    "page": "memory/closures",
    "kind": "Memorija",
    "title": "Closures",
    "href": "memory/closures/index.html",
    "why": "Isti izbor, ali ga ovde prevodilac pravi umesto tebe. Reč move ga menja."
   },
   {
    "page": "memory/lifetimes",
    "kind": "Memorija",
    "title": "Lifetimes",
    "href": "memory/lifetimes/index.html",
    "why": "Oznaka 'a ne produžava život vrednosti, nego samo kaže u koga rezultat gleda. Posle prethodnih stanica to je mali korak."
   },
   {
    "page": "memory/box_list",
    "kind": "Memorija",
    "title": "Box and linked nodes",
    "href": "memory/box_list/index.html",
    "why": "Vlasnik koji drži sledećeg vlasnika: tako se gradi lista, i vidi se zašto joj treba Box."
   },
   {
    "page": "memory/rc_counts",
    "kind": "Memorija",
    "title": "Rc, cycles and Weak",
    "href": "memory/rc_counts/index.html",
    "why": "Završna stanica: kad jedan vlasnik nije dovoljan. Brojač to rešava, ali donosi novu zamku, krug koji se nikad ne oslobodi."
   }
  ]
 },
 {
  "id": "borrow_checker",
  "group": "Rust",
  "title": "Borrow checker",
  "serbian": "Provera pozajmica",
  "summary": "Dokle pogled traje, šta sve zauzme, i kako se kod preuredi kad ga prevodilac odbije.",
  "intro": "Nastavak putanje Ownership and memory. Kad prevodilac odbije program, pitaj tri stvari: koji pogled još traje, gde se poslednji put koristi i šta je sve zauzeo. Prve tri stanice uče da se to pročita iz greške, sledeće tri kako se kod preuredi bez suvišne kopije, a poslednje dve zašto pravilo postoji.",
  "steps": [
   {
    "page": "memory/borrow_end",
    "kind": "Memorija",
    "title": "Where a borrow ends",
    "href": "memory/borrow_end/index.html",
    "scene": "poslednja",
    "tab": "1. Poslednja upotreba",
    "why": "Prvo pitanje kod svake greške: dokle pogled traje. Do poslednje upotrebe, a ne do kraja bloka. Pogledaj i oba programa koja ne rade, gde ga Drop ipak produži do zagrade."
   },
   {
    "page": "memory/two_phase_borrows",
    "kind": "Memorija",
    "title": "Two-phase borrows",
    "href": "memory/two_phase_borrows/index.html",
    "scene": "radi",
    "tab": "1. v.push(v.len())",
    "why": "Isto pitanje unutar jednog reda. Zašto v.push(v.len()) prolazi, iako izgleda kao izmena i čitanje u isto vreme, a sličan red ne. Tab „Prvo broj“ je popravka koja uvek radi."
   },
   {
    "page": "memory/closure_captures",
    "kind": "Memorija",
    "title": "Closures capture fields",
    "href": "memory/closure_captures/index.html",
    "scene": "polje",
    "tab": "1. Samo polje",
    "why": "Drugo pitanje: koliko je zauzeto. Zatvorenje uzme samo polje koje pominje, ali ako u telu pozove metodu, uzme celu vrednost."
   },
   {
    "page": "rust_patterns/split_borrows",
    "kind": "Rust obrazac",
    "title": "Split borrows instead of borrowing all of self",
    "href": "rust_patterns/split_borrows/index.html",
    "scene": "delovi",
    "tab": "3. Polica kao tip",
    "why": "Ista granica kod običnih metoda: poziv sa &mut self zauzme sva polja. Kad deo strukture postane svoj tip, metoda zauzme samo njega, i kopija iz prvog taba više nije potrebna."
   },
   {
    "page": "rust_patterns/take_replace",
    "kind": "Rust obrazac",
    "title": "Take and replace instead of clone",
    "href": "rust_patterns/take_replace/index.html",
    "scene": "sadrzaj",
    "tab": "3. Samo sadržaj",
    "why": "Sada iz polja iza &mut treba izneti vrednost. Rupa ne sme da ostane, pa se umesto kopije ostavi prazna zamena. Uporedi sa drugim tabom, gde se iznese prerano."
   },
   {
    "page": "rust_patterns/collect_then_apply",
    "kind": "Rust obrazac",
    "title": "Collect changes, then apply",
    "href": "rust_patterns/collect_then_apply/index.html",
    "scene": "spisak",
    "tab": "3. Spisak izmena",
    "why": "Zbirka se menja dok se kroz nju prolazi. Čitanje i izmena se razdvoje: prvo spisak, pa primena. Prvi tab je pouka za sve popravke: greška nestane, a program počne da računa pogrešno."
   },
   {
    "page": "memory/use_after_free",
    "kind": "Memorija",
    "title": "Use after free",
    "href": "memory/use_after_free/index.html",
    "scene": "citanje",
    "tab": "2. Tuđe u pogledu",
    "why": "Od čega te sve ovo čuva: stara adresa pokazuje na mesto koje je u međuvremenu dobio neko drugi. Tab „E0505“ je isti program koji Rust odbije, iz razloga sa prve stanice."
   },
   {
    "page": "memory/aliasing_rules",
    "kind": "Memorija",
    "title": "Aliasing rules",
    "href": "memory/aliasing_rules/index.html",
    "scene": "jedno",
    "tab": "1. Jedno čitanje",
    "why": "Završna stanica: pravilo ne služi samo bezbednosti. Pošto kroz &mut niko drugi ne gleda, prevodilac sme da izbaci suvišno čitanje. Tab „Prevara“ pokazuje šta se desi kad unsafe to obećanje prekrši."
   }
  ]
 },
 {
  "id": "smart_pointers",
  "group": "Rust",
  "title": "Smart pointers",
  "serbian": "Pametni pokazivači",
  "summary": "Box, Rc, Weak, Cell i RefCell: šta kad jedan vlasnik ili jedan pisac nije dovoljan.",
  "intro": "Nastavak putanje Ownership and memory. Svaki od ovih tipova popušta jedno pravilo, a zauzvrat nešto traži: brojač, proveru u radu ili pažnju zbog kruga. Na svakoj stanici odredi šta je popušteno i čime je plaćeno.",
  "steps": [
   {
    "page": "memory/box_list",
    "kind": "Memorija",
    "title": "Box and linked nodes",
    "href": "memory/box_list/index.html",
    "scene": "gradnja",
    "tab": "1. Pravljenje lanca",
    "why": "Najprostiji oblik: jedan vlasnik, a vrednost na heap-u. Pravila su ista kao i pre, samo tip koji sadrži sebe sada ima poznatu veličinu."
   },
   {
    "page": "memory/rc_counts",
    "kind": "Memorija",
    "title": "Rc, cycles and Weak",
    "href": "memory/rc_counts/index.html",
    "scene": "deljenje",
    "tab": "1. Rc",
    "why": "Više vlasnika iste vrednosti, uz brojač. Obavezno pogledaj i tab „Krug“, jer sledeća stanica počinje od njega."
   },
   {
    "page": "rust_patterns/weak_back_refs",
    "kind": "Rust obrazac",
    "title": "Weak back references",
    "href": "rust_patterns/weak_back_refs/index.html",
    "scene": "weak",
    "tab": "2. Weak nazad",
    "why": "Krug u stvarnom obliku: dete zna za roditelja. Veza nazad je slaba, ne broji se, pa zatvaranje zaista zatvori. Pogledaj i treći tab, gde veza nazad uopšte ne treba."
   },
   {
    "page": "memory/cell_types",
    "kind": "Memorija",
    "title": "Cell and OnceCell",
    "href": "memory/cell_types/index.html",
    "scene": "broj",
    "tab": "1. get i set",
    "why": "Kroz Rc se vrednost samo gleda. Cell dozvoljava izmenu kroz deljeni pogled, tako što nikad ne da pogled unutra, nego vrednost upiše ili iznese."
   },
   {
    "page": "memory/refcell_runtime",
    "kind": "Memorija",
    "title": "RefCell at runtime",
    "href": "memory/refcell_runtime/index.html",
    "scene": "izmena",
    "tab": "2. borrow_mut",
    "why": "Kad pogled unutra ipak treba, pravilo o jednom piscu se ne ukida, nego se proverava u radu. Tab „Panika“ pokazuje cenu."
   },
   {
    "page": "memory/rc_new_cyclic",
    "kind": "Memorija",
    "title": "Rc::new_cyclic",
    "href": "memory/rc_new_cyclic/index.html",
    "scene": "new_cyclic",
    "tab": "2. Rc::new_cyclic",
    "why": "Slaba veza još jednom, sada ka samom sebi. Prvi tab je upisuje naknadno i za to mu treba RefCell sa prethodne stanice; ovde je tačna od početka, pa RefCell nestaje. Vidi i tab „Prerano“."
   },
   {
    "page": "memory/rc_try_unwrap",
    "kind": "Memorija",
    "title": "Rc::try_unwrap",
    "href": "memory/rc_try_unwrap/index.html",
    "scene": "jedini",
    "tab": "1. Jedini vlasnik",
    "why": "Povratak iz deljenja: kad ostane jedan vlasnik, vrednost izađe bez kopije. Pogledaj i šta se vrati kad nije jedini."
   },
   {
    "page": "memory/rc_make_mut",
    "kind": "Memorija",
    "title": "Rc::make_mut and copy on write",
    "href": "memory/rc_make_mut/index.html",
    "scene": "dva",
    "tab": "2. Dva vlasnika",
    "why": "Izmena deljenog bez RefCell-a. Brojač odlučuje: jedan vlasnik menja na mestu, a ako ih je više, prvo se napravi kopija, pa ostali ne vide izmenu."
   },
   {
    "page": "memory/shared_strings",
    "kind": "Memorija",
    "title": "Rc<str>, Box<str> and String",
    "href": "memory/shared_strings/index.html",
    "scene": "deljeno",
    "tab": "4. Tri Rc<str>",
    "why": "Sve to na najčešćem primeru, tekstu. Rc<str> ima jedan skok do slova, a clone ne prepisuje slova. Vidi i tab „String u Rc<str>“, gde prelaz ipak kopira."
   },
   {
    "page": "rust_patterns/arena_indices",
    "kind": "Rust obrazac",
    "title": "Arena indices instead of Rc<RefCell>",
    "href": "rust_patterns/arena_indices/index.html",
    "scene": "arena",
    "tab": "2. Arena",
    "why": "Završna stanica: isti oblik sa vezama u oba smera, a bez ijednog Rc i RefCell. Čvorovi su u jednom nizu, veza je redni broj, i krug više nije opasan. Uz to je u merenju i brže."
   }
  ]
 },
 {
  "id": "memory_layout",
  "group": "Rust",
  "title": "Memory layout and speed",
  "serbian": "Raspored u memoriji i brzina",
  "summary": "Od praznog bajta u strukturi do dve niti koje usporavaju jedna drugu.",
  "intro": "Dva rešenja iste složenosti umeju da se razlikuju više puta, i obično je razlog gde podaci stoje. Prve tri stanice su o jednoj vrednosti, zatim dolaze nizovi i zbirke, a na kraju više niti.",
  "steps": [
   {
    "page": "memory/alignment",
    "kind": "Memorija",
    "title": "Alignment",
    "href": "memory/alignment/index.html",
    "scene": "gde_sme",
    "tab": "1. Gde sme da počne",
    "why": "Osnovno pravilo: ne sme svaki tip da počne na svakoj adresi. Iz njega nastaju prazni bajtovi na sledećoj stanici."
   },
   {
    "page": "memory/struct_layout",
    "kind": "Memorija",
    "title": "Struct layout and padding",
    "href": "memory/struct_layout/index.html",
    "scene": "kako_pise",
    "tab": "1. repr(C)",
    "why": "Deset bajtova podataka zauzme 24. Uporedi sa sledeća dva taba, gde drugi redosled polja, tvoj ili prevodiočev, isto spakuje u 16."
   },
   {
    "page": "memory/enum_size",
    "kind": "Memorija",
    "title": "Option and enum size",
    "href": "memory/enum_size/index.html",
    "scene": "broj",
    "tab": "1. Option<u64>",
    "why": "Ista računica za enum, gde i oznaka varijante traži mesto. Vidi i kada je oznaka besplatna, i zašto jedna velika varijanta poveća sve ostale."
   },
   {
    "page": "memory/nested_flat_vec",
    "kind": "Memorija",
    "title": "Nested and flat Vec",
    "href": "memory/nested_flat_vec/index.html",
    "scene": "jedan_blok",
    "tab": "2. Vec<T>",
    "why": "Sa jedne vrednosti na mnogo njih. Tabela kao niz nizova ima blok po redu, a kao jedan niz samo jedan, sa mestom koje se izračuna."
   },
   {
    "page": "memory/cache_lines",
    "kind": "Memorija",
    "title": "Cache lines",
    "href": "memory/cache_lines/index.html",
    "scene": "po_redovima",
    "tab": "1. Po redovima",
    "why": "Zašto je važno da podaci budu jedan do drugog: procesor ne dovlači broj, nego 64 bajta. Ista tabela po redovima i po kolonama ovde ima i izmereno vreme."
   },
   {
    "page": "memory/struct_of_arrays",
    "kind": "Memorija",
    "title": "Array of structs, struct of arrays",
    "href": "memory/struct_of_arrays/index.html",
    "scene": "kolone",
    "tab": "2. Kolone",
    "why": "Primena prethodnog: kad se čita samo jedno polje, ostala samo zauzimaju mesto u liniji. Razdvajanje po poljima to popravi, a plaća se kad treba ceo zapis."
   },
   {
    "page": "memory/linked_list_layout",
    "kind": "Memorija",
    "title": "LinkedList in memory",
    "href": "memory/linked_list_layout/index.html",
    "scene": "redom",
    "tab": "1. Blok po članu",
    "why": "Suprotna krajnost, blok za svaki član. Umetanje u sredinu je na papiru njena prednost, a u merenju gubi od Vec-a. Pogledaj i jedini slučaj u kom vredi, spajanje."
   },
   {
    "page": "memory/cache_levels",
    "kind": "Memorija",
    "title": "Cache levels",
    "href": "memory/cache_levels/index.html",
    "scene": "slucajan_krug",
    "tab": "1. Slučajan krug",
    "why": "Zašto je skakanje sa bloka na blok skupo. Isti skok košta malo dok podaci staju u najbliži keš, a mnogo više kad ne staju. Uporedi sa tabom „Redom“, gde procesor sledeću liniju dovuče unapred."
   },
   {
    "page": "memory/index_links",
    "kind": "Memorija",
    "title": "Indices instead of pointers",
    "href": "memory/index_links/index.html",
    "scene": "u32",
    "tab": "3. Mesta u32",
    "why": "Šta uraditi kad su veze ipak potrebne, kao u stablu. Čvorovi idu u jedan niz, a umesto adrese stoji redni broj od 4 bajta, pa ih u istu liniju staje više. Pogledaj u merenju i malo stablo, gde to ne pomaže."
   },
   {
    "page": "memory/hash_map_layout",
    "kind": "Memorija",
    "title": "HashMap in memory",
    "href": "memory/hash_map_layout/index.html",
    "scene": "delovi",
    "tab": "1. Delovi mape",
    "why": "Zbirka koju stalno koristiš: jedna tabela, a slova ključeva van nje. Tab „Šta se seli“ kaže šta košta kad tabela poraste."
   },
   {
    "page": "memory/small_string",
    "kind": "Memorija",
    "title": "Small string optimization",
    "href": "memory/small_string/index.html",
    "scene": "u_vrednosti",
    "tab": "2. Slova u vrednosti",
    "why": "Kako se izbegne odlazak po ta slova: kratak tekst stane u samu vrednost. Za to se plaća grananjem pri svakom čitanju, pa nije podrazumevani izbor."
   },
   {
    "page": "memory/false_sharing",
    "kind": "Memorija",
    "title": "False sharing",
    "href": "memory/false_sharing/index.html",
    "scene": "ista_linija",
    "tab": "1. Ista linija",
    "why": "Završna stanica okreće pravilo. Jednoj niti prija da su podaci blizu, a dve niti koje pišu u istu liniju usporavaju jedna drugu, iako svaka ima svoj brojač."
   }
  ]
 },
 {
  "id": "idiomatic_rust",
  "group": "Rust",
  "title": "Idiomatic Rust",
  "serbian": "Rust kako se piše",
  "summary": "Od pozajmice umesto kopije do tipova koji ne dozvoljavaju pogrešnu upotrebu.",
  "intro": "Svaka stranica poredi kod koji radi sa kodom kakav se u Rustu očekuje. Prvo pogledaj prvi tab sa rešenjem i pokušaj sam da kažeš šta mu je mana.",
  "steps": [
   {
    "page": "rust_patterns/borrow_not_clone",
    "kind": "Rust obrazac",
    "title": "Borrow instead of clone",
    "href": "rust_patterns/borrow_not_clone/index.html",
    "scene": "pozajmica",
    "tab": "2. Pozajmica",
    "why": "Prva navika: funkcija koja samo čita traži pogled. Time nestaje većina suvišnih kopija."
   },
   {
    "page": "rust_patterns/iterators",
    "kind": "Rust obrazac",
    "title": "Iterators instead of index loop",
    "href": "rust_patterns/iterators/index.html",
    "scene": "tok",
    "tab": "3. Jedan prolaz",
    "why": "Petlja koja traži sledeću vrednost, a ne mesto. Nema granice koja može pogrešno da se izračuna."
   },
   {
    "page": "rust_patterns/match_exhaustive",
    "kind": "Rust obrazac",
    "title": "Exhaustive match instead of wildcard",
    "href": "rust_patterns/match_exhaustive/index.html",
    "scene": "potpun",
    "tab": "3. Potpun match",
    "why": "Enum i match bez grane _: kad dodaš novo stanje, prevodilac ti nabroji sva mesta koja moraš da dopuniš."
   },
   {
    "page": "rust_patterns/take_replace",
    "kind": "Rust obrazac",
    "title": "Take and replace instead of clone",
    "href": "rust_patterns/take_replace/index.html",
    "scene": "sadrzaj",
    "tab": "3. Samo sadržaj",
    "why": "Kad enum sa stanjem stoji iza &mut, sadržaj ne može samo da se iznese. Umesto kopije ostavi se jeftina zamena."
   },
   {
    "page": "rust_patterns/question_mark",
    "kind": "Rust obrazac",
    "title": "Question mark instead of unwrap",
    "href": "rust_patterns/question_mark/index.html",
    "scene": "upitnik",
    "tab": "3. Upitnik",
    "why": "Greška se vraća pozivaocu, a ne obara program i ne krije se iza rezervne vrednosti."
   },
   {
    "page": "rust_patterns/error_enum",
    "kind": "Rust obrazac",
    "title": "Error enum instead of String errors",
    "href": "rust_patterns/error_enum/index.html",
    "scene": "enum",
    "tab": "3. Enum",
    "why": "Nastavak: kad pozivalac treba da reaguje različito, greška mora da bude enum, a ne tekst."
   },
   {
    "page": "rust_patterns/raii_guard",
    "kind": "Rust obrazac",
    "title": "RAII guard instead of manual cleanup",
    "href": "rust_patterns/raii_guard/index.html",
    "scene": "cuvar",
    "tab": "2. Čuvar",
    "why": "Upitnik uvodi izlaze na sredini funkcije. Zato čišćenje ne sme da stoji na njenom kraju, nego u Drop."
   },
   {
    "page": "rust_patterns/newtype",
    "kind": "Rust obrazac",
    "title": "Newtype instead of primitive",
    "href": "rust_patterns/newtype/index.html",
    "scene": "newtype",
    "tab": "2. Newtype",
    "why": "Od ove stanice tip sprečava grešku. Dva broja različitog značenja su dva tipa, pa zamena argumenata ne može da se prevede."
   },
   {
    "page": "rust_patterns/parse_dont_validate",
    "kind": "Rust obrazac",
    "title": "Parse, don't validate",
    "href": "rust_patterns/parse_dont_validate/index.html",
    "scene": "tip",
    "tab": "3. Tip Email",
    "why": "Newtype koji ne može da nastane bez provere. Ko ga dobije, ne mora ništa da proverava."
   },
   {
    "page": "rust_patterns/typestate",
    "kind": "Rust obrazac",
    "title": "Typestate instead of runtime flags",
    "href": "rust_patterns/typestate/index.html",
    "scene": "tip",
    "tab": "2. Stanje u tipu",
    "why": "Ista ideja primenjena na redosled: u pogrešnom stanju metoda ne postoji."
   },
   {
    "page": "rust_patterns/dispatch",
    "kind": "Rust obrazac",
    "title": "Enum, dyn or generics for dispatch",
    "href": "rust_patterns/dispatch/index.html",
    "scene": "enum",
    "tab": "3. Enum i match",
    "why": "Više vrsta iza istog ponašanja: enum, dyn ili generička funkcija, i kada koji."
   },
   {
    "page": "rust_patterns/deref_polymorphism",
    "kind": "Rust obrazac",
    "title": "Composition instead of Deref inheritance",
    "href": "rust_patterns/deref_polymorphism/index.html",
    "scene": "kompozicija",
    "tab": "2. Kompozicija",
    "why": "Završna stanica je zamka za one koji dolaze iz jezika sa nasleđivanjem, i kako se isto piše u Rustu."
   }
  ]
 },
 {
  "id": "error_handling",
  "group": "Rust",
  "title": "Error handling",
  "serbian": "Obrada grešaka",
  "summary": "Od pitanja „panika ili Result“ do grešaka koje se najlakše previde.",
  "intro": "Na svakoj stanici pitaj ko treba da sazna za neuspeh i šta će sa tim uraditi. Čovek koji čita poruku, program koji bira sledeći korak i onaj ko održava kod traže tri različita oblika greške.",
  "steps": [
   {
    "page": "rust_patterns/panic_or_result",
    "kind": "Rust obrazac",
    "title": "Panic or Result",
    "href": "rust_patterns/panic_or_result/index.html",
    "scene": "razdvojeno",
    "tab": "3. Svakom svoje",
    "why": "Prva odluka, pre svih ostalih: da li je neuspeh očekivan ili je program prekršio sopstveno pravilo. Ostatak putanje govori o očekivanim."
   },
   {
    "page": "rust_patterns/question_mark",
    "kind": "Rust obrazac",
    "title": "Question mark instead of unwrap",
    "href": "rust_patterns/question_mark/index.html",
    "scene": "upitnik",
    "tab": "3. Upitnik",
    "why": "Najčešći potez sa očekivanom greškom: vrati je pozivaocu. Uporedi sa prva dva taba, gde unwrap obori program, a rezervna vrednost sakrije kvar."
   },
   {
    "page": "rust_patterns/error_enum",
    "kind": "Rust obrazac",
    "title": "Error enum instead of String errors",
    "href": "rust_patterns/error_enum/index.html",
    "scene": "enum",
    "tab": "3. Enum",
    "why": "Greška je stigla do pozivaoca, a on treba da reaguje na više načina. Iz teksta mora da pogađa, a iz enuma bira varijantu."
   },
   {
    "page": "rust_patterns/from_errors",
    "kind": "Rust obrazac",
    "title": "From for errors instead of map_err",
    "href": "rust_patterns/from_errors/index.html",
    "scene": "znacenje",
    "tab": "3. Po značenju",
    "why": "Kako tuđa greška postane varijanta tvog enuma. Upitnik to radi sam preko From, ali dobar je samo tamo gde već tip greške kaže šta ona znači."
   },
   {
    "page": "memory/box_dyn_error",
    "kind": "Memorija",
    "title": "Box<dyn Error>",
    "href": "memory/box_dyn_error/index.html",
    "scene": "upitnik",
    "tab": "2. Upitnik",
    "why": "Drugi izbor, kad grešku niko ne razlikuje nego se samo ispiše: jedan tip prima sve. Ovde se vidi šta upitnik tada napravi na heap-u, a u tabu „downcast“ kako se dolazi nazad do prave greške."
   },
   {
    "page": "rust_patterns/error_context",
    "kind": "Rust obrazac",
    "title": "Error context and source chain",
    "href": "rust_patterns/error_context/index.html",
    "scene": "lanac",
    "tab": "3. Lanac kroz source",
    "why": "Greška koja prođe kroz više slojeva kaže šta je puklo, ali ne i gde. Svaki sloj doda šta je radio, a uzrok ostaje sačuvan ispod toga."
   },
   {
    "page": "rust_patterns/error_kind",
    "kind": "Rust obrazac",
    "title": "Opaque error with kind()",
    "href": "rust_patterns/error_kind/index.html",
    "scene": "vrsta",
    "tab": "3. kind()",
    "why": "Isto pitanje, ali za biblioteku koju koriste drugi. Javan enum obeća i ono što je unutra, pa zamena tipa u njemu slomi tuđ kod. Napolje zato ide samo vrsta greške, a uzrok ostaje za čitanje."
   },
   {
    "page": "rust_patterns/collect_result",
    "kind": "Rust obrazac",
    "title": "Collect into Result",
    "href": "rust_patterns/collect_result/index.html",
    "scene": "prva",
    "tab": "2. Prva greška",
    "why": "Do sada je bila jedna radnja, a sada ih je ceo spisak. Prva greška prekida sve, pa je ishod ili ceo spisak ili razlog zašto ga nema."
   },
   {
    "page": "rust_patterns/collect_errors",
    "kind": "Rust obrazac",
    "title": "Collect all errors",
    "href": "rust_patterns/collect_errors/index.html",
    "scene": "sve",
    "tab": "3. Option i spisak",
    "why": "Suprotna potreba: obrazac ispravlja čovek, i hoće sve greške odjednom. Upitnik tu ne pomaže, jer staje na prvoj."
   },
   {
    "page": "rust_patterns/return_input_on_error",
    "kind": "Rust obrazac",
    "title": "Return the input on failure",
    "href": "rust_patterns/return_input_on_error/index.html",
    "scene": "vraceno",
    "tab": "3. Vrednost u grešci",
    "why": "Funkcija je uzela vrednost, pa nije uspela. Greška može da nosi i tu vrednost nazad, da pozivalac ne bi za svaki slučaj pravio kopiju."
   },
   {
    "page": "rust_patterns/exit_code",
    "kind": "Rust obrazac",
    "title": "ExitCode instead of process::exit",
    "href": "rust_patterns/exit_code/index.html",
    "scene": "kod",
    "tab": "3. ExitCode",
    "why": "Greška je stigla do main-a, i iznad njega je samo sistem. Program vraća broj koji skripta čita, ali tek kad je sve počišćeno. Pogledaj i prvi tab, gde process::exit preskoči svaki Drop."
   },
   {
    "page": "rust_patterns/explicit_close",
    "kind": "Rust obrazac",
    "title": "Explicit close instead of Drop",
    "href": "rust_patterns/explicit_close/index.html",
    "scene": "finish",
    "tab": "3. finish(self)",
    "why": "Završna stanica: greška koja nema kome da se vrati. Drop ne može da javi da poslednji upis nije uspeo, pa završetak mora da bude običan poziv koji vraća Result."
   }
  ]
 },
 {
  "id": "traits_and_generics",
  "group": "Rust",
  "title": "Traits and generics",
  "serbian": "Traitovi i generički tipovi",
  "summary": "Šta prevodilac napravi od njih, kako se bira oblik i čemu služe u programu.",
  "intro": "Trait kaže šta tip ume, a na svakoj stanici se pita ko bira tip i kada: ti pri pisanju, prevodilac pri prevođenju, ili podaci dok program radi. Prve dve stanice su slike memorije, jer iz njih sledi većina kasnijih pravila.",
  "steps": [
   {
    "page": "memory/generics",
    "kind": "Memorija",
    "title": "Generics and monomorphization",
    "href": "memory/generics/index.html",
    "scene": "verzije",
    "tab": "1. Dve verzije",
    "why": "Od jednog zapisa sa T nastaje po jedna funkcija za svaki tip. Zato je poziv običan, bez ikakvog traženja. Pogledaj i tab „E0369“: telo sme da koristi samo ono što ograničenje obećava."
   },
   {
    "page": "memory/trait_objects",
    "kind": "Memorija",
    "title": "Box<dyn Trait>",
    "href": "memory/trait_objects/index.html",
    "scene": "razni",
    "tab": "2. Različiti u istom Vec-u",
    "why": "Drugi način: tip se zna tek u radu, pa uz adresu podatka putuje i adresa tabele metoda. Zato različiti oblici mogu u isti Vec, što sa prethodne stanice nije moguće."
   },
   {
    "page": "rust_patterns/dispatch",
    "kind": "Rust obrazac",
    "title": "Enum, dyn or generics for dispatch",
    "href": "rust_patterns/dispatch/index.html",
    "scene": "enum",
    "tab": "3. Enum i match",
    "why": "Izbor između ta dva, uz treći oblik, enum. Ovde su i merenja, u kojima generička funkcija nije uvek najbrža."
   },
   {
    "page": "rust_patterns/dyn_compatible",
    "kind": "Rust obrazac",
    "title": "Dyn-compatible trait",
    "href": "rust_patterns/dyn_compatible/index.html",
    "scene": "dva",
    "tab": "3. Dva traita",
    "why": "Ako izabereš dyn, neke metode ne mogu u tabelu, i prevodilac odbije ceo trait. Razlog već znaš sa druge stanice: u tabelu staje samo jedna adresa po metodi."
   },
   {
    "page": "rust_patterns/associated_types",
    "kind": "Rust obrazac",
    "title": "Associated types vs generic parameters",
    "href": "rust_patterns/associated_types/index.html",
    "scene": "podeljeno",
    "tab": "3. Podeljeno",
    "why": "Pisanje sopstvenog traita: koji tip bira pozivalac, a koji sledi iz toga. Prvi je parametar, drugi pridruženi tip."
   },
   {
    "page": "rust_patterns/default_methods",
    "kind": "Rust obrazac",
    "title": "Small required core, default methods",
    "href": "rust_patterns/default_methods/index.html",
    "scene": "jezgro",
    "tab": "2. Jedna obavezna",
    "why": "Koliko metoda da trait traži. Dovoljna je ona iz koje se ostale izračunaju, a njih napišeš jednom, u samom traitu. Tako odgovori ne mogu da se raziđu od tipa do tipa."
   },
   {
    "page": "rust_patterns/extension_trait",
    "kind": "Rust obrazac",
    "title": "Extension trait for foreign types",
    "href": "rust_patterns/extension_trait/index.html",
    "scene": "trait",
    "tab": "3. Extension trait",
    "why": "Trait može da doda metode i tipu koji nije tvoj. Vidi i kada to nije dovoljno: za tuđ trait na tuđem tipu treba omotač."
   },
   {
    "page": "rust_patterns/bounds_on_impl",
    "kind": "Rust obrazac",
    "title": "Bounds on impl, not on struct",
    "href": "rust_patterns/bounds_on_impl/index.html",
    "scene": "metode",
    "tab": "3. Gde treba",
    "why": "Gde se piše uslov kao K: Hash. Na strukturi ga ponavlja svaki potpis koji je pomene, a na metodi stoji samo gde se koristi. Na sledećoj stanici od takvog uslova zavisi ceo impl."
   },
   {
    "page": "rust_patterns/blanket_impl",
    "kind": "Rust obrazac",
    "title": "Blanket implementation",
    "href": "rust_patterns/blanket_impl/index.html",
    "scene": "opsti",
    "tab": "2. Opšti impl",
    "why": "Umesto za jedan tip, impl se piše za sve koji ispunjavaju uslov. Cena je što posle toga izuzetak za neki od njih više ne može da se napiše."
   },
   {
    "page": "rust_patterns/sealed_trait",
    "kind": "Rust obrazac",
    "title": "Sealed trait instead of open trait",
    "href": "rust_patterns/sealed_trait/index.html",
    "scene": "pecat",
    "tab": "2. Sealed trait",
    "why": "Do sada je trait mogao da implementira bilo ko. U javnoj biblioteci to znači da nova metoda lomi tuđ kod, pa se trait zapečati."
   },
   {
    "page": "rust_patterns/io_traits",
    "kind": "Rust obrazac",
    "title": "Read and Write instead of File",
    "href": "rust_patterns/io_traits/index.html",
    "scene": "traitovi",
    "tab": "3. BufRead i Write",
    "why": "Čemu sve to služi: funkcija traži samo da može da čita i piše, a ne fajl. Ista obrada tada radi nad diskom, a u testu nad običnim bajtovima."
   },
   {
    "page": "rust_patterns/inject_clock",
    "kind": "Rust obrazac",
    "title": "Inject the clock",
    "href": "rust_patterns/inject_clock/index.html",
    "scene": "argument",
    "tab": "2. now kao argument",
    "why": "Završna stanica, i mera: isti cilj kao malopre, ali je izabran običan argument, a ne trait. Uporedi sa tabom „Trait Clock“ i vidi kada trait ipak treba."
   }
  ]
 },
 {
  "id": "api_design",
  "group": "Rust",
  "title": "API design",
  "serbian": "Oblikovanje javnog dela koda",
  "summary": "Od polja jedne strukture do biblioteke koja sme da se menja a da tuđ kod ne pukne.",
  "intro": "Na svakoj stanici zamisli nekoga ko tvoj kod koristi a nije ga pisao. Pitaj šta može pogrešno da napiše a da se ipak prevede, i šta njemu pukne kad ti nešto promeniš. Prvo ide jedan tip, zatim potpisi metoda, a na kraju cela biblioteka.",
  "steps": [
   {
    "page": "rust_patterns/owned_struct",
    "kind": "Rust obrazac",
    "title": "Owned struct instead of a lifetime parameter",
    "href": "rust_patterns/owned_struct/index.html",
    "scene": "vlasnik",
    "tab": "3. Vlasnik",
    "why": "Prva odluka o tipu: čije su vrednosti u njemu. Pogled u polju proširi oznaku trajanja na svaki potpis koji tip pomene, pa struktura koja se čuva neka bude vlasnik."
   },
   {
    "page": "rust_patterns/private_fields",
    "kind": "Rust obrazac",
    "title": "Private fields for invariants",
    "href": "rust_patterns/private_fields/index.html",
    "scene": "cela",
    "tab": "3. Jedna metoda",
    "why": "Ko sme da menja ta polja. Pravilo koje vezuje dva polja važi samo ako u njih niko spolja ne upisuje. Pogledaj i drugi tab: ni metoda za svako polje nije dovoljno dobra."
   },
   {
    "page": "rust_patterns/enum_not_bool",
    "kind": "Rust obrazac",
    "title": "Enum instead of bool arguments",
    "href": "rust_patterns/enum_not_bool/index.html",
    "scene": "enum",
    "tab": "3. Dva enuma",
    "why": "Sa polja na argumente. Dva bool-a mogu da se zamene a da se sve prevede; enum u samom pozivu kaže na koje pitanje odgovara."
   },
   {
    "page": "rust_patterns/conversion_names",
    "kind": "Rust obrazac",
    "title": "as_, to_ and into_ conversions",
    "href": "rust_patterns/conversion_names/index.html",
    "scene": "prefiksi",
    "tab": "3. Prefiksi",
    "why": "Ime metode je takođe obećanje. Prefiksi as_, to_ i into_ kažu da li se original gleda, prepisuje ili predaje, pa niko slučajno ne kopira u petlji."
   },
   {
    "page": "rust_patterns/closure_bounds",
    "kind": "Rust obrazac",
    "title": "Least demanding closure bound",
    "href": "rust_patterns/closure_bounds/index.html",
    "scene": "upotreba",
    "tab": "3. Prema upotrebi",
    "why": "Koliko da tražiš od pozivaoca. Kad primaš zatvorenje, uslov neka bude najblaži koji telo dozvoljava. Prestrog uslov tvoji testovi ne otkriju, nego tek prvi korisnik."
   },
   {
    "page": "rust_patterns/cheap_clone_handle",
    "kind": "Rust obrazac",
    "title": "Cheap clone handle",
    "href": "rust_patterns/cheap_clone_handle/index.html",
    "scene": "rucka",
    "tab": "3. Ručka",
    "why": "Tip koji više delova programa koristi odjednom. Mesto polja je odluka: iza Arc-a je zajedničko, a pored njega svaka kopija ima svoje."
   },
   {
    "page": "rust_patterns/capability_token",
    "kind": "Rust obrazac",
    "title": "Capability token",
    "href": "rust_patterns/capability_token/index.html",
    "scene": "vezan",
    "tab": "3. Vezan dokaz",
    "why": "Najjači oblik ideje sa druge stanice: opasna metoda traži vrednost koju pravi samo provera, pa poziv bez provere ne može ni da se napiše. Ovde pogled u polju, za razliku od prve stanice, baš treba."
   },
   {
    "page": "rust_patterns/public_api",
    "kind": "Rust obrazac",
    "title": "Re-export the public API",
    "href": "rust_patterns/public_api/index.html",
    "scene": "izneto",
    "tab": "3. Privatni moduli",
    "why": "Sa tipa na celu biblioteku. Javna putanja je isto obećanje kao potpis. Moduli su zato privatni, a pub use daje spisak imena, pa fajlovi smeju da se premeštaju."
   },
   {
    "page": "rust_patterns/additive_features",
    "kind": "Rust obrazac",
    "title": "Additive features",
    "href": "rust_patterns/additive_features/index.html",
    "scene": "dodaje",
    "tab": "3. Samo dodaje",
    "why": "Završna stanica, gde se korisnici ne poznaju: Cargo spoji feature-e svih paketa u jednu kopiju biblioteke. Feature zato sme samo da doda nešto, a nikad da isključi."
   }
  ]
 },
 {
  "id": "iterators_and_closures",
  "group": "Rust",
  "title": "Iterators and closures",
  "serbian": "Iteratori i zatvorenja",
  "summary": "Od obične for petlje do sopstvenog iteratora koji funkcija vraća.",
  "intro": "Na svakoj stanici pitaj dvoje: ko je vlasnik vrednosti dok prolaz traje, i kada se posao zaista radi. Prvi deo putanje iteratore koristi, a drugi ih piše.",
  "steps": [
   {
    "page": "memory/for_loop",
    "kind": "Memorija",
    "title": "for loop: v, &v and &mut v",
    "href": "memory/for_loop/index.html",
    "scene": "gledanje",
    "tab": "1. for w in &v",
    "why": "Svaka for petlja već koristi iterator. Tri zapisa, &v, &mut v i v, daju tri vrste člana, i ista podela se vraća na svakoj sledećoj stanici. Pogledaj sva tri taba."
   },
   {
    "page": "rust_patterns/iterators",
    "kind": "Rust obrazac",
    "title": "Iterators instead of index loop",
    "href": "rust_patterns/iterators/index.html",
    "scene": "prozori",
    "tab": "2. Prozori",
    "why": "Šta se dobija kad se pita za vrednost, a ne za mesto: nema granice koja može pogrešno da se izračuna. Izabran je jedan prolaz sa pamćenjem, jer je brži, ali se na prozorima ideja lakše vidi."
   },
   {
    "page": "memory/closures",
    "kind": "Memorija",
    "title": "Closures",
    "href": "memory/closures/index.html",
    "scene": "gleda",
    "tab": "1. Gleda",
    "why": "Lanac traži da mu se preda posao, a to je closure (zatvorenje). Ono je mala struktura, pa za ono što pamti važe ista pravila o pozajmici i vlasništvu."
   },
   {
    "page": "memory/fn_traits",
    "kind": "Memorija",
    "title": "Fn, FnMut and FnOnce",
    "href": "memory/fn_traits/index.html",
    "scene": "menja",
    "tab": "2. FnMut: &mut self",
    "why": "Prethodna stanica kaže šta closure pamti, a ova šta poziv sa tim radi: gleda, menja ili potroši. Zato map i filter primaju FnMut, a Option::map samo FnOnce."
   },
   {
    "page": "memory/iterator_chains",
    "kind": "Memorija",
    "title": "Iterator chains",
    "href": "memory/iterator_chains/index.html",
    "scene": "lanac",
    "tab": "1. Lanac i next",
    "why": "Sad se delovi sklapaju: lanac je struktura koja drži izvor i closure, i ne računa ništa dok ga neko ne pita. Tab „collect“ pokazuje kada se dira heap."
   },
   {
    "page": "rust_patterns/lazy_side_effects",
    "kind": "Rust obrazac",
    "title": "No side effects in map",
    "href": "rust_patterns/lazy_side_effects/index.html",
    "scene": "racun",
    "tab": "3. Lanac računa",
    "why": "Posledica toga što lanac ne radi dok ga neko ne pita: izmena u map-u desi se onoliko puta i onim redom koliko kraj lanca zatraži. Zato lanac neka računa, a petlja neka menja."
   },
   {
    "page": "rust_patterns/option_combinators",
    "kind": "Rust obrazac",
    "title": "Option combinators instead of nested match",
    "href": "rust_patterns/option_combinators/index.html",
    "scene": "lanac",
    "tab": "2. Lanac",
    "why": "Isti stil nad jednom vrednošću koje možda nema. Koraci se ređaju, a None ih sve preskoči. Vidi i kada je upitnik bolji od lanca."
   },
   {
    "page": "rust_patterns/retain_drain",
    "kind": "Rust obrazac",
    "title": "Retain and drain instead of removing in a loop",
    "href": "rust_patterns/retain_drain/index.html",
    "scene": "retain",
    "tab": "2. retain i drain",
    "why": "Closure kao pravilo za izmenu niza na mestu: kažeš ko ostaje, a ne kojim redom se briše. Petlja sa remove preskoči suseda obrisanog člana."
   },
   {
    "page": "rust_patterns/custom_iterator",
    "kind": "Rust obrazac",
    "title": "Custom iterator instead of returning a Vec",
    "href": "rust_patterns/custom_iterator/index.html",
    "scene": "struktura",
    "tab": "2. Sopstveni tip",
    "why": "Odavde iteratore pišeš sam. Dovoljna je struktura koja pamti dokle se stiglo i metoda next. Izabran je kraći oblik, from_fn, gde isto stanje pamti closure; pogledaj ga odmah posle."
   },
   {
    "page": "rust_patterns/into_iterator",
    "kind": "Rust obrazac",
    "title": "IntoIterator for your own type",
    "href": "rust_patterns/into_iterator/index.html",
    "scene": "tri",
    "tab": "3. IntoIterator",
    "why": "Tvoja zbirka u običnoj for petlji. Tri zapisa sa prve stanice postaju tri impl bloka, i sada se vidi šta for zapravo poziva."
   },
   {
    "page": "rust_patterns/from_iterator",
    "kind": "Rust obrazac",
    "title": "FromIterator and Extend for your own type",
    "href": "rust_patterns/from_iterator/index.html",
    "scene": "collect",
    "tab": "3. FromIterator",
    "why": "Obrnut smer: prethodna stanica zbirku pretvori u iterator, a ova iterator u zbirku. Posle toga collect i extend rade i sa tvojim tipom, a pravilo zbirke ostaje na jednom mestu."
   },
   {
    "page": "rust_patterns/return_impl_trait",
    "kind": "Rust obrazac",
    "title": "impl Trait instead of Box<dyn Iterator>",
    "href": "rust_patterns/return_impl_trait/index.html",
    "scene": "impl",
    "tab": "2. impl Trait",
    "why": "Završna stanica: funkcija vraća ceo lanac, čiji tip ne može da se napiše jer sadrži closure. impl Trait to rešava bez alokacije, a Box ostaje za grane koje ne mogu da se svedu na jedan tip."
   }
  ]
 },
 {
  "id": "threads",
  "group": "Rust",
  "title": "Threads",
  "serbian": "Niti",
  "summary": "Kako vrednost pređe u drugu nit, kako je dele dve, i kako se čeka.",
  "intro": "Pravila su ista kao bez niti: jedan vlasnik, i ili mnogo čitalaca ili jedan koji menja. Novo je samo to što sada dve strane rade u isto vreme. Ako ti move ili Rc nisu poznati, prvo prođi putanju Ownership and memory.",
  "steps": [
   {
    "page": "memory/closures",
    "kind": "Memorija",
    "title": "Closures",
    "href": "memory/closures/index.html",
    "scene": "poseduje",
    "tab": "3. move",
    "why": "Nit dobija zatvorenje. Zato prvo obnovi šta zatvorenje pamti i šta menja reč move."
   },
   {
    "page": "memory/rc_counts",
    "kind": "Memorija",
    "title": "Rc, cycles and Weak",
    "href": "memory/rc_counts/index.html",
    "scene": "deljenje",
    "tab": "1. Rc",
    "why": "Zajedničko vlasništvo pomoću brojača. Kroz niti ide isti oblik, samo sa brojačem koji podnosi dve strane odjednom."
   },
   {
    "page": "memory/threads",
    "kind": "Memorija",
    "title": "Threads and Arc",
    "href": "memory/threads/index.html",
    "why": "Svaka nit ima svoj stack, a heap je zajednički. Tri načina da vrednost stigne u nit: predaja, Arc i scope."
   },
   {
    "page": "rust_patterns/interior_mutability",
    "kind": "Rust obrazac",
    "title": "Interior mutability behind a shared reference",
    "href": "rust_patterns/interior_mutability/index.html",
    "scene": "kratka",
    "tab": "3. RefCell, kratka pozajmica",
    "why": "Arc daje samo pogled, a kroz pogled se ne menja. Ovde vidiš kako se to rešava u jednoj niti, i zašto pozajmica treba da bude kratka."
   },
   {
    "page": "memory/refcell_runtime",
    "kind": "Memorija",
    "title": "RefCell at runtime",
    "href": "memory/refcell_runtime/index.html",
    "scene": "greska",
    "tab": "5. E0277",
    "why": "Šta je ispod RefCell-a: brojač pozajmica. Prvo pogledaj tab „borrow_mut“, pa ovaj, gde se vidi zašto takav brojač ne valja kad ga diraju dve niti."
   },
   {
    "page": "rust_patterns/raii_guard",
    "kind": "Rust obrazac",
    "title": "RAII guard instead of manual cleanup",
    "href": "rust_patterns/raii_guard/index.html",
    "scene": "cuvar",
    "tab": "2. Čuvar",
    "why": "Nešto što je uzeto mora da se vrati na svakom izlazu iz funkcije. Brava u sledećoj stanici radi baš tako."
   },
   {
    "page": "memory/shared_state",
    "kind": "Memorija",
    "title": "Shared state between threads",
    "href": "memory/shared_state/index.html",
    "why": "Sve zajedno: Arc kaže ko je vlasnik, a Mutex ko sme sada. Najvažniji je treći tab, gde se zajedničko dira što ređe."
   },
   {
    "page": "rust_patterns/local_then_merge",
    "kind": "Rust obrazac",
    "title": "Local results, then merge",
    "href": "rust_patterns/local_then_merge/index.html",
    "scene": "spoji",
    "tab": "3. Mapa po niti",
    "why": "Zajedničko se dira tek na kraju: svaka nit broji u svojoj mapi, a mape se spoje posle join-a, bez brave. Obavezno pogledaj i drugi tab, gde se spajaju gotovi odgovori umesto brojeva, pa rezultat bude pogrešan."
   },
   {
    "page": "rust_patterns/channels",
    "kind": "Rust obrazac",
    "title": "Channels instead of shared state",
    "href": "rust_patterns/channels/index.html",
    "scene": "kanal",
    "tab": "3. Kanal",
    "why": "Treći pristup: umesto deljenja, niti šalju rezultate. Pogledaj i tab „Brava tokom posla“, jer je to česta greška."
   },
   {
    "page": "memory/thread_functions",
    "kind": "Memorija",
    "title": "Thread functions",
    "href": "memory/thread_functions/index.html",
    "why": "Završna stanica je pregled svega iz std::thread. Ne mora odjednom; tri primera pri kraju pokazuju kako funkcije rade zajedno."
   }
  ]
 },
 {
  "id": "concurrency",
  "group": "Rust",
  "title": "Concurrency",
  "serbian": "Istovremeni rad",
  "summary": "Greške koje prevodilac ne vidi: pogrešna granica brave, krug čekanja i nit koja se ne gasi.",
  "intro": "Nastavak putanje Threads. Prevodilac spreči da dve niti istovremeno diraju isti podatak bez zaštite, ali ne zna da li je brava držana dovoljno dugo, predugo ili pogrešnim redom. Na svakoj stanici pitaj šta druga nit može da uradi između dva reda koja upravo čitaš.",
  "steps": [
   {
    "page": "rust_patterns/check_then_act",
    "kind": "Rust obrazac",
    "title": "Check and act under one lock",
    "href": "rust_patterns/check_then_act/index.html",
    "scene": "jedna",
    "tab": "3. Jedna metoda",
    "why": "Brava držana prekratko. Svaka metoda je za sebe ispravna, ali između provere i upisa neko drugi stigne da uđe. Provera i izmena zato moraju da budu jedna metoda."
   },
   {
    "page": "rust_patterns/lock_scope",
    "kind": "Rust obrazac",
    "title": "Short lock scope",
    "href": "rust_patterns/lock_scope/index.html",
    "scene": "rezervacija",
    "tab": "3. Zauzmi pa radi",
    "why": "Suprotna greška: brava držana i tokom sporog posla, pa čekaju svi. Brava treba da traje koliko i odluka. Prvi tab pokazuje kako se to desi neprimetno, jer čuvar nema ime."
   },
   {
    "page": "memory/mutex_cost",
    "kind": "Memorija",
    "title": "What a Mutex costs",
    "href": "memory/mutex_cost/index.html",
    "scene": "zauzeta",
    "tab": "3. Zauzeta brava",
    "why": "Koliko čekanje zaista košta i šta se tada dešava u bravi. Uporedi sa prvim tabom: slobodna brava je jeftina, pa je nije potrebno izbegavati po svaku cenu."
   },
   {
    "page": "rust_patterns/arc_snapshot",
    "kind": "Rust obrazac",
    "title": "Snapshot behind Arc",
    "href": "rust_patterns/arc_snapshot/index.html",
    "scene": "snimak",
    "tab": "3. Snimak",
    "why": "Kad se mnogo čita a retko menja: brava čuva samo pokazivač, i to na trenutak. Ko je uzeo snimak, do kraja posla vidi istu verziju, a izmena ga ne čeka."
   },
   {
    "page": "rust_patterns/lock_ordering",
    "kind": "Rust obrazac",
    "title": "Lock ordering",
    "href": "rust_patterns/lock_ordering/index.html",
    "scene": "red",
    "tab": "2. Uvek isti red",
    "why": "Do sada je bila jedna brava. Sa dve može da nastane krug u kome svako čeka onog drugog, zauvek. Isti red zaključavanja za sve taj krug ukida."
   },
   {
    "page": "rust_patterns/condvar",
    "kind": "Rust obrazac",
    "title": "Condvar instead of a busy loop",
    "href": "rust_patterns/condvar/index.html",
    "scene": "uslov",
    "tab": "3. wait_while",
    "why": "Čekanje koje je namerno: nit nema posla dok ga neko ne donese. Umesto da stalno pita, spava, a posle buđenja uslov proveri ponovo."
   },
   {
    "page": "memory/atomics_ordering",
    "kind": "Memorija",
    "title": "Atomics and ordering",
    "href": "memory/atomics_ordering/index.html",
    "scene": "par",
    "tab": "2. Release i Acquire",
    "why": "Zaštita bez brave. Jedan broj se menja u jednom potezu, ali šta druga nit vidi od ostalih upisa određuje Ordering. Do sada je o tome brinula brava."
   },
   {
    "page": "memory/compare_and_swap",
    "kind": "Memorija",
    "title": "Compare-and-swap and ABA",
    "href": "memory/compare_and_swap/index.html",
    "scene": "aba",
    "tab": "2. ABA",
    "why": "Zašto kod bez brave nije početni izbor: vrednost je ista kao pre, a u međuvremenu se sve promenilo. To je greška sa prve stanice, samo teža za uočavanje. Tab „Mutex“ pokazuje kako brava to reši sama."
   },
   {
    "page": "rust_patterns/cancellation",
    "kind": "Rust obrazac",
    "title": "Cooperative cancellation",
    "href": "rust_patterns/cancellation/index.html",
    "scene": "strana",
    "tab": "3. Pred svaku stranu",
    "why": "Najprostija korisna upotreba atomika: oznaka da je prekid zatražen. Nit se spolja ne može prekinuti, pa sama gleda oznaku pred svaki spor korak."
   },
   {
    "page": "rust_patterns/graceful_shutdown",
    "kind": "Rust obrazac",
    "title": "Graceful shutdown",
    "href": "rust_patterns/graceful_shutdown/index.html",
    "scene": "zatvori",
    "tab": "3. Zatvori, pa čekaj",
    "why": "Završna stanica: ceo program se gasi, a ništa ne nestane ćutke. Prvo se zatvori kanal, pa se čeka nit. Obrnut red napravi krug čekanja kao kod dve brave, a ovde brave nema nijedne."
   }
  ]
 },
 {
  "id": "reliable_messaging",
  "group": "Architecture",
  "title": "Reliable messaging",
  "serbian": "Pouzdane poruke",
  "summary": "Kako posao kroz više servisa preživi kvar, pad i ponovljenu poruku.",
  "intro": "Na svakoj stanici zamisli pad na najgorem mestu i pitaj šta je ostalo zapisano. Skoro svako rešenje jedan kvar zameni drugim, lakšim, pa sledeća stanica počinje od njega.",
  "steps": [
   {
    "page": "architecture/retry_backoff",
    "kind": "Arhitektura",
    "title": "Retry with backoff and jitter",
    "href": "architecture/retry_backoff/index.html",
    "scene": "jitter",
    "tab": "3. Slučajna pauza",
    "why": "Prvi odgovor na kvar je pokušati ponovo. Pogledaj zašto ponavljanje bez pauze obori i server koji se upravo vratio, i zašto uz rastuću pauzu treba i slučajnost."
   },
   {
    "page": "architecture/idempotency",
    "kind": "Arhitektura",
    "title": "Idempotency and retries",
    "href": "architecture/idempotency/index.html",
    "scene": "zajedno",
    "tab": "3. Ključ i naplata zajedno",
    "why": "Ko ponavlja, može isti posao da uradi dvaput, jer tišina ne kaže da li je prvi zahtev stigao. Ključ zahteva to rešava, ali samo ako se upiše zajedno sa poslom. Na ovo se oslanja sve što sledi."
   },
   {
    "page": "architecture/deadline_propagation",
    "kind": "Arhitektura",
    "title": "Deadline propagation",
    "href": "architecture/deadline_propagation/index.html",
    "scene": "putuje",
    "tab": "3. Rok koji putuje",
    "why": "Ponavljanje i čekanje troše vreme, a kupac ga ima ograničeno. Uz poziv zato putuje koliko je ostalo, pa servis ne počinje ono što ne može da stigne."
   },
   {
    "page": "architecture/circuit_breaker",
    "kind": "Arhitektura",
    "title": "Circuit breaker",
    "href": "architecture/circuit_breaker/index.html",
    "scene": "prekidac",
    "tab": "3. Circuit breaker",
    "why": "Rok ograniči jedan poziv, ali se kod dužeg kvara taj rok plaća iznova. Posle nekoliko grešaka zaredom prekidač prestane da zove, i povremeno proveri da li se servis vratio."
   },
   {
    "page": "architecture/outbox",
    "kind": "Arhitektura",
    "title": "Transactional outbox",
    "href": "architecture/outbox/index.html",
    "scene": "outbox",
    "tab": "3. Outbox",
    "why": "Do sada je neko čekao odgovor. Sada se šalje poruka, a pad između upisa i slanja može da je izgubi. Zato se upiše u istu transakciju sa izmenom. Može da stigne dvaput, i tu ti treba druga stanica."
   },
   {
    "page": "architecture/dead_letter_queue",
    "kind": "Arhitektura",
    "title": "Dead letter queue",
    "href": "architecture/dead_letter_queue/index.html",
    "scene": "odlozi",
    "tab": "3. Odloži sa razlogom",
    "why": "Poruka je stigla, ali je primalac ne može da obradi. Ponavljanje pomaže samo kod prolaznog kvara, pa se posle nekoliko pokušaja sklanja sa razlogom i ne zaustavlja ostale."
   },
   {
    "page": "architecture/two_phase_commit",
    "kind": "Arhitektura",
    "title": "Two-phase commit",
    "href": "architecture/two_phase_commit/index.html",
    "scene": "zapis",
    "tab": "3. Dve faze i zapis",
    "why": "Teže pitanje: izmena mora da uspe u obe baze ili ni u jednoj. Obe prvo obećaju, pa se odluka zapiše na jednom mestu. Cena je zaključavanje dok koordinatora nema."
   },
   {
    "page": "architecture/saga",
    "kind": "Arhitektura",
    "title": "Saga",
    "href": "architecture/saga/index.html",
    "scene": "koordinator",
    "tab": "3. Koordinator sa zapisom",
    "why": "Završna stanica, za tuđe servise koji ne umeju da obećaju. Svaki korak ima svoje poništavanje, a zapis pamti dokle se stiglo. Poništavanje se ponavlja kad zapne, pa se ovde sastaju ponavljanje, ključ i zapis."
   }
  ]
 }
];
