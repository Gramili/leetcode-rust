// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_LIST = {
 "title": "Rust patterns",
 "lead": "Obrasci i antiobrasci vezani za Rust: match, pozajmice, iteratori. Svaki antiobrazac se pokaže na istom ulazu kao i popravka.",
 "store": "leetcode-rust_patterns",
 "rows": [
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
  "O(k · s)"
 ]
};
