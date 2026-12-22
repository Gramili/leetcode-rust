//! Cela tabla u jednom broju: svako polje je jedan bit.
//! Vreme O(m · n · 3ᵏ), dodatna memorija O(k).

pub fn exist(board: Vec<Vec<char>>, word: String) -> bool {
    /// `from` su polja na kojima sme da stoji prvo slovo ostatka, a `free`
    /// polja koja još nisu iskorišćena.
    fn search(masks: &[u64], from: u64, free: u64, width: usize) -> bool {
        let [mask, rest @ ..] = masks else {
            return true;
        };
        // Dozvoljeno, sa pravim slovom i slobodno: sve tri provere odjednom.
        let mut spots = from & mask & free;
        while spots != 0 {
            // Najniža jedinica je jedno polje; sledeći red je skida.
            let spot = spots & spots.wrapping_neg();
            spots ^= spot;
            // Desno, levo, dole, gore. Ništa ne može da pređe u drugi red,
            // jer je na kraju svakog reda jedan bit bez slova.
            let near = spot << 1 | spot >> 1 | spot << width | spot >> width;
            if search(rest, near, free ^ spot, width) {
                return true;
            }
        }
        false
    }

    // Red zauzima jedan bit više nego što ima polja. Zadatak dozvoljava
    // tablu do 6 × 6, dakle najviše 42 bita.
    let width = board[0].len() + 1;
    assert!(board.len() * width <= 64, "tabla ne staje u 64 bita");

    // Jednim prolazom kroz tablu: za svako slovo polja na kojima stoji.
    let mut cells_of = [0_u64; 128];
    for (row, at) in board.iter().zip((0..).step_by(width)) {
        for (&cell, bit) in row.iter().zip(at..) {
            cells_of[cell as usize] |= 1 << bit;
        }
    }

    // Za svako slovo reči, redom: gde sve na tabli može da se nađe.
    let masks: Vec<u64> = word.bytes().map(|c| cells_of[usize::from(c)]).collect();

    // Na početku su dozvoljena sva polja i sva su slobodna.
    search(&masks, !0, !0, width)
}
