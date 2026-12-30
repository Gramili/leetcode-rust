//! Pretraga u širinu: probaju se svi potezi, a lozinka se pamti samo po
//! dužini, vrstama znakova koje nedostaju i dužinama nizova istog znaka.

use std::collections::HashSet;

pub fn strong_password_checker(password: String) -> i32 {
    /// Sve što o lozinki treba znati. Znakovi sami nisu važni.
    #[derive(Clone, PartialEq, Eq, Hash)]
    struct State {
        len: usize,
        missing: usize,
        /// Dužine nizova od bar tri ista znaka, uređene.
        runs: Vec<usize>,
    }

    impl State {
        /// Stanja posle poteza koji od jednog niza skine `by` znakova: po
        /// jedno za svaki niz, i još jedno kad potez nije ni u jednom.
        fn hit(&self, by: usize) -> Vec<State> {
            let mut after = vec![self.clone()];
            for run in 0..self.runs.len() {
                let mut next = self.clone();
                next.runs[run] -= by;
                // niz od dva ista znaka više ništa ne kvari
                next.runs.retain(|&r| r >= 3);
                next.runs.sort_unstable();
                after.push(next);
            }
            after
        }
    }

    let has = |kind: fn(&u8) -> bool| password.as_bytes().iter().any(kind);
    let kinds = [
        has(u8::is_ascii_lowercase),
        has(u8::is_ascii_uppercase),
        has(u8::is_ascii_digit),
    ];
    let same = password.as_bytes().chunk_by(|a, b| a == b);
    let mut runs: Vec<usize> = same.map(<[u8]>::len).filter(|&r| r >= 3).collect();
    runs.sort_unstable();
    let start = State {
        len: password.len(),
        missing: kinds.iter().filter(|found| !**found).count(),
        runs,
    };

    let mut seen = HashSet::from([start.clone()]);
    let mut layer = vec![start];
    for steps in 0.. {
        let mut next_layer = Vec::new();
        for state in layer {
            let State { len, missing, .. } = state;
            if (6..=20).contains(&len) && missing == 0 && state.runs.is_empty() {
                return steps;
            }
            // Nov znak može odmah da bude i jedna od vrsta koje nedostaju.
            let filled = missing.saturating_sub(1);
            let mut moves = Vec::new();

            if len > 6 {
                // Brisanje: niz je kraći za jedan.
                for next in state.hit(1) {
                    moves.push(State {
                        len: len - 1,
                        ..next
                    });
                }
            }
            // Predugačka samo briše: višak mora napolje, a redosled poteza
            // ne menja njihov broj, pa brisanja mogu da budu prva.
            if (1..=20).contains(&len) {
                // Zamena: xxxxx postaje xx?xx, pa niz gubi tri znaka.
                for next in state.hit(3) {
                    moves.push(State {
                        missing: filled,
                        ..next
                    });
                }
            }
            if len < 20 {
                // Ubacivanje: xxxxx postaje xx?xxx, pa niz gubi dva.
                for next in state.hit(2) {
                    let len = len + 1;
                    moves.push(State {
                        len,
                        missing: filled,
                        ..next
                    });
                }
            }

            for next in moves {
                if seen.insert(next.clone()) {
                    next_layer.push(next);
                }
            }
        }
        layer = next_layer;
    }
    unreachable!("jaka lozinka se uvek može napraviti")
}
