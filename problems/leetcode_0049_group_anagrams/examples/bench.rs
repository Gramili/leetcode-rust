//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0049_group_anagrams --example bench`
//!
//! Na osi je broj reči. Četiri rasporeda:
//! - `short`: reči od 3 do 8 slova, u proseku četiri po grupi;
//! - `long`: reči od 60 do 100 slova, takođe četiri po grupi;
//! - `distinct`: reči od 3 do 8 slova, i nijedna nema svoj anagram;
//! - `one_group`: reči od 8 slova, sve u istoj grupi.

use leetcode_0049_group_anagrams::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;
/// Najveći broj različitih ulaza; kod dugih spiskova je dovoljno manje.
const INPUTS: usize = 64;

/// Svaki poziv dobija drugačiji ulaz, da procesor ne nauči grananja.
fn inputs(layout: &str, n: usize) -> Vec<Vec<String>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state % limit as u64) as usize
    };
    (0..INPUTS.min(20_000_usize.div_ceil(n)))
        .map(|_| {
            let (groups, shortest, longest) = match layout {
                "short" => (n.div_ceil(4), 3, 8),
                "long" => (n.div_ceil(4), 60, 100),
                "distinct" => (n, 3, 8),
                _ => (1, 8, 8),
            };
            // Različiti skupovi slova, po jedan za svaku grupu.
            let mut seen = HashSet::new();
            let mut letters: Vec<Vec<u8>> = Vec::new();
            while letters.len() < groups {
                let len = shortest + next(longest - shortest + 1);
                let mut word: Vec<u8> = (0..len).map(|_| b'a' + next(26) as u8).collect();
                word.sort_unstable();
                if seen.insert(word.clone()) {
                    letters.push(word);
                }
            }
            let mut words: Vec<String> = (0..n)
                .map(|k| {
                    // Svaka grupa bar jednom, ostalo nasumično; pa izmešaj slova.
                    let pick = if k < groups { k } else { next(groups) };
                    let mut word = letters[pick].clone();
                    for at in (1..word.len()).rev() {
                        word.swap(at, next(at + 1));
                    }
                    String::from_utf8(word).expect("samo mala slova")
                })
                .collect();
            for at in (1..n).rev() {
                words.swap(at, next(at + 1));
            }
            words
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// rezultata se ne mere.
fn measure(solve: Solver, inputs: &[Vec<String>]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                // Ceo krug pod jednim merenjem: samo čitanje sata ume da traje
                // celu mikrosekundu, više od posla za desetak reči.
                let batch = inputs.to_vec();
                let mut results = Vec::with_capacity(batch.len());
                let start = Instant::now();
                for words in batch {
                    results.push(solve(black_box(words)));
                }
                spent += start.elapsed();
                calls += inputs.len() as u32;
                black_box(results);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["short", "long", "distinct", "one_group"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, &inputs(layout, n)));
                println!("{layout:<9} n={n:>6}  {name:<11} {ns:>14.1} ns");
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
