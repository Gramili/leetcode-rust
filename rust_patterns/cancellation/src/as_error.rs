use std::sync::atomic::{AtomicBool, Ordering};

/// Posao je prekinut spolja; rezultata nema.
#[derive(Debug, PartialEq)]
pub struct Cancelled;

/// Jedno mesto za proveru, da ostatak koda piše samo `?`.
fn check(stop: &AtomicBool) -> Result<(), Cancelled> {
    if stop.load(Ordering::Relaxed) {
        Err(Cancelled)
    } else {
        Ok(())
    }
}

fn store_sum(
    name: &str,
    pages: u32,
    read: &mut impl FnMut(&str, u32) -> u32,
    stop: &AtomicBool,
) -> Result<u32, Cancelled> {
    let mut sum = 0;
    for page in 1..=pages {
        check(stop)?;
        sum += read(name, page);
    }
    Ok(sum)
}

/// Zbir po prodavnici: ili sve, ili `Cancelled`.
pub fn report<'a>(
    stores: &[(&'a str, u32)],
    mut read: impl FnMut(&str, u32) -> u32,
    stop: &AtomicBool,
) -> Result<Vec<(&'a str, u32)>, Cancelled> {
    let mut rows = Vec::new();
    for &(name, pages) in stores {
        // Prekid izlazi i odavde, a gotovi redovi nestaju sa njim.
        rows.push((name, store_sum(name, pages, &mut read, stop)?));
    }
    Ok(rows)
}
