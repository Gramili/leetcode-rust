//! Probno deljenje: svaki broj se za sebe ispituje prostim deliocima.
//! Bez niza dužine n, ali prosti brojevi plaćaju punu cenu.

/// Koliko ima prostih brojeva do n, zajedno sa n.
pub fn count(n: usize) -> usize {
    // Kao delioci trebaju samo prosti brojevi do korena iz n.
    let root = n.isqrt();
    let mut divisors: Vec<usize> = Vec::new();
    let mut count = 0;
    for m in 2..=n {
        let mut prime = true;
        for &p in &divisors {
            // Složen broj ima činilac do svog korena; dalje se ne traži.
            if p * p > m {
                break;
            }
            if m % p == 0 {
                prime = false;
                break;
            }
        }
        if prime {
            count += 1;
            if m <= root {
                divisors.push(m);
            }
        }
    }
    count
}
