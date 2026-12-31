/// Jedan red izveštaja za jedan putni nalog.
pub fn describe(stops: &[&str]) -> String {
    let (Some(from), Some(to)) = (stops.first(), stops.last()) else {
        return "nema vožnje".to_string();
    };
    // Kad opseg ne postoji, get vrati None, pa je `via` prazno.
    let via = stops.get(1..stops.len() - 1).unwrap_or_default();
    if via.is_empty() {
        return format!("{from} → {to}");
    }
    format!("{from} → {to}, preko: {}", via.join(", "))
}

/// Ceo izveštaj: po jedan red za svaki nalog.
pub fn report(orders: &[Vec<&str>]) -> Vec<String> {
    orders.iter().map(|stops| describe(stops)).collect()
}
