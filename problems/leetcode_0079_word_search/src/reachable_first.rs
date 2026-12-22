//! Bitovi uz dve provere unapred: broj slova i dostižnost do kraja reči.
//! Vreme O(m · n · 3ᵏ), dodatna memorija O(k).

pub fn exist(board: Vec<Vec<char>>, word: String) -> bool {
    fn around(cells: u64, width: usize) -> u64 {
        cells << 1 | cells >> 1 | cells << width | cells >> width
    }

    fn search(masks: &[u64], from: u64, free: u64, width: usize) -> bool {
        let [mask, rest @ ..] = masks else {
            return true;
        };
        let mut spots = from & mask & free;
        while spots != 0 {
            let spot = spots & spots.wrapping_neg();
            spots ^= spot;
            if search(rest, around(spot, width), free ^ spot, width) {
                return true;
            }
        }
        false
    }

    let width = board[0].len() + 1;
    assert!(board.len() * width <= 64, "tabla ne staje u 64 bita");

    // Jednim prolazom kroz tablu: za svako slovo polja na kojima stoji.
    let mut cells_of = [0_u64; 128];
    for (row, at) in board.iter().zip((0..).step_by(width)) {
        for (&cell, bit) in row.iter().zip(at..) {
            cells_of[cell as usize] |= 1 << bit;
        }
    }

    // Prva provera: reč ne sme da traži neko slovo više puta nego što ga
    // tabla ima. Svako slovo reči potroši po jedan bit.
    let mut unused = cells_of;
    for letter in word.bytes() {
        let cells = &mut unused[usize::from(letter)];
        if *cells == 0 {
            return false;
        }
        *cells &= *cells - 1;
    }

    let mut letters = word.into_bytes();
    let rarity = |letter: &u8| cells_of[usize::from(*letter)].count_ones();
    // Put važi u oba smera, pa krećemo od kraja sa ređim slovom.
    if letters.last().map(rarity) < letters.first().map(rarity) {
        letters.reverse();
    }

    // Druga provera, od poslednjeg slova unazad: zadrži samo polja sa kojih
    // se do kraja reči stiže bar kad se polja smeju ponavljati.
    let mut reach = !0;
    let mut masks: Vec<u64> = letters
        .iter()
        .rev()
        .map(|&letter| {
            let cells = cells_of[usize::from(letter)] & reach;
            reach = around(cells, width);
            cells
        })
        .collect();
    masks.reverse();

    // Ako je prva maska prazna, pretraga se završava odmah.
    search(&masks, !0, !0, width)
}
