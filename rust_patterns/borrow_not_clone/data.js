// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_borrow": "/// Najduže ime. Vraća pogled na postojeći tekst, a ne nov tekst.\npub fn longest(names: &[String]) -> &str {\n    let best = names.iter().max_by_key(|name| name.len());\n    best.map_or(\"\", |name| name)\n}\n\n/// Koliko imena počinje datim slovom.\npub fn starting(names: &[String], first: char) -> usize {\n    names.iter().filter(|name| name.starts_with(first)).count()\n}\n\n/// Isti spisak se pozajmi dvaput; vlasnik je sve vreme pozivalac.\npub fn report(names: &[String], first: char) -> String {\n    let top = longest(names);\n    let count = starting(names, first);\n    format!(\"ukupno {}, najduže {top}, na {first}: {count}\", names.len())\n}\n",
  "by_clone": "/// Najduže ime. Uzima ceo spisak u vlasništvo, iako ga samo čita.\npub fn longest(names: Vec<String>) -> String {\n    let best = names.into_iter().max_by_key(|name| name.len());\n    best.unwrap_or_default()\n}\n\n/// Koliko imena počinje datim slovom. I ovde se spisak samo čita.\npub fn starting(names: Vec<String>, first: char) -> usize {\n    names.iter().filter(|name| name.starts_with(first)).count()\n}\n\n/// Izveštaj zove obe, pa mu spisak treba više puta.\npub fn report(names: Vec<String>, first: char) -> String {\n    // Bez kopije bi spisak ovde otišao i ne bi ga više bilo.\n    let top = longest(names.clone());\n    let count = starting(names.clone(), first);\n    format!(\"ukupno {}, najduže {top}, na {first}: {count}\", names.len())\n}\n"
 },
 "bench": {
  "imena": [
   {
    "n": 10,
    "by_clone": 623.2,
    "by_borrow": 27.8
   },
   {
    "n": 100,
    "by_clone": 10173.8,
    "by_borrow": 260.3
   },
   {
    "n": 1000,
    "by_clone": 103257.5,
    "by_borrow": 2913.3
   },
   {
    "n": 10000,
    "by_clone": 1257361.4,
    "by_borrow": 36312.7
   }
  ]
 },
 "concepts": []
};
