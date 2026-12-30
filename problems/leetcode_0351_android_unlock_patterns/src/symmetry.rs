//! Isto nabrajanje, ali samo sa tri početka: ugao, ivica i sredina.
//! Za k tačaka vreme O(k · k!), dodatna memorija O(k).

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

    struct Rules {
        m: i32,
        n: i32,
        over: [[u16; 9]; 9], // bit tačke koja je na putu, ili 0
    }

    fn count(rules: &Rules, last: usize, length: i32, used: u16) -> i32 {
        let mut total = i32::from(length >= rules.m);
        if length == rules.n {
            return total;
        }
        for next in 0..9 {
            let bit = 1 << next;
            // zabranjeno: tačka je upotrebljena, ili je na putu slobodna
            if used & bit == 0 && rules.over[last][next] & !used == 0 {
                total += count(rules, next, length + 1, used | bit);
            }
        }
        total
    }

    let mut over = [[0; 9]; 9];
    for (a, middle, b) in LINES {
        over[a][b] = 1 << middle;
        over[b][a] = 1 << middle;
    }
    let rules = Rules { m, n, over };
    let starting_at = |dot: usize| count(&rules, dot, 1, 1 << dot);

    let corner = starting_at(0); // isto važi za 2, 6 i 8
    let edge = starting_at(1); // isto važi za 3, 5 i 7
    let center = starting_at(4);
    4 * corner + 4 * edge + center
}
