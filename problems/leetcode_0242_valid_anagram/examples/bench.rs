//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0242_valid_anagram --example bench`
//!
//! n je dužina svake reči (zadatak dozvoljava do 50.000). Rasporedi:
//! `random` je slučajna reč i njena ispremeštana kopija, `blocks` je prva
//! polovina od jednog slova a druga od drugog, pa isto to obrnuto, a `early`
//! su dve reči bez zajedničkog slova.
//!
//! Još dva načina nisu rešenja sa stranice: `one_table` prvom rečju
//! dodaje a drugom oduzima, i staje na prvom suvišnom slovu, a `by_eight`
//! svaku reč broji u osam tabela.

use leetcode_0242_valid_anagram::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 50_000];
const ROUNDS: usize = 15;

fn one_table(s: String, t: String) -> bool {
    if s.len() != t.len() {
        return false;
    }
    let mut spare = [0_i32; 26];
    for letter in s.bytes() {
        spare[usize::from(letter - b'a')] += 1;
    }
    for letter in t.bytes() {
        let count = &mut spare[usize::from(letter - b'a')];
        *count -= 1;
        if *count < 0 {
            return false;
        }
    }
    true
}

fn by_eight(s: String, t: String) -> bool {
    fn count(word: &str) -> [u32; 256] {
        let mut tables = [[0_u32; 256]; 8];
        let (blocks, rest) = word.as_bytes().as_chunks::<8>();
        for block in blocks {
            for (table, &letter) in tables.iter_mut().zip(block) {
                table[usize::from(letter)] += 1;
            }
        }
        for &letter in rest {
            tables[0][usize::from(letter)] += 1;
        }
        std::array::from_fn(|i| tables.iter().map(|t| t[i]).sum())
    }
    s.len() == t.len() && count(&s) == count(&t)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačije reči.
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
            while spent < Duration::from_millis(3) {
                let inputs: Vec<(String, String)> = (0..batch)
                    .map(|_| {
                        let mut s: Vec<u8> = (0..n).map(|_| b'a' + below(26) as u8).collect();
                        let mut t = s.clone();
                        match layout {
                            "random" => {
                                for i in (1..n).rev() {
                                    t.swap(i, below(i + 1));
                                }
                            }
                            "blocks" => {
                                let a = b'a' + below(13) as u8;
                                s[..n / 2].fill(a);
                                s[n / 2..].fill(a + 13);
                                t = s.iter().rev().copied().collect();
                            }
                            _ => {
                                for (x, y) in s.iter_mut().zip(&mut t) {
                                    *x = b'a' + *x % 13;
                                    *y = b'n' + *y % 13;
                                }
                            }
                        }
                        let text = |w| String::from_utf8(w).unwrap();
                        (text(s), text(t))
                    })
                    .collect();
                let start = Instant::now();
                for (s, t) in inputs {
                    black_box(solve(black_box(s), black_box(t)));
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
    for layout in ["random", "blocks", "early"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("one_table", one_table as Solution),
                ("by_eight", by_eight as Solution),
            ]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<14} {ns:>13.1} ns");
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
