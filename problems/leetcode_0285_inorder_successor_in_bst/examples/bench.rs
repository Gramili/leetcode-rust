//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0285_inorder_successor_in_bst --example bench`
//!
//! n je broj čvorova, najviše 10.000. Čvorovi su u memoriji razbacani, kao u
//! programu koji stablo gradi postepeno. Oblici:
//! - `any`: uravnoteženo stablo, p je bilo koji čvor;
//! - `no_right`: uravnoteženo stablo, p je čvor bez desnog deteta;
//! - `first`: uravnoteženo stablo, p je najmanji čvor;
//! - `chain`: lanac ulevo, p je bilo koji čvor.

use leetcode_0285_inorder_successor_in_bst::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 11;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    /// Nasumičan redosled brojeva od 0 do n - 1.
    fn shuffled(&mut self, n: usize) -> Vec<usize> {
        let mut order: Vec<usize> = (0..n).collect();
        for i in (1..n).rev() {
            order.swap(i, self.below(i + 1));
        }
        order
    }
}

type Node = Rc<RefCell<TreeNode>>;

fn balanced(nodes: &[Node]) -> Tree {
    if nodes.is_empty() {
        return None;
    }
    let middle = nodes.len() / 2;
    let mut node = nodes[middle].borrow_mut();
    node.left = balanced(&nodes[..middle]);
    node.right = balanced(&nodes[middle + 1..]);
    Some(Rc::clone(&nodes[middle]))
}

/// Stablo sa vrednostima 0, 1, 2... i čvorovi za koje se traži sledbenik.
fn inputs(layout: &str, n: usize) -> (Tree, Vec<Tree>) {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Čvorovi se zauzimaju nasumičnim redom, a u `nodes` su po vrednosti.
    let mut nodes: Vec<(usize, Node)> = random
        .shuffled(n)
        .into_iter()
        .map(|i| (i, Rc::new(RefCell::new(TreeNode::new(i as i32)))))
        .collect();
    nodes.sort_by_key(|(i, _)| *i);
    let nodes: Vec<Node> = nodes.into_iter().map(|(_, node)| node).collect();
    let root = if layout == "chain" {
        for pair in nodes.windows(2) {
            pair[1].borrow_mut().left = Some(Rc::clone(&pair[0]));
        }
        Some(Rc::clone(&nodes[n - 1]))
    } else {
        balanced(&nodes)
    };
    let no_right = |node: &&Node| node.borrow().right.is_none();
    let chosen: Vec<&Node> = match layout {
        "no_right" => nodes.iter().filter(no_right).collect(),
        "first" => vec![&nodes[0]],
        _ => nodes.iter().collect(),
    };
    let targets = (0..1_000)
        .map(|_| Some(Rc::clone(chosen[random.below(chosen.len())])))
        .collect();
    (root, targets)
}

/// Medijana po jednom pozivu, u nanosekundama. Stablo ostaje živo do kraja,
/// pa se njegovo oslobađanje ne meri. Sat se čita tek posle celog kruga.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let (root, targets) = inputs(layout, n);
    // Najsporiji poziv ide preko 100 µs, pa krug ima manje čvorova.
    let targets = &targets[..(400_000 / n).min(1_000)];
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut rounds = 0_u32;
            let start = Instant::now();
            while start.elapsed() < Duration::from_millis(12) {
                for target in targets {
                    black_box(solve(black_box(root.clone()), target.clone()));
                }
                rounds += 1;
            }
            start.elapsed().as_nanos() as f64 / (f64::from(rounds) * targets.len() as f64)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn run_all() {
    let mut sections = Vec::new();
    for layout in ["any", "no_right", "first", "chain"] {
        let rows = SIZES.map(|n| {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), || {
                    measure(solve, layout, n)
                });
                println!("{layout:<8} n={n:>6}  {name:<11} {ns:>11.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            format!("    {{{}}}", fields.join(", "))
        });
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}

fn main() {
    // Oslobađanje lanca od 10.000 čvorova je rekurzivno.
    let big = std::thread::Builder::new().stack_size(64 << 20);
    big.spawn(run_all).expect("nit").join().expect("merenje");
}
