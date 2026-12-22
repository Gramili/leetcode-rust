//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0263_ugly_number --example bench`
//!
//! Vreme je za jedan broj, a brojevi su oko 2^n (od polovine toga naviše).
//! Rasporedi:
//! - `ugly`: slučajan ružan broj te veličine, pa petlje idu do kraja;
//! - `random`: bilo koji broj te veličine, skoro nikad ružan;
//! - `prime`: prost broj, na kom rastavljanje ide do korena.
//!
//! Dva načina nisu rešenja sa stranice: `shift_loop` je `divide_out` u kom
//! dvojke skida `trailing_zeros`, a `only_divide` je `one_remainder` bez
//! prethodne provere deljivosti sa 3 i sa 5, pa deli svaki broj.

use leetcode_0263_ugly_number::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 6] = [5, 10, 15, 20, 25, 31];
const ROUNDS: usize = 15;

fn shift_loop(n: i32) -> bool {
    if n <= 0 {
        return false;
    }
    let mut rest = n >> n.trailing_zeros();
    for p in [3, 5] {
        while rest % p == 0 {
            rest /= p;
        }
    }
    rest == 1
}

fn only_divide(n: i32) -> bool {
    const ALL: i64 = 3_i64.pow(19) * 5_i64.pow(13);
    n > 0 && ALL % i64::from(n >> n.trailing_zeros()) == 0
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }
}

fn is_prime(n: i64) -> bool {
    n > 1 && (2..).take_while(|d| d * d <= n).all(|d| n % d != 0)
}

/// Brojevi od 2^(n-1) do 2^n iz kojih se bira.
fn pool(layout: &str, n: u32, random: &mut Random) -> Vec<i32> {
    let (low, high) = (1_i64 << (n - 1), 1_i64 << n);
    match layout {
        "ugly" => (low..high.min(1 << 21))
            .chain(
                (0..31_u32)
                    .flat_map(|a| (0..20_u32).map(move |b| (a, b)))
                    .flat_map(|(a, b)| (0..14_u32).map(move |c| (a, b, c)))
                    .map(|(a, b, c)| 2_i128.pow(a) * 3_i128.pow(b) * 5_i128.pow(c))
                    .filter(|x| (i128::from(low)..i128::from(high)).contains(x))
                    .map(|x| x as i64),
            )
            .map(|x| x as i32)
            .filter(|&x| shift_loop(x))
            .collect(),
        "prime" => {
            let mut found = Vec::new();
            while found.len() < 500.min(low as usize / 8) {
                let x = low + random.below(low as usize) as i64;
                if is_prime(x) {
                    found.push(x as i32);
                }
            }
            found
        }
        _ => (0..20_000)
            .map(|_| (low + random.below(low as usize) as i64) as i32)
            .collect(),
    }
}

/// Medijana za jedan broj, u nanosekundama. Pozivi su vezani u lanac: `none`
/// je nula, ali prevodilac to ne zna, pa procesor mora da sačeka odgovor.
fn measure(solve: Solver, layout: &str, n: u32, work: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let pool = pool(layout, n, &mut random);
    let none = black_box(0);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let nums: Vec<i32> = (0..work).map(|_| pool[random.below(pool.len())]).collect();
                let solve = black_box(solve);
                let start = Instant::now();
                let mut last = false;
                for &x in &nums {
                    last = solve(x ^ (i32::from(last) & none));
                }
                black_box(last);
                spent += start.elapsed();
                calls += work;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut groups = Vec::new();
    for layout in ["ugly", "random", "prime"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("shift_loop", shift_loop as Solver),
                ("only_divide", only_divide),
            ]) {
                // rastavljanje prostog broja ume da traje i stotine mikrosekundi
                let work = if name == "factorize" { 200 } else { 50_000 };
                let ns = measure(solve, layout, n, work);
                println!("{layout:<6} n={n:>3}  {name:<14} {ns:>10.2} ns");
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        groups.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", groups.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
