//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0383_ransom_note --example bench`
//!
//! n je dužina izvora (zadatak dozvoljava do 100.000). Rasporedi: `same` je
//! poruka od svih slova izvora, ispremeštanih; `short` poruka deset puta
//! kraća od izvora, od njegovih slova; `missing` poruka duga kao izvor, čijeg
//! prvog slova u izvoru nema; `far` izvor čija je prva polovina jedno slovo,
//! a druga ono od kog je cela poruka.
//!
//! `two_tables` nije rešenje sa stranice: oba teksta se prebroje do kraja, u
//! istoj petlji dok traje kraći, pa se tabele uporede.

use leetcode_0383_ransom_note::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

fn two_tables(ransom_note: String, magazine: String) -> bool {
    let (note, source) = (ransom_note.as_bytes(), magazine.as_bytes());
    if note.len() > source.len() {
        return false;
    }
    let (mut need, mut have) = ([0_u32; 26], [0_u32; 26]);
    let (front, back) = source.split_at(note.len());
    for (a, b) in note.iter().zip(front) {
        need[usize::from(a - b'a')] += 1;
        have[usize::from(b - b'a')] += 1;
    }
    for b in back {
        have[usize::from(b - b'a')] += 1;
    }
    need.iter().zip(&have).all(|(n, h)| n <= h)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačije tekstove;
/// njihovo pravljenje i oslobađanje se ne mere.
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
            while spent < Duration::from_millis(2) && calls < 20_000_000 / n {
                let inputs: Vec<(String, String)> = (0..batch)
                    .map(|_| {
                        let mut source: Vec<u8> = (0..n).map(|_| b'a' + below(26) as u8).collect();
                        let mut note = source.clone();
                        match layout {
                            "far" => {
                                let a = b'a' + below(13) as u8;
                                source[..n / 2].fill(a);
                                source[n / 2..].fill(a + 13);
                                note = vec![a + 13; n / 2];
                            }
                            "missing" => {
                                for (x, y) in source.iter_mut().zip(&mut note) {
                                    *x = b'a' + below(25) as u8;
                                    *y = b'a' + below(25) as u8;
                                }
                                note[0] = b'z';
                            }
                            _ => {
                                for i in (1..n).rev() {
                                    note.swap(i, below(i + 1));
                                }
                                if layout == "short" {
                                    note.truncate(n / 10);
                                }
                            }
                        }
                        let text = |w| String::from_utf8(w).unwrap();
                        (text(note), text(source))
                    })
                    .collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for (note, source) in inputs {
                        black_box(solve(black_box(note), black_box(source)));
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
    for layout in ["same", "short", "missing", "far"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("two_tables", two_tables as Solution)])
            {
                // Jedan poziv bi ovde trajao oko sekundu.
                if name == "cross_out" && layout == "far" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>6}  {name:<14} {ns:>13.1} ns");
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
