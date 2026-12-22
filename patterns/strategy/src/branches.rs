/// Naplata: cena izabranog načina za započete kilograme.
pub fn charge(kind: &str, kilos: u32) -> u32 {
    match kind {
        "pošta" => 200 + 60 * kilos,
        // Kurir je od januara skuplji: 30 za svaki kilogram preko dva.
        "kurir" => 380 + 30 * kilos.saturating_sub(2),
        "paketomat" if kilos > 3 => 500,
        "paketomat" => 300,
        _ => 0,
    }
}

/// Predlog u korpi: koji je način najpovoljniji i po kojoj ceni.
pub fn cheapest<'a>(offered: &[&'a str], kilos: u32) -> (&'a str, u32) {
    let mut best = ("", u32::MAX);
    for &kind in offered {
        // Isto grananje još jednom, i u njemu stara cena kurira.
        let price = match kind {
            "pošta" => 200 + 60 * kilos,
            "kurir" => 380,
            "paketomat" if kilos > 3 => 500,
            "paketomat" => 300,
            _ => continue,
        };
        if price < best.1 {
            best = (kind, price);
        }
    }
    best
}

pub fn run(offered: &[&str], grams: u32) -> String {
    let kilos = grams.div_ceil(1000);
    let (kind, promised) = cheapest(offered, kilos);
    let charged = charge(kind, kilos);
    format!("{kind}: obećano {promised}, naplaćeno {charged}")
}
