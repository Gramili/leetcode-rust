//! Formula: put je izbor koraka koji idu nadole, a takvih je C(m+n-2, m-1).
//! Vreme O(min(m, n)), memorija O(1). Ovo je izabrano rešenje.

pub fn unique_paths(m: i32, n: i32) -> i32 {
    // Koraka nadole je m - 1, a udesno n - 1. Svejedno je kojima biramo
    // mesta, pa uzimamo ređe: petlja je tada kraća.
    let few = (m.min(n) - 1) as u64;
    let many = (m.max(n) - 1) as u64;

    // Kad ređih koraka nema, put je jedan.
    let mut ways = 1;
    for k in 1..=few {
        // Pre ovog reda je ways = C(many + k - 1, k - 1), posle njega je
        // C(many + k, k). Prvo množenje, pa deljenje: tako je deljenje
        // uvek bez ostatka. Proizvod ume da pređe i32, zato u64.
        ways = ways * (many + k) / k;
    }

    // Zadatak garantuje da odgovor nije veći od 2 000 000 000.
    ways as i32
}
