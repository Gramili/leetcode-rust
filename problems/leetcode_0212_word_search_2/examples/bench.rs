//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0212_word_search_2 --example bench`
//!
//! Tabla je uvek 12 × 12, najveća dozvoljena, a n je broj reči. Vreme je za
//! ceo poziv, sa pravljenjem stabla ili mape i oslobađanjem ulaza:
//! - `plain`: tabla od nasumičnih slova, češći su samoglasnici; pola reči je
//!   pročitano sa table, a pola je od slogova i obično ne postoji;
//! - `only_a`: cela tabla je „a“. Reči su AA…A, koje postoje, i AA…A sa
//!   drugim slovima na kraju, koje ne postoje;
//! - `rare_end`: sve je „a“ osim poslednjeg reda, u kom je svako od slova
//!   b–m po jednom. Reči su AA…A, pa dva ili tri od tih slova.
//!
//! `null` znači da bi merenje trajalo predugo.

use leetcode_0212_word_search_2::{SOLUTIONS, Solver};
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIDE: usize = 12;
const ROUNDS: usize = 7;

type Input = (Vec<Vec<char>>, Vec<String>);

/// Ponovljivi slučajni brojevi, i reči od njih.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    fn pick(&mut self, letters: &[u8]) -> char {
        char::from(letters[self.below(letters.len())])
    }

    /// Reč od dva do pet slogova.
    fn word(&mut self) -> String {
        (0..2 + self.below(4))
            .flat_map(|_| [self.pick(b"bcdfghjklmnprstvz"), self.pick(b"aaaeeiiou")])
            .collect()
    }

    /// Nasumičan put po tabli, od 3 do 10 polja.
    fn planted(&mut self, board: &[Vec<char>]) -> String {
        let length = 3 + self.below(8);
        loop {
            let mut path = vec![(self.below(SIDE), self.below(SIDE))];
            for _ in 0..100 {
                if path.len() == length {
                    return path.iter().map(|&(r, c)| board[r][c]).collect();
                }
                let (r, c) = path[path.len() - 1];
                let step = [
                    (r, c + 1),
                    (r + 1, c),
                    (r, c.wrapping_sub(1)),
                    (r.wrapping_sub(1), c),
                ][self.below(4)];
                if step.0 < SIDE && step.1 < SIDE && !path.contains(&step) {
                    path.push(step);
                }
            }
        }
    }

    fn input(&mut self, layout: &str, n: usize) -> Input {
        let mut board = vec![vec!['a'; SIDE]; SIDE];
        if layout == "plain" {
            for cell in board.iter_mut().flatten() {
                *cell = self.pick(b"bcdfghjklmnprstvzaaaeeeiiioouu");
            }
        }
        if layout == "rare_end" {
            board[SIDE - 1] = ('b'..='m').collect();
        }
        // Reči moraju da budu različite, pa se ponovljena baca.
        let (mut words, mut seen) = (Vec::new(), HashSet::new());
        while words.len() < n {
            let word = match layout {
                "plain" if words.len() % 2 == 0 => self.planted(&board),
                "plain" => self.word(),
                // Svaka druga je od samog „a“, dok ih ima.
                "only_a" if words.len() % 2 == 0 && words.len() < 20 => {
                    "a".repeat(10 - words.len() / 2)
                }
                _ => {
                    let other = if layout == "only_a" {
                        1 + self.below(4)
                    } else {
                        2 + self.below(2)
                    };
                    let mut word = "a".repeat(10 - other);
                    while word.len() < 10 {
                        let letter = self.pick(b"bcdefghijklm");
                        if layout == "only_a" || !word.contains(letter) {
                            word.push(letter);
                        }
                    }
                    word
                }
            };
            if seen.insert(word.clone()) {
                words.push(word);
            }
        }
        (board, words)
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki krug ima druge ulaze, a ista
/// rešenja dobijaju iste. Pravljenje ulaza se ne meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(20) {
                let (board, words) = random.input(layout, n);
                let start = Instant::now();
                black_box(solve(black_box(board), black_box(words)));
                spent += start.elapsed();
                calls += 1;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let layouts: [(&str, &[usize]); 3] = [
        ("plain", &[10, 100, 1_000, 10_000]),
        ("only_a", &[10, 100, 1_000, 10_000]),
        ("rare_end", &[10, 100, 1_000]),
    ];
    let mut sections = Vec::new();
    for (layout, sizes) in layouts {
        let mut rows = Vec::new();
        for &n in sizes {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Reč po reč bi na ovim tablama trajalo više sekundi po pozivu.
                if name == "word_by_word" && layout != "plain" && n > 100 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>6}  {name:<13} {ns:>14.0} ns");
                fields.push(format!("\"{name}\": {ns:.0}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
