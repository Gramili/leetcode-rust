//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0099_recover_bst --example bench`
//!
//! Tri vrste stabla, gde je n broj čvorova (zadatak dozvoljava do 1.000).
//! U svakom su tačno dve vrednosti zamenjene:
//! - `random`: koren deli čvorove na nasumičnom mestu, zamenjene su bilo koje
//!   dve vrednosti;
//! - `neighbours`: isti oblik, ali su zamenjene dve susedne vrednosti;
//! - `chain`: svaki čvor ima samo levo dete, zamenjene su bilo koje dve.

use leetcode_0099_recover_bst::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [3, 10, 30, 100, 1_000];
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

/// Stablo kome je obilazak po redu baš `values`.
fn grow(layout: &str, values: &[i32], random: &mut Random) -> Tree {
    if values.is_empty() {
        return None;
    }
    let left = match layout {
        "chain" => values.len() - 1,
        _ => random.below(values.len()),
    };
    let mut node = TreeNode::new(values[left]);
    node.left = grow(layout, &values[..left], random);
    node.right = grow(layout, &values[left + 1..], random);
    Some(Rc::new(RefCell::new(node)))
}

/// Uređene vrednosti, od kojih su dve zamenile mesta.
fn values(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    let mut values: Vec<i32> = (0..n as i32).map(|x| 2 * x - 1_000).collect();
    if layout == "neighbours" {
        let i = random.below(n - 1);
        values.swap(i, i + 1);
    } else {
        let (i, j) = (random.below(n), random.below(n - 1));
        values.swap(i, j + usize::from(j >= i));
    }
    values
}

/// Medijana po pozivu, u nanosekundama. Rešenje popravlja
/// stablo na mestu, pa svaki poziv dobija novo; pravljenje se ne meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(6) && calls < 40_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa su čvorovi uvek jednako uredno složeni.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let mut trees: Vec<Tree> = (0..size)
                    .map(|_| grow(layout, &values(layout, n, &mut random), &mut random))
                    .collect();
                let start = Instant::now();
                for tree in &mut trees {
                    solve(black_box(tree));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(trees);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "neighbours", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<9} n={n:>6}  {name:<15} {ns:>11.1} ns");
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
