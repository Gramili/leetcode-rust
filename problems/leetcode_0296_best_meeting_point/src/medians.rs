//! Medijana redova i medijana kolona, svaka za sebe.
//! Vreme O(m · n), memorija O(m · n).

/// Mesto susreta je u srednjem redu i srednjoj koloni svih kuća.
pub fn min_total_distance(grid: Vec<Vec<i32>>) -> i32 {
    /// Zbir udaljenosti svih brojeva od srednjeg po veličini.
    fn to_median(places: &mut [i32]) -> i32 {
        let half = places.len() / 2;
        // Na mesto half dolazi srednji; ceo niz ne mora da se uredi.
        let (_, &mut median, _) = places.select_nth_unstable(half);
        places.iter().map(|p| (p - median).abs()).sum()
    }

    // Kuća je dva nezavisna broja, i svaki ide u svoj spisak.
    let (mut rows, mut cols) = (Vec::new(), Vec::new());
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == 1 {
                rows.push(r as i32);
                cols.push(c as i32);
            }
        }
    }
    to_median(&mut rows) + to_median(&mut cols)
}
