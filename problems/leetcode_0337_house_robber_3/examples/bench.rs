//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0337_house_robber_3 --example bench`
//!
//! n je broj čvorova; zadatak dozvoljava do 10.000. Tri rasporeda, svuda
//! iznosi od 0 do 10.000:
//! - `random`: nasumičan oblik;
//! - `full`: potpuno stablo, popunjeno nivo po nivo;
//! - `chain`: lanac, svako dete na nasumičnoj strani.

use leetcode_0337_house_robber_3::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 30, 100, 1_000, 10_000];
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

fn grow(layout: &str, n: usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = match layout {
        "full" => {
            // Levo podstablo potpunog stabla: puni nivoi, pa deo poslednjeg.
            let above = (1 << n.ilog2()) - 1;
            above / 2 + (n - above).min(above.div_ceil(2))
        }
        "chain" => (n - 1) * random.below(2),
        _ => random.below(n),
    };
    // Kod jednog čvora formula za potpuno stablo daje 1, a dece nema.
    let left = left.min(n - 1);
    let mut node = TreeNode::new(random.below(10_001) as i32);
    node.left = grow(layout, left, random);
    node.right = grow(layout, n - 1 - left, random);
    Some(Rc::new(RefCell::new(node)))
}

/// Medijana po pozivu, u nanosekundama. Stabla žive i posle poziva, pa se
/// njihovo oslobađanje ne meri, a pomoćna memorija rešenja se meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = match (layout, n) {
        // Ovde rešenje bez pamćenja troši milisekunde po stablu.
        ("chain", 30) => 8,
        _ => 256.min(1 + 40_000 / n),
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kasniji krugovi dobiju razbacana stabla.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Tree> = (0..size).map(|_| grow(layout, n, &mut random)).collect();
                let batch = trees.clone();
                let mut results: Vec<i32> = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in batch {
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

fn run_all() {
    let mut sections = Vec::new();
    for layout in ["random", "full", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Lanac od 30 čvorova je nekoliko miliona poziva, a od 100 ne
                // bi završio. Kod ostalih oblika posao raste sporije.
                let most = match layout {
                    "chain" => 30,
                    _ => 1_000,
                };
                if name == "every_plan" && n > most {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<7} n={n:>6}  {name:<11} {ns:>13.1} ns");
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
    // Rekurzija na lancu od 10.000 čvorova traži više od običnog steka niti.
    let big = std::thread::Builder::new().stack_size(256 << 20);
    big.spawn(run_all).expect("nit").join().expect("merenje");
}
