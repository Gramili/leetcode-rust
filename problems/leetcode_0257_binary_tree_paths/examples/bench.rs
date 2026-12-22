//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0257_binary_tree_paths --example bench`
//!
//! n je broj čvorova (zadatak dozvoljava do 100), a vrednosti su nasumične,
//! od -100 do 100. Rasporedi: `random` je nasumičan oblik, `balanced` su
//! čvorovi podeljeni popola, a `chain` je lanac, dakle jedan dugačak put.
//!
//! Još dva načina nisu rešenja sa stranice: `length_stack` je isti
//! zajednički tekst bez rekurzije, a `write_macro` upisuje broj sa `write!`.

use leetcode_0257_binary_tree_paths::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::fmt::Write;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [3, 10, 30, 100];
const ROUNDS: usize = 15;

fn length_stack(root: Tree) -> Vec<String> {
    let mut paths = Vec::new();
    let mut text = String::new();
    let mut stack: Vec<_> = root.map(|root| (root, 0)).into_iter().collect();
    while let Some((node, before)) = stack.pop() {
        let node = node.borrow();
        text.truncate(before);
        if before > 0 {
            text.push_str("->");
        }
        text.push_str(&node.val.to_string());
        if node.left.is_none() && node.right.is_none() {
            paths.push(text.clone());
        }
        for child in [&node.right, &node.left].into_iter().flatten() {
            stack.push((child.clone(), text.len()));
        }
    }
    paths
}

fn write_macro(root: Tree) -> Vec<String> {
    fn visit(node: &TreeNode, text: &mut String, paths: &mut Vec<String>) {
        let before = text.len();
        let arrow = if before > 0 { "->" } else { "" };
        write!(text, "{arrow}{}", node.val).unwrap();
        if node.left.is_none() && node.right.is_none() {
            paths.push(text.clone());
        }
        for child in [&node.left, &node.right].into_iter().flatten() {
            visit(&child.borrow(), text, paths);
        }
        text.truncate(before);
    }
    let mut paths = Vec::new();
    if let Some(root) = &root {
        visit(&root.borrow(), &mut String::new(), &mut paths);
    }
    paths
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

fn grow(layout: &str, n: usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let mut node = TreeNode::new(random.below(201) as i32 - 100);
    let left = match layout {
        "random" => random.below(n),
        "chain" => (n - 1) * random.below(2),
        _ => (n - 1 + random.below(2)) / 2,
    };
    node.left = grow(layout, left, random);
    node.right = grow(layout, n - 1 - left, random);
    Some(Rc::new(RefCell::new(node)))
}

/// Medijana po pozivu, u nanosekundama. Stabla i rezultati žive i posle
/// poziva, pa se njihovo oslobađanje ne meri. Pravljenje rezultata se meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = 256.min(1 + 40_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kasniji krugovi dobiju razbacana stabla.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Tree> = (0..size).map(|_| grow(layout, n, &mut random)).collect();
                let batch = trees.clone();
                let mut results: Vec<Vec<String>> = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in batch {
                    results.push(solve(black_box(tree)));
                }
                spent += start.elapsed();
                calls += size as u32;
                assert!(results.iter().all(|paths| !paths.is_empty()));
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
    let extra = [
        ("length_stack", length_stack as Solver),
        ("write_macro", write_macro as Solver),
    ];
    let mut sections = Vec::new();
    for layout in ["random", "balanced", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<9} n={n:>4}  {name:<13} {ns:>10.1} ns");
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
