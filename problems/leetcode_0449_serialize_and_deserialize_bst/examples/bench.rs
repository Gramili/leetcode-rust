//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0449_serialize_and_deserialize_bst --example bench`
//!
//! n je broj čvorova; zadatak dozvoljava do 10.000. Pet merenja:
//! - `both`: stablo nasumičnog oblika, oba koraka, jedan za drugim;
//! - `write`: isto stablo, samo `serialize`;
//! - `read`: isto stablo, samo `deserialize`;
//! - `left` i `right`: lanac ulevo i lanac udesno, oba koraka.
//!
//! Vrednosti su n nasumičnih različitih brojeva od 0 do 10.000. Pravljenje
//! ulaza i oslobađanje oba stabla se ne mere.

use leetcode_0449_serialize_and_deserialize_bst::{Deserialize, SOLUTIONS, Serialize};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::collections::BTreeSet;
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

    /// n različitih brojeva od 0 do 10.000, uređenih.
    fn values(&mut self, n: usize) -> Vec<i32> {
        // Kad treba više od polovine, lakše je birati one koji izostaju.
        let few = n.min(10_001 - n);
        let mut picked = BTreeSet::new();
        while picked.len() < few {
            picked.insert(self.below(10_001) as i32);
        }
        if few == n {
            return Vec::from_iter(picked);
        }
        (0..=10_000).filter(|val| !picked.contains(val)).collect()
    }
}

fn grow(shape: &str, values: &[i32], random: &mut Random) -> Tree {
    if values.is_empty() {
        return None;
    }
    let at = match shape {
        "left" => values.len() - 1,
        "right" => 0,
        _ => random.below(values.len()),
    };
    let mut node = TreeNode::new(values[at]);
    node.left = grow(shape, &values[..at], random);
    node.right = grow(shape, &values[at + 1..], random);
    Some(Rc::new(RefCell::new(node)))
}

/// Medijana po stablu, u nanosekundama.
fn measure(serialize: Serialize, deserialize: Deserialize, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 30_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kasniji krugovi dobiju razbacana stabla.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Tree> = (0..size)
                    .map(|_| {
                        let values = random.values(n);
                        grow(layout, &values, &mut random)
                    })
                    .collect();
                let batch = trees.clone();
                let mut results: Vec<Tree> = Vec::with_capacity(size);
                // Kad se meri samo čitanje, poruke su spremne unapred.
                let ready: Vec<String> = match layout {
                    "read" => trees.iter().map(|tree| serialize(tree.clone())).collect(),
                    _ => Vec::new(),
                };
                let mut written: Vec<String> = Vec::with_capacity(size);
                let start = Instant::now();
                match layout {
                    "write" => written.extend(batch.into_iter().map(serialize)),
                    "read" => results.extend(ready.into_iter().map(deserialize)),
                    _ => results.extend(batch.into_iter().map(|t| deserialize(serialize(t)))),
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box((written, results));
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn run_all() {
    let mut sections = Vec::new();
    for layout in ["both", "write", "read", "left", "right"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, serialize, deserialize) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(serialize, deserialize, layout, n));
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
    // Pravljenje i oslobađanje lanca od 10.000 čvorova je rekurzivno.
    let big = std::thread::Builder::new().stack_size(64 << 20);
    big.spawn(run_all).expect("nit").join().expect("merenje");
}
