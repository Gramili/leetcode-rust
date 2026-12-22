/// Koliko novca se vraća kupcu. Stanje porudžbine je običan tekst.
pub fn refund(state: &str, amount: u32) -> u32 {
    match state {
        "paid" => amount,
        "returned" => amount,
        // Tekstova ima beskonačno, pa je ova grana obavezna.
        _ => 0,
    }
}

/// Zbir za ceo spisak porudžbina.
pub fn total(orders: &[(&str, u32)]) -> u32 {
    orders
        .iter()
        .map(|&(state, amount)| refund(state, amount))
        .sum()
}
