//! Redom po kraju; strela ide u kraj prvog balona koji nije pogođen.
//! Vreme O(n log n), memorija O(n).

pub fn find_min_arrow_shots(points: Vec<Vec<i32>>) -> i32 {
    let mut spans: Vec<(i32, i32)> = points.iter().map(|v| (v[0], v[1])).collect();
    spans.sort_unstable_by_key(|span| span.1);
    let mut arrows = 0;
    // Mesto poslednje strele. Najmanji i32 ne bi bio dobra oznaka za
    // „još nijedna“, jer balon sme da počne baš u njemu.
    let mut shot = None;
    for &(start, end) in &spans {
        // None je manje od svakog Some, pa prvi balon uvek traži strelu.
        if shot < Some(start) {
            arrows += 1;
            shot = Some(end);
        }
    }
    arrows
}
