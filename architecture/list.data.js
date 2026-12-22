// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_LIST = {
 "title": "Architecture",
 "lead": "Arhitektura programa: gde stoje granice između poslovne logike i spoljnog sveta, i zašto.",
 "store": "leetcode-architecture",
 "rows": [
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
   "title": "Layered architecture",
   "summary": "Ulaz, pravila i čuvanje stoje u tri sloja, pa svaki novi ulaz prolazi kroz isti postupak.",
   "page": "layered/index.html",
   "group": "Layers",
   "time": "",
   "space": "",
   "solutions": 3,
   "best": "Tri sloja"
  }
 ],
 "order": [
  "O(1)",
  ""
 ]
};
