//! Eratostenovo sito nad neparnim brojevima.

/// Precrta umnoške svakog prostog broja, pa prebroji šta je ostalo.
pub fn count_primes(n: i32) -> i32 {
    // ispod 3 nema neparnog prostog, a ni broja 2 (2 < 2 ne važi)
    if n < 3 {
        return 0;
    }
    let n = n as usize;
    // mesto i je broj 2i + 1, pa je mesto broja m jednako m / 2
    let mut crossed = vec![false; n / 2];
    let mut p = 3;
    // složen broj ispod n ima činilac ispod korena iz n
    while p * p < n {
        if !crossed[p / 2] {
            // manji umnošci imaju manji činilac i već su precrtani;
            // korak p po mestima je 2p po brojevima: samo neparni
            for slot in crossed[p * p / 2..].iter_mut().step_by(p) {
                *slot = true;
            }
        }
        p += 2;
    }
    // na mestu 0 je broj 1: nije prost, ali se broji umesto broja 2,
    // koji u nizu nema svoje mesto
    crossed.iter().filter(|&&gone| !gone).count() as i32
}
