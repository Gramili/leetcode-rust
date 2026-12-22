//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0234_palindrome_linked_list --example bench`
//!
//! Tri rasporeda ulaza, gde je n dužina liste:
//! - `in_order`: palindrom, čvorovi u memoriji jedan do drugog, redom;
//! - `scattered`: palindrom, čvorovi povezani nasumičnim redom;
//! - `early`: kao prvi, ali se prvi i poslednji čvor razlikuju.
//!
//! Funkcija dobija listu u vlasništvo, pa je oslobađanje svih čvorova deo
//! svakog rešenja i meri se kod svih.

use leetcode_0234_palindrome_linked_list::{List, SOLUTIONS, Solver};
use leetcode_types::ListNode;
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 10_000, 100_000];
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

fn list(layout: &str, n: usize, random: &mut Random) -> List {
    let mut values: Vec<i32> = (0..n).map(|_| random.below(10) as i32).collect();
    for i in 0..n / 2 {
        values[n - 1 - i] = values[i];
    }
    if layout == "early" {
        values[n - 1] = (values[0] + 1) % 10;
    }
    // Čvorovi se zauzimaju redom, pa se po potrebi izmešaju pre povezivanja.
    let mut nodes: Vec<Box<ListNode>> = (0..n).map(|_| Box::new(ListNode::new(0))).collect();
    if layout == "scattered" {
        for i in (1..n).rev() {
            nodes.swap(i, random.below(i + 1));
        }
    }
    let mut head = None;
    while let Some(mut node) = nodes.pop() {
        node.val = values[nodes.len()];
        node.next = head;
        head = Some(node);
    }
    head
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza se ne meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(8) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa novi čvorovi opet budu jedan do drugog.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let batch: Vec<_> = (0..size).map(|_| list(layout, n, &mut random)).collect();
                let start = Instant::now();
                for list in batch {
                    black_box(solve(black_box(list)));
                }
                spent += start.elapsed();
                calls += size as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["in_order", "scattered", "early"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<9} n={n:>6}  {name:<15} {ns:>11.1} ns");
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
