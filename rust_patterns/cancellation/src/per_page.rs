use std::sync::atomic::{AtomicBool, Ordering};

/// Pozivalac ne može do redova dok ne pogleda koji je slučaj.
#[derive(Debug, PartialEq)]
pub enum Report<'a> {
    Complete(Vec<(&'a str, u32)>),
    /// Prekinuto. Unutra su samo prodavnice pročitane do kraja.
    Partial(Vec<(&'a str, u32)>),
}

/// Zbir po prodavnici, dok neko ne podigne `stop`.
pub fn report<'a>(
    stores: &[(&'a str, u32)],
    mut read: impl FnMut(&str, u32) -> u32,
    stop: &AtomicBool,
) -> Report<'a> {
    let mut rows = Vec::new();
    for &(name, pages) in stores {
        let mut sum = 0;
        for page in 1..=pages {
            // Pred svaki spor korak; započeti sum se ovde odbacuje.
            if stop.load(Ordering::Relaxed) {
                return Report::Partial(rows);
            }
            sum += read(name, page);
        }
        rows.push((name, sum));
    }
    Report::Complete(rows)
}
