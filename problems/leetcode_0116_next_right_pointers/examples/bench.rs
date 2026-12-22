//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0116_next_right_pointers --example bench`
//!
//! Oblik je uvek savršeno stablo, pa n može da bude samo 2^h - 1 (zadatak
//! dozvoljava do 4.095). Razlikuje se redosled kojim čvorovi stoje u memoriji:
//! - `by_level`: nivo po nivo, kao kad se stablo pravi iz LeetCode zapisa;
//! - `by_branch`: podstablo po podstablo, kao kad se pravi rekurzijom.

use leetcode_0116_next_right_pointers::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Linked, Node};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 7, 31, 127, 1_023, 4_095];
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

/// Savršeno stablo sa n čvorova; `layout` određuje kojim redom nastaju.
fn grow(layout: &str, n: usize, random: &mut Random) -> Linked {
    let mut make = || {
        let val = random.below(2_001) as i32 - 1_000;
        Rc::new(RefCell::new(Node::new(val)))
    };
    if layout == "by_level" {
        let nodes: Vec<_> = (0..n).map(|_| make()).collect();
        for i in 0..n / 2 {
            let mut node = nodes[i].borrow_mut();
            node.left = Some(nodes[2 * i + 1].clone());
            node.right = Some(nodes[2 * i + 2].clone());
        }
        return nodes.first().cloned();
    }
    let root = make();
    if n > 1 {
        let left = grow(layout, n / 2, random);
        let right = grow(layout, n / 2, random);
        let mut node = root.borrow_mut();
        (node.left, node.right) = (left, right);
    }
    Some(root)
}

/// Medijana po pozivu, u nanosekundama. Rešenje upisuje
/// veze u stablo, pa svaki poziv dobija novo; pravljenje se ne meri.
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
                let trees: Vec<Linked> = (0..size).map(|_| grow(layout, n, &mut random)).collect();
                // Koren se vraća, pa se stablo oslobodi tek posle merenja.
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in trees {
                    results.push(solve(black_box(tree)));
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
    for layout in ["by_level", "by_branch"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<9} n={n:>6}  {name:<11} {ns:>11.1} ns");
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
