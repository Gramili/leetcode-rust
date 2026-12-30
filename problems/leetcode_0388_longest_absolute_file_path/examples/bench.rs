//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0388_longest_absolute_file_path --example bench`
//!
//! n je najveća dužina teksta (zadatak dozvoljava do 10.000 znakova).
//! Tri rasporeda:
//! - `random`: folderi i fajlovi izmešani, imena od 3 do 14 znakova, dubina
//!   do 8;
//! - `long`: folder čije je ime pola teksta, i u njemu sami kratki fajlovi;
//! - `deep`: lanac foldera sa imenom od jednog znaka, i fajl na dnu.
//!
//! `lines` nije rešenje sa stranice: isti niz po dubini kao `by_depth`, ali
//! se tekst prvo seče na redove, kao u `length_stack`.

use leetcode_0388_longest_absolute_file_path::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [30, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

fn lines(input: String) -> i32 {
    let mut before = vec![0];
    let mut longest = 0;
    for line in input.split('\n') {
        let name = line.trim_start_matches('\t');
        let depth = line.len() - name.len();
        let path = before[depth] + name.len();
        if name.contains('.') {
            longest = longest.max(path);
        } else if depth + 1 < before.len() {
            before[depth + 1] = path + 1;
        } else {
            before.push(path + 1);
        }
    }
    longest as i32
}

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    fn word(&mut self, length: usize) -> String {
        (0..length)
            .map(|_| char::from(b'a' + self.below(26) as u8))
            .collect()
    }
}

/// Tekst dugačak najviše n znakova.
fn input(layout: &str, n: usize, random: &mut Random) -> String {
    let mut text = match layout {
        "random" => random.word(3),
        "long" => random.word(n / 2),
        _ => random.word(1),
    };
    // Najveća dubina koju sledeći red sme da ima.
    let mut room = 1;
    loop {
        let (depth, name) = match layout {
            "random" => {
                let depth = random.below(room + 1);
                let length = 3 + random.below(9);
                let folder = random.below(3) == 0 && depth < 8;
                room = if folder { depth + 1 } else { depth.max(1) };
                (depth, random.word(length) + if folder { "" } else { ".rs" })
            }
            "long" => (1, random.word(1) + ".b"),
            _ => {
                room += 1;
                (room - 1, random.word(1))
            }
        };
        if text.len() + 1 + depth + name.len() + 2 > n {
            break;
        }
        text += &format!("\n{}{name}", "\t".repeat(depth));
    }
    // Poslednje ime lanca postaje fajl.
    if layout == "deep" { text + ".b" } else { text }
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv dobija drugačiji tekst, da procesor ne bi naučio napamet
    // kuda grananja idu.
    let size = 1_000.min(1 + 200_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(3) {
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for text in batch {
                    results.push(solve(black_box(text)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(results);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "long", "deep"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([("lines", lines as Solver)]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>6}  {name:<12} {ns:>12.1} ns");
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
