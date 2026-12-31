use std::collections::HashMap;

type Rates = HashMap<&'static str, u32>;

/// Stope poreza u procentima. Tekst je deo programa.
const TABLE: &str = "hleb 10\nknjiga 10\nlampa 20";

static mut RATES: Option<Rates> = None;

fn parse(text: &'static str) -> Rates {
    let row = |line: &'static str| {
        let (name, rate) = line.split_once(' ')?;
        Some((name, rate.parse().ok()?))
    };
    text.lines().filter_map(row).collect()
}

/// Stopa za robu. Tabela nastane pri prvom pozivu.
// U izdanju 2024 ovo je greška dok se provera ne isključi.
#[allow(static_mut_refs)]
pub fn rate(name: &str) -> Option<u32> {
    // SAFETY: važi samo ako ovo nikad ne zovu dve niti odjednom.
    // Potpis to ne traži, i niko to ne proverava.
    unsafe {
        if RATES.is_none() {
            // Dodela pusti staru vrednost, ako je u međuvremenu ima.
            RATES = Some(parse(TABLE));
        }
        RATES.as_ref()?.get(name).copied()
    }
}
