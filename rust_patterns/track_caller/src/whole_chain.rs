/// Brojevi jednog dana u prodavnici.
pub struct Day {
    pub orders: u32,
    pub paid: u32,
    pub returned: u32,
    pub reviews: u32,
    pub praise: u32,
}

/// Koliko je `part` od `total`, u procentima.
///
/// # Panics
///
/// Kad je `total` nula. To proverava onaj ko zove.
#[track_caller]
fn share(part: u32, total: u32) -> u32 {
    assert!(total > 0, "share: total je 0");
    part * 100 / total
}

/// Jedan red izveštaja. Samo prosleđuje, pa i on nosi oznaku.
#[track_caller]
fn row(name: &str, part: u32, total: u32) -> String {
    format!("{name}: {} %", share(part, total))
}

pub fn report(day: &Day) -> Vec<String> {
    vec![
        row("plaćeno", day.paid, day.orders),
        row("vraćeno", day.returned, day.paid),
        // Bez ijedne ocene je `day.reviews` nula.
        row("pohvale", day.praise, day.reviews),
    ]
}
