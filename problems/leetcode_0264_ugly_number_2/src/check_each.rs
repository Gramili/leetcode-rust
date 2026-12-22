//! Provera redom: idi od jedinice i broji one koji su ružni.

/// Prođe i kroz sve brojeve koji nisu ružni, a takvih je ogromna većina.
pub fn nth_ugly_number(n: i32) -> i32 {
    /// Provera iz zadatka 263; brojevi su ovde uvek pozitivni.
    fn is_ugly(mut rest: i32) -> bool {
        for p in [2, 3, 5] {
            while rest % p == 0 {
                rest /= p;
            }
        }
        rest == 1
    }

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
