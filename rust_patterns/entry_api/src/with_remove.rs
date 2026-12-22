use std::collections::HashMap;
use std::hash::BuildHasher;

/// Prolazak kroz rampu. Vraća sate za naplatu, ili `None` pri ulasku.
pub fn pass<'a, S: BuildHasher>(
    inside: &mut HashMap<&'a str, u32, S>,
    plate: &'a str,
    hour: u32,
) -> Option<u32> {
    // Pokušaj i odgovor su isti poziv: ako ga ima, već je izvađen.
    if let Some(since) = inside.remove(plate) {
        return Some(hour - since);
    }
    // Nije bilo unutra. Ključ se traži drugi put, sada za upis.
    inside.insert(plate, hour);
    None
}
