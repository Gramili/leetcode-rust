//! Broji puteve po stanju: skup upotrebljenih tačaka i poslednja tačka.
//! Za k tačaka vreme O(k² · 2ᵏ), dodatna memorija O(k · 2ᵏ).

pub fn number_of_patterns(m: i32, n: i32) -> i32 {
    /// Osam linija sa tri tačke: kraj, sredina, kraj.
    const LINES: [(usize, usize, usize); 8] = [
        (0, 1, 2), // redovi
        (3, 4, 5),
        (6, 7, 8),
        (0, 3, 6), // kolone
        (1, 4, 7),
        (2, 5, 8),
        (0, 4, 8), // dijagonale
        (2, 4, 6),
    ];
    const ALL: usize = (1 << 9) - 1;

    // bit tačke koja je na putu, ili 0 kad ništa ne smeta
    let mut over = [[0_usize; 9]; 9];
    for (a, middle, b) in LINES {
        over[a][b] = 1 << middle;
        over[b][a] = 1 << middle;
    }

    // ways[used][last]: koliko uzoraka koristi baš tačke iz used,
    // a završava se u last
    let mut ways = [[0_i32; 9]; ALL + 1];
    ways[1 << 0][0] = 4; // ugao vredi za sva četiri ugla
    ways[1 << 1][1] = 4; // ivica vredi za sve četiri ivice
    ways[1 << 4][4] = 1; // sredina je jedna

    let mut total = 0;
    for length in 1..=n {
        // svi skupovi sa length tačaka, od najmanje maske naviše
        let mut used = (1 << length) - 1;
        while used <= ALL {
            if length >= m {
                total += ways[used].iter().sum::<i32>();
            }
            for last in 0..9 {
                let count = ways[used][last];
                if count == 0 || length == n {
                    continue; // nema šta, ili nema kuda da se nastavi
                }
                let mut free = ALL & !used;
                while free != 0 {
                    let next = free.trailing_zeros() as usize;
                    free &= free - 1; // sledeća slobodna tačka
                    // sme ako na putu nema tačke, ili je upotrebljena
                    if over[last][next] & !used == 0 {
                        ways[used | 1 << next][next] += count;
                    }
                }
            }
            // Gosperov korak: sledeći broj sa isto toliko jedinica
            let low = used & used.wrapping_neg();
            let up = used + low;
            used = up | ((used ^ up) >> (low.trailing_zeros() + 2));
        }
    }
    total
}
