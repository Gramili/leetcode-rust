//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0484_find_permutation --example bench`
//!
//! Na osi je dužina teksta, do 100.000, koliko zadatak dozvoljava. Rasporedi:
//! `random` su slučajna slova, `runs` naizmenične deonice istog slova duge
//! od 1 do 60, `down` samo D, a `up` samo I. Proba redosleda se meri samo
//! za osam slova.
//!
//! Još jedan način nije rešenje sa stranice: `fill_blocks` na kraju deonice
//! upiše njene brojeve unazad, bez obrtanja.

use leetcode_0484_find_permutation::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [8, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 11;

fn fill_blocks(s: String) -> Vec<i32> {
    let signs = s.as_bytes();
    let n = signs.len() + 1;
    let mut answer: Vec<i32> = Vec::with_capacity(n);
    for last in 1..=n {
        if signs.get(last - 1) != Some(&b'D') {
            // Upisano je tačno 1, 2, …, len, samo ispremeštano.
            let first = answer.len() + 1;
            answer.extend((first as i32..=last as i32).rev());
        }
    }
    answer
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) % limit
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> String {
    let mut s = String::with_capacity(n);
    let mut sign = 'D';
    while s.len() < n {
        let times = match layout {
            "random" => {
                sign = if random.below(2) == 0 { 'D' } else { 'I' };
                1
            }
            "runs" => {
                sign = if sign == 'D' { 'I' } else { 'D' };
                1 + random.below(60) as usize
            }
            "down" => n,
            _ => {
                sign = 'I';
                n
            }
        };
        s.extend(std::iter::repeat_n(sign, times.min(n - s.len())));
    }
    s
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (50_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<_> = (0..batch).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for given in inputs {
                    black_box(solve(black_box(given)));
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
    let mut random = Random(7);
    for _ in 0..2_000 {
        let n = 1 + random.below(60) as usize;
        let s = input("random", n, &mut random);
        let expected = SOLUTIONS[1].1(s.clone());
        assert_eq!(fill_blocks(s.clone()), expected, "{s}");
    }

    let mut sections = Vec::new();
    for layout in ["random", "runs", "down", "up"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("fill_blocks", fill_blocks as Solution)])
            {
                // Sto slova znači do 101! redosleda.
                if name == "all_orders" && n > 8 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
