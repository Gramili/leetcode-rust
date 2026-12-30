//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0416_partition_equal_subset_sum --example bench`
//!
//! `n` je broj brojeva, i svaki poziv dobija druge. Rasporedi:
//! - `any`: slučajni od 1 do 100, uz paran zbir; podela skoro uvek postoji;
//! - `none`: slučajni parni, a polovina zbira neparna, pa podele nema;
//! - `big`: jedan broj je veći od svih ostalih zajedno, zbir je paran.
//!
//! `search` u rasporedu `none` raste eksponencijalno, pa za n preko 30 nije
//! meren. Još tri načina nisu rešenja sa stranice: `in_place` su bitovi sa
//! jednim nizom, od poslednje reči ka prvoj, `whole` su bitovi koji uvek
//! prelaze ceo niz, i onaj deo do kog se još nije moglo stići, a
//! `table_split` je tabela kod koje se vidi da se čita jedan deo a piše drugi.

use leetcode_0416_partition_equal_subset_sum::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 20, 30, 50, 100, 200];
const ROUNDS: usize = 15;

fn in_place(nums: Vec<i32>) -> bool {
    let total: i32 = nums.iter().sum();
    if total % 2 != 0 {
        return false;
    }
    let half = (total / 2) as usize;
    let words = half / 64 + 1;
    let mut can = vec![0_u64; words];
    can[0] = 1;
    for num in nums {
        let (jump, shift) = (num as usize / 64, num as usize % 64);
        for to in (jump..words).rev() {
            let mut moved = can[to - jump] << shift;
            if shift > 0 && to > jump {
                moved |= can[to - jump - 1] >> (64 - shift);
            }
            can[to] |= moved;
        }
        if can[half / 64] >> (half % 64) & 1 == 1 {
            return true;
        }
    }
    false
}

fn whole(nums: Vec<i32>) -> bool {
    let total: i32 = nums.iter().sum();
    if total % 2 != 0 {
        return false;
    }
    let half = (total / 2) as usize;
    let words = half / 64 + 1;
    let mut can = vec![0_u64; words];
    can[0] = 1;
    let mut old = vec![0_u64; words];
    for num in nums {
        let (jump, shift) = (num as usize / 64, num as usize % 64);
        old.copy_from_slice(&can);
        for (to, from) in can.iter_mut().skip(jump).zip(&old) {
            *to |= from << shift;
        }
        if shift > 0 {
            for (to, from) in can.iter_mut().skip(jump + 1).zip(&old) {
                *to |= from >> (64 - shift);
            }
        }
        if can[half / 64] >> (half % 64) & 1 == 1 {
            return true;
        }
    }
    false
}

fn table_split(nums: Vec<i32>) -> bool {
    let total: i32 = nums.iter().sum();
    if total % 2 != 0 {
        return false;
    }
    let half = (total / 2) as usize;
    let mut can = vec![false; half + 1];
    can[0] = true;
    for num in nums {
        let num = num as usize;
        // deo po deo dužine num, od kraja; deo čita onaj tik ispred sebe
        let mut end = half + 1;
        while end > num {
            let start = end.saturating_sub(num).max(num);
            let (before, now) = can.split_at_mut(start);
            for (to, from) in now[..end - start].iter_mut().zip(&before[start - num..]) {
                *to |= from;
            }
            end = start;
        }
        if can[half] {
            return true;
        }
    }
    false
}

fn random() -> impl FnMut(usize) -> usize {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    }
}

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<i32> {
    loop {
        let mut nums: Vec<i32> = match layout {
            "any" => (0..n).map(|_| 1 + below(100) as i32).collect(),
            "none" => (0..n).map(|_| 2 + 2 * below(50) as i32).collect(),
            // ostali su toliko sitni da ih jedan broj nadmaši; preko 50 su
            // sve jedinice, pa to više nije moguće i raspored se ne meri
            _ => (0..n).map(|_| 1).collect(),
        };
        if layout == "big" {
            let at = below(n);
            nums[at] = 100 - below(100 - n) as i32;
        }
        let total: i32 = nums.iter().sum();
        let fits = match layout {
            "none" => total % 4 == 2,
            _ => total % 2 == 0,
        };
        if fits {
            return nums;
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele serije.
fn measure(solve: Solution, layout: &str, n: usize, slow: bool) -> f64 {
    let mut below = random();
    let (rounds, batch) = if slow { (3, 2) } else { (ROUNDS, 16) };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<Vec<i32>> =
                    (0..batch).map(|_| input(layout, n, &mut below)).collect();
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
    samples[rounds / 2]
}

fn main() {
    let extra: [(&str, Solution); 3] = [
        ("in_place", in_place),
        ("whole", whole),
        ("table_split", table_split),
    ];
    let mut below = random();
    for _ in 0..300 {
        let nums = input("any", 12, &mut below);
        for (name, solve) in extra {
            assert_eq!(solve(nums.clone()), SOLUTIONS[0].1(nums.clone()), "{name}");
        }
    }

    let mut sections = Vec::new();
    for layout in ["any", "none", "big"] {
        let mut rows = Vec::new();
        for n in SIZES {
            if layout == "big" && n > 50 {
                continue;
            }
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let explodes = name == "search" && layout == "none";
                if explodes && n > 30 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n, explodes && n == 30);
                println!("{layout:<5} n={n:>4}  {name:<12} {ns:>14.0} ns");
                fields.push(format!("\"{name}\": {ns:.0}"));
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
