// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "with_contains": "use std::collections::HashMap;\nuse std::hash::BuildHasher;\n\n/// Prolazak kroz rampu. Vraća sate za naplatu, ili `None` pri ulasku.\n/// `S` je heš mape; na stranici običan, u testu onaj koji broji.\npub fn pass<'a, S: BuildHasher>(\n    inside: &mut HashMap<&'a str, u32, S>,\n    plate: &'a str,\n    hour: u32,\n) -> Option<u32> {\n    // Prvo pitanje: da li je vozilo već unutra.\n    if !inside.contains_key(plate) {\n        // Mapa ne pamti odgovor, pa se mesto traži ispočetka.\n        inside.insert(plate, hour);\n        return None;\n    }\n    // Indeks bi izazvao paniku da provere iznad nema.\n    let since = inside[plate];\n    inside.remove(plate);\n    Some(hour - since)\n}\n",
  "with_entry": "use std::collections::HashMap;\nuse std::collections::hash_map::Entry;\nuse std::hash::BuildHasher;\n\n/// Prolazak kroz rampu. Vraća sate za naplatu, ili `None` pri ulasku.\npub fn pass<'a, S: BuildHasher>(\n    inside: &mut HashMap<&'a str, u32, S>,\n    plate: &'a str,\n    hour: u32,\n) -> Option<u32> {\n    // Jedino traženje. Rezultat je mesto u mapi, puno ili prazno.\n    match inside.entry(plate) {\n        Entry::Vacant(place) => {\n            // Mesto je već poznato, pa se samo popuni.\n            place.insert(hour);\n            None\n        }\n        // Isto mesto daje vrednost i ujedno se prazni.\n        Entry::Occupied(place) => Some(hour - place.remove()),\n    }\n}\n",
  "with_remove": "use std::collections::HashMap;\nuse std::hash::BuildHasher;\n\n/// Prolazak kroz rampu. Vraća sate za naplatu, ili `None` pri ulasku.\npub fn pass<'a, S: BuildHasher>(\n    inside: &mut HashMap<&'a str, u32, S>,\n    plate: &'a str,\n    hour: u32,\n) -> Option<u32> {\n    // Pokušaj i odgovor su isti poziv: ako ga ima, već je izvađen.\n    if let Some(since) = inside.remove(plate) {\n        return Some(hour - since);\n    }\n    // Nije bilo unutra. Ključ se traži drugi put, sada za upis.\n    inside.insert(plate, hour);\n    None\n}\n"
 },
 "bench": {
  "pogled": [
   {
    "n": 10,
    "with_contains": 1429.3,
    "with_remove": 976.8,
    "with_entry": 666.7
   },
   {
    "n": 100,
    "with_contains": 14787.9,
    "with_remove": 10473,
    "with_entry": 7145.3
   },
   {
    "n": 1000,
    "with_contains": 146596.2,
    "with_remove": 99071,
    "with_entry": 67334.1
   },
   {
    "n": 10000,
    "with_contains": 1598065.1,
    "with_remove": 1119474.9,
    "with_entry": 804292.2
   },
   {
    "n": 100000,
    "with_contains": 18087660,
    "with_remove": 13867427,
    "with_entry": 11200598
   }
  ],
  "vlasnistvo": [
   {
    "n": 10,
    "with_contains": 1719.8,
    "with_remove": 1325.5,
    "with_entry": 1257,
    "hits_entry": 976,
    "hits_get_mut": 565.6
   },
   {
    "n": 100,
    "with_contains": 19298.8,
    "with_remove": 12959.8,
    "with_entry": 11763.2,
    "hits_entry": 9898.7,
    "hits_get_mut": 5521.4
   },
   {
    "n": 1000,
    "with_contains": 177669.7,
    "with_remove": 130485.5,
    "with_entry": 120817.3,
    "hits_entry": 99240.2,
    "hits_get_mut": 59901
   },
   {
    "n": 10000,
    "with_contains": 2027550.8,
    "with_remove": 1569239.5,
    "with_entry": 1455080.9,
    "hits_entry": 1370035.8,
    "hits_get_mut": 962374.6
   },
   {
    "n": 100000,
    "with_contains": 27930471,
    "with_remove": 24288215,
    "with_entry": 19882703,
    "hits_entry": 22662739,
    "hits_get_mut": 18970201
   }
  ]
 },
 "concepts": []
};
