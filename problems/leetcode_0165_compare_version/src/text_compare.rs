//! Revizije se porede kao tekst: bez vodećih nula, prvo po dužini.

use std::cmp::Ordering;

/// Broj bez vodećih nula sa više cifara je veći. Kad su iste dužine,
/// veći je onaj koji je veći kao tekst. Zato broj nikad ne mora da se
/// izračuna, i nijedna revizija nije prevelika.
pub fn compare_version(version1: String, version2: String) -> i32 {
    /// Cifre bez vodećih nula. Revizija koje nema je prazan tekst, dakle
    /// isto što i nula.
    fn digits(part: Option<&str>) -> &str {
        part.unwrap_or("").trim_start_matches('0')
    }
    let (mut left, mut right) = (version1.split('.'), version2.split('.'));
    loop {
        let (a, b) = (left.next(), right.next());
        if a.is_none() && b.is_none() {
            return 0;
        }
        let (a, b) = (digits(a), digits(b));
        // "12" < "9" kao tekst, ali dužina to ispravlja pre poređenja
        match a.len().cmp(&b.len()).then_with(|| a.cmp(b)) {
            Ordering::Less => return -1,
            Ordering::Greater => return 1,
            Ordering::Equal => {}
        }
    }
}
