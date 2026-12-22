//! Širenje ograničenja: upiši sve što je iznuđeno, pa tek onda pogađaj.
//! Vreme O(9ᵐ), gde je m broj praznih polja; dodatna memorija O(m²).

pub fn solve_sudoku(board: &mut Vec<Vec<char>>) {
    const ALL: u16 = 0b1_1111_1111; // devet cifara, po jedan bit
    type Used = [u16; 27]; // upisane cifre, za svaku celinu

    /// Red, kolona i kvadrat polja, kao brojevi od 0 do 26.
    fn units(at: usize) -> [usize; 3] {
        let (row, col) = (at / 9, at % 9);
        [row, 9 + col, 18 + row / 3 * 3 + col / 3]
    }

    /// Cifre koje još smeju na polje.
    fn free(used: &Used, at: usize) -> u16 {
        let [row, col, square] = units(at);
        ALL & !(used[row] | used[col] | used[square])
    }

    /// Upisuje najmanju cifru iz maske `free`.
    fn put(board: &mut [Vec<char>], used: &mut Used, at: usize, free: u16) {
        let digit = free.trailing_zeros();
        board[at / 9][at % 9] = char::from(b'1' + digit as u8);
        for unit in units(at) {
            used[unit] |= 1 << digit;
        }
    }

    fn solve(
        board: &mut [Vec<char>],
        mut used: Used,
        mut empty: Vec<usize>, // prazna polja, od 0 do 80
    ) -> bool {
        loop {
            let before = empty.len();

            // Prvo pravilo: na polje sme samo jedna cifra.
            let mut stuck = false;
            empty.retain(|&at| {
                let free = free(&used, at);
                stuck |= free == 0;
                if free.count_ones() == 1 {
                    put(board, &mut used, at, free);
                }
                free.count_ones() != 1
            });

            // U svakoj celini: cifre sa bar jednim i sa bar dva mesta.
            let (mut once, mut twice) = ([0; 27], [0; 27]);
            for &at in &empty {
                let free = free(&used, at);
                for unit in units(at) {
                    twice[unit] |= once[unit] & free;
                    once[unit] |= free;
                }
            }
            // Polje bez cifre ili cifra bez mesta: pogrešan put.
            if stuck || (0..27).any(|u| used[u] | once[u] != ALL) {
                return false;
            }

            // Drugo pravilo: cifra u celini ima samo jedno mesto.
            empty.retain(|&at| {
                let single = units(at).map(|u| once[u] & !twice[u]);
                let single = single[0] | single[1] | single[2];
                let only = free(&used, at) & single;
                if only != 0 {
                    put(board, &mut used, at, only);
                }
                only == 0
            });

            // Nijedno pravilo više ne pomaže.
            if empty.len() == before {
                break;
            }
        }

        // Pogađaj tamo gde je najmanje mogućnosti.
        let count = |&&at: &&usize| free(&used, at).count_ones();
        let Some(&at) = empty.iter().min_by_key(count) else {
            return true; // praznih više nema: tabla je rešena
        };
        empty.retain(|&other| other != at);
        let mut free = free(&used, at);
        while free != 0 {
            // Svaka pretpostavka radi sa svojom kopijom stanja.
            let mut guess = used;
            put(board, &mut guess, at, free);
            if solve(board, guess, empty.clone()) {
                return true;
            }
            free &= free - 1; // skloni najnižu jedinicu
        }
        false
    }

    let mut used = [0; 27];
    let mut empty = Vec::new();
    for at in 0..81 {
        match board[at / 9][at % 9].to_digit(10) {
            Some(digit) => {
                for unit in units(at) {
                    used[unit] |= 1 << (digit - 1);
                }
            }
            None => empty.push(at),
        }
    }
    solve(board, used, empty);
}
