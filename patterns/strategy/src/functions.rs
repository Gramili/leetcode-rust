/// Tarifa je naziv i funkcija. Poseban trait nije potreban.
#[derive(Clone, Copy)]
pub struct Tariff {
    pub name: &'static str,
    pub price: fn(u32) -> u32,
}

/// Sve tarife na jednom mestu; formula stoji uz naziv.
pub const TARIFFS: [Tariff; 3] = [
    Tariff {
        name: "pošta",
        price: |kilos| 200 + 60 * kilos,
    },
    Tariff {
        name: "kurir",
        price: |kilos| 380 + 30 * kilos.saturating_sub(2),
    },
    Tariff {
        name: "paketomat",
        price: |kilos| if kilos > 3 { 500 } else { 300 },
    },
];

/// Radi za bilo koji spisak tarifa, i za one iz drugog paketa.
pub fn cheapest(offered: &[Tariff], kilos: u32) -> Option<Tariff> {
    // Zagrade: poziva se funkcija iz polja, a ne metoda `price`.
    let best = offered.iter().min_by_key(|t| (t.price)(kilos));
    best.copied()
}

pub fn run(names: &[&str], grams: u32) -> String {
    let kilos = grams.div_ceil(1000);
    // Redosled iz unosa odlučuje kad su dve cene iste.
    let offered: Vec<Tariff> = names
        .iter()
        .filter_map(|name| TARIFFS.iter().find(|t| t.name == *name))
        .copied()
        .collect();
    let Some(best) = cheapest(&offered, kilos) else {
        return "nema ponuđenih načina".to_string();
    };
    let (promised, charged) = ((best.price)(kilos), (best.price)(kilos));
    format!("{}: obećano {promised}, naplaćeno {charged}", best.name)
}
