//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0134_gas_station --example bench`
//!
//! Tri rasporeda, gorivo i potrošnja od 0 do 10.000:
//! - `random`: nezavisno slučajni, a nizovi zamenjeni ako goriva ukupno
//!   nema dovoljno, pa krug uvek postoji;
//! - `deficit`: isto, ali zamenjeni obrnuto, pa kruga nema i odgovor je −1;
//! - `halves`: pola kruga višak, pola manjak, sa šumom; od skoro svake
//!   stanice se odmakne daleko pre nego što gorivo nestane.

use leetcode_0134_gas_station::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 9] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000, 100_000];
/// Sporo rešenje se meri samo do ove dužine.
const SLOW: (&str, usize) = ("brute_force", 3_000);
const ROUNDS: usize = 15;

type Input = (Vec<i32>, Vec<i32>);

/// `count` različitih ulaza. Kad bi se ponavljao isti, procesor bi grananja
/// naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<Input> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    (0..count)
        .map(|_| {
            let (mut gas, mut cost) = (vec![0; n], vec![0; n]);
            if layout == "halves" {
                // Višak ili manjak od 1 do 20, a početak je na slučajnom mestu.
                let shift = next(n);
                for k in 0..n {
                    let i = (shift + k) % n;
                    let step = next(20) as i32 + 1;
                    (gas[i], cost[i]) = if k < n / 2 {
                        (5_000 + step, 5_000)
                    } else {
                        (5_000, 5_000 + step)
                    };
                }
            } else {
                gas.iter_mut().for_each(|g| *g = next(10_001) as i32);
                cost.iter_mut().for_each(|c| *c = next(10_001) as i32);
            }
            let surplus: i64 = gas.iter().zip(&cost).map(|(&g, &c)| i64::from(g - c)).sum();
            let swap = match layout {
                "deficit" => surplus >= 0,
                _ => surplus < 0,
            };
            if swap { (cost, gas) } else { (gas, cost) }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere: na kratkim ulazima traju duže od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    // Mnogo poziva po jednom čitanju sata, ali dovoljno malo da sve stane u keš.
    let size = (30_000 / n).clamp(4, 300);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(2) && calls < 10_000.min(4_000_000 / n as u32) {
                seed += 1;
                let batch = inputs(layout, n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for (gas, cost) in batch {
                        black_box(solve(black_box(gas), black_box(cost)));
                    }
                    start.elapsed()
                });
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
    for layout in ["random", "deficit", "halves"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == SLOW.0 && n > SLOW.1 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>6}  {name:<16} {ns:>13.1} ns");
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
