//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0389_find_the_difference --example bench`
//!
//! n je dužina prvog teksta (zadatak dozvoljava do 1.000). Rasporedi:
//! `old` je dodato jedno od postojećih slova, na slučajnom mestu; `new` je
//! dodato slovo kog u prvom tekstu nema, i to na početku drugog.
//!
//! Još dva načina nisu rešenja sa stranice: `byte_sums` sabira u jednom
//! bajtu, sa prelivanjem, a `xor_loop` čita oba teksta u istoj petlji.

use leetcode_0389_find_the_difference::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 6] = [1, 10, 30, 100, 300, 1_000];
const ROUNDS: usize = 25;

fn byte_sums(s: String, t: String) -> char {
    let sum = |word: &str| word.bytes().fold(0_u8, u8::wrapping_add);
    char::from(sum(&t).wrapping_sub(sum(&s)))
}

fn xor_loop(s: String, t: String) -> char {
    let (s, t) = (s.as_bytes(), t.as_bytes());
    let (last, front) = t.split_last().expect("t nije prazan");
    let extra = s.iter().zip(front).fold(*last, |acc, (a, b)| acc ^ a ^ b);
    char::from(extra)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačije tekstove;
/// njihovo pravljenje i oslobađanje se ne mere, jer bi trajali duže.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(2) && calls < 50_000 {
                let inputs: Vec<(String, String)> = (0..batch)
                    .map(|_| {
                        let alone = below(26) as u8;
                        let mut s: Vec<u8> = (0..n)
                            .map(|_| b'a' + (alone + 1 + below(25) as u8) % 26)
                            .collect();
                        let mut t = s.clone();
                        t.push(s[below(n)]);
                        for i in (1..=n).rev() {
                            t.swap(i, below(i + 1));
                        }
                        if layout == "new" {
                            t.clone_from(&s);
                            t.insert(0, b'a' + alone);
                            s.reverse();
                        }
                        let text = |w| String::from_utf8(w).unwrap();
                        (text(s), text(t))
                    })
                    .collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for (s, t) in inputs {
                        black_box(solve(black_box(s), black_box(t)));
                    }
                    start.elapsed()
                });
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["old", "new"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("byte_sums", byte_sums as Solution),
                ("xor_loop", xor_loop as Solution),
            ]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<4} n={n:>5}  {name:<14} {ns:>9.1} ns");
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
