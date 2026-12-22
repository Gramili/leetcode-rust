//! Najmanji sa obe strane: levi minimum i desni minimum za svaku boju.

/// „Svi osim ovog“ su sve boje pre njega i sve boje posle njega.
pub fn min_cost_ii(costs: Vec<Vec<i32>>) -> i32 {
    const NONE: i32 = i32::MAX / 2; // sabira se, pa mora da ima mesta
    let k = costs[0].len();
    let mut sums = vec![0; k];
    let mut right = vec![NONE; k + 1];
    for (i, house) in costs.iter().enumerate() {
        if i == 0 {
            sums.copy_from_slice(house);
            continue;
        }
        // right[c]: najmanji zbir među bojama od c do kraja
        for c in (0..k).rev() {
            right[c] = right[c + 1].min(sums[c]);
        }
        let mut left = NONE;
        for c in 0..k {
            let best = left.min(right[c + 1]);
            // stari zbir uđe u levi minimum, pa tek onda sme da nestane
            left = left.min(sums[c]);
            sums[c] = house[c] + best;
        }
    }
    sums.into_iter().min().unwrap_or(0)
}
