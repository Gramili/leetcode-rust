//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0249_group_shifted_strings --example bench`
//!
//! Na osi je broj reči; zadatak dozvoljava do 200. Četiri rasporeda:
//! - `short`: reči od 3 do 8 slova, u proseku četiri po grupi;
//! - `one_group`: reči od 8 slova, sve u istoj grupi;
//! - `distinct`: reči od 3 do 8 slova, svaka u svojoj grupi;
//! - `late`: reči od 50 slova, svaka u svojoj grupi, a razlikuju se tek u
//!   poslednja dva slova.
//!
//! Još dva načina nisu rešenja sa stranice: `growing` je izabrano bez mesta
//! zauzetog unapred, a `fixed_key` drži ključ u nizu od tačno 50 bajtova, i
//! u mapi samo redni broj grupe.

use leetcode_0249_group_shifted_strings::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::collections::{HashMap, HashSet};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 30, 100, 200, 1_000];
const ROUNDS: usize = 15;
/// Najveći broj različitih ulaza; kod dugih spiskova je dovoljno manje.
const INPUTS: usize = 64;

fn growing(strings: Vec<String>) -> Vec<Vec<String>> {
    let mut groups: HashMap<Vec<u8>, Vec<String>> = HashMap::new();
    for word in strings {
        let first = word.as_bytes()[0];
        let key = word.bytes().map(|c| (c + 26 - first) % 26).collect();
        groups.entry(key).or_default().push(word);
    }
    groups.into_values().collect()
}

fn fixed_key(strings: Vec<String>) -> Vec<Vec<String>> {
    let mut place: HashMap<[u8; 50], usize> = HashMap::with_capacity(strings.len());
    let mut groups: Vec<Vec<String>> = Vec::new();
    for word in strings {
        let first = word.as_bytes()[0];
        // 0 je prazno mesto, pa se i dužina vidi iz ključa
        let mut key = [0; 50];
        for (slot, c) in key.iter_mut().zip(word.bytes()) {
            *slot = (c + 26 - first) % 26 + 1;
        }
        let at = *place.entry(key).or_insert(groups.len());
        if at == groups.len() {
            groups.push(Vec::new());
        }
        groups[at].push(word);
    }
    groups
}

/// Svaki poziv dobija drugačiji ulaz, da procesor ne nauči grananja.
fn inputs(layout: &str, n: usize) -> Vec<Vec<String>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    (0..INPUTS.min(20_000_usize.div_ceil(n)))
        .map(|_| {
            let (groups, shortest, longest) = match layout {
                "short" => (n.div_ceil(4), 3, 8),
                "one_group" => (1, 8, 8),
                "distinct" => (n, 3, 8),
                _ => (n, 50, 50),
            };
            // Oblik svake grupe: udaljenosti slova od prvog.
            let common: Vec<usize> = (0..50).map(|_| next(26)).collect();
            let mut seen = HashSet::new();
            let mut shapes: Vec<Vec<usize>> = Vec::new();
            while shapes.len() < groups {
                let len = shortest + next(longest - shortest + 1);
                let mut shape: Vec<usize> = match layout {
                    "late" => common.clone(),
                    _ => (0..len).map(|_| next(26)).collect(),
                };
                if layout == "late" {
                    // Do 676 grupa staje u dva slova, a za 1.000 ide i treće.
                    let free = if n > 200 { 3 } else { 2 };
                    shape[len - free..].fill_with(|| next(26));
                }
                shape[0] = 0;
                if seen.insert(shape.clone()) {
                    shapes.push(shape);
                }
            }
            let mut words: Vec<String> = (0..n)
                .map(|k| {
                    // Svaka grupa bar jednom, ostalo nasumično, sa pomerajem.
                    let pick = if k < groups { k } else { next(groups) };
                    let by = next(26);
                    let letters = shapes[pick].iter();
                    letters
                        .map(|at| char::from(b'a' + ((at + by) % 26) as u8))
                        .collect()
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
    for layout in ["short", "one_group", "distinct", "late"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("growing", growing as Solver),
                ("fixed_key", fixed_key as Solver),
            ]) {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, &inputs(layout, n)));
                println!("{layout:<9} n={n:>5}  {name:<12} {ns:>12.1} ns");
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
