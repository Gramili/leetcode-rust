//! Radix sort od najniže cifre: četiri stabilna prolaza, bajt po bajt.
//! Vreme O(n) za ključeve od 32 bita, memorija O(n).

pub fn sort<T: Copy>(v: &mut [T], key: impl Fn(&T) -> i32) {
    let n = v.len();
    // Okrenut bit znaka stavlja negativne ispred pozitivnih.
    let bytes = |x: &T| (key(x) ^ i32::MIN).to_le_bytes();

    // Brojači za sve četiri cifre odjednom: red članova ne menja zbir.
    let mut count = [[0usize; 256]; 4];
    for x in v.iter() {
        for (d, byte) in bytes(x).into_iter().enumerate() {
            count[d][usize::from(byte)] += 1;
        }
    }

    let mut spare = v.to_vec();
    let (mut from, mut to) = (v, &mut spare[..]);
    let mut in_spare = false;
    // Od najniže cifre ka najvišoj.
    for (d, free) in count.iter_mut().enumerate() {
        // Svi imaju istu cifru: prolaz ne bi pomerio ništa.
        if free.contains(&n) {
            continue;
        }
        // Broj članova sa manjom cifrom je mesto prvog sa ovom.
        let mut next = 0;
        for slot in free.iter_mut() {
            let have = std::mem::replace(slot, next);
            next += have;
        }
        // Redom sleva: ista cifra zadržava red iz ranijih prolaza.
        for x in from.iter() {
            let at = &mut free[usize::from(bytes(x)[d])];
            to[*at] = *x;
            *at += 1;
        }
        // Izlaz ovog prolaza je ulaz sledećeg.
        std::mem::swap(&mut from, &mut to);
        in_spare = !in_spare;
    }
    // Posle neparnog broja prolaza rezultat je u pomoćnom nizu.
    if in_spare {
        to.copy_from_slice(from);
    }
}
