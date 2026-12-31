//! Meri sva četiri rešenja na tri vrste grafa i upisuje `bench.json`.
//! `cargo run --release -p algo_tarjan_scc --example bench`
//!
//! Rekurzivno rešenje na dugom lancu ide u dubinu n, pa merenje radi u niti
//! sa stack-om od 4 GB (zauzima se samo onoliko koliko se zaista koristi).

use algo_tarjan_scc::SOLUTIONS;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 11;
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

fn graph(n: usize, layout: &str, random: &mut Random) -> Vec<Vec<usize>> {
    let mut g = vec![Vec::new(); n];
    match layout {
        // Tri slučajne strelice po čvoru: skoro svi su jedna velika grupa.
        "slucajan" => {
            for list in &mut g {
                list.extend((0..3).map(|_| random.below(n)));
            }
        }
        // Moduli programa: po dve zavisnosti ka ranijima, a svaki četvrti
        // komad od pet modula je i zatvoren u krug.
        "moduli" => {
            for (v, list) in g.iter_mut().enumerate().skip(1) {
                list.extend((0..2).map(|_| random.below(v)));
                let block = v / 5 * 5;
                if v / 5 % 4 == 0 && block + 5 <= n {
                    list.push(block + (v + 1) % 5);
                }
            }
            if n >= 5 {
                g[0].push(1);
            }
        }
        // Svaki vodi samo u sledeći: n grupa od po jednog, i dubina n.
        _ => {
            for (v, list) in g.iter_mut().enumerate().take(n - 1) {
                list.push(v + 1);
            }
        }
    }
    g
}

fn main() {
    std::thread::Builder::new()
        .stack_size(4 << 30)
        .spawn(run)
        .expect("nit za merenje")
        .join()
        .expect("merenje");
}

fn run() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["slucajan", "moduli", "lanac"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Više malih grafova, da procesor grananje ne nauči napamet.
            let pool: Vec<_> = (0..(2_000 / n).max(1))
                .map(|_| graph(n, layout, &mut random))
                .collect();
            let found: Vec<_> = pool.iter().map(|g| SOLUTIONS[3].1(g)).collect();
            let biggest = found[0].iter().map(Vec::len).max().unwrap_or(0);
            println!(
                "{layout:<9} n={n:>8}  grupa: {}, najveća: {biggest}",
                found[0].len()
            );
            let mut fields = vec![
                format!("\"n\": {n}"),
                format!("\"grupa\": {}", found[0].len()),
                format!("\"najveca\": {biggest}"),
            ];
            for (name, solve) in SOLUTIONS {
                // Pretraga iz svakog čvora je ovde kvadratna.
                if name == "both_ways" && n > 10_000 {
                    println!("{name:>32}  preskočeno");
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(|| {
                    for g in &pool {
                        black_box(solve(black_box(g)));
                    }
                }) / pool.len() as f64;
                println!("{name:>32} {ns:>14.1} ns");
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
