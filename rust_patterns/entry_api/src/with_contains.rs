use std::collections::HashMap;
use std::hash::BuildHasher;

/// Prolazak kroz rampu. Vraća sate za naplatu, ili `None` pri ulasku.
/// `S` je heš mape; na stranici običan, u testu onaj koji broji.
pub fn pass<'a, S: BuildHasher>(
    inside: &mut HashMap<&'a str, u32, S>,
    plate: &'a str,
    hour: u32,
) -> Option<u32> {
    // Prvo pitanje: da li je vozilo već unutra.
    if !inside.contains_key(plate) {
        // Mapa ne pamti odgovor, pa se mesto traži ispočetka.
        inside.insert(plate, hour);
        return None;
    }
    // Indeks bi izazvao paniku da provere iznad nema.
    let since = inside[plate];
    inside.remove(plate);
    Some(hour - since)
}
