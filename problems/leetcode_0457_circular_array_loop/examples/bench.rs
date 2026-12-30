//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0457_circular_array_loop --example bench`
//!
//! n je broj mesta (zadatak dozvoljava do 5000). Rasporedi:
//! - `chain`: svi skokovi +1, a poslednje mesto se okreće: put od početka
//!   prođe kroz sve i ne nađe krug;
//! - `circle`: svi skokovi +1, jedan krug kroz sva mesta;
//! - `turns`: smer se menja na svakom mestu, pa svaki put stane odmah;
//! - `random`: nasumični skokovi od -1000 do 1000; odgovor je negde da,
//!   negde ne.
//!
//! Prva tri niza su zaokrenuta za slučajan broj mesta, da ulaz ne bude uvek
//! isti.
//!
//! Način `side_marks` nije rešenje sa stranice nego oblik izabranog: oznake
//! su u posebnom nizu, a ulaz ostaje netaknut.

use leetcode_0457_circular_array_loop::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 5_000];
const ROUNDS: usize = 15;

fn side_marks(nums: Vec<i32>) -> bool {
    let n = nums.len() as i32;
    let mut marks = vec![0_u16; nums.len()];
    for start in 0..nums.len() {
        let forward = nums[start] > 0;
        let mark = start as u16 + 1;
        let mut at = start;
        loop {
            if marks[at] == mark {
                return true;
            }
            if marks[at] != 0 || (nums[at] > 0) != forward {
                break;
            }
            let to = (at as i32 + nums[at]).rem_euclid(n) as usize;
            if to == at {
                break;
            }
            marks[at] = mark;
            at = to;
        }
    }
    false
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (20_000 / n).clamp(1, 500);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let mut nums = vec![1_i32; n];
                        match layout {
                            "chain" => nums[n - 1] = -1,
                            "turns" => nums.iter_mut().step_by(2).for_each(|x| *x = -1),
                            "random" => nums.iter_mut().for_each(|x| {
                                *x = 1 + below(1_000) as i32;
                                if below(2) == 0 {
                                    *x = -*x;
                                }
                            }),
                            _ => {}
                        }
                        // Lanac i dalje ide redom, samo mu je okret drugde.
                        // Paran pomeraj čuva i smenu smera.
                        if layout != "random" {
                            nums.rotate_left(2 * below(n / 2));
                        }
                        nums
                    })
                    .collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(black_box(nums)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["chain", "circle", "turns", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("side_marks", side_marks as Solution)])
            {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>5}  {name:<11} {ns:>13.1} ns");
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
