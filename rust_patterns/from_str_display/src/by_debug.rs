/// Iznos u parama: 1205 je 12 dinara i 5 para.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Money {
    pub cents: i64,
}

/// Po jedan iznos u redu, onako kako ga ispiše `derive(Debug)`.
pub fn save(list: &[Money]) -> String {
    list.iter().map(|m| format!("{m:?}\n")).collect()
}

/// Skida sve oko broja. Ime tipa i polja su sada deo formata.
fn read(line: &str) -> Option<Money> {
    let rest = line.strip_prefix("Money { cents: ")?;
    let cents = rest.strip_suffix(" }")?.parse().ok()?;
    Some(Money { cents })
}

pub fn load(text: &str) -> Vec<Option<Money>> {
    text.lines().map(read).collect()
}
