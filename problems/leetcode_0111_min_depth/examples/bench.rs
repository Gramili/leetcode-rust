//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0111_min_depth --example bench`
//!
//! Četiri oblika stabla, gde je n broj čvorova (zadatak dozvoljava do 100.000):
//! - `random`: koren deli čvorove na nasumičnom mestu, i tako na svakom
//!   nivou, pa je najbliži list obično blizu korena;
//! - `even`: čvorovi se dele popola, pa su svi listovi na dnu;
//! - `near`: koren sa jedne, nasumične strane ima list, a sa druge sve
//!   ostalo, podeljeno popola;
//! - `chain`: svaki čvor ima jedno dete, i list je samo jedan.

use leetcode_0111_min_depth::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 10, 100, 1_000, 10_000, 100_000];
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
}

fn join(val: i32, left: Tree, right: Tree) -> Tree {
    let mut node = TreeNode::new(val);
    (node.left, node.right) = (left, right);
    Some(Rc::new(RefCell::new(node)))
}

/// Stablo sa n čvorova, traženog oblika.
fn make(layout: &str, n: usize, random: &mut Random) -> Tree {
    if n == 0 {
        return None;
    }
    let left = match layout {
        "near" => {
            let (list, rest) = (1.min(n - 1), n.saturating_sub(2));
            let sides = if random.below(2) == 0 {
                (make("even", list, random), make("even", rest, random))
            } else {
                (make("even", rest, random), make("even", list, random))
            };
            return join(0, sides.0, sides.1);
        }
        "random" => random.below(n),
        // Kad ne može tačno popola, strana sa čvorom više je nasumična.
        "even" => (n - 1 + random.below(2)) / 2,
        _ => random.below(2) * (n - 1),
    };
    let val = random.below(2_001) as i32 - 1_000;
    let left_side = make(layout, left, random);
    join(val, left_side, make(layout, n - 1 - left, random))
}

/// Medijana po pozivu, u nanosekundama. Stabla žive i posle poziva, pa se
/// njihovo oslobađanje ne meri, a pomoćna memorija rešenja se meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu. Grupa je velika i za veliko n: kod
    // nasumičnog oblika poziv je toliko kratak da bi se inače merio sat.
    let size = 256.min(1 + 1_500_000 / n);
    // Bez granice po broju čvorova bi se pravila stabla bez kraja: poziv
    // ponekad traje kraće od mikrosekunde, a stablo se pravi milisekundama.
    let limit = 20_000.min(1_500_000 / n as u32);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) && calls < limit {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kasniji krugovi dobiju razbacana stabla.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Tree> = (0..size).map(|_| make(layout, n, &mut random)).collect();
                let batch = trees.clone();
                let mut results: Vec<i32> = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in batch {
                    results.push(solve(black_box(tree)));
                }
                spent += start.elapsed();
                calls += size as u32;
                assert!(results.iter().all(|&depth| depth as usize <= n));
                black_box(results);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Lanac od 100.000 čvorova se i pravi i oslobađa rekurzivno, pa merenje
/// ide u nit sa većim stekom.
fn with_big_stack(work: impl FnOnce() -> f64 + Send + 'static) -> f64 {
    let big = std::thread::Builder::new().stack_size(512 << 20);
    big.spawn(work).unwrap().join().unwrap()
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "even", "near", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns =
                    in_fresh_process(&id, || with_big_stack(move || measure(solve, layout, n)));
                println!("{layout:<10} n={n:>6}  {name:<15} {ns:>11.1} ns");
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
