//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0106_tree_from_inorder_postorder --example bench`
//!
//! Četiri oblika stabla, gde je n broj čvorova (zadatak dozvoljava do 3000):
//! - `random`: koren deli čvorove na nasumičnom mestu, i tako na svakom nivou;
//! - `balanced`: koren je uvek u sredini, pa je stablo najniže moguće;
//! - `left`: lanac ulevo; koren je u inorderu uvek na kraju;
//! - `right`: lanac udesno; koren je u inorderu uvek na početku.

use leetcode_0106_tree_from_inorder_postorder::{SOLUTIONS, Solver};
use leetcode_types::Tree;
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [1, 10, 30, 100, 1_000, 3_000];
const LAYOUTS: [&str; 4] = ["random", "balanced", "left", "right"];
const ROUNDS: usize = 9;
const PASSES: usize = 5;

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

/// Upiše postorder stabla traženog oblika čiji je inorder dati isečak.
fn record(inorder: &[i32], layout: &str, random: &mut Random, out: &mut Vec<i32>) {
    if inorder.is_empty() {
        return;
    }
    let n = inorder.len();
    let root = match layout {
        "random" => random.below(n),
        "balanced" => n / 2,
        "left" => n - 1,
        _ => 0,
    };
    record(&inorder[..root], layout, random, out);
    record(&inorder[root + 1..], layout, random, out);
    out.push(inorder[root]);
}

/// Dva zapisa jednog stabla od n čvorova, sa različitim vrednostima.
fn input(n: usize, layout: &str, random: &mut Random) -> (Vec<i32>, Vec<i32>) {
    let mut values: Vec<i32> = (-3_000..=3_000).collect();
    for i in 0..n {
        let j = i + random.below(values.len() - i);
        values.swap(i, j);
    }
    let inorder = values[..n].to_vec();
    let mut other = Vec::with_capacity(n);
    record(&inorder, layout, random, &mut other);
    (inorder, other)
}

/// Unapred uzme 8 MB od sistema i zadrži ih. Inače bi se memorija između
/// krugova vraćala sistemu, pa bi se merilo i njeno ponovno uzimanje.
fn warm_heap() {
    let blocks: Vec<Box<[u8; 1_000]>> = (0..8_000).map(|_| Box::new([1; 1_000])).collect();
    // Poslednji zauzeti komad ostaje na vrhu i ne da da se ostalo vrati.
    std::mem::forget(black_box(Box::new([1_u8; 64])));
    drop(black_box(blocks));
}

/// Medijana po pozivu, u nanosekundama. Stabla se oslobađaju tek kad sat
/// stane. Ulazni nizovi se troše u samom pozivu, kod svih rešenja isto.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    warm_heap();
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Oko 2000 čvorova po krugu, da stanu u blizak keš. Sa deset puta više je
    // vreme zavisilo od toga koje stranice memorije sistem dodeli procesu.
    let size = 1 + 2_000 / n;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(3) && calls < 5_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa su čvorovi uvek jednako uredno složeni.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                // Ulazi su u svakom krugu novi. Kad se ponavljaju, procesor
                // nauči grananja napamet, i to ne kod svakog rešenja jednako.
                let batch: Vec<_> = (0..size).map(|_| input(n, layout, &mut random)).collect();
                let mut trees: Vec<Tree> = Vec::with_capacity(size);
                let start = Instant::now();
                for (first, second) in batch {
                    trees.push(solve(black_box(first), black_box(second)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(trees);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    // Ceo posao se prođe više puta, i svakom ostaje njegova najmanja medijana.
    // Tako posao drugih programa, ako se pojavi, ne pogodi samo jedno rešenje.
    let mut best = vec![f64::INFINITY; LAYOUTS.len() * SIZES.len() * SOLUTIONS.len()];
    for pass in 0..PASSES {
        let mut slots = best.iter_mut();
        for layout in LAYOUTS {
            for n in SIZES {
                for (name, solve) in SOLUTIONS {
                    let id = format!("{pass}/{layout}/{n}/{name}");
                    let ns = in_fresh_process(&id, || measure(solve, layout, n));
                    let slot = slots.next().expect("po jedno mesto za svako merenje");
                    *slot = slot.min(ns);
                }
            }
        }
    }

    let mut results = best.into_iter();
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, _) in SOLUTIONS {
                let ns = results.next().expect("po jedan rezultat za svako merenje");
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
