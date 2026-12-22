//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0143_reorder_list --example bench`
//!
//! Jedan raspored ulaza, `random`: n čvorova sa vrednostima od 1 do 1.000.
//! Kvadratno rešenje se za 50.000 čvorova ne meri (`null`).

use leetcode_0143_reorder_list::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{ListNode, list_from};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 9] = [3, 10, 30, 100, 300, 1_000, 3_000, 10_000, 50_000];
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

/// Oslobađa listu čvor po čvor; obično brisanje duge liste je rekurzivno
/// i prepuni stack.
fn free(mut head: Option<Box<ListNode>>) {
    while let Some(mut node) = head {
        head = node.next.take();
    }
}

/// Medijana po pozivu, u nanosekundama. Pravljenje i oslobađanje liste se
/// ne mere.
fn measure(solve: Solver, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa svaki krug dobija sličan raspored čvorova.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let mut lists: Vec<_> = (0..size)
                    .map(|_| {
                        let values: Vec<i32> =
                            (0..n).map(|_| 1 + random.below(1000) as i32).collect();
                        list_from(&values)
                    })
                    .collect();
                let start = Instant::now();
                for head in &mut lists {
                    solve(black_box(head));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(&lists);
                lists.into_iter().for_each(free);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            if name == "move_last" && n > 10_000 {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let id = format!("{n}/{name}");
            let ns = in_fresh_process(&id, || measure(solve, n));
            println!("n={n:>6}  {name:<13} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(
        &path,
        format!("{{\n  \"random\": [\n{}\n  ]\n}}\n", rows.join(",\n")),
    )
    .expect("upis bench.json");
    println!("-> {path}");
}
