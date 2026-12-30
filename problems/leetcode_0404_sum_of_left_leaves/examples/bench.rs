//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0404_sum_of_left_leaves --example bench`
//!
//! Četiri oblika stabla, gde je n broj čvorova (zadatak dozvoljava do 1000):
//! - `random`: koren deli čvorove na nasumičnom mestu, i tako na svakom nivou;
//! - `balanced`: podela popola, a neparan čvor ide na nasumičnu stranu;
//! - `left`: lanac ulevo, najdublje za rekurziju;
//! - `right`: lanac udesno, pa levih listova nema.
//!
//! `two_calls` nije rešenje sa stranice: to je kraći oblik rekurzije, sa po
//! jednim pozivom za svako dete, i oznakom kao parametrom.

use leetcode_0404_sum_of_left_leaves::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [3, 10, 100, 1_000];
const ROUNDS: usize = 15;

fn two_calls(root: Tree) -> i32 {
    fn sum(spot: &Tree, is_left: bool) -> i32 {
        let Some(node) = spot else {
            return 0;
        };
        let node = node.borrow();
        if node.left.is_none() && node.right.is_none() {
            return if is_left { node.val } else { 0 };
        }
        sum(&node.left, true) + sum(&node.right, false)
    }
    sum(&root, false)
}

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

/// Stablo sa n čvorova, traženog oblika.
fn grow(layout: &str, n: usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = match layout {
        "random" => random.below(n),
        "balanced" => (n - 1 + random.below(2)) / 2,
        "right" => 0,
        _ => n - 1,
    };
    let mut node = TreeNode::new(random.below(2_001) as i32 - 1_000);
    node.left = grow(layout, left, random);
    node.right = grow(layout, n - 1 - left, random);
    Some(Rc::new(RefCell::new(node)))
}

/// Medijana po pozivu, u nanosekundama. Stablo posle poziva i dalje ima
/// vlasnika, pa se njegovo oslobađanje ne meri ni kod jednog rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) && calls < 40_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa su čvorovi uvek jednako uredno složeni.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Tree> = (0..size).map(|_| grow(layout, n, &mut random)).collect();
                let batch = trees.clone();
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
    for layout in ["random", "balanced", "left", "right"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("two_calls", two_calls as Solver)])
            {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<9} n={n:>6}  {name:<15} {ns:>11.1} ns");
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
