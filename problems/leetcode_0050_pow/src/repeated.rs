//! Po definiciji: množi x sam sa sobom n puta.
//! Vreme O(n), dodatna memorija O(1).

pub fn my_pow(x: f64, n: i32) -> f64 {
    let mut result = 1.0;

    // unsigned_abs, jer -i32::MIN ne staje u i32.
    for _ in 0..n.unsigned_abs() {
        result *= x;
    }

    // Negativan izložilac znači recipročnu vrednost.
    if n < 0 { 1.0 / result } else { result }
}
