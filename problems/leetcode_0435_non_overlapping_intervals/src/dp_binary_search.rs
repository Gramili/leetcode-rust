//! Isti račun, ali se prethodnik nalazi binarnom pretragom po krajevima.
//! Vreme O(n log n), memorija O(n).

pub fn erase_overlap_intervals(intervals: Vec<Vec<i32>>) -> i32 {
    let mut spans: Vec<(i32, i32)> = intervals.iter().map(|v| (v[0], v[1])).collect();
    spans.sort_unstable_by_key(|span| span.1);
    // best[i]: najviše zadržanih među prvih i intervala, bez uslova
    // koji je poslednji. Zato ovaj niz nikad ne opada.
    let mut best = vec![0; spans.len() + 1];
    for (i, &(start, _)) in spans.iter().enumerate() {
        // Koliko ih se završava najkasnije na start: svi su na početku.
        let fits = spans[..i].partition_point(|span| span.1 <= start);
        // Ili se interval i izbaci, ili dođe posle najboljeg među njima.
        best[i + 1] = best[i].max(best[fits] + 1);
    }
    (spans.len() - best[spans.len()]) as i32
}
