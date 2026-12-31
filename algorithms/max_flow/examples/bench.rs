//! Meri sva četiri rešenja na tri vrste mreža i upisuje `bench.json`.
//! `cargo run --release -p algo_max_flow --example bench`

use algo_max_flow::SOLUTIONS;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 11;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
/// Kad jedan poziv traje duže od ovoga, veće n se za to rešenje ne meri.
const TOO_SLOW: f64 = 400e6;

type Net = (usize, Vec<(usize, usize, u64)>);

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

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, pa se
/// broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`. Krug duži
/// od 100 ms meri se tri puta.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = Vec::new();
    let mut times = 1u32;
    while samples.len() < ROUNDS {
        let start = Instant::now();
        for _ in 0..times {
            round();
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(times));
        if spent.as_millis() >= 100 && samples.len() >= 3 {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Izvor je čvor 0, a ponor poslednji.
fn net(n: usize, layout: &str, random: &mut Random) -> Net {
    let mut edges = Vec::new();
    let (s, t) = (0, n - 1);
    match layout {
        // Pet cevi po čvoru, bilo kuda; izvor i ponor imaju ih po dvadeset.
        "slucajna" => {
            for v in 0..n {
                for _ in 0..if v == s || v == t { 20 } else { 5 } {
                    let (mut a, mut b) = (v, random.below(n));
                    if v == t {
                        (a, b) = (b, a);
                    }
                    if a != b {
                        edges.push((a, b, 1 + random.below(100) as u64));
                    }
                }
            }
        }
        // Slojevi po deset čvorova: voda mora kroz sve, sa mnogo skretanja.
        "slojevi" => {
            let inner = n - 2;
            let width = 10.min(inner);
            for v in 0..inner {
                if v < width {
                    edges.push((s, v + 1, 200));
                }
                let layer = v / width;
                for _ in 0..3 {
                    let to = (layer + 1) * width + random.below(width);
                    if to < inner {
                        edges.push((v + 1, to + 1, 1 + random.below(100) as u64));
                    }
                }
                if v + width >= inner {
                    edges.push((v + 1, t, 200));
                }
            }
        }
        // Radnici i poslovi: sve propušta po jedan, tri posla po radniku.
        _ => {
            let half = (n - 2) / 2;
            for a in 0..half {
                edges.push((s, a + 1, 1));
                edges.push((half + a + 1, t, 1));
                for _ in 0..3 {
                    edges.push((a + 1, half + 1 + random.below(half), 1));
                }
            }
        }
    }
    (n, edges)
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["slucajna", "slojevi", "uparivanje"] {
        let mut rows = Vec::new();
        let mut slow = [false; SOLUTIONS.len()];
        for n in SIZES {
            // Više malih mreža, da procesor grananje ne nauči napamet.
            let pool: Vec<Net> = (0..(300 / n).clamp(3, 20))
                .map(|_| net(n, layout, &mut random))
                .collect();
            let count = pool.len() as f64;
            let mut fields = vec![format!("\"n\": {n}")];
            for (i, (name, solve)) in SOLUTIONS.into_iter().enumerate() {
                let sum: u64 = pool.iter().map(|(n, e)| solve(*n, e, 0, n - 1).0).sum();
                fields.push(format!("\"{name}_protok\": {:.1}", sum as f64 / count));
                if slow[i] {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(|| {
                    for (n, edges) in &pool {
                        black_box(solve(*n, black_box(edges), 0, n - 1));
                    }
                }) / count;
                slow[i] = ns > TOO_SLOW;
                println!(
                    "{layout:<11} n={n:>6}  {name:<15} {ns:>14.1} ns  protok {:.1}",
                    sum as f64 / count
                );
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
