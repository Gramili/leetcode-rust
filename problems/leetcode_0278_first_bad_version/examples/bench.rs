//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0278_first_bad_version --example bench`
//!
//! n je broj verzija. Pored vremena se upisuje i prosečan broj poziva
//! `is_bad_version`, kao `calls_...`. Svaki poziv ima drugo mesto greške.
//! - `anywhere`: prva neispravna je bilo koja verzija;
//! - `early`: prva neispravna je među prvih osam;
//! - `costly`: kao `anywhere`, ali svaka provera traje oko 300 ns.
//!   Prava provera (prevođenje i testovi) traje minutima, pa bi tu samo
//!   broj poziva i odlučivao.

use leetcode_0278_first_bad_version::{Releases, Runner, SOLUTIONS};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 7] = [10, 100, 1_000, 10_000, 100_000, 1_000_000, 1_000_000_000];
const ROUNDS: usize = 15;
/// Praznih koraka po proveri u rasporedu `costly`.
const WORK: u32 = 100;

fn inputs(layout: &str, n: i32) -> Vec<Releases> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ n as u64;
    let mut below = move |limit: i32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as i32
    };
    let last = if layout == "early" { n.min(8) } else { n };
    (0..1_024)
        .map(|_| {
            let mut releases = Releases::new(n, 1 + below(last));
            releases.work = if layout == "costly" { WORK } else { 0 };
            releases
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama, i prosečan broj provera.
fn measure(solve: Runner, list: &[Releases]) -> (f64, f64) {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut runs) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let start = Instant::now();
                for releases in list {
                    black_box(solve(black_box(releases)));
                }
                spent += start.elapsed();
                runs += list.len();
            }
            spent.as_nanos() as f64 / runs as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    let calls: usize = list
        .iter()
        .map(|releases| {
            releases.take_calls();
            solve(releases);
            releases.take_calls()
        })
        .sum();
    (samples[ROUNDS / 2], calls as f64 / list.len() as f64)
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["anywhere", "early", "costly"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let list = inputs(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Redom: za milijardu verzija bi jedan poziv trajao sekundu.
                let most = match layout {
                    "early" => i32::MAX,
                    "costly" => 1_000,
                    _ => 100_000,
                };
                if name == "linear_scan" && n > most {
                    fields.push(format!("\"{name}\": null, \"calls_{name}\": null"));
                    continue;
                }
                // Dugački prolazi: manje različitih mesta greške.
                let few = name == "linear_scan" && layout != "early" && n > 100;
                let list = if few { &list[..64] } else { &list[..] };
                let (ns, calls) = measure(solve, list);
                println!("{layout:<8} n={n:>11}  {name:<19} {ns:>11.1} ns {calls:>9.1} poziva");
                fields.push(format!("\"{name}\": {ns:.1}, \"calls_{name}\": {calls:.1}"));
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
