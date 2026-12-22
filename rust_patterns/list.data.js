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
   "title": "Typestate instead of runtime flags",
   "summary": "Svako stanje je drugi tip sa svojim metodama, pa se pogrešan redosled poziva ne prevodi, umesto da se proverava zastavicama.",
   "page": "typestate/index.html",
   "group": "Types as guarantees",
   "time": "O(1) po pozivu",
   "space": "O(1)",
   "solutions": 3,
   "best": "Stanje u tipu"
  }
 ],
 "order": [
  "O(1)",
  "O(1) po pozivu",
  "O(n)",
  ""
 ]
};
