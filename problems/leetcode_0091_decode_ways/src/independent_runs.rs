//! Iseci tekst tamo gde dve cifre ne mogu zajedno, pa pomnoži načine.
//! Vreme O(n), memorija O(1).

pub fn num_decodings(s: String) -> i32 {
    /// Mogu li ove dve cifre da budu jedno slovo, od 10 do 26?
    fn joins(a: &u8, b: &u8) -> bool {
        *a == b'1' || (*a == b'2' && *b <= b'6')
    }

    /// Na koliko načina se `n` cifara deli na jedinice i parove, kad je
    /// svaki par dozvoljen. To su koraci uz stepenice, zadatak 70.
    fn stairs(n: usize) -> i32 {
        let (mut below, mut here) = (0_i32, 1_i32);
        for _ in 0..n {
            (below, here) = (here, here.wrapping_add(below));
        }
        here
    }

    s.as_bytes()
        // Rez stoji između suseda koji ne mogu zajedno. Preko njega
        // ne prelazi nijedno slovo, pa su komadi nezavisni.
        .chunk_by(joins)
        .map(|piece| match piece {
            // Nula kojoj prethodna cifra ne može da pomogne.
            [b'0'] => 0,
            // Nula je uvek na kraju komada, i mora u par sa cifrom
            // ispred sebe. Slobodne su samo cifre pre tog para.
            [free @ .., _, b'0'] => stairs(free.len()),
            _ => stairs(piece.len()),
        })
        // Svaki izbor u jednom komadu ide uz svaki u ostalima.
        .fold(1, i32::wrapping_mul)
}
