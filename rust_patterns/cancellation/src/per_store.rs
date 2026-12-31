use std::sync::atomic::{AtomicBool, Ordering};

/// Zbir po prodavnici, dok neko ne podigne `stop`.
pub fn report<'a>(
    stores: &[(&'a str, u32)],
    mut read: impl FnMut(&str, u32) -> u32,
    stop: &AtomicBool,
) -> Vec<(&'a str, u32)> {
    let mut rows = Vec::new();
    for &(name, pages) in stores {
        // Pita se samo ovde, pa započeta prodavnica ide do kraja.
        if stop.load(Ordering::Relaxed) {
            break;
        }
        let mut sum = 0;
        for page in 1..=pages {
            sum += read(name, page);
        }
        rows.push((name, sum));
    }
    // Isti tip i za ceo i za prekinut izveštaj.
    rows
}
