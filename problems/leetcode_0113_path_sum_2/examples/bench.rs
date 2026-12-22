//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0113_path_sum_2 --example bench`
//!
//! Tri rasporeda, gde je n broj čvorova (zadatak dozvoljava do 5000):
//! - `none`: nasumičan oblik bez ijednog traženog puta;
//! - `all`: čvorovi podeljeni popola i sve nule, pa svaki list daje put;
//! - `deep`: lanac od polovine čvorova, pod njim drugi deo podeljen popola,
//!   i sve nule. Izlaz tada ima oko n² / 8 brojeva.

use leetcode_0113_path_sum_2::{SOLUTIONS, Solver};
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

/// Stablo sa n čvorova, traženog oblika. Kod oblika `none` su vrednosti
/// parne, pa neparan zbir sigurno ne postoji.
fn make(layout: &str, n: usize, chain: usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = match (layout, chain) {
        ("none", _) => random.below(n),
        ("deep", 1..) => random.below(2) * (n - 1),
        _ => (n - 1 + random.below(2)) / 2,
    };
    let val = match layout {
        "none" => 2 * (random.below(1_001) as i32 - 500),
        _ => 0,
    };
    let chain = chain.saturating_sub(1);
    let left_side = make(layout, left, chain, random);
    join(val, left_side, make(layout, n - 1 - left, chain, random))
}

/// Medijana po pozivu, u nanosekundama. Stabla žive i posle poziva, pa se
/// njihovo oslobađanje ne meri. Pomoćna memorija i pravljenje rezultata se
/// mere, a njegovo oslobađanje ne.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 40_000 / n);
    let target = i32::from(layout == "none");
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kasniji krugovi dobiju razbacana stabla.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Tree> = (0..size)
                    .map(|_| make(layout, n, n / 2, &mut random))
                    .collect();
                let batch = trees.clone();
                let mut results: Vec<Vec<Vec<i32>>> = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in batch {
                    results.push(solve(black_box(tree), target));
                }
                spent += start.elapsed();
                calls += size as u32;
                assert!(results.iter().all(|r| r.is_empty() == (layout == "none")));
                black_box(results);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    // Da alokator oslobođenu memoriju ne vraća sistemu između krugova, jer
    // se to nekim rešenjima desi, a nekim ne. Važi za procese koji mere.
    for name in ["MALLOC_TRIM_THRESHOLD_", "MALLOC_MMAP_THRESHOLD_"] {
        // SAFETY: program ima samo jednu nit.
        unsafe { std::env::set_var(name, "1000000000") };
    }
    let mut sections = Vec::new();
    for layout in ["none", "all", "deep"] {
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
