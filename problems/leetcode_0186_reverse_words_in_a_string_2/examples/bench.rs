//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0186_reverse_words_in_a_string_2 --example bench`
//!
//! Rasporedi: obične reči (1 do 10 slova), reči od jednog slova i duge
//! reči (100 do 300 slova).

use leetcode_0186_reverse_words_in_a_string_2::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 9] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000, 100_000];
/// Sporo rešenje se meri samo do ove dužine.
const SLOW: (&str, usize) = ("word_to_front", 10_000);
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 11) % limit
    }
}

/// Tačno `n` znakova; poslednja reč popuni ostatak.
fn text(layout: &str, n: usize, random: &mut Random) -> Vec<char> {
    let mut s = Vec::with_capacity(n);
    while s.len() < n {
        let len = match layout {
            "letters" => 1,
            "long" => 100 + random.below(201) as usize,
            _ => 1 + random.below(10) as usize,
        };
        if !s.is_empty() {
            s.push(' ');
        }
        // bez razmaka na kraju: ako posle reči staje samo još jedan
        // znak, reč je duža za njega
        let room = n - s.len();
        let len = if len + 1 >= room { room } else { len };
        s.extend((0..len).map(|_| (b'a' + random.below(26) as u8) as char));
    }
    s
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere; zauzimanje drugog niza da.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (30_000 / n).clamp(4, 300);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let mut batch: Vec<_> = (0..size).map(|_| text(layout, n, &mut random)).collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for s in &mut batch {
                        solve(black_box(s));
                    }
                    black_box(&batch);
                    start.elapsed()
                });
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["words", "letters", "long"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == SLOW.0 && n > SLOW.1 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>6}  {name:<14} {ns:>13.1} ns");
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
