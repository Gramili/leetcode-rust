//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0129_sum_root_to_leaf --example bench`
//!
//! Dva rasporeda, gde je n broj čvorova (zadatak dozvoljava do 1000, i
//! dubinu do 10):
//! - `random`: nasumičan oblik dubine najviše 10;
//! - `full`: potpuno stablo, popunjeno nivo po nivo.
//!
//! Cifre su nasumične, ali dok zbir ne staje u i32, gornji nivoi dobijaju
//! nule. Tako svaki ulaz ispunjava obećanje iz zadatka.

use leetcode_0129_sum_root_to_leaf::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 3] = [10, 100, 1_000];
const ROUNDS: usize = 15;
const DEPTH: usize = 10;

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

/// Oblik: za svaki čvor (dubina, levo, desno), koren je na mestu 0.
fn shape(
    layout: &str,
    n: usize,
    depth: usize,
    random: &mut Random,
    out: &mut Vec<[usize; 3]>,
) -> usize {
    let me = out.len();
    out.push([depth, usize::MAX, usize::MAX]);
    // Koliko čvorova staje u jedno podstablo koje je dublje za nivo.
    let room = (1 << (DEPTH - depth - 1)) - 1;
    let rest = n - 1;
    let left = match layout {
        "full" => {
            let levels = usize::BITS - n.leading_zeros();
            if levels == 1 {
                0
            } else {
                let above = (1 << (levels - 1)) - 1;
                (above - 1) / 2 + (n - above).min(1 << (levels - 2))
            }
        }
        _ => {
            let low = rest.saturating_sub(room);
            low + random.below(rest.min(room) - low + 1)
        }
    };
    if left > 0 {
        out[me][1] = shape(layout, left, depth + 1, random, out);
    }
    if rest - left > 0 {
        out[me][2] = shape(layout, rest - left, depth + 1, random, out);
    }
    me
}

/// Zbir brojeva svih listova, u i64, za cifre `digits`.
fn answer(spots: &[[usize; 3]], digits: &[i32], at: usize, above: i64) -> i64 {
    let number = above * 10 + i64::from(digits[at]);
    let kids: Vec<usize> = spots[at][1..]
        .iter()
        .copied()
        .filter(|&k| k != usize::MAX)
        .collect();
    if kids.is_empty() {
        return number;
    }
    kids.iter().map(|&k| answer(spots, digits, k, number)).sum()
}

fn build(spots: &[[usize; 3]], digits: &[i32], at: usize) -> Tree {
    let [_, left, right] = spots[at];
    let mut node = TreeNode::new(digits[at]);
    if left != usize::MAX {
        node.left = build(spots, digits, left);
    }
    if right != usize::MAX {
        node.right = build(spots, digits, right);
    }
    Some(Rc::new(RefCell::new(node)))
}

/// Stablo i njegov tačan zbir.
fn input(layout: &str, n: usize, random: &mut Random) -> (Tree, i32) {
    let mut spots = Vec::with_capacity(n);
    shape(layout, n, 0, random, &mut spots);
    let mut digits: Vec<i32> = (0..n).map(|_| random.below(10) as i32).collect();
    let mut zeros = 0;
    while answer(&spots, &digits, 0, 0) > i64::from(i32::MAX) {
        // Gornji nivo postaje nula, i brojevi su kraći za cifru.
        for (i, spot) in spots.iter().enumerate() {
            if spot[0] == zeros {
                digits[i] = 0;
            }
        }
        zeros += 1;
    }
    let total = answer(&spots, &digits, 0, 0) as i32;
    (build(&spots, &digits, 0), total)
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
                let trees: Vec<(Tree, i32)> =
                    (0..size).map(|_| input(layout, n, &mut random)).collect();
                let batch: Vec<Tree> = trees.iter().map(|(tree, _)| tree.clone()).collect();
                let mut results: Vec<i32> = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in batch {
                    results.push(solve(black_box(tree)));
                }
                spent += start.elapsed();
                calls += size as u32;
                assert!(
                    results
                        .iter()
                        .zip(&trees)
                        .all(|(got, (_, want))| got == want)
                );
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "full"] {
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
