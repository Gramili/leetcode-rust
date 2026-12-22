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
    "page": "rust_patterns/channels",
    "kind": "Rust obrazac",
    "title": "Channels instead of shared state",
    "href": "rust_patterns/channels/index.html",
    "scene": "kanal",
    "tab": "3. Kanal",
    "why": "Drugi pristup: umesto deljenja, niti šalju rezultate. Pogledaj i tab „Brava tokom posla“, jer je to česta greška."
   },
   {
    "page": "memory/thread_functions",
    "kind": "Memorija",
    "title": "Thread functions",
    "href": "memory/thread_functions/index.html",
    "why": "Završna stanica je pregled svega iz std::thread. Ne mora odjednom; tri primera pri kraju pokazuju kako funkcije rade zajedno."
   }
  ]
 }
];
