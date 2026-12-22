use std::collections::HashMap;
use std::collections::hash_map::Entry;
use std::hash::BuildHasher;

/// Prolazak kroz rampu. Vraća sate za naplatu, ili `None` pri ulasku.
pub fn pass<'a, S: BuildHasher>(
    inside: &mut HashMap<&'a str, u32, S>,
    plate: &'a str,
    hour: u32,
) -> Option<u32> {
    // Jedino traženje. Rezultat je mesto u mapi, puno ili prazno.
    match inside.entry(plate) {
        Entry::Vacant(place) => {
            // Mesto je već poznato, pa se samo popuni.
            place.insert(hour);
            None
        }
        // Isto mesto daje vrednost i ujedno se prazni.
        Entry::Occupied(place) => Some(hour - place.remove()),
    }
}
