//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0432_all_oone_data_structure --example bench`
//!
//! n je broj različitih ključeva, od po deset slova. Svaki krug pravi novu
//! strukturu i šalje joj 50.000 poziva (najviše što zadatak dozvoljava), a
//! upisuje se vreme po jednom pozivu. Prvo svaki ključ dobije jedan `inc`.
//! - `mixed`: pola poziva menja broj (malo češće naviše), a pola pita;
//! - `updates`: samo promene, a pita se jednom u hiljadu poziva;
//! - `skewed`: kao `mixed`, ali su neki ključevi mnogo češći od drugih, pa
//!   ima mnogo različitih brojeva.

use leetcode_0432_all_oone_data_structure::{Call, Runner, SOLUTIONS};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [1, 3, 10, 30, 100, 1_000, 3_000, 10_000];
const CALLS: usize = 50_000;

fn key(i: usize) -> String {
    // Deset malih slova, različita i na početku i na kraju.
    let mut rest = (i as u64 + 1).wrapping_mul(0x9E37_79B9_7F4A_7C15);
    let mut text = String::with_capacity(10);
    for _ in 0..10 {
        text.push(char::from(b'a' + (rest % 26) as u8));
        rest /= 26;
    }
    text
}

fn calls(layout: &str, n: usize, seed: u64) -> Vec<Call> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut counts = vec![1_u32; n];
    let mut list: Vec<Call> = (0..n).map(|i| Call::Inc(key(i))).collect();
    while list.len() < CALLS {
        let asks = match layout {
            "updates" => below(1_000) == 0,
            _ => below(2) == 0,
        };
        if asks {
            list.push(if below(2) == 0 {
                Call::GetMaxKey
            } else {
                Call::GetMinKey
            });
            continue;
        }
        // Kod `skewed` se bira iz slučajno skraćenog početka spiska.
        let limit = if layout == "skewed" { 1 + below(n) } else { n };
        let limit = if layout == "skewed" {
            1 + below(limit)
        } else {
            limit
        };
        let at = below(limit);
        if counts[at] > 0 && below(20) < 9 {
            counts[at] -= 1;
            list.push(Call::Dec(key(at)));
        } else {
            counts[at] += 1;
            list.push(Call::Inc(key(at)));
        }
    }
    list
}

/// Medijana po pozivu, u nanosekundama. Svaki krug ima drugačije pozive, a
/// njihovo pravljenje i brisanje odgovora se ne mere.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let mut samples = Vec::new();
    let mut total = Duration::ZERO;
    while samples.len() < 5 || (samples.len() < 25 && total < Duration::from_millis(300)) {
        let list = calls(layout, n, samples.len() as u64 + 1);
        let start = Instant::now();
        let answers = run(black_box(list));
        let spent = start.elapsed();
        drop(black_box(answers));
        total += spent;
        samples.push(spent.as_nanos() as f64 / CALLS as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["mixed", "updates", "skewed"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS {
                let id = format!("{layout}-{n}-{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<8} n={n:>6}  {name:<14} {ns:>9.1} ns/pozivu");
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
