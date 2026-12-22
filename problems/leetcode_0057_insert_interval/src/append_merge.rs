//! Dodaj nov interval na kraj, pa reši prethodni zadatak: sortiraj i spoji.
//! Vreme O(n log n), dodatna memorija O(n).

pub fn insert(mut intervals: Vec<Vec<i32>>, new_interval: Vec<i32>) -> Vec<Vec<i32>> {
    intervals.push(new_interval);

    // Sada samo poslednji stoji na pogrešnom mestu, ali se sortira sve.
    intervals.sort_unstable_by_key(|it| it[0]);

    let mut merged: Vec<Vec<i32>> = Vec::with_capacity(intervals.len());
    for it in intervals {
        match merged.last_mut() {
            // Počinje pre kraja poslednjeg, ili baš na njemu: produži ga.
            Some(group) if it[0] <= group[1] => group[1] = group[1].max(it[1]),
            // Između je rupa, ili je ovo prvi.
            _ => merged.push(it),
        }
    }
    merged
}
