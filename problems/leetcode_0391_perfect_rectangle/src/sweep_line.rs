//! Uspravna linija ide sleva nadesno i drži uređene otvorene odsečke.

use std::collections::BTreeMap;

/// Vreme O(n log n), dodatna memorija O(n).
pub fn is_rectangle_cover(rectangles: Vec<Vec<i32>>) -> bool {
    // Svaki pravougaonik ima dva događaja: (x, otvara li se, dole, gore).
    // Pošto je false < true, na istom x zatvaranja dolaze pre otvaranja.
    let mut events = Vec::with_capacity(2 * rectangles.len());
    let (mut low, mut high) = (i32::MAX, i32::MIN);
    for r in &rectangles {
        events.push((r[0], true, r[1], r[3]));
        events.push((r[2], false, r[1], r[3]));
        (low, high) = (low.min(r[1]), high.max(r[3]));
    }
    events.sort_unstable();
    let end = events.last().map_or(0, |e| e.0);

    // Odsečci koje linija upravo seče: početak -> kraj, bez preklapanja.
    let mut open: BTreeMap<i32, i32> = BTreeMap::new();
    let mut covered = 0;
    for stop in events.chunk_by(|a, b| a.0 == b.0) {
        for &(_, starts, y1, y2) in stop {
            if !starts {
                open.remove(&y1);
                covered -= y2 - y1;
                continue;
            }
            // Prvi odsečak koji počinje ispod y2 je jedini mogući sused:
            // ako se završava iznad y1, preklapaju se.
            let below = open.range(..y2).next_back();
            if below.is_some_and(|(_, &top)| top > y1) {
                return false;
            }
            open.insert(y1, y2);
            covered += y2 - y1;
        }
        // Desno od ove linije mora da bude pokrivena cela visina, osim
        // na desnoj ivici, gde se sve zatvara.
        if stop[0].0 != end && covered != high - low {
            return false;
        }
    }
    true
}
