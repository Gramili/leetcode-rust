/// Do koliko kg, i cena u dinarima.
const PRICES: &[(u32, u32)] = &[(2, 300), (10, 700), (20, 1100)];

/// Cena za paket: prvi red u koji paket staje.
pub fn price(kg: u32) -> Option<u32> {
    // Provera se izvrši kad neko prvi put zatraži cenu.
    let rising = PRICES.is_sorted_by(|a, b| a.0 < b.0);
    assert!(rising, "granice moraju da rastu");
    let row = PRICES.iter().find(|(limit, _)| kg <= *limit)?;
    Some(row.1)
}
