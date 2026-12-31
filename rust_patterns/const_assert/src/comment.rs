/// Do koliko kg, i cena u dinarima.
// VAŽNO: redovi moraju da idu od najmanje granice ka najvećoj!
const PRICES: &[(u32, u32)] = &[(2, 300), (10, 700), (20, 1100)];

/// Cena za paket: prvi red u koji paket staje.
pub fn price(kg: u32) -> Option<u32> {
    let row = PRICES.iter().find(|(limit, _)| kg <= *limit)?;
    Some(row.1)
}
