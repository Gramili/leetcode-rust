//! Podeli pa vladaj: najbolja trgovina je u levoj polovini, u desnoj, ili
//! kupuje levo a prodaje desno. Vreme O(n), dodatna memorija O(log n).

pub fn max_profit(prices: Vec<i32>) -> i32 {
    /// Za deo niza vraća (najnižu cenu, najvišu cenu, najveću zaradu).
    fn solve(part: &[i32]) -> (i32, i32, i32) {
        if let [price] = *part {
            // Jedan dan: kupiti i prodati se može samo po istoj ceni.
            return (price, price, 0);
        }
        let (left, right) = part.split_at(part.len() / 2);
        let (left_low, left_high, left_best) = solve(left);
        let (right_low, right_high, right_best) = solve(right);
        // Preko granice: najjeftinije levo, najskuplje desno.
        let across = right_high - left_low;
        let inside = left_best.max(right_best);
        (
            left_low.min(right_low),
            left_high.max(right_high),
            inside.max(across),
        )
    }
    solve(&prices).2
}
