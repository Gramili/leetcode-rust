//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0100_same_tree --example bench`
//!
//! Tri rasporeda ulaza, gde je n broj čvorova u svakom stablu:
//! - `same`: dva jednaka stabla nasumičnog oblika;
//! - `differ`: isti oblik, a vrednost se razlikuje na nasumičnom čvoru;
//! - `chain`: dva jednaka lanca, u kojima svaki čvor ima samo jedno dete.

use leetcode_0100_same_tree::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 3, 10, 30, 100, 1_000, 10_000];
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

/// Stablo sa n čvorova; koliko ih ide levo bira se nasumično, a kod lanca
/// svi idu na istu stranu.
fn grow(n: usize, chain: bool, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = match chain {
        true => random.below(2) * (n - 1),
        false => random.below(n),
    };
    let mut node = TreeNode::new(random.below(20_001) as i32 - 10_000);
    node.left = grow(left, chain, random);
    node.right = grow(n - 1 - left, chain, random);
    Some(Rc::new(RefCell::new(node)))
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

/// Medijana po pozivu, u nanosekundama. Stabla žive i posle poziva, pa se
/// njihovo oslobađanje ne meri, a pomoćna memorija rešenja se meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = 256.min(1 + 40_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kasniji krugovi dobiju razbacana stabla.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let batch: Vec<(Tree, Tree)> = (0..size)
                    .map(|_| {
                        // Isto seme daje dva jednaka, ali odvojena stabla.
                        let seed = random.below(1 << 40) as u64 + 1;
                        let tree = || grow(n, layout == "chain", &mut Random(seed));
                        let pair = (tree(), tree());
                        if layout == "differ" {
                            change(&pair.1, &mut random.below(n));
                        }
                        pair
                    })
                    .collect();
                let mut same = 0;
                let start = Instant::now();
                for (p, q) in &batch {
                    let (p, q) = black_box((p.clone(), q.clone()));
                    same += usize::from(solve(p, q));
                }
                spent += start.elapsed();
                calls += size as u32;
                assert_eq!(same, if layout == "differ" { 0 } else { size });
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["same", "differ", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<7} n={n:>6}  {name:<15} {ns:>11.1} ns");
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
