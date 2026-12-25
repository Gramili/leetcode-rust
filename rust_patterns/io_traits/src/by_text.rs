use std::num::ParseIntError;

/// Cena je poslednja reč u redu, na primer „hleb 120“.
fn price(line: &str) -> Result<u64, ParseIntError> {
    line.rsplit(' ').next().unwrap_or("").parse()
}

/// Od celog teksta stavki pravi zbir i ceo tekst izveštaja.
pub fn report(text: &str) -> Result<(u64, String), ParseIntError> {
    let mut total = 0;
    let mut out = String::new();
    for line in text.lines() {
        total += price(line)?;
        // Izveštaj raste u memoriji, red po red.
        out += &format!("{line} -> {total}\n");
    }
    // Upis je posao pozivaoca, pa i greška pri upisu.
    Ok((total, out))
}
