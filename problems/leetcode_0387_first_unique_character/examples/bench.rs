//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0387_first_unique_character --example bench`
//!
//! n je dužina teksta (zadatak dozvoljava do 100.000). U svim rasporedima
//! osim jedinstvenog slova ima samo ponovljenih. `first` i `last` su slučajna
//! slova sa jedinstvenim na početku, odnosno na kraju; `none` je bez njega;
//! `blocks` je prva polovina od jednog slova, a druga od drugog, dakle opet
//! bez jedinstvenog, ali sa samo dva različita.

use leetcode_0387_first_unique_character::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 6] = [10, 100, 300, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji tekst;
/// njegovo pravljenje i oslobađanje se ne mere.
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
                let inputs: Vec<String> = (0..batch)
                    .map(|_| {
                        // `alone` je slovo koje se drugde sigurno ne javlja;
                        // ostala idu u parovima, pa nijedno nije usamljeno.
                        let alone = below(26) as u8;
                        let mut s = vec![0; n];
                        if layout == "blocks" {
                            let a = below(13) as u8;
                            s[..n / 2].fill(a);
                            s[n / 2..].fill(a + 13);
                        } else {
                            for i in 0..n {
                                let other = (alone + 1 + below(25) as u8) % 26;
                                s[i] = if i % 2 == 0 { other } else { s[i - 1] };
                            }
                            for i in (1..n).rev() {
                                s.swap(i, below(i + 1));
                            }
                            if layout != "none" {
                                let spot = if layout == "first" { 0 } else { n - 1 };
                                // zamenjeno slovo možda ostane bez para;
                                // tada i ono uzima slovo jednog suseda
                                let lost = s[spot];
                                s[spot] = alone;
                                let mut left = (0..n).filter(|&i| s[i] == lost);
                                if let (Some(i), None) = (left.next(), left.next()) {
                                    let j = if i == 1 { 2 } else { 1 };
                                    s[i] = s[j];
                                }
                            }
                        }
                        let text: String = s.iter().map(|&k| char::from(b'a' + k)).collect();
                        let place = match layout {
                            "first" => 0,
                            "last" => n as i32 - 1,
                            _ => -1,
                        };
                        assert_eq!(SOLUTIONS[2].1(text.clone()), place, "{layout}: {text}");
                        text
                    })
                    .collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for s in inputs {
                        black_box(solve(black_box(s)));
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
    for layout in ["none", "last", "first", "blocks"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Jedan poziv bi ovde trajao preko sekunde.
                if name == "brute_force" && layout == "blocks" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>6}  {name:<12} {ns:>13.1} ns");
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
