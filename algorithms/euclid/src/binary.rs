//! Binarni postupak (Stein): umesto deljenja pomeranje i oduzimanje.
//! Najviše onoliko krugova koliko oba broja zajedno imaju bitova.

pub fn gcd(mut a: u64, mut b: u64) -> u64 {
    if a < b {
        (a, b) = (b, a);
    }
    // Nula nema poslednju jedinicu, pa u petlju ne sme da uđe.
    if b == 0 {
        return a;
    }
    // Kad je jedan mnogo duži, jedno deljenje menja mnogo krugova.
    if a >> 4 > b {
        a %= b;
        if a == 0 {
            return b;
        }
    }
    // Dvojke koje dele oba broja pripadaju odgovoru; vraćaju se na kraju.
    let shared = (a | b).trailing_zeros();
    // Dvojke koje ima samo jedan broj nisu zajedničke i smeju da odu.
    a >>= a.trailing_zeros();
    b >>= b.trailing_zeros();
    while a != b {
        // Oba su neparna, pa je razlika parna i sigurno se skraćuje.
        let diff = a.abs_diff(b);
        a = a.min(b);
        b = diff >> diff.trailing_zeros();
    }
    a << shared
}
