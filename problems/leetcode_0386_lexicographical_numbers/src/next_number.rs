//! Sledeći iz prethodnog: samo jedan broj u memoriji, bez steka.

/// Naniže množenjem sa 10, u stranu uvećanjem, naviše deljenjem.
pub fn lexical_order(n: i32) -> Vec<i32> {
    let mut order = Vec::with_capacity(n as usize);
    // x · 10 ≤ n je isto što i x ≤ n / 10, a ne može da se prelije
    let last_parent = n / 10;
    let mut x = 1;
    while order.len() < n as usize {
        if x <= last_parent {
            // ima nastavak: prvi je onaj sa dopisanom nulom
            order.push(x);
            x *= 10;
        } else {
            // ni braća posle x nemaju nastavke, pa su svi redom, do
            // devetke ili do samog n
            let last = (x / 10 * 10 + 9).min(n);
            order.extend(x..=last);
            x = last;
            // iza devetke i iza n nema brata: skida se poslednja cifra
            while x % 10 == 9 || x == n {
                x /= 10;
            }
            x += 1;
        }
    }
    order
}
