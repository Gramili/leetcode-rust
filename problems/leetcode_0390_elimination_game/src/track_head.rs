//! Prvi, korak i broj preostalih: ceo spisak opisan sa tri broja.

/// Preostali su uvek head, head + step, head + 2 · step i tako dalje.
pub fn last_remaining(n: i32) -> i32 {
    let (mut head, mut step, mut left) = (1, 1, n);
    let mut from_left = true;
    while left > 1 {
        // sleva prvi uvek otpada, a zdesna samo ako je preostalih neparno
        if from_left || left % 2 == 1 {
            head += step;
        }
        // između dva preostala nestao je po jedan
        step *= 2;
        left /= 2;
        from_left = !from_left;
    }
    head
}
