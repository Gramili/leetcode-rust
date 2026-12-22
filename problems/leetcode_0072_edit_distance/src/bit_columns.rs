//! Kolona tabele kao bitovi: 64 polja odjednom (Majersov postupak).
//! Vreme O(m · n / 64), memorija O(m). Ovo je izabrano rešenje.

pub fn min_distance(word1: String, word2: String) -> i32 {
    // Rastojanje je isto u oba smera. Duža reč ide u bitove, jer se po
    // njoj štedi, a kraća se čita slovo po slovo.
    let (long, short) = if word1.len() >= word2.len() {
        (word1, word2)
    } else {
        (word2, word1)
    };
    if short.is_empty() {
        return long.len() as i32;
    }

    /// Po 64 reda tabele: gde je polje za 1 veće od onog iznad, a gde
    /// za 1 manje. Gde nije ni jedno ni drugo, ista su.
    struct Block {
        places: [u64; 26],
        up: u64,
        down: u64,
    }

    // places[c] ima jedinicu na svakom mestu na kom u dugoj reči stoji c.
    // Prva kolona tabele je 0, 1, 2, 3..., pa svuda raste.
    let mut blocks: Vec<Block> = long
        .as_bytes()
        .chunks(64)
        .map(|letters| {
            let mut places = [0; 26];
            for (bit, c) in letters.iter().enumerate() {
                places[usize::from(c - b'a')] |= 1 << bit;
            }
            Block {
                places,
                up: u64::MAX,
                down: 0,
            }
        })
        .collect();

    // Poslednji red je na ovom bitu poslednjeg bloka.
    let last_bit = (long.len() - 1) % 64;
    // Vrednost u poslednjem redu: za praznu kraću reč su to sva brisanja.
    let mut score = long.len() as i32;

    for c in short.bytes() {
        // Razlika prema koloni levo, koja ulazi u blok odozgo. U nultom
        // redu je uvek +1, jer tamo stoji 0, 1, 2, 3...
        let (mut plus_in, mut minus_in) = (1, 0);
        let (mut plus, mut minus) = (0, 0);

        for block in &mut blocks {
            let same = block.places[usize::from(c - b'a')];
            let (up, down) = (block.up, block.down);

            // Redovi u kojima je polje jednako onom gore levo. Prenos pri
            // sabiranju provuče taj podatak niz ceo blok odjednom.
            let free = same | minus_in;
            let equal = (((free & up).wrapping_add(up)) ^ up) | free | down;

            // Razlike prema koloni levo, za sva 64 reda.
            plus = down | !(equal | up);
            minus = up & equal;

            // Pomeranje za jedan red: razlika iznad polja. Najviši bit
            // prelazi u sledeći blok.
            let plus_above = plus << 1 | plus_in;
            let minus_above = minus << 1 | minus_in;
            (plus_in, minus_in) = (plus >> 63, minus >> 63);

            // Nove razlike po redovima, za kolonu koja je sada gotova.
            let touched = same | down;
            block.up = minus_above | !(touched | plus_above);
            block.down = plus_above & touched;
        }

        // Od cele kolone treba samo polje u poslednjem redu.
        score += (plus >> last_bit & 1) as i32;
        score -= (minus >> last_bit & 1) as i32;
    }

    score
}
