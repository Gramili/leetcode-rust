// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_LIST = {
 "title": "Memory",
 "lead": "Stack i heap uživo: kratki Rust programi, red po red, sa vlasnicima, pozajmicama i oslobađanjem. I oni koji se ne prevode, sa slikom zašto.",
 "store": "leetcode-memory",
 "rows": [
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
   "title": "Zero-sized types",
   "summary": "Vrednosti od 0 bajtova: zašto Vec<()> i Box<()> ne traže memoriju, a Rc<()> traži, zašto je skup mapa bez vrednosti, i čemu služi PhantomData.",
   "page": "zero_sized/index.html",
   "group": "Layout",
   "time": "",
   "space": "",
   "solutions": 6,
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
