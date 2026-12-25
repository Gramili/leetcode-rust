//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0316_remove_duplicate_letters --example bench`
//!
//! n je dužina teksta (zadatak dozvoljava do 10.000). Rasporedi: `random` su
//! nasumična slova cele azbuke; `late` počinje sa b, c, d... z, sledi
//! nasumično bez slova a, a slovo a je tek na samom kraju; `few` su nasumična
//! slova a, b i c.
//!
//! `early_exit` nije rešenje sa stranice: to je `letter_by_letter` koje
//! prestaje da traži čim naiđe na najmanje preostalo slovo.

use leetcode_0316_remove_duplicate_letters::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

fn early_exit(s: String) -> String {
    const DONE: usize = usize::MAX;
    let s = s.as_bytes();
    let slot = |i: usize| usize::from(s[i] - b'a');
    let mut last = [DONE; 26];
    for i in 0..s.len() {
        last[slot(i)] = i;
    }
    let mut answer = String::with_capacity(26);
    let mut start = 0;
    while let Some(smallest) = last.iter().position(|&i| i != DONE) {
        let limit = last.into_iter().min().unwrap_or(DONE);
        let mut at = limit;
        let mut found = u8::MAX;
        for i in start..=limit {
            if s[i] < found && last[slot(i)] != DONE {
                (at, found) = (i, s[i]);
                if slot(i) == smallest {
                    break;
                }
            }
        }
        answer.push(char::from(s[at]));
        last[slot(at)] = DONE;
        start = at + 1;
    }
    answer
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji tekst.
fn measure(name: &str, solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = if name == "one_of_each" && n > 10 {
        1
    } else {
        (100_000 / n).clamp(1, 1_000)
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<String> = (0..batch)
                    .map(|_| {
                        (0..n)
                            .map(|i| match layout {
                                "random" => below(26),
                                "few" => below(3),
                                _ if i + 1 == n => 0,
                                _ if i < 25 => 1 + i,
                                _ => 1 + below(25),
                            })
                            .map(|k| char::from(b'a' + k as u8))
                            .collect()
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
    for layout in ["random", "late", "few"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("early_exit", early_exit as Solution)])
            {
                // Izbora ima koliko i proizvod brojeva pojavljivanja: za 100
                // slova iz cele azbuke oko 4^26, a za tri slova oko 33^3.
                if name == "one_of_each" && n > if layout == "few" { 100 } else { 10 } {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(name, solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<16} {ns:>13.1} ns");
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
