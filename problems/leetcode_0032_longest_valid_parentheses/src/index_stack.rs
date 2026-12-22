//! Stek mesta: na vrhu je uvek mesto neposredno pre ispravnog dela.
//! Vreme O(n), dodatna memorija O(n).

pub fn longest_valid_parentheses(s: String) -> i32 {
    let mut best = 0;
    // Na dnu je granica: zatvorena zagrada bez para. Pre početka teksta se
    // zamišlja jedna takva, na mestu -1.
    let mut stack = vec![-1];

    for (i, c) in (0..).zip(s.bytes()) {
        if c == b'(' {
            stack.push(i);
            continue;
        }

        // Skida otvorenu zagradu, a ako takve nema, onda samu granicu.
        stack.pop();
        match stack.last() {
            // Sve iza mesta before je ispravno, zaključno sa i.
            Some(before) => best = best.max(i - before),
            // Skinuta je granica: ova zagrada nema para, pa je ona nova.
            None => stack.push(i),
        }
    }

    best
}
