use std::collections::HashMap;

/// Zbir cena iz porudžbine, i koliko naziva nema u cenovniku.
pub fn total(prices: &HashMap<String, u32>, order: &str) -> (u32, usize) {
    let (mut sum, mut unknown) = (0, 0);
    for name in order.split(',').map(str::trim) {
        // Ključ mape je String, pa se napravi String i za pitanje.
        let key = name.to_string();
        match prices.get(&key) {
            Some(price) => sum += price,
            None => unknown += 1,
        }
        // Ovde key nestaje; mapa ga je samo pogledala.
    }
    (sum, unknown)
}
