//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0430_flatten_a_multilevel_doubly_linked_list --example bench`
//!
//! Četiri oblika, gde je n broj čvorova (zadatak dozvoljava do 1.000):
//! - `random`: podliste od 1 do 8 čvorova, svaka na slučajnom ranijem čvoru;
//! - `flat`: nema nijedne podliste;
//! - `deep`: svaki čvor je sam na svom nivou, pa je nivoa n;
//! - `stairs`: na svakom nivou su dva čvora, prvi ima podlistu, a drugi čeka.

use leetcode_0430_flatten_a_multilevel_doubly_linked_list::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Multi, multi_from};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [4, 10, 30, 100, 1_000];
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

/// Lista sa n čvorova, traženog oblika.
fn make(layout: &str, n: usize, random: &mut Random) -> Multi {
    let values: Vec<i32> = (0..n).map(|_| 1 + random.below(100_000) as i32).collect();
    // (roditelj, dužina) za svaki deo, redom kojim se čvorovi broje.
    let mut parts: Vec<(Option<usize>, usize)> = Vec::new();
    match layout {
        "flat" => parts.push((None, n)),
        "deep" => parts.extend((0..n).map(|i| (i.checked_sub(1), 1))),
        "stairs" => parts.extend((0..n / 2).map(|i| (i.checked_sub(1).map(|up| 2 * up), 2))),
        _ => {
            let mut free: Vec<usize> = Vec::new();
            let mut made = 0;
            while made < n {
                let up = (made > 0).then(|| free.swap_remove(random.below(free.len())));
                let len = (1 + random.below(8)).min(n - made);
                parts.push((up, len));
                free.extend(made..made + len);
                made += len;
            }
        }
    }
    let mut rest = values.as_slice();
    let parts: Vec<_> = parts
        .into_iter()
        .map(|(up, len)| {
            let (part, after) = rest.split_at(len);
            rest = after;
            (up, part)
        })
        .collect();
    multi_from(&parts)
}

/// Medijana po pozivu, u nanosekundama. Rešenje prevezuje listu na mestu,
/// pa svaki poziv dobija novu; pravljenje i oslobađanje se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) && calls < 40_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa su čvorovi uvek jednako uredno složeni.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let mut lists: Vec<Multi> =
                    (0..size).map(|_| make(layout, n, &mut random)).collect();
                let start = Instant::now();
                for list in &mut lists {
                    *list = solve(black_box(list.take()));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(lists);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "flat", "deep", "stairs"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<7} n={n:>6}  {name:<13} {ns:>11.1} ns");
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
