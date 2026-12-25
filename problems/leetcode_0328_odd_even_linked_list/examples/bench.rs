//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0328_odd_even_linked_list --example bench`
//!
//! n je dužina liste, najviše 10.000. Vrednosti ne utiču ni na šta, pa se
//! rasporedi razlikuju po tome gde čvorovi stoje u memoriji:
//! - `fresh`: lista upravo napravljena, čvorovi uglavnom jedan iza drugog;
//! - `scattered`: čvorovi povezani nasumičnim redom, kao u listi koja se
//!   dugo menjala.

use leetcode_0328_odd_even_linked_list::{List, SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{ListNode, list_from};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 10, 30, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

/// `size` lista dužine n. Kod razbacanih se svi čvorovi grupe prvo naprave,
/// pa izmešaju, i tek onda povežu.
fn lists(layout: &str, n: usize, size: usize, random: &mut Random) -> Vec<List> {
    if layout == "fresh" {
        let values: Vec<i32> = (0..n as i32).collect();
        return (0..size).map(|_| list_from(&values)).collect();
    }
    let mut nodes: Vec<_> = (0..n * size)
        .map(|i| Box::new(ListNode::new(i as i32)))
        .collect();
    for i in (1..nodes.len()).rev() {
        nodes.swap(i, random.below(i + 1));
    }
    (0..size)
        .map(|_| {
            nodes.drain(..n).fold(None, |next, mut node| {
                node.next = next;
                Some(node)
            })
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere; oslobađanje pomoćnog niza jeste deo rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa svaki krug kreće od uredne memorije.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let batch = lists(layout, n, size, &mut random);
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for list in batch {
                    results.push(solve(black_box(list)));
                }
                spent += start.elapsed();
                calls += size as u32;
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
    for layout in ["fresh", "scattered"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<9} n={n:>6}  {name:<13} {ns:>11.1} ns");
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
