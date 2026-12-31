use std::collections::HashMap;
use std::sync::OnceLock;

type Rates = HashMap<String, u32>;

/// Mesto je prazno dok neko ne donese vrednost.
static RATES: OnceLock<Rates> = OnceLock::new();

fn parse(text: &str) -> Rates {
    let row = |line: &str| {
        let (name, rate) = line.split_once(' ')?;
        Some((name.to_string(), rate.parse().ok()?))
    };
    text.lines().filter_map(row).collect()
}

/// Zove se jednom, na početku `main`-a, sa tekstom iz fajla.
/// `false`: tabela već postoji, i ova je odbačena.
pub fn install(text: &str) -> bool {
    RATES.set(parse(text)).is_ok()
}

/// Stopa za robu, iz tabele koju je doneo `install`.
pub fn rate(name: &str) -> Option<u32> {
    // Pitanje pre `install` je greška u programu, a ne u podacima.
    let rates = RATES.get().expect("stope još nisu učitane");
    rates.get(name).copied()
}
