//! Po jedan pokazivač za svaki činilac; najmanji se traži redom.

/// Svaki član osim prvog je neki zadati činilac puta raniji član.
pub fn nth_super_ugly_number(n: i32, primes: Vec<i32>) -> i32 {
    let n = n as usize;
    let mut ugly = Vec::with_capacity(n);
    ugly.push(1);
    // at[k]: koji član čeka množenje k-tim činiocem
    // next[k]: taj proizvod, dakle kandidat k-tog činioca
    let mut at = vec![0; primes.len()];
    let mut next = primes.clone();
    while ugly.len() < n {
        let smallest = next.iter().copied().fold(i32::MAX, i32::min);
        ugly.push(smallest);
        let lanes = next.iter_mut().zip(&mut at).zip(&primes);
        for ((candidate, i), p) in lanes {
            // pomeraju se svi koji su ga ponudili, inače bi se ponovio
            if *candidate == smallest {
                *i += 1;
                // proizvod sme da ne stane: tada nikad nije najmanji
                *candidate = p.saturating_mul(ugly[*i]);
            }
        }
    }
    ugly[n - 1]
}
