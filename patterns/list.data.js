// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_LIST = {
 "title": "Patterns",
 "lead": "Obrasci iz knjige Gang of Four: prvo apstraktno, pa kako se rade u Rustu, sa primerima.",
 "store": "leetcode-patterns",
 "rows": [
  {
   "title": "Abstract Factory",
   "summary": "Jedan objekat pravi celu porodicu delova, pa delovi iz dve porodice ne mogu da se pomešaju.",
   "page": "abstract_factory/index.html",
   "group": "Creational",
   "time": "O(w)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Tema kao podatak"
  },
  {
   "title": "Adapter",
   "summary": "Prevodi pozive iz oblika koji program očekuje u oblik koji postojeći tip ima, na jednom mestu.",
   "page": "adapter/index.html",
   "group": "Structural",
   "time": "O(1)",
   "space": "O(1)",
   "solutions": 3,
   "best": "impl na tuđem tipu"
  },
  {
   "title": "Bridge",
   "summary": "Dve osobine koje se menjaju nezavisno dobijaju po svoj spisak tipova, spojen jednim poljem.",
   "page": "bridge/index.html",
   "group": "Structural",
   "time": "O(n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Most"
  },
  {
   "title": "Builder",
   "summary": "Objekat sa mnogo opcionih delova sastavlja se imenovanim koracima, a ispravnost se proverava jednom, na kraju.",
   "page": "builder/index.html",
   "group": "Creational",
   "time": "O(p)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Graditelj"
  },
  {
   "title": "Chain of Responsibility",
   "summary": "Zahtev ide od karike do karike dok neko ne odgovori; pošiljalac ne zna ko će to biti.",
   "page": "chain_of_responsibility/index.html",
   "group": "Behavioral",
   "time": "O(k)",
   "space": "O(k)",
   "solutions": 3,
   "best": "Niz funkcija"
  },
  {
   "title": "Command",
   "summary": "Radnja postaje vrednost, pa može da se zapamti, poništi, ponovi i sačuva.",
   "page": "command/index.html",
   "group": "Behavioral",
   "time": "O(1) po radnji",
   "space": "O(n)",
   "solutions": 3,
   "best": "Nalog i trag kao podaci"
  },
  {
   "title": "Composite",
   "summary": "Deo i celina odgovaraju na isto pitanje, pa se stablo proizvoljne dubine koristi kao jedna stvar.",
   "page": "composite/index.html",
   "group": "Structural",
   "time": "O(n)",
   "space": "O(h)",
   "solutions": 3,
   "best": "Enum"
  },
  {
   "title": "Decorator",
   "summary": "Dodatak je omotač sa istim interfejsom, pa se ponašanja slažu jedno oko drugog, bilo kojim redom.",
   "page": "decorator/index.html",
   "group": "Structural",
   "time": "O(d)",
   "space": "O(d)",
   "solutions": 3,
   "best": "Omotači"
  },
  {
   "title": "Facade",
   "summary": "Jedan jednostavan poziv ispred više podsistema, koji zna njihov red i šta se vraća kad nešto ne uspe.",
   "page": "facade/index.html",
   "group": "Structural",
   "time": "O(1)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Fasada"
  },
  {
   "title": "Factory Method",
   "summary": "Posao je napisan jednom, a korak u kome nastaje objekat ostavljen je da ga svaka implementacija popuni za sebe.",
   "page": "factory_method/index.html",
   "group": "Creational",
   "time": "O(1)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Enum"
  },
  {
   "title": "Flyweight",
   "summary": "Ono što je isto u mnogo objekata čuva se jednom, a uz svaki objekat ostaje samo ono po čemu se razlikuje.",
   "page": "flyweight/index.html",
   "group": "Structural",
   "time": "O(n · d + d · p)",
   "space": "O(n + d · p)",
   "solutions": 3,
   "best": "Redni broj u tabeli"
  },
  {
   "title": "Interpreter",
   "summary": "Rečenica malog jezika postaje stablo izraza, a svaki čvor ume da odgovori za svoj deo.",
   "page": "interpreter/index.html",
   "group": "Behavioral",
   "time": "O(w) jednom, pa O(čvorova) po kupcu",
   "space": "O(w)",
   "solutions": 3,
   "best": "Stablo izraza"
  },
  {
   "title": "Iterator",
   "summary": "Obilazak je zaseban objekat koji daje sledeći element, pa klijent ne zna kako su podaci složeni.",
   "page": "iterator/index.html",
   "group": "Behavioral",
   "time": "O(p + d)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Gotovi adapteri"
  },
  {
   "title": "Mediator",
   "summary": "Učesnici ne znaju jedni za druge; pravilo koje ih povezuje stoji u jednom posredniku.",
   "page": "mediator/index.html",
   "group": "Behavioral",
   "time": "O(n) po poruci",
   "space": "O(n + m)",
   "solutions": 3,
   "best": "Poruke kroz kanal"
  },
  {
   "title": "Memento",
   "summary": "Objekat sam pravi zatvoren snimak svog stanja, a istorija ga čuva i vraća ne znajući šta je unutra.",
   "page": "memento/index.html",
   "group": "Behavioral",
   "time": "O(n) po izmeni",
   "space": "O(n) po izmeni",
   "solutions": 3,
   "best": "Undo<T> i Clone"
  },
  {
   "title": "Observer",
   "summary": "Ko hoće da sazna za promenu, prijavi se; izvor obaveštava ceo spisak i nikoga ne poznaje po imenu.",
   "page": "observer/index.html",
   "group": "Behavioral",
   "time": "O(k) po promeni",
   "space": "O(k)",
   "solutions": 3,
   "best": "Prijavljeni slušaoci"
  },
  {
   "title": "Prototype",
   "summary": "Nov objekat nastaje kao kopija gotovog primerka, a menja se samo ono po čemu se razlikuje.",
   "page": "prototype/index.html",
   "group": "Creational",
   "time": "O(c)",
   "space": "O(c)",
   "solutions": 3,
   "best": "Clone i registar"
  },
  {
   "title": "Proxy",
   "summary": "Ispred pravog objekta stoji zamenik sa istim metodama, koji odlučuje kada i da li će original uopšte biti pozvan.",
   "page": "proxy/index.html",
   "group": "Structural",
   "time": "O(n)",
   "space": "O(m)",
   "solutions": 3,
   "best": "Proxy ispred baze"
  },
  {
   "title": "Singleton",
   "summary": "Tip koji sam jamči da postoji samo jedan njegov primerak, dostupan iz celog programa.",
   "page": "singleton/index.html",
   "group": "Creational",
   "time": "O(k)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Prosleđena referenca"
  },
  {
   "title": "State",
   "summary": "Objekat je uvek u tačno jednom stanju, a stanje određuje šta koja radnja sme da uradi.",
   "page": "state/index.html",
   "group": "Behavioral",
   "time": "O(1) po radnji",
   "space": "O(1)",
   "solutions": 3,
   "best": "Enum i match"
  },
  {
   "title": "Strategy",
   "summary": "Jedan korak posla je zamenljiv: način računanja se predaje spolja, a onaj ko ga koristi ne zna koji je.",
   "page": "strategy/index.html",
   "group": "Behavioral",
   "time": "O(t)",
   "space": "O(t)",
   "solutions": 3,
   "best": "Funkcija kao podatak"
  },
  {
   "title": "Template Method",
   "summary": "Postupak je napisan jednom, kao kostur, a pojedine korake popunjava svaki tip na svoj način.",
   "page": "template_method/index.html",
   "group": "Behavioral",
   "time": "O(n)",
   "space": "O(n)",
   "solutions": 3,
   "best": "Kostur u trait-u"
  },
  {
   "title": "Visitor",
   "summary": "Nova operacija nad skupom različitih tipova piše se kao jedna celina, bez izmene samih tipova.",
   "page": "visitor/index.html",
   "group": "Behavioral",
   "time": "O(n)",
   "space": "O(n + d)",
   "solutions": 3,
   "best": "Enum i match"
  }
 ],
 "order": [
  "O(1)",
  "O(k)",
  "O(n)",
  "O(1) po radnji",
  "O(c)",
  "O(d)",
  "O(h)",
  "O(k) po promeni",
  "O(m)",
  "O(n + d · p)",
  "O(n + d)",
  "O(n + m)",
  "O(n · d + d · p)",
  "O(n) po izmeni",
  "O(n) po poruci",
  "O(p + d)",
  "O(p)",
  "O(t)",
  "O(w)",
  "O(w) jednom, pa O(čvorova) po kupcu"
 ]
};
