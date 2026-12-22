//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0117_next_right_pointers_2 --example bench`
//!
//! Četiri vrste stabla, gde je n broj čvorova (zadatak dozvoljava do 6.000):
//! - `random`: koren deli čvorove na nasumičnom mestu, i tako na svakom nivou;
//! - `full`: svaki koren deli čvorove napola, pa je nivoa najmanje moguće;
//! - `by_level`: isti oblik, ali čvorovi u memoriji stoje nivo po nivo, kao kad
//!   se stablo pravi iz LeetCode zapisa; inače stoje podstablo po podstablo;
//! - `chain`: svaki čvor ima jedno dete, na nasumičnoj strani.

use leetcode_0117_next_right_pointers_2::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Linked, Node};
use std::cell::RefCell;
use std::collections::VecDeque;
use std::hint::black_box;
use std::rc::Rc;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [3, 10, 30, 100, 1_000, 3_000, 6_000];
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

/// Isti oblik koji pravi `full`, ali čvorovi nastaju redom po nivoima.
fn grow_by_level(n: usize, random: &mut Random) -> Linked {
    let mut make = || {
        let val = random.below(201) as i32 - 100;
        Rc::new(RefCell::new(Node::new(val)))
    };
    let root = make();
    // Uz svaki čvor ide i broj čvorova njegovog podstabla.
    let mut waiting = VecDeque::from([(root.clone(), n)]);
    while let Some((node, n)) = waiting.pop_front() {
        let left = (n - 1) / 2;
        let mut child = |n: usize| {
            let child = (n > 0).then(&mut make)?;
            waiting.push_back((child.clone(), n));
            Some(child)
        };
        let mut node = node.borrow_mut();
        (node.left, node.right) = (child(left), child(n - 1 - left));
    }
    Some(root)
}

/// Stablo sa n čvorova, traženog oblika.
fn grow(layout: &str, n: usize, random: &mut Random) -> Linked {
    if n == 0 {
        return None;
    }
    if layout == "by_level" {
        return grow_by_level(n, random);
    }
    let left = match layout {
        "random" => random.below(n),
        "full" => (n - 1) / 2,
        _ => random.below(2) * (n - 1),
    };
    let mut node = Node::new(random.below(201) as i32 - 100);
    node.left = grow(layout, left, random);
    node.right = grow(layout, n - 1 - left, random);
    Some(Rc::new(RefCell::new(node)))
}

/// Medijana po pozivu, u nanosekundama. Rešenje upisuje
/// veze u stablo, pa svaki poziv dobija novo; pravljenje se ne meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(6) && calls < 40_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa su čvorovi uvek jednako uredno složeni.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Linked> = (0..size).map(|_| grow(layout, n, &mut random)).collect();
                // Koren se vraća, pa se stablo oslobodi tek posle merenja.
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in trees {
                    results.push(solve(black_box(tree)));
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
    for layout in ["random", "full", "by_level", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<8} n={n:>6}  {name:<13} {ns:>11.1} ns");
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
