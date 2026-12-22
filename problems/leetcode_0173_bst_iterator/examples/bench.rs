//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0173_bst_iterator --example bench`
//!
//! n je broj čvorova (zadatak dozvoljava do 100.000). Četiri merenja:
//! - `all`: nasumično stablo, napravi iterator i uzmi sve vrednosti;
//! - `first`: nasumično stablo, uzmi samo prvih pet, pa odbaci iterator;
//! - `new`: nasumično stablo, samo napravi i odbaci;
//! - `chain`: lanac ulevo, uzmi sve.
//!
//! Odbacivanje iteratora je u merenju, jer Morisov tek tada vraća stablo u
//! prvobitno stanje. Pravljenje i rastavljanje stabla nije.

use leetcode_0173_bst_iterator::{Runner, SOLUTIONS};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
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

/// Stablo pretrage sa vrednostima od `low`, deljeno na nasumičnom mestu.
fn grow(low: usize, n: usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = random.below(n);
    let mut node = TreeNode::new((low + left) as i32);
    node.left = grow(low, left, random);
    node.right = grow(low + left + 1, n - 1 - left, random);
    Some(Rc::new(RefCell::new(node)))
}

/// Lanac ulevo, pravljen odozdo da ne bi trebala rekurzija.
fn chain(n: usize) -> Tree {
    (0..n as i32).fold(None, |below, val| {
        let mut node = TreeNode::new(val);
        node.left = below;
        Some(Rc::new(RefCell::new(node)))
    })
}

/// Rastavlja stablo bez rekurzije, jer lanac ima i 100.000 nivoa.
fn dismantle(tree: Tree) {
    let mut waiting = vec![tree];
    while let Some(spot) = waiting.pop() {
        if let Some(node) = spot {
            let mut node = node.borrow_mut();
            waiting.push(node.left.take());
            waiting.push(node.right.take());
        }
    }
}

/// Medijana po jednom iteratoru, u nanosekundama.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let limit = match layout {
        "first" => 5,
        "new" => 0,
        _ => n,
    };
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            let mut tries = 0;
            while spent < Duration::from_millis(5) && tries < 12 {
                tries += 1;
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa su čvorovi uvek jednako uredno složeni.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Tree> = (0..size)
                    .map(|_| match layout {
                        "chain" => chain(n),
                        _ => grow(0, n, &mut random),
                    })
                    .collect();
                let batch = trees.clone();
                let mut out = Vec::with_capacity(size * limit);
                let start = Instant::now();
                for tree in batch {
                    run(black_box(tree), limit, &mut out);
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(out);
                trees.into_iter().for_each(dismantle);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn run_all() {
    let mut sections = Vec::new();
    for layout in ["all", "first", "new", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS {
                // Na lancu je traženje od korena kvadratno: 100.000 čvorova
                // bi bilo 5 milijardi koraka po iteratoru.
                if name == "from_root" && layout == "chain" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<6} n={n:>7}  {name:<10} {ns:>13.1} ns");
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
    // Rekurzija u all_first na lancu od 100.000 čvorova traži više steka
    // nego što glavna nit ima, pa merenje radi u niti sa većim.
    let big = std::thread::Builder::new().stack_size(512 << 20);
    big.spawn(run_all).expect("nit").join().expect("merenje");
}
