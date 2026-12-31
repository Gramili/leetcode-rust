use std::collections::HashMap;

/// Zbir cena iz porudžbine, i koliko naziva nema u cenovniku.
pub fn total(prices: &HashMap<String, u32>, order: &str) -> (u32, usize) {
    let (mut sum, mut unknown) = (0, 0);
    // Svaki name je pogled na deo porudžbine, bez svojih slova.
    for name in order.split(',').map(str::trim) {
        // String pozajmljuje svoja slova kao &str, pa može da se poredi.
        match prices.get(name) {
            Some(price) => sum += price,
            None => unknown += 1,
        }
    }
    (sum, unknown)
}
