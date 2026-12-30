//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0488_zuma_game --example bench`
//!
//! n je broj kuglica na tabli (zadatak dozvoljava do 16), a ruka uvek ima 5.
//! `solvable` su table koje mogu da se isprazne. Druga dva rasporeda su bez
//! rešenja, pa pretraga mora do kraja: `mixed` su pojedinačne kuglice u pet
//! boja, a `pairs` sve sami parovi u tri boje, gde donja granica najmanje
//! pomaže. Svaki krug prolazi kroz 8 različitih ulaza.

use leetcode_0488_zuma_game::{SOLUTIONS, Solution, bounded_search};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [4, 8, 12, 16];
const INPUTS: usize = 8;
const ROUNDS: usize = 9;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % limit as u64) as usize
    }

    /// Tabla od `n` kuglica bez tri iste i ruka od 5.
    fn input(&mut self, n: usize, colors: usize, pairs: usize) -> (String, String) {
        const COLORS: [char; 5] = ['R', 'Y', 'B', 'G', 'W'];
        let mut row = String::new();
        while row.len() < n {
            let ball = COLORS[self.below(colors)];
            if row.ends_with(ball) {
                continue;
            }
            row.push(ball);
            if row.len() < n && self.below(100) < pairs {
                row.push(ball);
            }
        }
        let hand = (0..5).map(|_| COLORS[self.below(colors)]).collect();
        (row, hand)
    }
}

fn inputs(layout: &str, n: usize) -> Vec<(String, String)> {
    let mut random = Random(488 + n as u64);
    let mut all = Vec::new();
    while all.len() < INPUTS {
        let (board, hand) = match layout {
            "solvable" => random.input(n, 3, 60),
            "mixed" => random.input(n, 5, 10),
            _ => random.input(n, 3, 100),
        };
        let answer = bounded_search::find_min_step(board.clone(), hand.clone());
        if (answer > 0) == (layout == "solvable") {
            all.push((board, hand));
        }
    }
    all
}

/// Medijana po pozivu, u nanosekundama. Spora rešenja dobijaju manje krugova.
fn measure(solve: Solution, inputs: &[(String, String)]) -> f64 {
    let mut repeat = 1;
    let mut samples = Vec::new();
    let begin = Instant::now();
    while samples.len() < ROUNDS && (samples.is_empty() || begin.elapsed().as_secs() < 4) {
        let batch: Vec<_> = (0..repeat).flat_map(|_| inputs.to_vec()).collect();
        let calls = batch.len();
        let start = Instant::now();
        for (board, hand) in batch {
            black_box(solve(black_box(board), black_box(hand)));
        }
        let spent = start.elapsed();
        if spent < Duration::from_millis(3) {
            repeat *= 2; // prekratko za sat
            continue;
        }
        samples.push(spent.as_nanos() as f64 / calls as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["solvable", "pairs", "mixed"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let inputs = inputs(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &inputs);
                println!("{layout:<8} n={n:>2}  {name:<20} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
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
