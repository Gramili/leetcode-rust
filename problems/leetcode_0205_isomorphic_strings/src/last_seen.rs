//! Poslednje mesto: oba slova moraju da su poslednji put viđena zajedno.
//! Vreme O(n), dodatna memorija O(1).

pub fn is_isomorphic(s: String, t: String) -> bool {
    // Za svaki od 256 bajtova: redni broj mesta gde je poslednji put bio,
    // brojano od jedan. Nula znači da još nije viđen.
    let mut last_s = [0; 256];
    let mut last_t = [0; 256];

    for (place, (a, b)) in (1..).zip(s.bytes().zip(t.bytes())) {
        let seen_a = &mut last_s[usize::from(a)];
        let seen_b = &mut last_t[usize::from(b)];

        // Jedno poređenje: oba nova, ili oba poslednji put na istom mestu.
        if seen_a != seen_b {
            return false;
        }
        *seen_a = place;
        *seen_b = place;
    }
    true
}
