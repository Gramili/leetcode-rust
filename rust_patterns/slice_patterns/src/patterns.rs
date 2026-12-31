/// Jedan red izveštaja za jedan putni nalog.
pub fn describe(stops: &[&str]) -> String {
    // Svaka grana kaže koliko mesta očekuje i kako se koje zove.
    match stops {
        [] => "nema vožnje".to_string(),
        [only] => format!("{only}, rad u mestu"),
        [from, to] => format!("{from} → {to}"),
        // Dva kraja su izdvojena, a `via` je pogled na ostatak.
        [from, via @ .., to] => {
            format!("{from} → {to}, preko: {}", via.join(", "))
        }
    }
}

/// Ceo izveštaj: po jedan red za svaki nalog.
pub fn report(orders: &[Vec<&str>]) -> Vec<String> {
    orders.iter().map(|stops| describe(stops)).collect()
}
