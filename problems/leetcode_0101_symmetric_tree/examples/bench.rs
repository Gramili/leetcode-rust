//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0101_symmetric_tree --example bench`
//!
//! Tri rasporeda ulaza, gde je n ukupan broj čvorova (uvek neparan, jer
//! svaki osim korena ima par):
//! - `symmetric`: simetrično stablo, a polovina je nasumičnog oblika;
//! - `differ`: isto takvo, ali je na nasumičnom mestu jedna vrednost druga;
//! - `chain`: dva lanca koja su jedan drugom ogledalo.

use leetcode_0101_symmetric_tree::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [3, 11, 31, 101, 301, 999, 9_999];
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

fn join(val: i32, left: Tree, right: Tree) -> Tree {
    let mut node = TreeNode::new(val);
    (node.left, node.right) = (left, right);
    Some(Rc::new(RefCell::new(node)))
}

/// Polovina sa n čvorova; kod lanca svi idu na istu, nasumičnu stranu.
/// `flip` menja strane, pa isto seme daje i sliku u ogledalu.
fn half(n: usize, chain: bool, flip: bool, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let val = random.below(201) as i32 - 100;
    let first = match chain {
        true => random.below(2) * (n - 1),
        false => random.below(n),
    };
    let a = half(first, chain, flip, random);
    let b = half(n - 1 - first, chain, flip, random);
    if flip {
        join(val, b, a)
    } else {
        join(val, a, b)
    }
}

/// Promeni vrednost čvora broj `at`, brojano redom kojim se stablo obilazi.
fn change(tree: &Tree, at: &mut usize) {
    let Some(node) = tree else { return };
    if *at == 0 {
        node.borrow_mut().val += 1;
    }
    *at = at.wrapping_sub(1);
    let node = node.borrow();
    change(&node.left, at);
    change(&node.right, at);
}

fn make(layout: &str, n: usize, random: &mut Random) -> Tree {
    let seed = random.below(1 << 40) as u64 + 1;
    let side = |flip| half(n / 2, layout == "chain", flip, &mut Random(seed));
    let (left, right) = (side(false), side(true));
    if layout == "differ" {
        change(&right, &mut random.below(n / 2));
    }
    join(0, left, right)
}

/// Medijana po pozivu, u nanosekundama. Stabla žive i posle poziva, pa se
/// njihovo oslobađanje ne meri, a pomoćna memorija rešenja se meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 40_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kasniji krugovi dobiju razbacana stabla.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Tree> = (0..size).map(|_| make(layout, n, &mut random)).collect();
                let batch = trees.clone();
                let mut results: Vec<bool> = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in batch {
                    results.push(solve(black_box(tree)));
                }
                spent += start.elapsed();
                calls += size as u32;
                assert!(results.iter().all(|&ok| ok == (layout != "differ")));
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["symmetric", "differ", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<10} n={n:>6}  {name:<15} {ns:>11.1} ns");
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
