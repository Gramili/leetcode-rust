//! Jedan prolaz koji pamti najnižu cenu do sada i najveću zaradu.
//! Vreme O(n), dodatna memorija O(1).

pub fn max_profit(prices: Vec<i32>) -> i32 {
    let mut cheapest = i32::MAX;
    let mut best = 0;

    for &price in &prices {
        // Prodaja danas, uz kupovinu najjeftinijeg ranijeg dana.
        best = best.max(price - cheapest);
        // Tek posle toga današnja cena postaje kandidat za kupovinu.
        cheapest = cheapest.min(price);
    }
    best
}
