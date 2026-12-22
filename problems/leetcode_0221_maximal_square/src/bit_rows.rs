//! Red mreže je niz bitova, pa se za 64 kolone odjednom pita da li tu počinje
//! pun kvadrat. Strana se udvostručuje, a zatim doteruje sve manjim koracima.
//! Vreme O(m · n) za čitanje mreže; memorija O(m · n / 64).

pub fn maximal_square(matrix: Vec<Vec<char>>) -> i32 {
    let (rows, words) = (matrix.len(), matrix[0].len().div_ceil(64));
    // Bit c reda r je 1 ako je (r, c) gornji levi ugao punog kvadrata
    // strane `side`. Za stranu 1 to je sama mreža.
    let mut corners: Vec<u64> = Vec::with_capacity(rows * words);
    for row in &matrix {
        for part in row.chunks(64) {
            // Poslednja kolona uđe prva, pa kolona 0 završi na bitu 0.
            let bits = part.iter().rev().map(|&cell| u64::from(cell == '1'));
            corners.push(bits.fold(0, |word, bit| (word << 1) | bit));
        }
    }
    if corners.iter().all(|&word| word == 0) {
        return 0;
    }

    /// Uglovi kvadrata za `step` veće strane. Takav kvadrat pokrivaju
    /// četiri manja: na mestu, i pomerena za `step` desno, dole i oboje.
    /// Bez rupe između njih je samo dok je step <= side.
    fn grow(corners: &[u64], words: usize, step: usize, out: &mut Vec<u64>) -> bool {
        out.clear();
        // Za poslednjih `step` redova donja dva kvadrata ne staju u mrežu.
        let Some(kept) = corners.len().checked_sub(step * words) else {
            return false;
        };
        // Desno: svaki red se preseče sa samim sobom, pomerenim za `step`
        // kolona. Pomeraj su cele reči, pa ostatak unutar reči.
        let (skip, shift) = (step / 64, step % 64);
        for row in corners.chunks_exact(words) {
            let at = |w: usize| row.get(w).copied().unwrap_or(0);
            for (w, &here) in row.iter().enumerate() {
                let low = at(w + skip) >> shift;
                // Dva pomeraja, jer pomeraj za celih 64 nije dozvoljen.
                let high = at(w + skip + 1) << 1 << (63 - shift);
                out.push(here & (low | high));
            }
        }
        // Dole: red se preseče sa onim koji je `step` redova niže.
        let mut any = 0;
        for i in 0..kept {
            out[i] &= out[i + step * words];
            any |= out[i];
        }
        out.truncate(kept);
        any != 0
    }

    let mut next = Vec::with_capacity(corners.len());
    let (mut side, mut step, mut doubling) = (1, 1, true);
    while step > 0 {
        if grow(&corners, words, step, &mut next) {
            side += step;
            std::mem::swap(&mut corners, &mut next);
        } else {
            // Toliki ne postoji. `corners` je netaknut, pa se od iste
            // strane pokušava sa upola manjim korakom.
            doubling = false;
        }
        step = if doubling { side } else { step / 2 };
    }
    (side * side) as i32
}
