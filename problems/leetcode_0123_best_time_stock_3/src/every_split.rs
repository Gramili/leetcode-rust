//! Gruba sila: za svaku granicu između dana najbolja jedna trgovina levo
//! i najbolja desno. Vreme O(n²), dodatna memorija O(1).

pub fn max_profit(prices: Vec<i32>) -> i32 {
    /// Najveća zarada od jedne trgovine (zadatak 121).
    fn one_trade(days: &[i32]) -> i32 {
        let (mut cheapest, mut best) = (i32::MAX, 0);
        for &price in days {
            cheapest = cheapest.min(price);
            best = best.max(price - cheapest);
        }
        best
    }

    // Granica 0 znači da je leva strana prazna: samo jedna trgovina.
    (0..prices.len())
        .map(|split| {
            let (left, right) = prices.split_at(split);
            one_trade(left) + one_trade(right)
        })
        .max()
        .unwrap_or(0)
}
