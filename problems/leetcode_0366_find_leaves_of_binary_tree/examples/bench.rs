//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0366_find_leaves_of_binary_tree --example bench`
//!
//! n je broj čvorova. Zadatak dozvoljava do 100; 1.000 pokazuje kuda raste.
//! Tri rasporeda:
//! - `random`: nasumičan oblik;
//! - `balanced`: obe strane jednake, pa je stablo nisko;
//! - `chain`: svaki čvor ima jedno dete, na nasumičnoj strani.
//!
//! Skidanje listova stablo i oslobodi, a druga dva ga samo čitaju. Da bi svi
//! radili isti posao, rešenje dobija jedinu vezu ka korenu, pa je i kod njih
//! oslobađanje deo poziva. Koliko ono samo traje pokazuje `release`.

use leetcode_0366_find_leaves_of_binary_tree::{SOLUTIONS, Solver};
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

/// Stablo sa n čvorova; raspored bira koliko ih ide levo.
fn make(layout: &str, n: usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = match layout {
        "balanced" => (n - 1 + random.below(2)) / 2,
        "random" => random.below(n),
        _ => (n - 1) * random.below(2),
    };
    let mut node = TreeNode::new(random.below(201) as i32 - 100);
    node.left = make(layout, left, random);
    node.right = make(layout, n - 1 - left, random);
    Some(Rc::new(RefCell::new(node)))
}

/// Samo oslobodi stablo.
fn release(root: Tree) -> Vec<Vec<i32>> {
    drop(root);
    Vec::new()
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 40_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kasniji krugovi dobiju razbacana stabla.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let batch: Vec<Tree> = (0..size).map(|_| make(layout, n, &mut random)).collect();
                let mut results = Vec::with_capacity(size);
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

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "balanced", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("release", release as Solver)])
            {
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
