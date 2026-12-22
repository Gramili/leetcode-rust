/// Jedan korak obrade merenja.
pub trait Filter {
    fn apply(&self, x: i64) -> i64;
}

pub struct Plus(pub i64);
pub struct Times(pub i64);
pub struct AtMost(pub i64);

impl Filter for Plus {
    fn apply(&self, x: i64) -> i64 {
        x + self.0
    }
}

impl Filter for Times {
    fn apply(&self, x: i64) -> i64 {
        x * self.0
    }
}

impl Filter for AtMost {
    fn apply(&self, x: i64) -> i64 {
        x.min(self.0)
    }
}

/// Jedan red podešavanja, na primer `plus 3`.
pub fn parse(line: &str) -> Option<Box<dyn Filter>> {
    let (kind, amount) = line.split_once(' ')?;
    let amount = amount.parse().ok()?;
    // Svaka grana pravi drugi tip, a napolje izlazi isti: Box<dyn …>.
    match kind {
        "plus" => Some(Box::new(Plus(amount))),
        "puta" => Some(Box::new(Times(amount))),
        "najviše" => Some(Box::new(AtMost(amount))),
        _ => None,
    }
}

/// Jedna kopija za sve vrste, i za one koje tek neko bude napisao.
pub fn run(filters: &[Box<dyn Filter>], start: i64) -> i64 {
    let mut x = start;
    for filter in filters {
        // Adresa funkcije se čita iz tabele, dok program radi.
        x = filter.apply(x);
    }
    x
}
