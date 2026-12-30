//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0483_smallest_good_base --example bench`
//!
//! Ovde je n sam zadati broj. Dva rasporeda ulaza:
//! - `random`: slučajan broj od n / 2 do n; odgovor je skoro uvek n - 1;
//! - `repunit`: broj od bar tri jedinice u slučajnoj osnovi, najviše n.
//!
//! Još tri načina nisu rešenja sa stranice: `powf` je `root` sa pozivom
//! `powf` za svaku dužinu, umesto jednog logaritma; `integer_root` je `root` sa
//! korenom po Njutnu, samo u celim brojevima, a `sqrt_cut` je `every_base`
//! koji staje čim osnova pređe koren iz n.

use leetcode_0483_smallest_good_base::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::Instant;

const SIZES: [u64; 9] = [
    10,
    100,
    1_000,
    10_000,
    100_000,
    1_000_000,
    1_000_000_000,
    1_000_000_000_000,
    1_000_000_000_000_000_000,
];

fn integer_root(n: String) -> String {
    let n: u64 = n.parse().unwrap();
    for power in (2..=n.ilog2()).rev() {
        // polazak odozgo: stepen dvojke iznad korena
        let mut base = 1_u64 << (n.ilog2() + 1).div_ceil(power);
        loop {
            // n / base^(power - 1), bez prekoračenja
            let mut rest = n;
            for _ in 1..power {
                rest /= base;
                if rest == 0 {
                    break;
                }
            }
            let next = (u64::from(power - 1) * base + rest) / u64::from(power);
            if next >= base {
                break;
            }
            base = next;
        }
        if (0..power).fold(1, |sum, _| sum * base + 1) == n {
            return base.to_string();
        }
    }
    (n - 1).to_string()
}

fn powf(n: String) -> String {
    let n: u64 = n.parse().unwrap();
    for power in (2..=n.ilog2()).rev() {
        let base = (n as f64).powf(1.0 / f64::from(power)) as u64;
        if (0..power).fold(1, |sum, _| sum * base + 1) == n {
            return base.to_string();
        }
    }
    (n - 1).to_string()
}

fn sqrt_cut(n: String) -> String {
    let n: u64 = n.parse().unwrap();
    let mut base = 2;
    while base * base < n {
        let mut rest = n;
        while rest % base == 1 {
            rest /= base;
        }
        if rest == 0 {
            return base.to_string();
        }
        base += 1;
    }
    (n - 1).to_string()
}

const CALLS: usize = 1_024;
const ROUNDS: usize = 15;

/// Svaki poziv dobija drugačiji broj, da procesor ne nauči grananja.
fn inputs(layout: &str, size: u64) -> Vec<String> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 3) % limit
    };
    (0..CALLS)
        .map(|_| {
            if layout == "random" {
                return (size - below(size / 2 + 1)).max(3).to_string();
            }
            // dužina zapisa, pa osnova za koju zbir ne prelazi granicu
            let power = 2 + below(u64::from((size + 1).ilog2()) - 2) as u32;
            let mut top = (size as f64).powf(1.0 / f64::from(power)) as u64;
            loop {
                let base = 2 + below(top.max(2) - 1);
                let sum = (0..power).fold(1_u64, |sum, _| sum * base + 1);
                if sum <= size {
                    return sum.to_string();
                }
                top = base;
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko celog kruga, a
/// ulaz se kopira pre njega.
fn measure(solve: Solution, inputs: &[String]) -> f64 {
    let start = Instant::now();
    for s in &inputs[..16] {
        black_box(solve(black_box(s.clone())));
    }
    let once = start.elapsed().as_nanos().max(16) as usize / 16;
    let used = &inputs[..(20_000_000 / once).clamp(32, CALLS)];
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let copies = used.to_vec();
            let start = Instant::now();
            for s in copies {
                black_box(solve(black_box(s)));
            }
            start.elapsed().as_nanos() as f64 / used.len() as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let extra: [(&str, Solution); 3] = [
        ("powf", powf),
        ("integer_root", integer_root),
        ("sqrt_cut", sqrt_cut),
    ];
    let mut sections = Vec::new();
    for layout in ["random", "repunit"] {
        let mut rows = Vec::new();
        for size in SIZES {
            let inputs = inputs(layout, size);
            let mut fields = vec![format!("\"n\": {size}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                // Osnova ima koliko i n, pa prolazak kroz sve traje predugo.
                let limit = match name {
                    "every_base" => 1_000_000,
                    "sqrt_cut" => 1_000_000_000,
                    _ => u64::MAX,
                };
                if size > limit {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                for s in &inputs[..32] {
                    assert_eq!(solve(s.clone()), SOLUTIONS[2].1(s.clone()), "{name}: {s}");
                }
                let ns = measure(solve, &inputs);
                println!("{layout:<8} n={size:>20}  {name:<14} {ns:>11.1} ns");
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
