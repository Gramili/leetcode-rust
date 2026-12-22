//! Kazna po trgovini: umesto brojanja trgovina, svaka se naplati.

/// Vreme O(n log C), gde je C najveća cena; dodatna memorija O(1).
pub fn max_profit(k: i32, prices: Vec<i32>) -> i32 {
    /// Najveća zarada kad svaka trgovina košta `fee`, i koliko je
    /// trgovina za nju najmanje potrebno. Broj trgovina je ovde negativan,
    /// pa običan `max` nad parom kod iste zarade bira manje trgovina.
    fn with_fee(prices: &[i32], fee: i32) -> (i32, i32) {
        let (mut free, mut hold) = ((0, 0), (i32::MIN / 2, 0));
        for &price in prices {
            free = free.max((hold.0 + price, hold.1));
            hold = hold.max((free.0 - price - fee, free.1 - 1));
        }
        (free.0, -free.1)
    }

    // kad je kazna kao najveća cena, nijedna trgovina se ne isplati
    let dearest = prices.iter().fold(0, |top, &p| top.max(p));
    let (mut low, mut high) = (0, dearest);
    while low < high {
        let fee = low + (high - low) / 2;
        // veća kazna nikad ne traži više trgovina
        if with_fee(&prices, fee).1 <= k {
            high = fee;
        } else {
            low = fee + 1;
        }
    }
    // najmanja dovoljna kazna; naplaćeno se na kraju vrati
    with_fee(&prices, low).0 + low * k
}
