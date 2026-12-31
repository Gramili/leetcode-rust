// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_LIST = {
 "title": "Memory",
 "lead": "Stack i heap uživo: kratki Rust programi, red po red, sa vlasnicima, pozajmicama i oslobađanjem. I oni koji se ne prevode, sa slikom zašto.",
 "store": "leetcode-memory",
 "rows": [
  {
   "title": "Aliasing rules",
   "summary": "Šta prevodilac sme da pretpostavi o &mut: dva čitanja postanu jedno, upis nestane. I šta se desi kad unsafe to obećanje prekrši.",
   "page": "aliasing_rules/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Alignment",
   "summary": "Zašto u64 ne sme da počne na bilo kojoj adresi: provera adrese, čitanje broja usred bajtova, Layout, i šta repr(align) košta.",
   "page": "alignment/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "What the allocator does",
   "summary": "Mali alokator od nule: spisak slobodnih delova, isto mesto za novog vlasnika, spajanje suseda i usitnjen prostor.",
   "page": "allocator/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Array, Vec and boxed slice",
   "summary": "Isti brojevi kao [T; N], Vec<T> i Box<[T]>: šta je na stack-u, šta na heap-u, i ko pamti dužinu.",
   "page": "array_vec_slice/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Async functions and futures",
   "summary": "Šta vrati poziv async fn, šta u toj vrednosti ostane dok se čeka, koliko ona zauzima, i zašto posle prvog poll ne sme da se pomeri.",
   "page": "async_futures/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Atomics and ordering",
   "summary": "Šta druga nit sme da vidi, i kojim redom: zastavica sa Relaxed, par Release i Acquire, i kada treba SeqCst.",
   "page": "atomics_ordering/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "BinaryHeap in memory",
   "summary": "Stablo u običnom nizu, bez ijedne adrese: deca se nalaze računom, selidba bloka ne kvari ništa, a ni uređivanje ne traži nov blok.",
   "page": "binary_heap_layout/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Pattern binding modes",
   "summary": "Isti obrazac Some((name, count)) nad vrednošću, nad & i nad &mut: kad ime preuzme tekst, kad ga samo gleda, i kad je broj kopija.",
   "page": "binding_modes/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Flags in one byte",
   "summary": "Osam bool polja prema osam bitova: koliko se mesta stvarno uštedi, kako se menja jedan bit, i šta se gubi kad pravo nema svoju adresu.",
   "page": "bit_flags/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Where a borrow ends",
   "summary": "Pogled traje do poslednje upotrebe, a ne do kraja bloka. Kad ga Drop ipak produži, i kako se kraj pomeri.",
   "page": "borrow_end/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Shared and exclusive borrows",
   "summary": "Na šta pokazuju &s i &mut s, dokle važe, i dve greške koje sprečavaju viseći pokazivač.",
   "page": "borrowing/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Box<dyn Error>",
   "summary": "Šta upitnik napravi na heap-u kad naiđe na grešku, a šta kad je nema. Kako se do prave greške dolazi nazad, zašto prolazak kroz više funkcija ne pravi nov blok, i šta traži druga nit.",
   "page": "box_dyn_error/index.html",
   "group": "Smart pointers",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Box and linked nodes",
   "summary": "Lanac čvorova na heap-u: ko koga drži, kako se skida čvor po čvor, i zašto bez Box-a tip nema veličinu.",
   "page": "box_list/index.html",
   "group": "Smart pointers",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": ""
  },
  {
   "title": "BTreeMap in memory",
   "summary": "Do jedanaest ključeva u jednom bloku, podela na dvanaestom i spajanje pri brisanju; koliko se blokova pročita pri traženju, i šta radi velika vrednost.",
   "page": "btree_map_layout/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Bump allocation",
   "summary": "Delovi se izdaju jedan za drugim iz jednog bloka, a vraćaju svi odjednom: praznine, novi krug, mesta kao brojevi i Drop koji se ne zove.",
   "page": "bump_allocation/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "CString and foreign code",
   "summary": "Tekst za jezik C: nula na kraju umesto dužine, nula u sredini kao greška, pogled CStr za obrnut smer, i adresa koja nadživi svoj tekst.",
   "page": "c_strings/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Cache levels",
   "summary": "Isti skok kroz memoriju košta različito, prema tome da li podaci staju u L1, L2, L3 ili samo u RAM: slučajan krug na slici i izmereno vreme.",
   "page": "cache_levels/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Cache lines",
   "summary": "Procesor memoriju dovlači po 64 bajta: ista tabela pročitana po redovima i po kolonama, broj čekanja na slici i izmereno vreme.",
   "page": "cache_lines/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Cell and OnceCell",
   "summary": "Izmena kroz deljeni pogled bez brojača pozajmica: Cell premešta vrednost i ne daje pogled, a OnceCell se popuni jednom pa daje pogled.",
   "page": "cell_types/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Channels in memory",
   "summary": "Šta se dešava sa vrednošću koja prođe kroz kanal: ko je kada vlasnik, gde su slova, i šta bude sa porukom koju niko ne primi.",
   "page": "channels_memory/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Closures capture fields",
   "summary": "Zatvorenje uzme samo polje koje pominje, a ne celu strukturu. Kada ipak uzme sve, i kada je nezgodno što nije.",
   "page": "closure_captures/index.html",
   "group": "Ownership",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Closures",
   "summary": "Zatvorenje je mala struktura na stack-u. Šta pamti, ko je vlasnik toga, i zašto nekad treba move.",
   "page": "closures/index.html",
   "group": "Ownership",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Collect in place",
   "summary": "Kada into_iter().map().collect() zadrži isti blok na heap-u: odlučuju veličina i poravnanje elementa, a obećano nije ništa.",
   "page": "collect_in_place/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Compare-and-swap and ABA",
   "summary": "Vrednost je ista kao pre, a u međuvremenu se sve promenilo: zamena uspe, i jedno mesto dobije dva vlasnika. Verzija uz indeks, i kada je prekratka.",
   "page": "compare_and_swap/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Constant promotion",
   "summary": "Zašto pogled na broj napisan u kodu sme da traje zauvek, a pogled na promenljivu sa istim brojem ne; šta prevodilac prenosi u program sam, a šta tek na zahtev.",
   "page": "constant_promotion/index.html",
   "group": "Static",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Counting allocator",
   "summary": "Svoj alokator ispred sistemskog koji broji svaki zahtev: šta push stvarno traži, zašto treba proslediti i realloc, i zašto brojač ide po niti.",
   "page": "counting_allocator/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Cow in memory",
   "summary": "Isti tip jednom pokazuje na tuđa slova, a jednom drži svoja: šta je na stack-u, kada nastane drugi blok, i šta rade to_mut, into_owned i clone.",
   "page": "cow_memory/index.html",
   "group": "Smart pointers",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Dangling references",
   "summary": "Zašto pogled na nešto napravljeno u funkciji ili petlji ne sme napolje, tri greške kojima prevodilac to kaže, i tri ispravna oblika umesto njih.",
   "page": "dangling_references/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Drop order",
   "summary": "Kojim redom vrednosti nestaju: na kraju bloka, preko drop, i kad ih je preuzeo Vec.",
   "page": "drop_order/index.html",
   "group": "Ownership",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Dynamically sized types",
   "summary": "[T], str i dyn Trait nemaju veličinu poznatu unapred, pa pokazivač na njih ima dva dela. Šta radi ?Sized, i kako izgleda sopstvena struktura koja se završava sa [T].",
   "page": "dynamically_sized/index.html",
   "group": "Smart pointers",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Option and enum size",
   "summary": "Gde stoji oznaka varijante: zašto je Option<u64> dvaput veći od broja, a Option<Box<T>> isti kao Box.",
   "page": "enum_size/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "What is in the executable",
   "summary": "Šta od koda, tekstova i static promenljivih stoji u izvršnom fajlu, a šta se pojavi tek u memoriji; i zašto osam miliona nula nekad ne zauzima ništa.",
   "page": "executable_sections/index.html",
   "group": "Static",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "False sharing",
   "summary": "Dve niti pišu svaka u svoj brojač, a usporavaju jedna drugu jer su brojači u istoj keš liniji: prelasci linije na slici, i izmereno vreme.",
   "page": "false_sharing/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Floats in memory",
   "summary": "Znak, izložilac i značajni deo u 32 bita: zašto 0,1 + 0,1 + 0,1 nije 0,3, kada + 1 ne promeni broj, i zašto NaN nije jednak sebi.",
   "page": "float_bits/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Fn, FnMut and FnOnce",
   "summary": "Šta poziv radi sa closure-om (zatvorenjem): gleda ga, menja ili potroši. Zašto neki closure sme da se zove samo jednom, i kad ide na heap.",
   "page": "fn_traits/index.html",
   "group": "Ownership",
   "time": "",
   "space": "",
   "solutions": 7,
   "best": ""
  },
  {
   "title": "for loop: v, &v and &mut v",
   "summary": "Tri zapisa iste petlje: jedan samo gleda niz, drugi ga menja, a treći ga potroši.",
   "page": "for_loop/index.html",
   "group": "Ownership",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Future size",
   "summary": "Šta sve uđe u vrednost koju vrati async fn: podatak i posle drop, oba poziva napravljena unapred, argument na svakom nivou i grana u koju se ne uđe.",
   "page": "future_size/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Generics and monomorphization",
   "summary": "Od jednog zapisa sa T prevodilac pravi po jednu verziju za svaki tip: drugi okvir, drugi raspored i običan poziv, bez tabele.",
   "page": "generics/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "HashMap in memory",
   "summary": "Gde stoje delovi mape: zapis na stack-u, jedna tabela na heap-u i slova ključeva van nje, i šta se od toga seli kad tabela poraste.",
   "page": "hash_map_layout/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Indices instead of pointers",
   "summary": "Stablo čije su veze adrese, mesta usize i mesta u32: koliko čvor zauzima, koliko čvorova staje u keš liniju, i izmereno šta donosi manji čvor a šta jedan blok.",
   "page": "index_links/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Numbers in bytes",
   "summary": "Kako bajt zapiše negativan broj, zašto u8 i i8 dele isto sabiranje, kojim redom stoje bajtovi, i šta as odbaci ili doda.",
   "page": "integer_bytes/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Iterator chains",
   "summary": "Lanac map i filter je struktura na stack-u koja ne računa ništa dok je neko ne pita. Heap dira tek collect.",
   "page": "iterator_chains/index.html",
   "group": "Stack",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Large arrays and the stack",
   "summary": "Zašto Box::new([0; N]) ume da sruši program iako je cilj heap, i kako se veliki niz napravi tako da stack ostane prazan.",
   "page": "large_arrays/index.html",
   "group": "Stack",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Lifetimes",
   "summary": "Šta znači 'a u potpisu, i zašto pogled ne sme da nadživi vlasnika. Uz crtež stoji i traka trajanja.",
   "page": "lifetimes/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "LinkedList in memory",
   "summary": "Po jedan blok na heap-u za svaki član: obilazak, umetanje i spajanje na slici, uporedo sa Vec-om, i izmereno kada lista ipak vredi.",
   "page": "linked_list_layout/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Memory leaks",
   "summary": "Curenje je u Rustu bezbedno, i zato moguće: mem::forget, čuvar koji ne otključa, Box::leak kad je namerno, i ManuallyDrop.",
   "page": "memory_leaks/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Move, clone and copy",
   "summary": "Šta se prepiše kod let b = a, kod clone i kod broja, i zašto premeštena vrednost više ne važi.",
   "page": "moves/index.html",
   "group": "Ownership",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Mutable sub-slices",
   "summary": "Dva &mut u isti niz ne mogu preko opsega (E0499), a preko split_at_mut, chunks_mut i get_disjoint_mut mogu: više pokazivača sa dužinom u isti blok.",
   "page": "mutable_slices/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "What a Mutex costs",
   "summary": "Šta je u Mutex<T>, šta rade lock i puštanje kad je brava slobodna, a šta kad je zauzeta, i koliko to košta prema atomskom broju: izmereno u jednoj i u više niti.",
   "page": "mutex_cost/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Nested and flat Vec",
   "summary": "Ista tabela kao Vec<Vec<T>>, jedan Vec<T> i Vec<[T; N]>: koliko je blokova na heap-u, kako se računa mesto i kako se menjaju dva reda odjednom.",
   "page": "nested_flat_vec/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "repr(packed) and repr(transparent)",
   "summary": "Zapis bez ijednog praznog bajta, i zašto na njegovo polje ne sme pogled. Uz to omotač koji je u memoriji isto što i broj u njemu, pa se ceo niz preimenuje bez kopije.",
   "page": "packed_transparent/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Panic and unwinding",
   "summary": "Šta biva sa okvirima kad nastane panika: puštaju se redom, catch_unwind ih zaustavi, izmena može da ostane na pola, a panika u drop-u prekida proces.",
   "page": "panic_unwind/index.html",
   "group": "Stack",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Partial moves",
   "summary": "Iz strukture ode jedno polje, a ostala ostanu: šta posle toga još važi, ko pušta ostatak, i zašto to ne sme kad tip ima Drop.",
   "page": "partial_moves/index.html",
   "group": "Ownership",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Peak memory",
   "summary": "Koliko je najviše zauzeto u jednom trenutku: cela datoteka prema čitanju red po red, rani drop i niz koji pri rastu postoji dvaput.",
   "page": "peak_memory/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Raw pointers",
   "summary": "Adresa bez pravila koja važe za pozajmice: ko sme da je napravi, ko da čita kroz nju, i ko oslobađa vrednost kad vlasnika nema.",
   "page": "raw_pointers/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Rc, cycles and Weak",
   "summary": "Brojač vlasnika uživo: kada pada na nulu, zašto krug nikad ne padne, i kako to rešava slaba veza.",
   "page": "rc_counts/index.html",
   "group": "Smart pointers",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Rc::make_mut and copy on write",
   "summary": "Brojač odlučuje: sa jednim vlasnikom se menja na mestu, sa dva se prvo kopira. Uz to get_mut koji odbija, slaba veza koja ostane bez vrednosti i tabela koja deli redove.",
   "page": "rc_make_mut/index.html",
   "group": "Smart pointers",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Rc::new_cyclic",
   "summary": "Vrednost koja u sebi drži slabu vezu ka sebi: zašto se mesto zauzme pre vrednosti, i kada upgrade vraća None.",
   "page": "rc_new_cyclic/index.html",
   "group": "Smart pointers",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Rc::try_unwrap",
   "summary": "Kako vrednost izađe iz deljenog vlasništva, bez kopije, kad ostane jedan vlasnik. Šta se vrati kad nije jedan, ko je poslednji uz into_inner, i kako ok() može da izgubi vrednost.",
   "page": "rc_try_unwrap/index.html",
   "group": "Smart pointers",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Reborrowing",
   "summary": "Zašto r = &mut s važi i posle poziva f(r), iako &mut nije Copy; kada kraća pozajmica ne nastane sama, i ko u kom redu sme da piše.",
   "page": "reborrowing/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Recursion and stack overflow",
   "summary": "Svaki poziv dobija svoj okvir. Kako se okviri ređaju i nestaju, i šta se desi kad za sledeći nema mesta.",
   "page": "recursion/index.html",
   "group": "Stack",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "RefCell at runtime",
   "summary": "Brojač pozajmica koji se menja dok program radi: dva čitaoca, jedan koji menja, i panika kad se pravilo prekrši.",
   "page": "refcell_runtime/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Arguments in registers",
   "summary": "Šta od argumenata, promenljivih i rezultata uopšte ne stigne do stack-a, i zbog čega ipak mora: poziv u sredini, sedmi argument, treće polje, znak &.",
   "page": "register_arguments/index.html",
   "group": "Stack",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Returning large values",
   "summary": "Gde nastane velika vrednost koju funkcija vraća: skrivena adresa kod pozivaoca, kada se 256 bajtova ipak kopira, i kad Box ima smisla.",
   "page": "return_values/index.html",
   "group": "Stack",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "RwLock and lock poisoning",
   "summary": "Više čitalaca ili jedan pisac, i šta ostane u bravi kad nit padne između dva upisa: oznaka, greška, i kako se vrednost ipak uzme nazad.",
   "page": "rwlock_poison/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Scoped threads",
   "summary": "Nit sme da gleda tuđ stack samo ako on ne nestane pre nje. Šta thread::scope broji, kada čeka, i zašto obična nit to ne sme.",
   "page": "scoped_threads/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Self-referential struct",
   "summary": "Zašto struktura ne može da čuva pogled na sopstvene podatke, ni kad su na heap-u, i šta se umesto toga koristi: opseg, vlasnik posebno ili Rc.",
   "page": "self_reference/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Shadowing",
   "summary": "Drugi let sa istim imenom ne briše prvu vrednost: ona živi do kraja bloka. Kako se to razlikuje od dodele, i dva kvara koji iz toga nastanu.",
   "page": "shadowing/index.html",
   "group": "Stack",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Shared state between threads",
   "summary": "Više niti i jedan zajednički broj: šta neka bude svoje, šta zajedničko, i ko kada čeka na bravu.",
   "page": "shared_state/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Rc<str>, Box<str> and String",
   "summary": "Isti tekst u četiri oblika: šta je na stack-u, koliko je skokova do slova, šta radi clone, i koliko košta prelaz iz String u Rc<str>.",
   "page": "shared_strings/index.html",
   "group": "Smart pointers",
   "time": "",
   "space": "",
   "solutions": 7,
   "best": ""
  },
  {
   "title": "Small string optimization",
   "summary": "Kratak tekst u samoj vrednosti, bez heap-a: sopstveni tip od 24 bajta, prelaz na heap kod šesnaestog, i zašto se slova tada sele.",
   "page": "small_string/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Function calls and stack frames",
   "summary": "Gde stoje argumenti, lokalne promenljive i rezultat; okvir nastaje pri pozivu, nestaje pri povratku, a sledeći poziv koristi isto mesto.",
   "page": "stack_frames/index.html",
   "group": "Stack",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Static memory",
   "summary": "Treći prostor, pored stack-a i heap-a: tekst između navodnika i promenljive static, koji postoje od početka do kraja programa.",
   "page": "static_memory/index.html",
   "group": "Static",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "String building",
   "summary": "Plus, format!, concat i write! na istom tekstu: koliko puta se traži memorija, i kada novi tekst ostane u starom bloku.",
   "page": "string_building/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "String, &str and bytes",
   "summary": "Isečak kao adresa i dužina, zašto š zauzima dva bajta, i šta bi bilo da se tekst isprazni ispod isečka.",
   "page": "string_slices/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": ""
  },
  {
   "title": "Struct layout and padding",
   "summary": "Gde stoji koje polje, odakle prazni bajtovi između njih, i zašto isti podaci zauzimaju 24, 16 ili 10 bajtova.",
   "page": "struct_layout/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Array of structs, struct of arrays",
   "summary": "Isti zapisi kao jedan Vec i kao Vec po polju: šta je u memoriji jedno do drugog, koliko bajtova se pređe za zbir i ko čuva zapis na okupu.",
   "page": "struct_of_arrays/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Take, replace and swap",
   "summary": "Iza &mut vrednost ne može da se iznese (E0507): mem::take ostavi praznu, mem::replace zadatu, mem::swap zameni dva mesta, a slova na heap-u ostaju gde jesu.",
   "page": "take_replace_swap/index.html",
   "group": "Ownership",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Temporaries",
   "summary": "Vrednost bez imena: gde stoji, kada nestaje, kad joj let & produži život, i šta je promenilo izdanje 2024.",
   "page": "temporaries/index.html",
   "group": "Stack",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Thread functions",
   "summary": "Svaka funkcija iz std::thread u svom tabu: šta radi, ko za to vreme čeka, i tri primera gde rade zajedno.",
   "page": "thread_functions/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 15,
   "best": ""
  },
  {
   "title": "Thread-local storage",
   "summary": "thread_local!: jedno ime, a svaka nit ima svoju vrednost, koja nastaje pri prvoj upotrebi i nestaje sa niti.",
   "page": "thread_local_storage/index.html",
   "group": "Static",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Thread stacks",
   "summary": "Svaka nit ima svoj stack i svoju granicu: ista rekurzija prođe u glavnoj niti, a u drugoj sruši program; kako se granica zadaje.",
   "page": "thread_stacks/index.html",
   "group": "Stack",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Threads and Arc",
   "summary": "Svaka nit ima svoj stack, a heap je jedan za sve. Kako vrednost pređe u drugu nit, i kako je dele dve.",
   "page": "threads/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Box<dyn Trait>",
   "summary": "Pokazivač od dva dela: adresa podatka i adresa tabele metoda. Kako se nalazi prava funkcija kad tip nije poznat.",
   "page": "trait_objects/index.html",
   "group": "Smart pointers",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Trait upcasting",
   "summary": "Od Box<dyn Device> do Box<dyn Named>: blok ostaje gde jeste, a menja se samo adresa tabele metoda. Odakle nova tabela, i zašto to ne radi za ceo Vec.",
   "page": "trait_upcasting/index.html",
   "group": "Smart pointers",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Two-phase borrows",
   "summary": "Zašto v.push(v.len()) prolazi, a isti poziv sa napisanim &mut v ne, i kada ni kratak zapis ne pomaže.",
   "page": "two_phase_borrows/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Uninitialized memory",
   "summary": "Mesto koje postoji pre vrednosti: zašto čitanje pre upisa nije „slučajan broj“, kako se niz puni redom uz MaybeUninit, i kada je Option dovoljan.",
   "page": "uninitialized_memory/index.html",
   "group": "Stack",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Unions and transmute",
   "summary": "Isti bajtovi pod drugim tipom: unija, transmute i bezbedne zamene, i zašto bajt 3 ne sme da postane bool ili enum sa tri varijante.",
   "page": "union_transmute/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Use after free",
   "summary": "Šta se vidi kroz staru adresu kad je mesto već dato nekom drugom, zašto Rust to odbija, i kako Weak odgovara na pitanje da li vrednost još postoji.",
   "page": "use_after_free/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Chars in UTF-8",
   "summary": "Isti znak kao char od četiri bajta i kao jedan do četiri bajta u tekstu: sečenje usred slova, rez na granici i Vec<char>.",
   "page": "utf8_chars/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "PhantomData and variance",
   "summary": "Kada pogled koji traje duže sme na mesto kraćeg, zašto kroz &mut T ne sme, i kako PhantomData isto pravilo da tipu sa sirovim pokazivačem.",
   "page": "variance/index.html",
   "group": "Borrowing",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "VecDeque in memory",
   "summary": "Red u jednom bloku čiji sadržaj može da bude u dva dela: as_slices, make_contiguous, i šta se premesti kad red poraste.",
   "page": "vec_deque_ring/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Vec growth and reallocation",
   "summary": "Kako push seli pun niz na veće mesto, i zašto pogled na element ne sme da to dočeka.",
   "page": "vec_growth/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": ""
  },
  {
   "title": "Vec insert and remove",
   "summary": "Ko se pomera unutar bloka kod insert, remove, swap_remove i drain, i zašto zapamćeno mesto posle brisanja pokazuje na drugi element.",
   "page": "vec_insert_remove/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Vec of Strings",
   "summary": "Heap u dva nivoa: niz drži String-ove, a svaki od njih svoja slova. Šta se desi kad se jedan iznese.",
   "page": "vec_of_strings/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Reusing a Vec",
   "summary": "clear ostavlja kapacitet, pa jedan bafer služi celoj petlji; shrink_to_fit vraća višak, a mem::take odnese blok sa rezultatom.",
   "page": "vec_reuse/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Shrinking a Vec",
   "summary": "truncate i clear skraćuju niz, a mesto ostaje; kada shrink_to_fit i shrink_to vrede, i kada ih prvi sledeći push poništi.",
   "page": "vec_shrink/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 5,
   "best": ""
  },
  {
   "title": "Virtual memory and pages",
   "summary": "Adresa nije mesto u RAM-u: stranice od 4096 bajtova, tabela koja ih prevodi, i zašto veliki with_capacity ne zauzme RAM dok se ne upiše.",
   "page": "virtual_memory/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  },
  {
   "title": "Zero-sized types",
   "summary": "Vrednosti od 0 bajtova: zašto Vec<()> i Box<()> ne traže memoriju, a Rc<()> traži, zašto je skup mapa bez vrednosti, i čemu služi PhantomData.",
   "page": "zero_sized/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 6,
   "best": ""
  },
  {
   "title": "Zeroed allocation",
   "summary": "Ko upisuje nule u vec![0; n]: program, alokator ili sistem, za koje vrednosti prečica važi, i kada se odloženi posao ipak plati. Sa merenjem.",
   "page": "zeroed_allocation/index.html",
   "group": "Heap",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": ""
  }
 ],
 "order": [
  ""
 ],
 "count": "Programi",
 "skip": [
  "time",
  "space",
  "best"
 ]
};
