/// Jedan red izveštaja za jedan putni nalog.
pub fn describe(stops: &[&str]) -> String {
    let from = stops[0];
    let to = stops[stops.len() - 1];
    // Sve između prvog i poslednjeg mesta.
    let via = &stops[1..stops.len() - 1];
    if via.is_empty() {
        return format!("{from} → {to}");
    }
    format!("{from} → {to}, preko: {}", via.join(", "))
}

/// Ceo izveštaj: po jedan red za svaki nalog.
pub fn report(orders: &[Vec<&str>]) -> Vec<String> {
    orders.iter().map(|stops| describe(stops)).collect()
}
