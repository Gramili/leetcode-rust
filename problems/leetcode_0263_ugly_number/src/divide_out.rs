//! Skidanje činilaca: podeli sa 2, 3 i 5 dok može, pa pogledaj ostatak.

/// Dozvoljeni činioci se uklone, i sve što preostane je nedozvoljeno.
pub fn is_ugly(n: i32) -> bool {
    if n <= 0 {
        return false; // nula bi se delila bez kraja
    }
    let mut rest = n;
    for p in [2, 3, 5] {
        while rest % p == 0 {
            rest /= p;
        }
    }
    rest == 1
}
