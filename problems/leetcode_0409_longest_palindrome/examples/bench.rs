//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0409_longest_palindrome --example bench`
//!
//! n je dužina teksta (zadatak dozvoljava do 2000). Rasporedi: `random` su
//! slučajna mala i velika slova, `sorted` ista takva ali uređena, a `same`
//! je jedno slovo ponovljeno n puta.
//!
//! Još dva načina nisu rešenja sa stranice: `waiting_list` je skup bez heša,
//! običan niz slova koja čekaju, a `sorting` uredi slova pa broji grupe.

use leetcode_0409_longest_palindrome::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [3, 10, 100, 1_000, 2_000];
const ROUNDS: usize = 15;

fn waiting_list(s: String) -> i32 {
    let mut waiting: Vec<u8> = Vec::new();
    let mut length = 0;
    for letter in s.bytes() {
        if let Some(i) = waiting.iter().position(|&w| w == letter) {
            waiting.swap_remove(i);
            length += 2;
        } else {
            waiting.push(letter);
        }
    }
    length + i32::from(!waiting.is_empty())
}

fn sorting(s: String) -> i32 {
    let mut letters = s.into_bytes();
    letters.sort_unstable();
    let paired: usize = letters
        .chunk_by(|a, b| a == b)
        .map(|g| g.len() / 2 * 2)
        .sum();
    (paired + usize::from(paired < letters.len())) as i32
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji tekst.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut letter = move || b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"[below(52)];
    let batch = (200_000 / n).clamp(1, 4_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<String> = (0..batch)
                    .map(|_| {
                        let mut text: Vec<u8> = match layout {
                            "same" => vec![letter(); n],
                            _ => (0..n).map(|_| letter()).collect(),
                        };
                        if layout == "sorted" {
                            text.sort_unstable();
                        }
                        String::from_utf8(text).expect("samo slova")
                    })
                    .collect();
                let start = Instant::now();
                for s in inputs {
                    black_box(solve(black_box(s)));
                }
                spent += start.elapsed();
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
    for layout in ["random", "sorted", "same"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("waiting_list", waiting_list as Solution),
                ("sorting", sorting as Solution),
            ]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>5}  {name:<14} {ns:>11.1} ns");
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
