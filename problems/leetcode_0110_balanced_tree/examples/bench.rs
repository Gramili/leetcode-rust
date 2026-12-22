//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0110_balanced_tree --example bench`
//!
//! Tri rasporeda ulaza, gde je n broj čvorova (zadatak dozvoljava do 5000):
//! - `balanced`: uravnoteženo stablo, pa mora da se pregleda celo;
//! - `late`: svaki čvor na dugom putu je u redu, a greška je tek na dnu;
//! - `random`: nasumičan oblik, gde je greška obično blizu korena.

use leetcode_0110_balanced_tree::{SOLUTIONS, Solver};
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

/// Stablo sa n čvorova u kom deo levo bira `split`.
fn grow(n: usize, split: fn(usize, &mut Random) -> usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = split(n, random);
    let val = random.below(20_001) as i32 - 10_000;
    let left_side = grow(left, split, random);
    join(val, left_side, grow(n - 1 - left, split, random))
}

/// Lanac date visine, kome dete visi na nasumičnoj strani. Dok ima čvorova
/// viška, uz njega ide i po jedan list; oni ne menjaju visinu.
fn chain(height: usize, extra: &mut usize, random: &mut Random) -> Tree {
    if height == 0 {
        return None;
    }
    let leaf = if height > 1 && *extra > 0 {
        *extra -= 1;
        join(1, None, None)
    } else {
        None
    };
    let below = chain(height - 1, extra, random);
    match random.below(2) {
        0 => join(0, below, leaf),
        _ => join(0, leaf, below),
    }
}

/// Visina levo je uvek za jedan veća od visine desno, sve do dna, gde tri
/// čvora u lancu kvare ravnotežu. Dublja strana mora da bude leva: lanac
/// sa strane ni sam nije uravnotežen, pa bi se inače stalo već na njemu.
fn late(height: usize, extra: &mut usize, random: &mut Random) -> Tree {
    if height == 3 {
        return chain(3, &mut 0, random);
    }
    let side = chain(height - 2, extra, random);
    join(0, late(height - 1, extra, random), side)
}

fn make(layout: &str, n: usize, random: &mut Random) -> Tree {
    match layout {
        // Delovi se razlikuju najviše za jedan čvor, pa i visine.
        "balanced" => grow(n, |n, random| (n - 1 + random.below(2)) / 2, random),
        "random" => grow(n, |n, random| random.below(n), random),
        _ => {
            // Za visinu h treba 3 + 3 + 4 + ... + (h - 1) čvorova.
            let (mut height, mut used) = (3, 3);
            while used + height <= n {
                used += height;
                height += 1;
            }
            let mut extra = n - used;
            let tree = late(height, &mut extra, random);
            assert_eq!(extra, 0, "nema mesta za sve čvorove");
            tree
        }
    }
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
                // Kod nasumičnog oblika odgovor može da bude i jedan i drugi.
                let want = layout == "balanced";
                assert!(layout == "random" || results.iter().all(|&ok| ok == want));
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
    for layout in ["balanced", "late", "random"] {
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
