//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0236_lowest_common_ancestor_of_a_binary_tree --example bench`
//!
//! n je broj čvorova. Stablo je uravnoteženo, osim kod lanca, a čvorovi su u
//! memoriji razbacani, kao u programu koji stablo gradi postepeno. Važno je i
//! gde su p i q:
//! - `left`: dva deteta istog čvora na levom kraju stabla;
//! - `apart`: sa obe strane korena, pa je odgovor koren;
//! - `under`: jedan ispod drugog, pa je odgovor onaj viši;
//! - `chain`: lanac udesno, p i q bilo gde na njemu.

use leetcode_0236_lowest_common_ancestor_of_a_binary_tree::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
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

/// Uravnoteženo stablo nad `from..to`. U `spans[i]` upiše koji deo reda
/// pokriva podstablo čvora i.
fn balanced(
    nodes: &[Rc<RefCell<TreeNode>>],
    (from, to): (usize, usize),
    spans: &mut [(usize, usize)],
) -> Tree {
    if from == to {
        return None;
    }
    let middle = (from + to) / 2;
    spans[middle] = (from, to);
    let left = balanced(nodes, (from, middle), spans);
    let right = balanced(nodes, (middle + 1, to), spans);
    let mut node = nodes[middle].borrow_mut();
    (node.left, node.right) = (left, right);
    Some(Rc::clone(&nodes[middle]))
}

/// Stablo i parovi (p, q), nasumičnim redom i nasumično okrenuti.
fn inputs(layout: &str, n: usize, pairs: usize) -> (Tree, Vec<(Tree, Tree)>) {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Čvorovi se zauzimaju nasumičnim redom, a u `nodes` stoje sleva nadesno.
    let mut nodes: Vec<(usize, Rc<RefCell<TreeNode>>)> = random
        .shuffled(n)
        .into_iter()
        .map(|i| (i, Rc::new(RefCell::new(TreeNode::new(i as i32)))))
        .collect();
    nodes.sort_by_key(|(i, _)| *i);
    let nodes: Vec<_> = nodes.into_iter().map(|(_, node)| node).collect();
    // Vrednosti se pomešaju, da o mestu u stablu ne govore ništa.
    for (node, val) in nodes.iter().zip(random.shuffled(n)) {
        node.borrow_mut().val = val as i32;
    }
    let mut spans = vec![(0, 0); n];
    let root = if layout == "chain" {
        for pair in nodes.windows(2) {
            pair[0].borrow_mut().right = Some(Rc::clone(&pair[1]));
        }
        Some(Rc::clone(&nodes[0]))
    } else {
        balanced(&nodes, (0, n), &mut spans)
    };
    // Najniži čvorovi sa oba deteta.
    let forks: Vec<usize> = (0..n)
        .filter(|&i| {
            let (from, to) = spans[i];
            to - from <= 6 && from < i && i + 1 < to
        })
        .collect();

    let pairs = (0..pairs)
        .map(|_| {
            let (p, q) = match layout {
                // Sa obe strane korena.
                "apart" => (random.below(n / 2), n / 2 + 1 + random.below(n - n / 2 - 1)),
                // Dva deteta istog čvora blizu dna, u prvoj osmini stabla.
                "left" => {
                    let i = forks[random.below(forks.len().div_ceil(8))];
                    let (from, to) = spans[i];
                    ((from + i) / 2, (i + 1 + to) / 2)
                }
                // Jedan negde ispod drugog.
                "under" => loop {
                    let i = random.below(n);
                    let (from, to) = spans[i];
                    let j = from + random.below(to - from);
                    if i != j {
                        break (i, j);
                    }
                },
                _ => {
                    let i = random.below(n);
                    (i, (i + 1 + random.below(n - 1)) % n)
                }
            };
            let (p, q) = if random.below(2) == 0 { (p, q) } else { (q, p) };
            (Some(Rc::clone(&nodes[p])), Some(Rc::clone(&nodes[q])))
        })
        .collect();
    (root, pairs)
}

/// Medijana po jednom pozivu, u nanosekundama. Stablo ostaje živo do kraja,
/// pa se njegovo oslobađanje ne meri. Sat se čita tek posle celog kruga.
fn measure(solve: Solver, layout: &str, n: usize, pairs: usize) -> f64 {
    let (root, pairs) = inputs(layout, n, pairs);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut rounds, mut repeat) = (0u32, 1);
            let start = Instant::now();
            while start.elapsed() < Duration::from_millis(10) {
                for _ in 0..repeat {
                    for (p, q) in &pairs {
                        black_box(solve(black_box(root.clone()), p.clone(), q.clone()));
                    }
                }
                rounds += repeat;
                repeat *= 2;
            }
            start.elapsed().as_nanos() as f64 / (f64::from(rounds) * pairs.len() as f64)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn run_all() {
    let mut sections = Vec::new();
    for layout in ["left", "apart", "under", "chain"] {
        let rows = SIZES.map(|n| {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Što duže traje jedan poziv, to manje parova.
                let pairs = (1_000_000 / n).clamp(30, 1_000);
                let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), || {
                    measure(solve, layout, n, pairs)
                });
                println!("{layout:<6} n={n:>7}  {name:<12} {ns:>12.1} ns");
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
    // Rekurzija i oslobađanje lanca od 100.000 čvorova traže duboke pozive.
    let big = std::thread::Builder::new().stack_size(512 << 20);
    big.spawn(run_all).expect("nit").join().expect("merenje");
}
