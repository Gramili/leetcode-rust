//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0347_top_k_frequent_elements --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Ulazi:
//! - `wide`: vrednosti iz celog opsega, a neke su češće (najmanji od dva
//!   slučajna broja), k je oko 10;
//! - `few`: isto, ali samo 100 mogućih vrednosti, k je oko 10;
//! - `all`: vrednosti iz celog opsega, a k je broj različitih;
//! - `one`: svi brojevi su isti, k = 1.
//!
//! k se pomera do prvog za koje je odgovor jedinstven.
//!
//! `full_scan` nije rešenje sa stranice: to je `count_twice` bez spiska
//! različitih brojeva, pa se tri puta prelazi cela tabela brojača.

use leetcode_0347_top_k_frequent_elements::{SOLUTIONS, Solution, count_twice};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 9;

/// Kao `count_twice`, ali brojeve čita iz tabele, a ne iz spiska.
fn full_scan(nums: Vec<i32>, k: i32) -> Vec<i32> {
    let low = *nums.iter().min().unwrap();
    let high = *nums.iter().max().unwrap();
    let mut count = vec![0_u32; (high - low) as usize + 1];
    for x in nums {
        count[(x - low) as usize] += 1;
    }
    let most = *count.iter().max().unwrap() as usize;
    let mut having = vec![0_usize; most + 1];
    for &times in &count {
        having[times as usize] += 1;
    }
    let (mut border, mut taken) = (most, having[most]);
    while taken < k as usize {
        border -= 1;
        taken += having[border];
    }
    let values = (low..).zip(&count);
    let frequent = values.filter(|&(_, &times)| times as usize >= border);
    frequent.map(|(x, _)| x).collect()
}

/// Dodatni oblik mora da daje isto što i rešenje sa stranice.
fn check_extra() {
    let mut random = Random(77);
    for layout in ["wide", "few", "all", "one"] {
        for _ in 0..50 {
            let (nums, k) = input(layout, 300, &mut random);
            let mut expected = count_twice::top_k_frequent(nums.clone(), k);
            expected.sort_unstable();
            assert_eq!(full_scan(nums, k), expected);
        }
    }
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> (Vec<i32>, i32) {
    let values = match layout {
        "few" => 100,
        "one" => 1,
        _ => 20_001,
    };
    // Pomeraj je slučajan, da ni mali opseg ne počinje uvek od istog broja.
    let low = random.below(20_002 - values) as i32 - 10_000;
    let nums: Vec<i32> = (0..n)
        .map(|_| low + random.below(values).min(random.below(values)) as i32)
        .collect();
    let mut sorted = nums.clone();
    sorted.sort_unstable();
    let mut count: Vec<usize> = sorted.chunk_by(|a, b| a == b).map(<[i32]>::len).collect();
    count.sort_unstable_by(|a, b| b.cmp(a));
    let mut k = if layout == "all" {
        count.len()
    } else {
        count.len().min(10)
    };
    while k < count.len() && count[k - 1] == count[k] {
        k += 1;
    }
    (nums, k as i32)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji niz.
/// Pravljenje ulaza se ne meri. Oslobađanje memorije se meri: kad bi se
/// odlagalo, svaka tabela bi stajala u novoj, još nedodirnutoj memoriji, a
/// stvaran program dobija onu koju je prethodni poziv upravo vratio.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let size = (20_000 / n).clamp(4, 500);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for (nums, k) in batch {
                    black_box(solve(black_box(nums), black_box(k)));
                }
                spent += start.elapsed();
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    check_extra();
    let mut sections = Vec::new();
    for layout in ["wide", "few", "all", "one"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("full_scan", full_scan as Solution)])
            {
                let ns = measure(solve, layout, n);
                println!("{layout:<5} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
