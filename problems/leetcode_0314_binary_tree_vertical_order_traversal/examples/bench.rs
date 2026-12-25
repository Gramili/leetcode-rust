//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0314_binary_tree_vertical_order_traversal --example bench`
//!
//! n je broj čvorova. Zadatak dozvoljava do 100; veće mere pokazuju kuda
//! stvar ide. Tri oblika:
//! - `random`: nasumično stablo;
//! - `full`: svi nivoi puni, pa je stablo široko i plitko;
//! - `chain`: lanac ulevo, pa je visina jednaka broju čvorova.

use leetcode_0314_binary_tree_vertical_order_traversal::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 30, 100, 1_000];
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

/// Stablo od n čvorova; oblik određuje koliko ih ide levo.
fn grow(n: usize, layout: &str, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = match layout {
        "random" => random.below(n),
        _ => n / 2,
    };
    let mut node = TreeNode::new(random.below(201) as i32 - 100);
    node.left = grow(left, layout, random);
    node.right = grow(n - 1 - left, layout, random);
    Some(Rc::new(RefCell::new(node)))
}

/// Lanac ulevo, pravljen odozdo da ne bi trebala rekurzija.
fn chain(n: usize, random: &mut Random) -> Tree {
    (0..n).fold(None, |below, _| {
        let mut node = TreeNode::new(random.below(201) as i32 - 100);
        node.left = below;
        Some(Rc::new(RefCell::new(node)))
    })
}

/// Rastavlja stablo bez rekurzije, zbog lanca.
fn dismantle(tree: Tree) {
    let mut waiting = vec![tree];
    while let Some(spot) = waiting.pop() {
        if let Some(node) = spot {
            let mut node = node.borrow_mut();
            waiting.push(node.left.take());
            waiting.push(node.right.take());
        }
    }
}

/// Medijana po jednom pozivu, u nanosekundama.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 40_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            let mut tries = 0;
            while spent < Duration::from_millis(5) && tries < 20 {
                tries += 1;
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa su čvorovi uvek jednako uredno složeni.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Tree> = (0..size)
                    .map(|_| match layout {
                        "chain" => chain(n, &mut random),
                        _ => grow(n, layout, &mut random),
                    })
                    .collect();
                let batch = trees.clone();
                let mut kept = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in batch {
                    kept.push(solve(black_box(tree)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(kept);
                trees.into_iter().for_each(dismantle);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn run_all() {
    let mut sections = Vec::new();
    for layout in ["random", "full", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<6} n={n:>6}  {name:<11} {ns:>11.1} ns");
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
    // Rekurzija na lancu od 1.000 čvorova: nit sa više steka, da merenje
    // ne zavisi od podešavanja računara.
    let big = std::thread::Builder::new().stack_size(64 << 20);
    big.spawn(run_all).expect("nit").join().expect("merenje");
}
