//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0426_convert_binary_search_tree_to_sorted_doubly_linked_list --example bench`
//!
//! Četiri oblika stabla, gde je n broj čvorova (zadatak dozvoljava do 2.000):
//! - `random`: koren deli čvorove na nasumičnom mestu, i tako na svakom nivou;
//! - `full`: svaki koren deli čvorove napola, pa je nivoa najmanje moguće;
//! - `left` i `right`: lanac, svaki čvor ima samo levo, odnosno samo desno dete.

use leetcode_0426_convert_binary_search_tree_to_sorted_doubly_linked_list::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode, ring_free};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 10, 30, 100, 1_000, 2_000];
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

/// Stablo pretrage sa n uzastopnih vrednosti od `from`, traženog oblika.
fn grow(layout: &str, from: i32, n: usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = match layout {
        "random" => random.below(n),
        "full" => (n - 1) / 2,
        "left" => n - 1,
        _ => 0,
    };
    let val = from + left as i32;
    let mut node = TreeNode::new(val);
    node.left = grow(layout, from, left, random);
    node.right = grow(layout, val + 1, n - 1 - left, random);
    Some(Rc::new(RefCell::new(node)))
}

/// Medijana po pozivu, u nanosekundama. Rešenje prevezuje stablo na mestu,
/// pa svaki poziv dobija novo; pravljenje i oslobađanje se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(3) && calls < 40_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa su čvorovi uvek jednako uredno složeni.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let mut trees: Vec<Tree> = (0..size)
                    .map(|_| grow(layout, -1_000, n, &mut random))
                    .collect();
                let start = Instant::now();
                for tree in &mut trees {
                    *tree = solve(black_box(tree.take()));
                }
                spent += start.elapsed();
                calls += size as u32;
                // Krug drži sam sebe, pa mora da se raskine.
                black_box(&trees).iter().for_each(ring_free);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "full", "left", "right"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<7} n={n:>6}  {name:<13} {ns:>11.1} ns");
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
