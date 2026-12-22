//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0161_one_edit_distance --example bench`
//!
//! Tri rasporeda ulaza; `n` je dužina teksta `s`:
//! - `replace`: `t` je `s` sa jednim zamenjenim znakom (odgovor `true`);
//! - `delete`: `t` je `s` bez jednog znaka, a polovina parova je obrnuta;
//! - `two`: `t` je `s` sa dve zamene (odgovor `false`).
//!
//! Mesto izmene je slučajno, pa i rano i kasno.

use leetcode_0161_one_edit_distance::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

/// Puna tabela je kvadratna; za 10.000 znakova bi jedan poziv trajao
/// desetinama milisekundi, pa se ne meri.
fn too_slow(name: &str, n: usize) -> bool {
    name == "edit_distance_dp" && n > 3_000
}

/// `count` različitih parova. Kad bi se ponavljao isti, procesor bi grananja
/// naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<(String, String)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    const ABC: &[u8] = b"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    (0..count)
        .map(|_| {
            let s: Vec<u8> = (0..n).map(|_| ABC[next(ABC.len())]).collect();
            let mut t = s.clone();
            // novi znak na mestu `at`, sigurno drugačiji od starog
            let change = |t: &mut Vec<u8>, at: usize, next: &mut dyn FnMut(usize) -> usize| {
                let old = t[at];
                while t[at] == old {
                    t[at] = ABC[next(ABC.len())];
                }
            };
            let mut swap = false;
            match layout {
                "replace" => {
                    let at = next(n);
                    change(&mut t, at, &mut next);
                }
                "delete" => {
                    t.remove(next(n));
                    swap = next(2) == 1;
                }
                _ => {
                    let a = next(n);
                    let mut b = next(n);
                    while b == a {
                        b = next(n);
                    }
                    change(&mut t, a, &mut next);
                    change(&mut t, b, &mut next);
                }
            }
            let (s, t) = (String::from_utf8(s).unwrap(), String::from_utf8(t).unwrap());
            if swap { (t, s) } else { (s, t) }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere: na kratkim ulazima traju duže od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    // Mnogo poziva po jednom čitanju sata, ali dovoljno malo da sve stane u keš.
    let size = (30_000 / n).clamp(2, 300);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(2) && calls < 10_000 {
                seed += 1;
                let batch = inputs(layout, n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for (s, t) in batch {
                        black_box(solve(black_box(s), black_box(t)));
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
    for layout in ["replace", "delete", "two"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if too_slow(name, n) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>6}  {name:<17} {ns:>13.1} ns");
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
