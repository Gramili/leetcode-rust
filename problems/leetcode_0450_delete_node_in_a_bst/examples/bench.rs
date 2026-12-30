//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0450_delete_node_in_a_bst --example bench`
//!
//! n je broj čvorova na početku, a vreme je za jedno brisanje, zajedno sa
//! traženjem i oslobađanjem izbačenog čvora. Pet merenja:
//! - `few`: stablo nastalo dodavanjem nasumičnim redom, briše se desetina
//!   nasumičnih vrednosti, pa se oblik skoro ne menja;
//! - `half`: isto stablo, briše se polovina vrednosti nasumičnim redom;
//! - `root`: isto stablo, ali se uvek briše koren, dok ne ode polovina;
//! - `used`: kao `few`, ali je stablo pre merenja n puta izmenjeno istim
//!   rešenjem: jedna nasumična vrednost se izbriše, a jedna nova doda;
//! - `chain`: lanac udesno, briše se desetina nasumičnih vrednosti.

use leetcode_0450_delete_node_in_a_bst::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::collections::HashSet;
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
    fn shuffled(&mut self, n: usize) -> Vec<i32> {
        let mut order: Vec<i32> = (0..n as i32).collect();
        self.shuffle(&mut order);
        order
    }

    fn shuffle(&mut self, order: &mut [i32]) {
        for i in (1..order.len()).rev() {
            order.swap(i, self.below(i + 1));
        }
    }
}

fn insert(root: &mut Tree, val: i32) {
    let new = Some(Rc::new(RefCell::new(TreeNode::new(val))));
    let Some(mut at) = root.clone() else {
        *root = new;
        return;
    };
    loop {
        let mut node = at.borrow_mut();
        let side = if val < node.val {
            &mut node.left
        } else {
            &mut node.right
        };
        let Some(lower) = side.clone() else {
            *side = new;
            return;
        };
        drop(node);
        at = lower;
    }
}

fn build(layout: &str, n: usize, random: &mut Random) -> Tree {
    let mut root = None;
    if layout == "chain" {
        for val in (0..n as i32).rev() {
            let mut node = TreeNode::new(val);
            node.right = root;
            root = Some(Rc::new(RefCell::new(node)));
        }
    } else {
        for val in random.shuffled(n) {
            insert(&mut root, val);
        }
    }
    root
}

/// Stablo od n nasumičnih vrednosti, pa n zamena: jedna vrednost se izbriše,
/// a nova doda. Vraća stablo i vrednosti u njemu, nasumičnim redom.
fn worn(solve: Solver, n: usize, random: &mut Random) -> (Tree, Vec<i32>) {
    let mut inside = HashSet::new();
    let mut fresh = |random: &mut Random| loop {
        let val = random.below(1 << 30) as i32;
        if inside.insert(val) {
            return val;
        }
    };
    let mut tree = None;
    let mut keys: Vec<i32> = (0..n).map(|_| fresh(random)).collect();
    keys.iter().for_each(|&val| insert(&mut tree, val));
    for _ in 0..n {
        let i = random.below(n);
        tree = solve(tree, keys[i]);
        keys[i] = fresh(random);
        insert(&mut tree, keys[i]);
    }
    random.shuffle(&mut keys);
    (tree, keys)
}

/// Medijana po brisanju, u nanosekundama.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let deletes = match layout {
        "few" | "used" | "chain" => n / 10,
        _ => n / 2,
    };
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(5) {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kasniji krugovi dobiju razbacana stabla.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let mut trees: Vec<(Tree, Vec<i32>)> = (0..size)
                    .map(|_| {
                        let (tree, mut keys) = if layout == "used" {
                            worn(solve, n, &mut random)
                        } else {
                            let tree = build(layout, n, &mut random);
                            (tree, random.shuffled(n))
                        };
                        keys.truncate(deletes);
                        (tree, keys)
                    })
                    .collect();
                let start = Instant::now();
                for (tree, keys) in &mut trees {
                    for &mut key in keys {
                        let top = tree.as_ref().map_or(0, |node| node.borrow().val);
                        let key = if layout == "root" { top } else { key };
                        *tree = solve(tree.take(), key);
                    }
                }
                spent += start.elapsed();
                calls += size * deletes;
                black_box(trees);
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn run_all() {
    let mut sections = Vec::new();
    for layout in ["few", "half", "root", "used", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<6} n={n:>6}  {name:<11} {ns:>12.1} ns");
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

fn main() {
    // Lanac od 10.000 čvorova se oslobađa rekurzivno.
    let big = std::thread::Builder::new().stack_size(64 << 20);
    big.spawn(run_all).expect("nit").join().expect("merenje");
}
