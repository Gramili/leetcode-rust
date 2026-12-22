//! Jedan prolaz sleva nadesno, a pamte se samo poslednja dva broja.
//! Vreme O(n), memorija O(1).

pub fn num_decodings(s: String) -> i32 {
    // here: načina za sve dosad pročitane cifre. Prazan tekst ima jedan.
    let mut here = 1_i32;
    // before: načina za tekst bez poslednje pročitane cifre.
    let mut before = 0_i32;
    // Pre prve cifre nema nijedne, a 9 ne može da započne par do 26.
    let mut last = b'9';

    for digit in s.bytes() {
        // Cifra sama je slovo, osim nule. Svaki dosadašnji način se
        // tada produži za jedno slovo.
        let single = if digit == b'0' { 0 } else { here };

        // Cifra zajedno sa prethodnom: 10 do 19, ili 20 do 26.
        let joins = last == b'1' || (last == b'2' && digit <= b'6');
        let pair = if joins { before } else { 0 };

        // Međuzbir sme da se prelije i kad odgovor staje u i32, jer
        // kasnija nula može da poništi ogroman broj načina.
        (before, here) = (here, single.wrapping_add(pair));
        last = digit;
    }

    here
}
