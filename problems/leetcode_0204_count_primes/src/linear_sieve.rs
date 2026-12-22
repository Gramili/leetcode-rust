//! Linearno sito: svaki složen broj precrta samo njegov najmanji činilac.

/// Za svaki broj i precrtava i · p, za proste p do najmanjeg činioca i.
pub fn count_primes(n: i32) -> i32 {
    if n < 3 {
        return 0;
    }
    let n = n as usize;
    // mesto i je broj 2i + 1, kao i u običnom situ
    let mut crossed = vec![false; n / 2];
    let mut odd_primes = Vec::new();
    for i in (3..n).step_by(2) {
        if !crossed[i / 2] {
            odd_primes.push(i);
        }
        for &p in &odd_primes {
            if i * p >= n {
                break;
            }
            crossed[i * p / 2] = true;
            // p je najmanji činilac broja i. Za sledeći prost q bi
            // i · q imao manji činilac p, pa nije na redu ovde
            if i % p == 0 {
                break;
            }
        }
    }
    // još jedan za broj 2
    odd_primes.len() as i32 + 1
}
