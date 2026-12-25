//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0298_longest_consecutive_sequence_in_tree --example bench`
//!
//! n je broj čvorova; zadatak dozvoljava do 30.000. Četiri rasporeda:
//! - `random`: nasumičan oblik, nasumične vrednosti;
//! - `runs`: nasumičan oblik, a dete u devet od deset slučajeva nastavlja niz;
//! - `rising`: lanac u kome svaki čvor nastavlja niz, najgore za prvo rešenje;
//! - `chain`: lanac sa nasumičnim vrednostima.

use leetcode_0298_longest_consecutive_sequence_in_tree::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 30_000];
const ROUNDS: usize = 11;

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

fn grow(layout: &str, n: usize, parent: i32, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let fresh = random.below(60_001) as i32 - 30_000;
    let val = match layout {
        "rising" => parent + 1,
        "runs" if random.below(10) != 0 => parent + 1,
        _ => fresh,
    };
    let left = match layout {
        "rising" | "chain" => (n - 1) * random.below(2),
        _ => random.below(n),
    };
    let mut node = TreeNode::new(val);
    node.left = grow(layout, left, val, random);
    node.right = grow(layout, n - 1 - left, val, random);
    Some(Rc::new(RefCell::new(node)))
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
                let trees: Vec<Tree> = (0..size).map(|_| grow(layout, n, 0, &mut random)).collect();
                let batch = trees.clone();
                let mut results: Vec<i32> = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in batch {
                    results.push(solve(black_box(tree)));
                }
                spent += start.elapsed();
                calls += size as u32;
                if layout == "rising" {
                    assert!(results.iter().all(|&length| length == n as i32));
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
    for layout in ["random", "runs", "rising", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Pola n² koraka: za 10.000 čvorova 50 miliona po pozivu.
                if name == "from_every_node" && layout == "rising" && n > 1_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<7} n={n:>6}  {name:<15} {ns:>13.1} ns");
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
    // Rekurzija na lancu od 30.000 čvorova traži više od običnog steka niti.
    let big = std::thread::Builder::new().stack_size(256 << 20);
    big.spawn(run_all).expect("nit").join().expect("merenje");
}
