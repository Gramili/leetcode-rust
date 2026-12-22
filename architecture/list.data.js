// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_LIST = {
 "title": "Architecture",
 "lead": "Arhitektura programa: gde stoje granice između poslovne logike i spoljnog sveta, i zašto.",
 "store": "leetcode-architecture",
 "rows": [
  {
   "title": "Actor model",
   "summary": "Stanje ima jednog vlasnika koji poruke uzima redom iz sandučića, pa dve izmene nikad ne idu uporedo.",
   "page": "actor_model/index.html",
   "group": "Concurrency",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Akter pod nadzorom"
  },
  {
   "title": "Anti-corruption layer",
   "summary": "Tuđi zapisi se na ulazu prevode u naše pojmove, a ono što ne razumemo se odbija umesto da se nagađa.",
   "page": "anti_corruption/index.html",
   "group": "Boundaries",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Prevod značenja"
  },
  {
   "title": "Bulkhead",
   "summary": "Spor tuđ servis sme da zauzme samo izbrojana mesta, pa ostatak programa radi kao da se ništa nije desilo.",
   "page": "bulkhead/index.html",
   "group": "Reliability",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Ograničen broj poziva"
  },
  {
   "title": "Cache-aside",
   "summary": "Program sam puni keš, a izmena posle upisa u bazu obriše ključ; rok ograniči ono što brisanje ne uhvati, a po istekao ključ ide samo jedan.",
   "page": "cache_aside/index.html",
   "group": "Data",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Brisanje ključa, uz rok"
  },
  {
   "title": "Circuit breaker",
   "summary": "Kad tuđ servis ne radi, neko vreme se ni ne zove, pa njegov kvar ne zauzme naše radnike.",
   "page": "circuit_breaker/index.html",
   "group": "Reliability",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Circuit breaker"
  },
  {
   "title": "Composition root",
   "summary": "Delovi programa dobijaju sat, poštu i bazu spolja, a pravi ih i sastavlja samo jedno mesto, na početku.",
   "page": "composition_root/index.html",
   "group": "Wiring",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Mesto spajanja"
  },
  {
   "title": "CQRS",
   "summary": "Izmena i ekran dobijaju svaki svoj oblik podataka, najčešće nad istom bazom, a posebna tabela za čitanje kasni.",
   "page": "cqrs/index.html",
   "group": "Data",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Poseban upit, ista baza"
  },
  {
   "title": "Event sourcing",
   "summary": "Čuva se svaka promena, a stanje se izračuna iz njih, pa se zna i koliko je bilo u utorak i zašto.",
   "page": "event_sourcing/index.html",
   "group": "Data",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": "Događaji kao jedini izvor"
  },
  {
   "title": "Events between modules",
   "summary": "Naplata zapiše šta se desilo, a ostali moduli to pročitaju kad mogu, pa kvar jednog ne dira ostale.",
   "page": "events/index.html",
   "group": "Messaging",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Dnevnik događaja"
  },
  {
   "title": "Functional core, imperative shell",
   "summary": "Pravilo samo odlučuje, ili kaže koji mu podatak fali, a ljuska oko njega čita i izvršava.",
   "page": "functional_core/index.html",
   "group": "Layers",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Pravilo koje vraća pitanje"
  },
  {
   "title": "Hexagonal architecture",
   "summary": "Pravila u sredini kažu šta im treba, a baza, banka i web se na to prikače spolja i mogu da se zamene.",
   "page": "hexagonal/index.html",
   "group": "Ports and adapters",
   "time": "O(1)",
   "space": "O(1)",
   "solutions": 3,
   "best": "Portovi i adapteri"
  },
  {
   "title": "Idempotency and retries",
   "summary": "Isti zahtev stigne dvaput, a naplati se jednom: ključ i naplata se upišu zajedno, a ponavlja se sa sve dužim, slučajnim pauzama.",
   "page": "idempotency/index.html",
   "group": "Reliability",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": "Ključ i naplata u jednoj transakciji"
  },
  {
   "title": "Layered architecture",
   "summary": "Ulaz, pravila i čuvanje stoje u tri sloja, pa svaki novi ulaz prolazi kroz isti postupak.",
   "page": "layered/index.html",
   "group": "Layers",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Tri sloja"
  },
  {
   "title": "Lease with fencing token",
   "summary": "Procesu koji je zastao istekne zakup, a on to ne zna. Redni broj uz svaki upis dozvoli skladištu da odbije zakasnelog.",
   "page": "lease_fencing/index.html",
   "group": "Reliability",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Redni broj uz svaki upis"
  },
  {
   "title": "Modular monolith",
   "summary": "Jedan program čiji moduli jedan drugom ne vide podatke, pa izmena u jednom ne pokvari ostale.",
   "page": "modular_monolith/index.html",
   "group": "Boundaries",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Jedan program, zatvoreni moduli"
  },
  {
   "title": "Optimistic concurrency control",
   "summary": "Uz zapis stoji broj verzije, a upis prolazi samo ako je broj isti kao pri otvaranju, pa drugi radnik ne može tiho da pregazi prvog.",
   "page": "optimistic_concurrency/index.html",
   "group": "Data",
   "time": "",
   "space": "",
   "solutions": 4,
   "best": "Broj verzije"
  },
  {
   "title": "Transactional outbox",
   "summary": "Poruka se upiše u istu bazu i istu transakciju sa izmenom, a poseban posao je pošalje, pa je pad ne izgubi.",
   "page": "outbox/index.html",
   "group": "Messaging",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Transactional outbox"
  },
  {
   "title": "Pipes and filters",
   "summary": "Obrada kao niz malih koraka: ograničena cev između njih uspori brzog, pa memorija ne raste sa ulazom.",
   "page": "pipes_filters/index.html",
   "group": "Processing",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Ograničena cev"
  },
  {
   "title": "Saga",
   "summary": "Posao kroz više servisa: svaki korak ima svoje poništavanje, a zapis pamti dokle se stiglo i šta je zapelo.",
   "page": "saga/index.html",
   "group": "Reliability",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Koordinator sa zapisom"
  },
  {
   "title": "Strangler fig",
   "summary": "Stari program se zamenjuje deo po deo iza jednog ulaza, a novi se prvo samo poredi, pa razliku ne nađe kupac.",
   "page": "strangler_fig/index.html",
   "group": "Boundaries",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Strangler fig sa poređenjem"
  }
 ],
 "order": [
  "O(1)",
  ""
 ]
};
