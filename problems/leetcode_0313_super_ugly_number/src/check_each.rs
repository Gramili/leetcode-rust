//! Provera redom: svakom broju skini dozvoljene činioce i broji pogotke.

/// Broj je na spisku ako posle skidanja svih zadatih činilaca ostane 1.
pub fn nth_super_ugly_number(n: i32, primes: Vec<i32>) -> i32 {
    let is_ugly = |mut x: i32| {
        for p in &primes {
            while x % p == 0 {
                x /= p;
            }
        }
        x == 1
    };

    let mut found = 0;
    let mut x = 0;
    while found < n {
        x += 1;
        if is_ugly(x) {
            found += 1;
        }
    }
    x
}
