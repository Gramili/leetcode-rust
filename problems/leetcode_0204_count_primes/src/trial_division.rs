//! Svaki broj se posebno proverava deljenjem do svog korena.

/// Broji brojeve ispod n koje ne deli ništa od 2 do korena.
pub fn count_primes(n: i32) -> i32 {
    let is_prime = |k: i32| {
        // ako je k = a · b, manji činilac nije veći od korena iz k;
        // `<=`, jer kvadrat prostog broja deli samo njegov koren
        (2..).take_while(|d| d * d <= k).all(|d| k % d != 0)
    };
    // opseg 2..n je prazan za n do 2, pa poseban slučaj ne treba
    (2..n).filter(|&k| is_prime(k)).count() as i32
}
