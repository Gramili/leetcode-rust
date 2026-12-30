//! Strana po strana, uz pamćenje neuspeha po skupu iskorišćenih štapića.
//! Vreme O(n · 2ⁿ), memorija O(2ⁿ).

/// Da li od svih štapića može da se složi kvadrat, bez lomljenja.
pub fn makesquare(matchsticks: Vec<i32>) -> bool {
    struct Search {
        sticks: Vec<i32>, // od najdužeg
        side: i32,
        // failed[used] = k: uz iskorišćene `used`, nastavak nekim od
        // poslednjih k štapića je već proban, i nije uspeo
        failed: Vec<u8>,
    }

    impl Search {
        /// Strani koja se puni fali `room`, a dopunjuju je samo štapići od
        /// mesta `from` nadalje. Bit i u `used`: štapić i je iskorišćen.
        fn fill(&mut self, used: usize, from: usize, room: i32) -> bool {
            let n = self.sticks.len();
            if room == 0 {
                if used + 1 == 1 << n {
                    return true; // svi štapići su na svom mestu
                }
                // Najduži slobodan mora na neku od preostalih strana, a one
                // su sve prazne i jednake. Zato baš on počinje sledeću.
                let first = used.trailing_ones() as usize;
                let room = self.side - self.sticks[first];
                return self.fill(used | 1 << first, first + 1, room);
            }
            // poslednjih `known` je već probano sa istim skupom
            let known = self.failed[used] as usize;
            let mut last_len = 0;
            for i in from..n - known {
                let len = self.sticks[i];
                // zauzet, predugačak, ili jednak onom koji nije uspeo
                if used >> i & 1 == 1 || len > room || len == last_len {
                    continue;
                }
                if self.fill(used | 1 << i, i + 1, room - len) {
                    return true;
                }
                // Tačno je popunio stranu, a nije uspelo: ni sitniji na
                // njegovom mestu ne bi, jer bi mogli da se zamene.
                if len == room {
                    break;
                }
                last_len = len;
            }
            self.failed[used] = known.max(n - from) as u8;
            false
        }
    }

    let total: i32 = matchsticks.iter().sum();
    let side = total / 4;
    let mut sticks = matchsticks;
    sticks.sort_unstable_by(|a, b| b.cmp(a));
    // ne deli se sa četiri, ili je jedan štapić duži od cele strane
    if total % 4 != 0 || sticks[0] > side {
        return false;
    }
    let failed = vec![0; 1 << sticks.len()];
    // prazan skup, i nijedna započeta strana
    Search {
        sticks,
        side,
        failed,
    }
    .fill(0, 0, 0)
}
