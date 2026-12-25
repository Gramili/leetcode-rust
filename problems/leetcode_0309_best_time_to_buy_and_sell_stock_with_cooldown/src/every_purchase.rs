//! Za svaki dan prodaje isproba svaki raniji dan kupovine.

/// Najbolja zarada do svakog dana se pamti, pa se početak ne računa ponovo.
pub fn max_profit(prices: Vec<i32>) -> i32 {
    // done[k]: najveća zarada kad se trguje samo u prvih k dana.
    let mut done = vec![0; prices.len() + 1];
    for (sell, &price) in prices.iter().enumerate() {
        // Ako se danas ne prodaje, ostaje jučerašnji odgovor.
        let mut best = done[sell];
        for buy in 0..sell {
            // Dan pre kupovine je pauza, pa se računa bez njega. Pre dana 0
            // nema ničega, i tu je zarada takođe nula.
            let before = done[buy.saturating_sub(1)];
            best = best.max(before + price - prices[buy]);
        }
        done[sell + 1] = best;
    }
    done[prices.len()]
}
