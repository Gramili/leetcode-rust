//! Zbir svih dnevnih rasta: svaki rast se uzme kao posebna trgovina.
//! Vreme O(n), dodatna memorija O(1).

pub fn max_profit(prices: Vec<i32>) -> i32 {
    prices
        .windows(2)
        // Pad se preskače: tog dana se akcija ne drži.
        .map(|day| (day[1] - day[0]).max(0))
        .sum()
}
