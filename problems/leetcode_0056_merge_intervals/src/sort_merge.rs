//! Sortiraj po početku, pa svaki uporedi samo sa poslednjim spojenim.
//! Vreme O(n log n), dodatna memorija O(n). Ovo je izabrano rešenje.

pub fn merge(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    // Svaki interval je poseban Vec negde u memoriji. Parovi stoje jedan
    // do drugog, pa ih sortiranje čita i premešta mnogo brže.
    let mut pairs: Vec<_> = intervals.iter().map(|it| (it[0], it[1])).collect();
    pairs.sort_unstable_by_key(|&(start, _)| start);

    // Spojeni se upisuju preko ulaza; prvih count je gotovo.
    let mut count = 0;
    for (start, end) in pairs {
        match intervals[..count].last_mut() {
            // Počinje pre kraja poslednjeg, ili baš na njemu: produži ga.
            // Bez max bi kraći interval unutar dužeg pokvario kraj.
            Some(group) if start <= group[1] => group[1] = group[1].max(end),
            // Između je rupa, ili je ovo prvi: počinje nova celina.
            _ => {
                intervals[count].copy_from_slice(&[start, end]);
                count += 1;
            }
        }
    }

    // Ostatak su stari podaci koji više nisu potrebni.
    intervals.truncate(count);
    intervals
}
