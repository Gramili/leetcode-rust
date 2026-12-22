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

/// `F` je jedan tip, isti za ceo spisak. Za svaki tip sa kojim se
/// pozove, prevodilac pravi posebnu kopiju ove funkcije.
pub fn run<F: Filter>(filters: &[F], start: i64) -> i64 {
    let mut x = start;
    for filter in filters {
        x = filter.apply(x);
    }
    x
}

/// Mešan spisak ne može u `&[F]`, pa svaka vrsta ima svoj.
pub fn run_grouped(
    plus: &[Plus],
    times: &[Times],
    at_most: &[AtMost],
    // Merenje pre prvog koraka.
    start: i64,
) -> i64 {
    let x = run(plus, start);
    let x = run(times, x);
    // Redosled iz podešavanja se ovde već izgubio.
    run(at_most, x)
}
