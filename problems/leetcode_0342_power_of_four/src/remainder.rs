//! Ostatak pri deljenju sa 3: među stepenima dvojke ga četvorka odaje.

/// Jedna jedinica u zapisu, i ostatak 1 pri deljenju sa 3.
pub fn is_power_of_four(n: i32) -> bool {
    // presek briše najnižu jedinicu; nula znači da je bila jedina
    let one_bit = n > 0 && n & (n - 1) == 0;
    // 4 = 3 + 1, pa svako množenje sa 4 ostatak ostavi na 1; stepeni
    // dvojke koji nisu stepeni četvorke imaju još jednu dvojku: ostatak 2
    one_bit && n % 3 == 1
}
