//! Redom: iz svakog broja izračunaj sledeći, k - 1 puta.

pub fn find_kth_number(n: i32, k: i32) -> i32 {
    // x · 10 ≤ n je isto što i x ≤ n / 10, a ne može da se prelije
    let last_parent = n / 10;
    let mut x = 1;
    for _ in 1..k {
        if x <= last_parent {
            // ima nastavak: prvi je onaj sa dopisanom nulom
            x *= 10;
        } else {
            // iza devetke i iza n nema brata: skida se poslednja cifra
            while x % 10 == 9 || x == n {
                x /= 10;
            }
            x += 1;
        }
    }
    x
}
