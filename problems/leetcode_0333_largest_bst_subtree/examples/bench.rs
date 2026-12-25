//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0333_largest_bst_subtree --example bench`
//!
//! Na osi je broj čvorova; zadatak dozvoljava do 10.000. Četiri rasporeda:
//! - `random`: nasumičan oblik i nasumične vrednosti;
//! - `spoiled`: stablo pretrage nasumičnog oblika, u kom je oko jedan čvor od
//!   sto dobio nasumičnu vrednost (bar jedan);
//! - `whole`: celo stablo je stablo pretrage;
//! - `chain`: lanac udesno u kom vrednosti rastu, a samo je list premali.
//!
//! `bottom_up_skip` nije na stranici kao rešenje: `bottom_up` koji, kao i
//! `rising_run`, ne otvara poziv za prazno mesto.

use leetcode_0333_largest_bst_subtree::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

fn bottom_up_skip(root: Tree) -> i32 {
    fn side(spot: &Tree, best: &mut i32) -> Option<(i32, i32, i32)> {
        match spot {
            Some(node) => check(node, best),
            None => Some((i32::MAX, i32::MIN, 0)),
        }
    }
    fn check(node: &RefCell<TreeNode>, best: &mut i32) -> Option<(i32, i32, i32)> {
        let node = node.borrow();
        let left = side(&node.left, best);
        let right = side(&node.right, best);
        let (left_min, left_max, left_size) = left?;
        let (right_min, right_max, right_size) = right?;
        if left_max >= node.val || right_min <= node.val {
            return None;
        }
        let size = left_size + right_size + 1;
        *best = size.max(*best);
        Some((left_min.min(node.val), right_max.max(node.val), size))
    }
    let mut best = 0;
    side(&root, &mut best);
    best
}

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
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

/// `values` su vrednosti ovog podstabla redom levo, čvor, desno.
fn grow(values: &[i32], chain: bool, random: &mut Random) -> Tree {
    if values.is_empty() {
        return None;
    }
    let left = if chain { 0 } else { random.below(values.len()) };
    let mut node = TreeNode::new(values[left]);
    node.left = grow(&values[..left], chain, random);
    node.right = grow(&values[left + 1..], chain, random);
    Some(Rc::new(RefCell::new(node)))
}

fn tree(layout: &str, n: usize, random: &mut Random) -> Tree {
    let mut values: Vec<i32> = (0..n as i32).collect();
    match layout {
        "random" => values.fill_with(|| random.below(20_001) as i32 - 10_000),
        "spoiled" => {
            for _ in 0..n.div_ceil(100) {
                values[random.below(n)] = random.below(20_001) as i32 - 10_000;
            }
        }
        "chain" => values[n - 1] = -1,
        _ => {}
    }
    grow(&values, layout == "chain", random)
}

/// Medijana po pozivu, u nanosekundama. Stabla žive i posle poziva, pa se
/// njihovo oslobađanje ne meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    // Lanac od 10.000 čvorova od vrha traje skoro pola sekunde, pa ide jedan.
    let size = match (layout, n) {
        ("chain", 10_000) => 1,
        _ => 256.min(1 + 40_000 / n),
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(3) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kasniji krugovi dobiju razbacana stabla.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Tree> = (0..size).map(|_| tree(layout, n, &mut random)).collect();
                let batch = trees.clone();
                let mut results: Vec<i32> = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in batch {
                    results.push(solve(black_box(tree)));
                }
                spent += start.elapsed();
                calls += size as u32;
                match layout {
                    "whole" => assert!(results.iter().all(|&size| size == n as i32)),
                    "chain" => assert!(results.iter().all(|&size| size == 1)),
                    _ => {}
                }
                black_box(results);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn run_all() {
    let mut sections = Vec::new();
    for layout in ["random", "spoiled", "whole", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("bottom_up_skip", bottom_up_skip as Solver)])
            {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<8} n={n:>6}  {name:<11} {ns:>12.1} ns");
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

fn main() {
    // Pravljenje, obilazak i oslobađanje lanca od 10.000 čvorova su rekurzivni.
    let big = std::thread::Builder::new().stack_size(64 << 20);
    big.spawn(run_all).expect("nit").join().expect("merenje");
}
