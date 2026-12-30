//! Tabela svih skupova odozdo, po 64 ishoda u jednoj reči.
//! Vreme O(n · 2ⁿ / 64), memorija O(2ⁿ / 64).

/// Da li prvi igrač sigurno prvi stiže do zadatog zbira.
pub fn can_i_win(max_choosable_integer: i32, desired_total: i32) -> bool {
    /// Brojevi 1–6 biraju bit u reči, a ostali biraju reč.
    const LOW: usize = 6;
    /// WITHOUT[i]: bitovi (skupovi) u kojima broj i + 1 nije potrošen.
    const WITHOUT: [u64; LOW] = [
        0x5555_5555_5555_5555,
        0x3333_3333_3333_3333,
        0x0F0F_0F0F_0F0F_0F0F,
        0x00FF_00FF_00FF_00FF,
        0x0000_FFFF_0000_FFFF,
        0x0000_0000_FFFF_FFFF,
    ];

    /// OPEN[left]: skupovi malih brojeva sa zbirom manjim od `left`.
    /// SIZED[k]: skupovi od tačno k malih brojeva.
    const TABLES: ([u64; 23], [u64; LOW + 1]) = {
        let (mut open, mut sized) = ([0; 23], [0; LOW + 1]);
        let mut set = 0_usize;
        while set < 64 {
            let (mut sum, mut size, mut i) = (0, 0, 0);
            while i < LOW {
                if set >> i & 1 == 1 {
                    sum += i + 1;
                    size += 1;
                }
                i += 1;
            }
            sized[size] |= 1 << set;
            // isti skup važi i za svako veće `left`
            while sum < 22 {
                sum += 1;
                open[sum] |= 1 << set;
            }
            set += 1;
        }
        (open, sized)
    };
    const OPEN: [u64; 23] = TABLES.0;
    const SIZED: [u64; LOW + 1] = TABLES.1;

    struct Table {
        n: usize,
        /// Bit je 1 kad iz tog skupa pobeđuje onaj ko je na potezu.
        wins: Vec<u64>,
    }

    impl Table {
        /// O brojevima većim od `next` je odlučeno: `word` su oni potrošeni,
        /// a `left` je koliko posle njih nedostaje do cilja.
        fn fill(&mut self, next: usize, word: usize, left: i32) {
            if left <= 0 {
                return; // partija je gotova, i ko je na potezu je izgubio
            }
            if next > LOW {
                // Prvo veći skup, jer potez uvek vodi u veći.
                let bit = 1 << (next - LOW - 1);
                self.fill(next - 1, word | bit, left - next as i32);
                self.fill(next - 1, word, left);
                return;
            }
            // u ovim skupovima partija još traje (1 + 2 + … + 6 = 21)
            let open = OPEN[left.min(22) as usize];
            // Potez velikim brojem: druga, već gotova reč, na istom bitu.
            let mut row = 0;
            let mut free = self.wins.len() - 1 - word;
            while free != 0 {
                row |= !self.wins[word | 1 << free.trailing_zeros()];
                free &= free - 1; // sledeći slobodan broj
            }
            row &= open;
            // Potez malim brojem ostaje u reči; veći skupovi idu prvi.
            let low = self.n.min(LOW);
            for size in (0..low).rev() {
                if row == open {
                    break; // svaki skup u reči je već pobeda
                }
                let mut better = 0;
                for (i, without) in WITHOUT.iter().enumerate().take(low) {
                    better |= (!row >> (1 << i)) & without;
                }
                row |= better & SIZED[size] & open;
            }
            self.wins[word] = row;
        }
    }

    let n = max_choosable_integer as usize;
    if desired_total <= 0 {
        return true; // po dogovoru sa LeetCode-a: cilj je već ispunjen
    }
    if n * (n + 1) / 2 < desired_total as usize {
        return false; // ni svi brojevi zajedno ne stižu do cilja
    }
    let mut table = Table {
        n,
        wins: vec![0; 1 << n.saturating_sub(LOW)],
    };
    table.fill(n, 0, desired_total);
    table.wins[0] & 1 == 1
}
