//! Član po član u petlji, sa dva niza koji menjaju uloge.
//! Vreme O(1,3ⁿ), dodatna memorija O(1,3ⁿ).

pub fn count_and_say(n: i32) -> String {
    // Mesta za 32 cifre odmah: prvih jedanaest članova staje bez traženja
    // nove memorije, a ostali dalje rastu sami.
    let mut term = Vec::with_capacity(32);
    let mut next = Vec::with_capacity(32);
    term.push(b'1');

    for _ in 1..n {
        // Prazni niz, ali zadržava memoriju koju je već zauzeo.
        next.clear();

        let mut start = 0;
        while start < term.len() {
            // Idi udesno dok traje ista cifra. Grupa je od start do end.
            let digit = term[start];
            let mut end = start + 1;
            while end < term.len() && term[end] == digit {
                end += 1;
            }

            // U ovom nizu nijedna grupa nije duža od tri, pa dužina uvek
            // staje u jednu cifru.
            next.push(b'0' + (end - start) as u8);
            next.push(digit);
            start = end;
        }

        // Novi član postaje polazni, a stari se prepisuje u sledećem krugu.
        std::mem::swap(&mut term, &mut next);
    }

    String::from_utf8(term).expect("samo cifre")
}
