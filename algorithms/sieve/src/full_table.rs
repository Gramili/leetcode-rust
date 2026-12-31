//! Eratostenovo sito sa jednim bajtom po broju.
//! O(n log log n) upisa, ali niz od n bajtova.

/// Koliko ima prostih brojeva do n, zajedno sa n.
pub fn count(n: usize) -> usize {
    if n < 2 {
        return 0;
    }
    // Mesto m odgovara broju m, zato je dužina n + 1.
    let mut crossed = vec![false; n + 1];
    let mut p = 2;
    // Najmanji činilac složenog broja nije veći od njegovog korena.
    while p * p <= n {
        if !crossed[p] {
            // Manji umnošci imaju činilac manji od p i već su precrtani.
            let mut multiple = p * p;
            while multiple <= n {
                crossed[multiple] = true;
                multiple += p;
            }
        }
        p += 1;
    }
    // Brojevi 0 i 1 nisu prosti, a niko ih nije precrtao.
    crossed[2..].iter().filter(|&&gone| !gone).count()
}
