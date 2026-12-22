/// Sve vrste koraka koje ovaj program poznaje.
pub enum Filter {
    Plus(i64),
    Times(i64),
    AtMost(i64),
}

impl Filter {
    /// Nova vrsta se ne prevodi dok ovde ne dobije svoju granu.
    pub fn apply(&self, x: i64) -> i64 {
        match self {
            Filter::Plus(amount) => x + amount,
            Filter::Times(factor) => x * factor,
            Filter::AtMost(limit) => x.min(*limit),
        }
    }
}

/// Jedan red podešavanja, na primer `plus 3`.
pub fn parse(line: &str) -> Option<Filter> {
    let (kind, amount) = line.split_once(' ')?;
    let amount = amount.parse().ok()?;
    match kind {
        "plus" => Some(Filter::Plus(amount)),
        "puta" => Some(Filter::Times(amount)),
        "najviše" => Some(Filter::AtMost(amount)),
        _ => None,
    }
}

/// Vrednosti stoje jedna do druge u nizu, bez pokazivača.
pub fn run(filters: &[Filter], start: i64) -> i64 {
    let mut x = start;
    for filter in filters {
        x = filter.apply(x);
    }
    x
}
