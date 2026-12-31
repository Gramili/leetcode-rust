use std::collections::HashMap;
use std::sync::LazyLock;

type Rates = HashMap<&'static str, u32>;

/// Stope poreza u procentima. Tekst je deo programa.
const TABLE: &str = "hleb 10\nknjiga 10\nlampa 20";

/// Uz mesto stoji i funkcija koja ga popuni, jednom.
static RATES: LazyLock<Rates> = LazyLock::new(|| parse(TABLE));

fn parse(text: &'static str) -> Rates {
    let row = |line: &'static str| {
        let (name, rate) = line.split_once(' ')?;
        Some((name, rate.parse().ok()?))
    };
    text.lines().filter_map(row).collect()
}

/// Stopa za robu. Tabela nastane pri prvom pozivu.
pub fn rate(name: &str) -> Option<u32> {
    // Prvi pristup pravi tabelu; ko stigne usred toga, sačeka.
    RATES.get(name).copied()
}
