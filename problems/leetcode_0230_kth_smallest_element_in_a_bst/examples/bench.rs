//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0230_kth_smallest_element_in_a_bst --example bench`
//!
//! n je broj čvorova. Pored oblika stabla važi i koje se k traži:
//! - `random`: nasumično stablo, k nasumično;
//! - `first`: nasumično stablo, k = 1;
//! - `last`: nasumično stablo, k = n;
//! - `chain`: lanac ulevo, k = 1, pa je najmanji na samom dnu.
//!
//! `changing` je dodatak zadatka: koliko košta jedno pitanje i jedna izmena
//! kad stablo pamti veličine, a koliko kad ih nema.

use leetcode_0230_kth_smallest_element_in_a_bst::changing::CountedTree;
use leetcode_0230_kth_smallest_element_in_a_bst::{SOLUTIONS, Solver, stop_at_k};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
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

/// Nasumično stablo pretrage sa parnim vrednostima 2·from, 2·from + 2...
/// Neparne su slobodne za dodavanje.
fn grow(from: usize, n: usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = random.below(n);
    let mut node = TreeNode::new(2 * (from + left) as i32);
    node.left = grow(from, left, random);
    node.right = grow(from + left + 1, n - 1 - left, random);
    Some(Rc::new(RefCell::new(node)))
}

/// Lanac ulevo, pravljen odozdo da ne bi trebala rekurzija.
fn chain(n: usize) -> Tree {
    (0..n).fold(None, |below, i| {
        let mut node = TreeNode::new(2 * i as i32);
        node.left = below;
        Some(Rc::new(RefCell::new(node)))
    })
}

/// Više stabala, i uz svako po jedan broj: k ili vrednost za izmenu.
fn inputs(layout: &str, n: usize) -> Vec<(Tree, usize)> {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Dubina nasumičnog stabla se menja od slučaja do slučaja, pa ih i za
    // najveće n treba bar stotinak.
    (0..(200_000 / n).clamp(100, 1_000))
        .map(|_| match layout {
            "first" => (grow(0, n, &mut random), 1),
            "last" => (grow(0, n, &mut random), n),
            "chain" => (chain(n), 1),
            _ => (grow(0, n, &mut random), 1 + random.below(n)),
        })
        .collect()
}

/// Medijana po jednom pozivu, u nanosekundama. `run` je jedan krug od
/// `calls` poziva. Sat se čita tek posle celog kruga.
fn median(calls: usize, mut run: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut rounds, mut repeat) = (0u32, 1);
            let start = Instant::now();
            while start.elapsed() < Duration::from_millis(10) {
                (0..repeat).for_each(|_| run());
                rounds += repeat;
                repeat *= 2;
            }
            start.elapsed().as_nanos() as f64 / (f64::from(rounds) * calls as f64)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Stabla ostaju živa do kraja, pa rešenje gasi vezu, a nikad čvorove.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let cases = inputs(layout, n);
    median(cases.len(), || {
        for (tree, k) in &cases {
            black_box(solve(black_box(tree.clone()), *k as i32));
        }
    })
}

/// Jedna izmena: dodavanje neparne vrednosti, pa njeno brisanje, podeljeno
/// sa dva. Stablo posle kruga ostaje isto.
fn change<const COUNTS: bool>(n: usize) -> f64 {
    let mut trees: Vec<(CountedTree<COUNTS>, i32)> = inputs("random", n)
        .iter()
        .map(|(tree, k)| (CountedTree::new(tree), 2 * *k as i32 - 1))
        .collect();
    median(2 * trees.len(), || {
        for (tree, val) in &mut trees {
            tree.insert(black_box(*val));
            black_box(tree.remove(black_box(*val)));
        }
    })
}

fn query_counted(n: usize) -> f64 {
    let trees: Vec<(CountedTree, usize)> = inputs("random", n)
        .iter()
        .map(|(tree, k)| (CountedTree::new(tree), *k))
        .collect();
    median(trees.len(), || {
        for (tree, k) in &trees {
            black_box(tree.kth(black_box(*k)));
        }
    })
}

/// Jedan red u `bench.json`: ime i vreme za svako merenje.
fn row(layout: &str, n: usize, jobs: &[(&str, &dyn Fn() -> f64)]) -> String {
    let mut fields = vec![format!("\"n\": {n}")];
    for (name, job) in jobs {
        let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), job);
        println!("{layout:<8} n={n:>6}  {name:<16} {ns:>11.1} ns");
        fields.push(format!("\"{name}\": {ns:.1}"));
    }
    format!("    {{{}}}", fields.join(", "))
}

fn run_all() {
    let mut sections = Vec::new();
    for layout in ["random", "first", "last", "chain"] {
        let rows = SIZES.map(|n| {
            let jobs = SOLUTIONS.map(|(name, solve)| (name, move || measure(solve, layout, n)));
            let jobs: Vec<(&str, &dyn Fn() -> f64)> =
                jobs.iter().map(|(name, job)| (*name, job as _)).collect();
            row(layout, n, &jobs)
        });
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    let rows = SIZES.map(|n| {
        let walk = || measure(stop_at_k::kth_smallest, "random", n);
        let (counted, kept, plain) = (
            || query_counted(n),
            || change::<true>(n),
            || change::<false>(n),
        );
        let jobs: [(&str, &dyn Fn() -> f64); 4] = [
            ("query_walk", &walk),
            ("query_counted", &counted),
            ("change_plain", &plain),
            ("change_counted", &kept),
        ];
        row("changing", n, &jobs)
    });
    sections.push(format!("  \"changing\": [\n{}\n  ]", rows.join(",\n")));
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}

fn main() {
    // Rekurzija na lancu od 10.000 čvorova: nit sa više steka, da merenje
    // ne zavisi od podešavanja računara.
    let big = std::thread::Builder::new().stack_size(64 << 20);
    big.spawn(run_all).expect("nit").join().expect("merenje");
}
