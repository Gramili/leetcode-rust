//! Najveći zajednički delilac oduzimanjem manjeg broja od većeg.
//! Koraka ima onoliko koliko kvadrata staje u pravougaonik, dakle do a.

pub fn gcd(mut a: u64, mut b: u64) -> u64 {
    // Nula se od broja može oduzimati zauvek, pa se rešava unapred.
    if a == 0 || b == 0 {
        return a.max(b);
    }
    // Dok stranice nisu jednake, od duže se odseca jedan kvadrat.
    while a != b {
        if a > b {
            a -= b;
        } else {
            b -= a;
        }
    }
    // Ostao je kvadrat: to je najveća pločica.
    a
}
