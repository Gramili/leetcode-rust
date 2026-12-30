//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0437_path_sum_3 --example bench`
//!
//! n je broj čvorova; zadatak dozvoljava do 1000. Četiri oblika:
//! - `random`: broj čvorova u levom podstablu je nasumičan;
//! - `balanced`: levo i desno se razlikuju najviše za jedan čvor;
//! - `chain`: svaki čvor ima jedno dete, na nasumičnoj strani;
//! - `zeros`: isti lanac, sve vrednosti i traženi zbir su nula, pa je
//!   svaki put dobar.
//!
//! Osim u poslednjem, vrednosti su nasumične od -10 do 10, a traženi zbir
//! od -20 do 20. Red `std_hasher` je izabrano rešenje sa podrazumevanom heš
//! funkcijom, samo za poređenje; na stranici nema svoju scenu.

use leetcode_0437_path_sum_3::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::collections::HashMap;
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

/// `prefix_map` sa `HashMap::new()`; ostalo je isto.
fn std_hasher(root: Tree, target_sum: i32) -> i32 {
    type Above = HashMap<i64, i32>;
    fn visit(node: &Rc<RefCell<TreeNode>>, sum: i64, target: i64, above: &mut Above) -> i32 {
        let node = node.borrow();
        let sum = sum + i64::from(node.val);
        let mut count = above.get(&(sum - target)).copied().unwrap_or(0);
        *above.entry(sum).or_insert(0) += 1;
        for child in [&node.left, &node.right].into_iter().flatten() {
            count += visit(child, sum, target, above);
        }
        *above.get_mut(&sum).expect("upisan je gore") -= 1;
        count
    }
    let mut above = Above::with_capacity(50);
    above.insert(0, 1);
    root.map_or(0, |root| visit(&root, 0, i64::from(target_sum), &mut above))
}

/// Stablo sa n čvorova, traženog oblika.
fn make(layout: &str, n: usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = match layout {
        "random" => random.below(n),
        "balanced" => (n - 1 + random.below(2)) / 2,
        _ => random.below(2) * (n - 1),
    };
    let mut node = TreeNode::new(match layout {
        "zeros" => 0,
        _ => random.below(21) as i32 - 10,
    });
    node.left = make(layout, left, random);
    node.right = make(layout, n - 1 - left, random);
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
                let trees: Vec<(Tree, i32)> = (0..size)
                    .map(|_| {
                        let target = match layout {
                            "zeros" => 0,
                            _ => random.below(41) as i32 - 20,
                        };
                        (make(layout, n, &mut random), target)
                    })
                    .collect();
                let batch = trees.clone();
                let mut results: Vec<i32> = Vec::with_capacity(size);
                let start = Instant::now();
                for (tree, target) in batch {
                    results.push(solve(black_box(tree), target));
                }
                spent += start.elapsed();
                calls += size as u32;
                if layout == "zeros" {
                    let all = (n * (n + 1) / 2) as i32;
                    assert!(results.iter().all(|&count| count == all));
                }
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
    for layout in ["random", "balanced", "chain", "zeros"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra: (&str, Solver) = ("std_hasher", std_hasher);
            for (name, solve) in SOLUTIONS.into_iter().chain([extra]) {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<9} n={n:>5}  {name:<14} {ns:>11.1} ns");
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
