//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0431_encode_nary_tree_to_binary_tree --example bench`
//!
//! n je broj čvorova; zadatak dozvoljava do 10.000. Pet merenja:
//! - `both`: roditelj svakog čvora je nasumičan raniji, oba koraka zaredom;
//! - `encode`: isto stablo, samo `encode`;
//! - `decode`: isto stablo, samo `decode`;
//! - `deep`: grane od 999 čvorova ispod korena, oba koraka;
//! - `wide`: svi ostali čvorovi su deca korena, oba koraka.
//!
//! Vrednosti su nasumične, od 0 do 10.000. Pravljenje ulaza i oslobađanje
//! sva tri stabla se ne mere.

use leetcode_0431_encode_nary_tree_to_binary_tree::{Decode, Encode, SOLUTIONS};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Nary, NaryNode, Tree};
use std::cell::RefCell;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

/// Dužina grane u obliku `deep`: sa korenom najviše 1.000 nivoa.
const BRANCH: usize = 999;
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

/// Stablo od n čvorova. Čvorovi se prave redom, a roditelj je uvek raniji.
fn grow(shape: &str, n: usize, random: &mut Random) -> Nary {
    let nodes: Vec<_> = (0..n)
        .map(|_| Rc::new(RefCell::new(NaryNode::new(random.below(10_001) as i32))))
        .collect();
    for i in 1..n {
        let up = match shape {
            "deep" if i % BRANCH == 1 => 0,
            "deep" => i - 1,
            "wide" => 0,
            _ => random.below(i),
        };
        let child = Rc::clone(&nodes[i]);
        nodes[up].borrow_mut().children.push(child);
    }
    nodes.into_iter().next()
}

/// Medijana po stablu, u nanosekundama.
fn measure(encode: Encode, decode: Decode, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 10_000 / n);
    // Mali komad iznad 16 MB slobodnog mesta: dok je zauzet, oslobođena
    // memorija ostaje programu. Inače bi se u svakom krugu merilo i to kako
    // je sistem ponovo daje.
    let space: Vec<Vec<u8>> = (0..256).map(|_| vec![1; 64 << 10]).collect();
    let pin = black_box(Box::new(0_u64));
    drop(space);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(6) {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kasniji krugovi dobiju razbacana stabla.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Nary> = (0..size).map(|_| grow(layout, n, &mut random)).collect();
                let batch = trees.clone();
                let mut results: Vec<Nary> = Vec::with_capacity(size);
                // Kad se meri samo `decode`, binarna stabla su spremna unapred.
                let mut binary: Vec<Tree> = Vec::with_capacity(size);
                if layout == "decode" {
                    binary.extend(trees.iter().cloned().map(encode));
                }
                let ready = binary.clone();
                let start = Instant::now();
                match layout {
                    "encode" => binary.extend(batch.into_iter().map(encode)),
                    "decode" => results.extend(ready.into_iter().map(decode)),
                    _ => {
                        for tree in batch {
                            // I binarno stablo ostaje živo do kraja merenja.
                            let made = encode(tree);
                            results.push(decode(made.clone()));
                            binary.push(made);
                        }
                    }
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box((binary, results));
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    drop(pin);
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn run_all() {
    let mut sections = Vec::new();
    for layout in ["both", "encode", "decode", "deep", "wide"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, encode, decode) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(encode, decode, layout, n));
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>12.1} ns");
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
    // Lanac od 10.000 braće se oslobađa rekurzivno.
    let big = std::thread::Builder::new().stack_size(64 << 20);
    big.spawn(run_all).expect("nit").join().expect("merenje");
}
