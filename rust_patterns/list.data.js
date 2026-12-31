// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_LIST = {
 "title": "Rust patterns",
 "lead": "Obrasci i antiobrasci vezani za Rust: match, pozajmice, iteratori. Svaki antiobrazac se pokaže na istom ulazu kao i popravka.",
 "store": "leetcode-rust_patterns",
 "rows": [
  {
   "title": "Additive features",
   "summary": "Cargo spaja feature-e svih paketa u jednu kopiju biblioteke, pa feature sme samo da doda nešto, a ne da isključi ili promeni.",
   "page": "additive_features/index.html",
   "group": "Modules and testing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Feature dodaje tip, a kod bira"
  },
  {
   "title": "Snapshot behind Arc",
   "summary": "RwLock čuva samo pokazivač: zahtev ga kopira i pusti bravu, pa do kraja vidi istu verziju podešavanja, a objava ne čeka spore čitaoce.",
   "page": "arc_snapshot/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Snimak iza Arc-a"
  },
  {
   "title": "Arena indices instead of Rc<RefCell>",
   "summary": "Čvorovi sa vezama u oba smera stoje u jednom nizu, a veza je redni broj, pa krug ne zadržava memoriju.",
   "page": "arena_indices/index.html",
   "group": "Ownership and borrowing",
   "time": "O(n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Arena, veze su brojevi"
  },
  {
   "title": "Associated types vs generic parameters",
   "summary": "Tip koji bira pozivalac je parametar traita, a tip koji iz toga sledi je pridružen; zamenjene uloge daju E0283 ili E0119.",
   "page": "associated_types/index.html",
   "group": "Traits and dispatch",
   "time": "O(1)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Mul<Rhs> sa type Output"
  },
  {
   "title": "Atomic update instead of load and store",
   "summary": "Izmena zajedničkog broja je jedan potez: fetch_add bez uslova, fetch_update sa uslovom, a Mutex kad se dva polja menjaju zajedno.",
   "page": "atomic_updates/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": "fetch_update sa uslovom"
  },
  {
   "title": "Blanket implementation",
   "summary": "Jedan impl za svaki tip koji ispunjava uslov, umesto kopije za svaki tip; i šta se posle toga više ne može napisati.",
   "page": "blanket_impl/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Opšti impl"
  },
  {
   "title": "Borrow instead of clone",
   "summary": "Funkcija koja samo čita traži pozajmicu, pa pozivalac ne mora da pravi kopiju da bi zadržao svoje podatke.",
   "page": "borrow_not_clone/index.html",
   "group": "Ownership and borrowing",
   "time": "O(n)",
   "space": "O(1)",
   "solutions": 2,
   "best": "Pozajmica &[String]"
  },
  {
   "title": "Look up by &str",
   "summary": "Mapa sa ključem String pita se pogledom na tekst: get(name) umesto get(&name.to_string()), a Borrow kaže kada to sme.",
   "page": "borrowed_lookup/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "get(&str)"
  },
  {
   "title": "Bounds on impl, not on struct",
   "summary": "Uslov na strukturi mora da se ponovi u svakom potpisu koji je pominje; na metodama stoji samo gde se koristi.",
   "page": "bounds_on_impl/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Uslov samo gde se koristi"
  },
  {
   "title": "Reuse the read buffer",
   "summary": "Isti String za svaki red, uz clear pre čitanja: memorija se traži samo za najduži red. Bez clear se broji pogrešno.",
   "page": "buffer_reuse/index.html",
   "group": "Strings and memory",
   "time": "O(n)",
   "space": "O(najduži red)",
   "solutions": 4,
   "best": "read_line u isti String"
  },
  {
   "title": "Cached sort key",
   "summary": "sort_by_key pravi po dva ključa za svako poređenje, a sort_by_cached_key po jedan za svaki element. Kad je ključ jeftin, pamćenje gubi.",
   "page": "cached_sort_key/index.html",
   "group": "Iterators",
   "time": "O(m · n + n log n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "sort_by_cached_key"
  },
  {
   "title": "Cooperative cancellation",
   "summary": "Dug posao sam gleda oznaku pred svaki spor korak i stane. Vraća samo cele delove, i ishod kaže da je nepotpun.",
   "page": "cancellation/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": "Provera po strani, imenovan ishod"
  },
  {
   "title": "Capability token",
   "summary": "Opasna radnja traži vrednost koju pravi samo provera. Kad je ta vrednost pozajmica iz spiska prava, ne može ni da zastari.",
   "page": "capability_token/index.html",
   "group": "Types as guarantees",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "AdminToken<'a>"
  },
  {
   "title": "Channels instead of shared state",
   "summary": "Niti šalju rezultate kroz mpsc umesto da ih ostavljaju u Arc<Mutex<Vec>>: vidi se prvi rezultat, i zna se kada je kraj.",
   "page": "channels/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Kanal"
  },
  {
   "title": "Char boundaries instead of byte indices",
   "summary": "Broj bajtova je ograničenje, a ne mesto za rez: prvo nađi granicu znaka, pa seci, da slovo sa kvačicom ne obori program.",
   "page": "char_boundaries/index.html",
   "group": "Strings and memory",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "floor_char_boundary"
  },
  {
   "title": "Cheap clone handle",
   "summary": "Klijent u sebi drži Arc, pa se kopira kao ručka: zajedničko stoji iza Arc-a, a ono što svako ima svoje pored njega.",
   "page": "cheap_clone_handle/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Ručka sa svojim delom"
  },
  {
   "title": "Check and act under one lock",
   "summary": "Provera i izmena su jedna metoda pod jednom bravom, jer odgovor „ima mesta“ važi samo dok je brava zaključana.",
   "page": "check_then_act/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Provera i upis u jednoj metodi"
  },
  {
   "title": "Least demanding closure bound",
   "summary": "FnOnce ako funkcija zatvorenje zove jednom, FnMut ako ga zove redom više puta, a Fn tek kad ga zove uporedo ili kroz &self.",
   "page": "closure_bounds/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "FnMut za posao, FnOnce za rezervu"
  },
  {
   "title": "Collect all errors",
   "summary": "Obrazac vraća sve greške odjednom: svako polje ostavi Option i, po potrebi, problem u spisku, pa pravilo o dva polja ne izmišlja greške.",
   "page": "collect_errors/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Option po polju i spisak problema"
  },
  {
   "title": "Collect into Result",
   "summary": "Niz pojedinačnih ishoda postaje jedan: ceo spisak ili prva greška, umesto da se loši elementi tiho preskoče.",
   "page": "collect_result/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "collect u Result"
  },
  {
   "title": "Collect changes, then apply",
   "summary": "Kad prolaz kroz zbirku treba da je menja: prvo se izmene skupe u spisak, pa se primene, i sve odluke vide isto stanje.",
   "page": "collect_then_apply/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Spisak izmena, pa primena"
  },
  {
   "title": "Condvar instead of a busy loop",
   "summary": "Nit spava dok uslov ne bude ispunjen, i proverava ga pod bravom posle svakog buđenja: wait_while umesto petlje koja pita ili jednog if.",
   "page": "condvar/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Condvar sa wait_while"
  },
  {
   "title": "Compile-time assertions",
   "summary": "Pravilo o konstantama, kao uređena tabela ili veličina strukture, proverava kompajler: const _: () = assert!(…).",
   "page": "const_assert/index.html",
   "group": "Modules and testing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "assert! u konstanti"
  },
  {
   "title": "Const generics for sizes",
   "summary": "Broj redova i kolona kao deo tipa: tabele koje se ne slažu ne mogu ni da se pomnože, umesto da daju pogrešan račun.",
   "page": "const_generics/index.html",
   "group": "Types as guarantees",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Const generics"
  },
  {
   "title": "ControlFlow for early exit",
   "summary": "Break prekida obilazak stabla na svim nivoima i nosi odgovor. Zastavicu petlje iznad ne gledaju, a Err bi od odgovora napravio grešku.",
   "page": "control_flow/index.html",
   "group": "Iterators",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "ControlFlow i try_fold"
  },
  {
   "title": "as_, to_ and into_ conversions",
   "summary": "Prefiks metode kaže šta se dobija i šta košta: as_ je pogled, to_ pravi novo, a into_ predaje original bez kopije.",
   "page": "conversion_names/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "as_, to_, into_"
  },
  {
   "title": "Cow instead of always cloning",
   "summary": "Funkcija vraća pogled na ulaz kad nema šta da se promeni, a nov tekst samo kad mora.",
   "page": "cow/index.html",
   "group": "Strings and memory",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Cow"
  },
  {
   "title": "Custom iterator instead of returning a Vec",
   "summary": "Umesto celog niza vraća se iterator koji pamti dokle je stigao, pa pozivalac odlučuje koliko se računa, i kad kraja nema.",
   "page": "custom_iterator/index.html",
   "group": "Iterators",
   "time": "O(k · s)",
   "space": "O(1)",
   "solutions": 3,
   "best": "from_fn i impl Iterator"
  },
  {
   "title": "Small required core, default methods",
   "summary": "Trait traži samo ono što se ne može izračunati, a ostale metode napiše jednom, preko tog jezgra.",
   "page": "default_methods/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "count, i dve podrazumevane"
  },
  {
   "title": "Composition instead of Deref inheritance",
   "summary": "Antiobrazac: Deref daje tuđe metode, ali one nikad ne zovu tvoje, pa se pravilo tiho zaobiđe. Zamena je privatno polje sa izričitim prosleđivanjem.",
   "page": "deref_polymorphism/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Kompozicija sa prosleđivanjem"
  },
  {
   "title": "Enum, dyn or generics for dispatch",
   "summary": "Kako se bira funkcija za vrednosti različitih vrsta: pri prevođenju, preko tabele ili kroz match, sa merenjem.",
   "page": "dispatch/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Enum i match"
  },
  {
   "title": "Return impl Display instead of String",
   "summary": "Funkcija koja pravi deo većeg teksta vraća uputstvo za ispis, pa međutekstova nema; širinu iz zagrada mora sama da primeni kroz f.pad.",
   "page": "display_fragment/index.html",
   "group": "Strings and memory",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "impl Display sa f.pad"
  },
  {
   "title": "Dyn-compatible trait",
   "summary": "Zašto dyn odbije trait (E0038): u tabelu staje samo jedna adresa po metodi. Osnovni trait za vrste, a pogodnosti u drugom.",
   "page": "dyn_compatible/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Osnovni i dodatni trait"
  },
  {
   "title": "Entry API instead of double lookup",
   "summary": "Jedno traženje vrati mesto u mapi, pa se na njemu upiše, izmeni ili izbriše, umesto da se isti ključ traži dva ili tri puta.",
   "page": "entry_api/index.html",
   "group": "Ownership and borrowing",
   "time": "O(1) po pozivu",
   "space": "O(n)",
   "solutions": 3,
   "best": "match nad Entry"
  },
  {
   "title": "Enum instead of Any",
   "summary": "downcast_ref za nov tip tiho vrati None, a match nad enumom ga traži još pri prevođenju. Any ostaje za tipove koje program ne zna.",
   "page": "enum_not_any/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Enum i match"
  },
  {
   "title": "Enum instead of bool arguments",
   "summary": "Dva bool argumenta mogu da se zamene a da se sve prevede; enum u pozivu kaže na koje pitanje odgovara, i zamena se ne prevodi.",
   "page": "enum_not_bool/index.html",
   "group": "Types as guarantees",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Enum za svako pitanje"
  },
  {
   "title": "Enum state instead of flags",
   "summary": "Polja bool i Option dozvoljavaju ekran koji je i uspeo i pao; enum sa podacima po varijanti ima samo stanja koja postoje.",
   "page": "enum_state/index.html",
   "group": "Types as guarantees",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Enum sa podacima po varijanti"
  },
  {
   "title": "Error context and source chain",
   "summary": "Svaki sloj doda šta je radio, a source povezuje do uzroka: ispis kaže i koji fajl, i svaki podatak samo jednom.",
   "page": "error_context/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Opis po sloju i source"
  },
  {
   "title": "Error enum instead of String errors",
   "summary": "Greška kao enum sa From i source: pozivalac bira reakciju po varijanti, a ne po rečima u poruci.",
   "page": "error_enum/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Enum sa From i source"
  },
  {
   "title": "Opaque error with kind()",
   "summary": "Biblioteka napolje pokazuje vrstu greške, a ne ono što je unutra, pa sme da se menja a da tuđ kod ne pukne.",
   "page": "error_kind/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Neprozirna greška sa kind()"
  },
  {
   "title": "ExitCode instead of process::exit",
   "summary": "process::exit ne pušta nijedan Drop, pa se bafer izgubi, a katanac ostane; main vraća ExitCode tek kad je sve počišćeno.",
   "page": "exit_code/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "main -> ExitCode"
  },
  {
   "title": "#[expect] instead of #[allow]",
   "summary": "Upozorenje utišano sa expect javi se kad razlog prođe, pa stara oznaka ne sakrije nov kvar.",
   "page": "expect_lint/index.html",
   "group": "Modules and testing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "#[expect] uz svaku funkciju"
  },
  {
   "title": "Explicit close instead of Drop",
   "summary": "Drop ne ume da vrati grešku pri poslednjem upisu; finish(self) je javi pozivaocu i usput ukine zatvorenu vrednost.",
   "page": "explicit_close/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "finish(self) -> Result"
  },
  {
   "title": "Explicit overflow handling",
   "summary": "Šta se dešava kad račun izađe iz tipa piše u kodu, prema značenju broja, umesto da debug padne a release ćutke premota.",
   "page": "explicit_overflow/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "checked_add i checked_sub"
  },
  {
   "title": "Extension trait for foreign types",
   "summary": "Sopstveni trait dodaje metode tipu iz tuđeg paketa, pa se koraci pišu redom kojim se izvršavaju.",
   "page": "extension_trait/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Extension trait"
  },
  {
   "title": "Flexible parameters",
   "summary": "Potpis &String tera pozivaoca na kopiju; &str prima svaki tekst, a impl Into<String> ide samo tamo gde se vrednost čuva.",
   "page": "flexible_params/index.html",
   "group": "Ownership and borrowing",
   "time": "O(n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "&str za čitanje, Into za čuvanje"
  },
  {
   "title": "From for errors instead of map_err",
   "summary": "From samo za greške čiji tip kaže šta znače, a map_err tamo gde to zna jedino mesto poziva.",
   "page": "from_errors/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "From gde tip određuje značenje, map_err gde ne"
  },
  {
   "title": "FromIterator and Extend for your own type",
   "summary": "collect i extend u sopstvenu zbirku, sa pravilom na jednom mestu; collect u Result napravi celu ili nijednu.",
   "page": "from_iterator/index.html",
   "group": "Iterators",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "FromIterator preko Extend"
  },
  {
   "title": "FromStr and Display round trip",
   "summary": "Display ispisuje oblik koji FromStr čita nazad bez gubitka, i test to proverava u oba smera; Debug nije format za fajl.",
   "page": "from_str_display/index.html",
   "group": "Types as guarantees",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Display i FromStr kao par"
  },
  {
   "title": "Graceful shutdown",
   "summary": "Program se gasi u dva koraka: zatvori kanal, pa sačekaj niti. Ono što je u redu tada ili stigne, ili se vrati, a ne nestane.",
   "page": "graceful_shutdown/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": "Zatvaranje kanala, pa join"
  },
  {
   "title": "Hash and Eq that agree",
   "summary": "Ključ koji ne razlikuje velika i mala slova: izveden Hash uz ručni Eq gubi zapise, a sređen ključ ne može.",
   "page": "hash_eq_contract/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Ključ sređen pri pravljenju"
  },
  {
   "title": "Inject the clock",
   "summary": "Vreme i slučajnost su ulaz: sat se pročita jednom, na ivici programa, a pravilo dobije now kao podatak.",
   "page": "inject_clock/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "now i broj kao argumenti"
  },
  {
   "title": "Interior mutability behind a shared reference",
   "summary": "Upis kroz &self bez sudara: OnceCell za ono što se upiše jednom, Cell za male vrednosti, RefCell samo sa kratkom pozajmicom.",
   "page": "interior_mutability/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": "OnceCell po polju"
  },
  {
   "title": "IntoIterator for your own type",
   "summary": "Sopstvena zbirka dobija for x in &z, &mut z i z, pa pravilo o tome šta je član stoji na jednom mestu, a ne u svakoj petlji.",
   "page": "into_iterator/index.html",
   "group": "Iterators",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Tri impl IntoIterator"
  },
  {
   "title": "Read and Write instead of File",
   "summary": "Funkcija traži samo da čita redove i piše bajtove, pa se ista obrada testira bez diska, a pun disk je običan ulaz testa.",
   "page": "io_traits/index.html",
   "group": "Traits and dispatch",
   "time": "O(n)",
   "space": "O(1)",
   "solutions": 3,
   "best": "impl BufRead i impl Write"
  },
  {
   "title": "Iterators instead of index loop",
   "summary": "Petlja pita za sledeću vrednost, a ne za mesto, pa nema granice koju neko može pogrešno da izračuna.",
   "page": "iterators/index.html",
   "group": "Iterators",
   "time": "O(n)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Prolaz sa pamćenjem"
  },
  {
   "title": "LazyLock instead of static mut",
   "summary": "Globalna vrednost koja se napravi jednom, pri prvoj upotrebi, i kad dve niti pitaju istovremeno. OnceLock kad stiže spolja.",
   "page": "lazy_lock/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "LazyLock"
  },
  {
   "title": "No side effects in map",
   "summary": "Izmena u map-u se desi onoliko puta i onim redom koliko kraj lanca zatraži; lanac neka računa, a petlja for menja.",
   "page": "lazy_side_effects/index.html",
   "group": "Iterators",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Lanac računa, for menja"
  },
  {
   "title": "Let-else and guard clauses",
   "summary": "Provera koja ne prolazi odmah napušta funkciju, sa odgovorom u sledećem redu, pa posao ostaje na kraju i bez uvlačenja.",
   "page": "let_else/index.html",
   "group": "Enums and matching",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "let else i rani izlaz"
  },
  {
   "title": "Local results, then merge",
   "summary": "Svaka nit broji u svojoj mapi, a mape se spoje jednom, posle join. Brave nema, ali se spajaju brojevi, a ne gotovi odgovori.",
   "page": "local_then_merge/index.html",
   "group": "Concurrency",
   "time": "O(n / niti + različitih · niti)",
   "space": "O(različitih · niti)",
   "solutions": 3,
   "best": "Mapa po niti, spajanje na kraju"
  },
  {
   "title": "Lock ordering",
   "summary": "Kad posao traži dve brave, uvek ih uzimaj istim redom: tada nijedan raspored niti ne može da napravi krug čekanja.",
   "page": "lock_ordering/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Manji broj računa prvo"
  },
  {
   "title": "Short lock scope",
   "summary": "Brava traje koliko i odluka, a ne koliko i posao: proveri i zauzmi zajedno, pusti, pa tek onda čekaj.",
   "page": "lock_scope/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Rezervacija pod kratkom bravom"
  },
  {
   "title": "macro_rules! only for repetition",
   "summary": "Makro kao zamena za funkciju izračuna argument dvaput; pravo mesto mu je tamo gde se isti impl ponavlja za više tipova, a zajedničkog trait-a nema.",
   "page": "macro_repetition/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Funkcija, a makro samo za impl"
  },
  {
   "title": "Manual Clone instead of derive",
   "summary": "derive(Clone) traži T: Clone i kad je unutra samo Arc<T>; ručni impl kopira ručku bez uslova za sadržaj.",
   "page": "manual_clone/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "impl<T> Clone bez uslova"
  },
  {
   "title": "Exhaustive match instead of wildcard",
   "summary": "Match bez grane _ ne da programu da se prevede dok svako novo stanje ne dobije svoj odgovor.",
   "page": "match_exhaustive/index.html",
   "group": "Enums and matching",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Potpun match"
  },
  {
   "title": "Test against a simple model",
   "summary": "Iste slučajne operacije idu na brz kod i na prost, očigledno tačan model; niz koji pokaže razliku se smanji na nekoliko koraka.",
   "page": "model_tests/index.html",
   "group": "Modules and testing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Model i smanjivanje"
  },
  {
   "title": "Multi-key ordering",
   "summary": "Redosled po više ključeva: derive(Ord) ga krije u rasporedu polja, torka kopira tekst, a cmp i then_with ga pišu otvoreno.",
   "page": "multi_key_order/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "cmp i then_with"
  },
  {
   "title": "#[must_use]",
   "summary": "Vraćena vrednost koju pozivalac ne sme da previdi dobija oznaku, pa zanemaren odgovor postane upozorenje prevodioca.",
   "page": "must_use/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "#[must_use] na tipu"
  },
  {
   "title": "Newtype instead of primitive",
   "summary": "Dva broja različitog značenja dobiju dva tipa, pa se zamenjeni argumenti ne prevode umesto da otkažu tuđu narudžbinu.",
   "page": "newtype/index.html",
   "group": "Types as guarantees",
   "time": "O(1)",
   "space": "O(1)",
   "solutions": 2,
   "best": "Svaki broj ima svoj tip"
  },
  {
   "title": "#[non_exhaustive]",
   "summary": "Javni enum koji će rasti: drugi paketi moraju da imaju granu _, pa nova varijanta ne kvari tuđ kod. Cena je što za nju niko ne sazna.",
   "page": "non_exhaustive/index.html",
   "group": "Enums and matching",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "#[non_exhaustive]"
  },
  {
   "title": "Operator traits only when obvious",
   "summary": "Znak + ima smisla kad su obe strane iste vrste i redosled ne menja ishod. Za sve ostalo treba metoda čije ime kaže šta se dešava.",
   "page": "operator_traits/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Add za Rsd"
  },
  {
   "title": "Option combinators instead of nested match",
   "summary": "Koraci od kojih svaki može da ne nađe ništa ređaju se u lanac, pa se rezerva piše jednom, a ne u svakoj grani.",
   "page": "option_combinators/index.html",
   "group": "Enums and matching",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "and_then, filter, unwrap_or"
  },
  {
   "title": "Options struct with Default",
   "summary": "Dva zamenjena bool argumenta se prevedu i isključe zaštitu veze; struktura sa imenovanim poljima i ..Default::default() to ne dozvoljava.",
   "page": "options_default/index.html",
   "group": "Types as guarantees",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Struktura podešavanja"
  },
  {
   "title": "Owned struct instead of a lifetime parameter",
   "summary": "Struktura koja se čuva neka bude vlasnik svojih vrednosti; pogled u polju je veže za tuđ tekst i oznaku širi kroz sve potpise.",
   "page": "owned_struct/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Struktura sa String poljima"
  },
  {
   "title": "Panic or Result",
   "summary": "Neuspeh koji se očekuje vrati kao Err, a prekršeno pravilo programa prekini panikom koja kaže koje je.",
   "page": "panic_or_result/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Err za gosta, panika za grešku"
  },
  {
   "title": "Parse, don't validate",
   "summary": "Provera vraća nov tip umesto bool, pa se ulaz na kom je provera zaboravljena ne prevodi.",
   "page": "parse_dont_validate/index.html",
   "group": "Types as guarantees",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Email::parse() -> Result"
  },
  {
   "title": "Path instead of String",
   "summary": "Putanja ima delove, pa se ne lepi kao tekst: join i with_extension znaju granice, a naziv koji stiže spolja se proveri deo po deo.",
   "page": "path_not_string/index.html",
   "group": "Strings and memory",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Path uz proveru delova"
  },
  {
   "title": "Peekable instead of a flag",
   "summary": "next_if uzme sledeći znak samo ako odgovara. take_while pojede jedan previše, pa od bar 100 nastane tačno 100.",
   "page": "peekable_lexer/index.html",
   "group": "Iterators",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Peekable i next_if"
  },
  {
   "title": "Private fields for invariants",
   "summary": "Pravilo koje vezuje dva polja važi samo ako u njih niko spolja ne može da upiše, a izmena menja oba odjednom.",
   "page": "private_fields/index.html",
   "group": "Types as guarantees",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Privatna polja i move_to"
  },
  {
   "title": "Re-export the public API",
   "summary": "Moduli su privatni, a pub use u korenu daje spisak javnih imena, pa premeštanje fajla ne kvari tuđi use.",
   "page": "public_api/index.html",
   "group": "Modules and testing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Privatan mod, pub use u korenu"
  },
  {
   "title": "Question mark instead of unwrap",
   "summary": "Upitnik vrati grešku pozivaocu, sa razlogom, umesto da unwrap obori program ili da je rezervna vrednost sakrije.",
   "page": "question_mark/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Result i ?"
  },
  {
   "title": "RAII guard instead of manual cleanup",
   "summary": "Čuvar sa Drop vrati pozajmljeno na svakom izlazu iz funkcije, pa rani return ili upitnik ne mogu da ga preskoče.",
   "page": "raii_guard/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Čuvar sa Drop"
  },
  {
   "title": "Redacted Debug for secrets",
   "summary": "Lozinka dobija svoj tip čiji Debug ispisuje zvezdice, pa je nijedna struktura koja je sadrži ne otkrije u dnevniku.",
   "page": "redacted_debug/index.html",
   "group": "Types as guarantees",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Tip Secret"
  },
  {
   "title": "Retain and drain instead of removing in a loop",
   "summary": "Brisanje po indeksu preskoči susedni element; retain i drain izbace sve odjednom, bez indeksa i bez promene redosleda.",
   "page": "retain_drain/index.html",
   "group": "Iterators",
   "time": "O(n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "retain i drain"
  },
  {
   "title": "impl Trait instead of Box<dyn Iterator>",
   "summary": "Funkcija vraća lanac kao impl Trait, bez alokacije; kutija ostaje za oblike koji ne mogu da se svedu na jedan tip.",
   "page": "return_impl_trait/index.html",
   "group": "Iterators",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "impl DoubleEndedIterator"
  },
  {
   "title": "Return the input on failure",
   "summary": "Funkcija koja uzme vrednost pa ne uspe vrati je u samoj grešci, da pozivalac ne bi morao unapred da pravi kopiju.",
   "page": "return_input_on_error/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Err(Full(item))"
  },
  {
   "title": "Safe wrapper around unsafe",
   "summary": "Uslov se proveri pre unsafe bloka ili ga čuvaju privatna polja, pa bezbedan potpis zaista važi za svaki ulaz.",
   "page": "safe_unsafe/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": "Gotova funkcija iz std"
  },
  {
   "title": "Closure scope instead of returned guard",
   "summary": "Kad izmena mora da se završi, ne daj pozivaocu čuvara: primi posao kao zatvorenje, pa sam otvori, upiši ili odbaci, i zatvori.",
   "page": "scoped_access/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Posao kao zatvorenje"
  },
  {
   "title": "Scoped threads instead of Arc",
   "summary": "Kad se posao podeli na niti i sačeka u istoj funkciji, dovoljna je pozajmica; Arc treba tek kad nit nadživi poziv.",
   "page": "scoped_threads/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Pozajmica u bloku scope"
  },
  {
   "title": "Sealed trait instead of open trait",
   "summary": "Javni trait koji spolja svako zove, a niko ne implementira, pa nova metoda ne lomi tuđ kod.",
   "page": "sealed_trait/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Sealed trait"
  },
  {
   "title": "Slice patterns instead of indexing",
   "summary": "Obrazac nad isečkom istovremeno proveri dužinu i imenuje članove, pa prazan i jednočlan spisak ne mogu da se zaborave.",
   "page": "slice_patterns/index.html",
   "group": "Enums and matching",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "match nad isečkom"
  },
  {
   "title": "Split borrows instead of borrowing all of self",
   "summary": "Metoda sa &mut self zauzme celu strukturu; kad potpis traži samo deo koji dira, ostatak može istovremeno da se čita.",
   "page": "split_borrows/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Polica kao zaseban tip"
  },
  {
   "title": "Reserve String capacity",
   "summary": "Kad se dužina teksta može izračunati, prostor se traži jednom, a ne pomalo, dok tekst raste.",
   "page": "string_capacity/index.html",
   "group": "Strings and memory",
   "time": "O(n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "with_capacity"
  },
  {
   "title": "Table-driven tests",
   "summary": "Slučajevi stoje u tabeli sa nazivom, petlja prođe sve, a test padne jednom, sa spiskom svega što se ne slaže.",
   "page": "table_tests/index.html",
   "group": "Modules and testing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Tabela sa nazivom i spiskom neslaganja"
  },
  {
   "title": "Take and replace instead of clone",
   "summary": "Vrednost iza &mut se iznosi tako što u polju ostane jeftina zamena, pa prelaz stanja ne kopira sadržaj.",
   "page": "take_replace/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Iznošenje samo sadržaja"
  },
  {
   "title": "Total order for floats",
   "summary": "Uređivanje decimalnih brojeva kad jedan nije broj: unwrap padne, „jednako“ tiho pogreši, a total_cmp ima odgovor za svaki par.",
   "page": "total_order/index.html",
   "group": "Traits and dispatch",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": "f64::total_cmp"
  },
  {
   "title": "#[track_caller]",
   "summary": "Panika iz pomoćne funkcije pokaže red onoga ko ju je pogrešno pozvao, ako oznaka stoji na svakoj funkciji između.",
   "page": "track_caller/index.html",
   "group": "Error handling",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "#[track_caller] na celom lancu"
  },
  {
   "title": "TryFrom instead of as",
   "summary": "Pretvaranje koje ne mora da uspe vrati grešku, umesto da as ćutke napravi drugi broj koji pokvari sve posle sebe.",
   "page": "try_from_conversion/index.html",
   "group": "Types as guarantees",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "TryFrom za sopstveni tip"
  },
  {
   "title": "Typestate instead of runtime flags",
   "summary": "Svako stanje je drugi tip sa svojim metodama, pa se pogrešan redosled poziva ne prevodi, umesto da se proverava zastavicama.",
   "page": "typestate/index.html",
   "group": "Types as guarantees",
   "time": "O(1) po pozivu",
   "space": "O(1)",
   "solutions": 3,
   "best": "Stanje u tipu"
  },
  {
   "title": "Weak back references",
   "summary": "Roditelj drži decu, a dete do roditelja ima slabu vezu: krug ne nastaje, i zatvaranje zaista zatvori.",
   "page": "weak_back_refs/index.html",
   "group": "Ownership and borrowing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Weak nazad"
  }
 ],
 "order": [
  "O(1)",
  "O(1) po pozivu",
  "O(n)",
  "",
  "O(k · s)",
  "O(m · n + n log n)",
  "O(n / niti + različitih · niti)",
  "O(najduži red)",
  "O(različitih · niti)"
 ]
};
