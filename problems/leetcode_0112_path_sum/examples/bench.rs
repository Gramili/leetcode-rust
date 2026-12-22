//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0112_path_sum --example bench`
//!
//! Tri rasporeda, gde je n broj čvorova (zadatak dozvoljava do 5000):
//! - `none`: nasumičan oblik bez traženog puta, pa mora da se pregleda sve;
//! - `found`: nasumičan oblik, a traži se zbir puta do nasumičnog lista;
//! - `deep`: lanac od polovine čvorova, pod njim drugi deo podeljen popola.
//!   Svaki list tada ima mnogo predaka. Traženog puta nema.

use leetcode_0112_path_sum::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 5_000];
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

/// Stablo sa n čvorova, traženog oblika. Vrednosti su parne, pa neparan
/// zbir sigurno ne postoji.
fn make(layout: &str, n: usize, chain: usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = match (layout, chain) {
        ("deep", 0) => (n - 1 + random.below(2)) / 2,
        ("deep", _) => random.below(2) * (n - 1),
        _ => random.below(n),
    };
    let val = 2 * (random.below(1_001) as i32 - 500);
    let chain = chain.saturating_sub(1);
    let left_side = make(layout, left, chain, random);
    join(val, left_side, make(layout, n - 1 - left, chain, random))
}

/// Zbir na putu do nekog lista; strana se na svakom čvoru bira nasumično.
fn some_sum(tree: &Tree, random: &mut Random) -> i32 {
    let Some(node) = tree else {
        return 0;
    };
    let node = node.borrow();
    let go_left = node.right.is_none() || (node.left.is_some() && random.below(2) == 0);
    node.val + some_sum(if go_left { &node.left } else { &node.right }, random)
}

/// Stablo i traženi zbir.
fn input(layout: &str, n: usize, random: &mut Random) -> (Tree, i32) {
    let tree = make(layout, n, n / 2, random);
    let target = match layout {
        "found" => some_sum(&tree, random),
        _ => 2 * (random.below(1_000) as i32 - 500) + 1,
    };
    (tree, target)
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
                let trees: Vec<(Tree, i32)> =
                    (0..size).map(|_| input(layout, n, &mut random)).collect();
                let batch = trees.clone();
                let mut results: Vec<bool> = Vec::with_capacity(size);
                let start = Instant::now();
                for (tree, target) in batch {
                    results.push(solve(black_box(tree), target));
                }
                spent += start.elapsed();
                calls += size as u32;
                let want = layout == "found";
                assert!(results.iter().all(|&ok| ok == want));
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
    for layout in ["none", "found", "deep"] {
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
