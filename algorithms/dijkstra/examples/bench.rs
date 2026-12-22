//! Meri oba rešenja na retkom i na gustom grafu i upisuje `bench.json`.
//! `cargo run --release -p algo_dijkstra --example bench`
//!
//! Redak graf ima oko 3 ivice po čvoru (kao mreža ulica), a u gustom postoji
//! ivica između svaka dva čvora. Merenje uključuje i pravljenje liste suseda,
//! odnosno matrice, jer oba rešenja dobijaju isti spisak ivica.

use algo_dijkstra::SOLUTIONS;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 30, 100, 300, 1_000, 3_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % n as u64) as usize
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a ne oko
/// poziva, pa se broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut times = 1u32;
            loop {
                let start = Instant::now();
                for _ in 0..times {
                    round();
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / f64::from(times);
                }
                times *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn edges(n: usize, layout: &str, random: &mut Random) -> Vec<(usize, usize, u64)> {
    let mut list = Vec::new();
    if layout == "gust" {
        for a in 0..n {
            for b in a + 1..n {
                list.push((a, b, 1 + random.below(1000) as u64));
            }
        }
        return list;
    }
    // Svaki čvor je vezan za nekog ranijeg, pa je graf povezan; ostalo je slučajno.
    for v in 1..n {
        list.push((random.below(v), v, 1 + random.below(1000) as u64));
    }
    for _ in 0..2 * n {
        let (a, b) = (random.below(n), random.below(n));
        if a != b {
            list.push((a, b, 1 + random.below(1000) as u64));
        }
    }
    list
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["redak", "gust"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let list = edges(n, layout, &mut random);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Svaki poziv kreće iz drugog čvora, da grananje ne bude isto.
                let mut start = 0;
                let ns = measure(|| {
                    start = (start + 7) % n;
                    black_box(solve(n, black_box(&list), start));
                });
                println!("{layout:<6} n={n:>5}  {name:<9} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
