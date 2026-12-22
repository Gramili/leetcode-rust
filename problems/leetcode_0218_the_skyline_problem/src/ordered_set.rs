//! Linija staje na svakoj ivici. Uz sebe nosi uređen skup zgrada na njoj:
//! leva ivica dodaje zgradu, desna je briše, a najviša je poslednja.

use std::collections::BTreeSet;

/// Vreme O(n log n), dodatna memorija O(n).
pub fn get_skyline(buildings: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    // Svaka zgrada ima dva događaja: (mesto, koja je zgrada).
    let mut events: Vec<(i32, usize)> = Vec::new();
    for (i, b) in buildings.iter().enumerate() {
        events.push((b[0], i));
        events.push((b[1], i));
    }
    events.sort_unstable();

    // Uz visinu ide i broj zgrade, da bi dve iste visine ostale dve.
    let mut alive: BTreeSet<(i32, usize)> = BTreeSet::new();
    let mut outline: Vec<Vec<i32>> = Vec::new();
    // Sve ivice na istom mestu se obrade zajedno, pa tek onda gleda visina.
    for stop in events.chunk_by(|a, b| a.0 == b.0) {
        let x = stop[0].0;
        for &(_, i) in stop {
            let b = &buildings[i];
            if b[0] == x {
                alive.insert((b[2], i));
            } else {
                alive.remove(&(b[2], i));
            }
        }
        let height = alive.last().map_or(0, |&(height, _)| height);
        if outline.last().map_or(0, |point| point[1]) != height {
            outline.push(vec![x, height]);
        }
    }
    outline
}
