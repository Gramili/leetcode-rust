//! Redom po početku; pamti se dokle seže zajednički deo tekuće grupe.
//! Vreme O(n log n), memorija O(n).

pub fn find_min_arrow_shots(points: Vec<Vec<i32>>) -> i32 {
    let mut spans: Vec<(i32, i32)> = points.iter().map(|v| (v[0], v[1])).collect();
    spans.sort_unstable_by_key(|span| span.0);
    let mut arrows = 0;
    // Desna ivica dela koji je zajednički celoj grupi. Leva ne treba:
    // to je uvek početak poslednjeg balona.
    let mut shared_end = None;
    for (start, end) in spans {
        shared_end = match shared_end {
            // Balon hvata zajednički deo, pa ulazi u grupu i sužava ga.
            Some(until) if start <= until => Some(end.min(until)),
            // Ne hvata ga: grupa je gotova, i počinje nova.
            _ => {
                arrows += 1;
                Some(end)
            }
        };
    }
    arrows
}
