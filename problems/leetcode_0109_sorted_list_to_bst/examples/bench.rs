//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0109_sorted_list_to_bst --example bench`
//!
//! Dva rasporeda čvorova liste u memoriji, gde je n dužina liste:
//! - `packed`: susedi u listi su susedi i u memoriji;
//! - `scattered`: čvorovi su pomešani, kao posle mnogo umetanja i brisanja.
//!
//! Zadatak dozvoljava do 20.000 čvorova.

use leetcode_0109_sorted_list_to_bst::{SOLUTIONS, Solver};
use leetcode_types::ListNode;
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 3, 10, 100, 1_000, 10_000, 20_000];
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

type List = Option<Box<ListNode>>;

/// Uređene liste zadatih dužina. Čvorovi svih lista se prvo zauzmu redom,
/// pa se povežu; kod rasporeda `scattered` pre toga budu izmešani.
fn lists(layout: &str, lengths: &[usize], random: &mut Random) -> Vec<List> {
    let total = lengths.iter().sum();
    let mut nodes: Vec<Box<ListNode>> = (0..total).map(|_| Box::new(ListNode::new(0))).collect();
    if layout == "scattered" {
        for i in (1..total).rev() {
            nodes.swap(i, random.below(i + 1));
        }
    }
    // Uzima se sa kraja, pa lista raste od poslednjeg čvora ka prvom.
    let mut lists: Vec<List> = lengths
        .iter()
        .rev()
        .map(|&length| {
            (0..length as i32).rev().fold(None, |next, val| {
                let mut node = nodes.pop()?;
                (node.val, node.next) = (val, next);
                Some(node)
            })
        })
        .collect();
    lists.reverse();
    lists
}

/// Medijana po pozivu, u nanosekundama. Pravljenje lista i oslobađanje
/// stabala se ne mere. Oslobađanje liste jeste deo svakog rešenja, jer je
/// dobija u vlasništvo.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = (20_000 / n).clamp(1, 256);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače bi i uredna lista bila razbacana.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                // Dužine se malo razlikuju, da procesor ne bi naučio napamet
                // gde se rekurzija završava. Prosek je n.
                let spread = n / 10;
                let lengths: Vec<usize> = (0..size)
                    .map(|_| n - spread + random.below(2 * spread + 1))
                    .collect();
                let batch = lists(layout, &lengths, &mut random);
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for list in batch {
                    results.push(solve(black_box(list)));
                }
                spent += start.elapsed();
                calls += size as u32;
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
    for layout in ["packed", "scattered"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<10} n={n:>6}  {name:<10} {ns:>12.1} ns");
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
