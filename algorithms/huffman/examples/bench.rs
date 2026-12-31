//! Meri računanje dužina na tri načina, čitanje bitova na dva načina, i
//! veličinu izlaza prema entropiji. Upisuje `bench.json`.
//! `cargo run --release -p algo_huffman --example bench`
//!
//! Svaki krug prolazi kroz više različitih spiskova učestalosti, jer bi
//! jedan isti procesor naučio napamet.

use algo_huffman::{SOLUTIONS, codec, count_bytes, total_bits, two_queues};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [4, 16, 64, 256, 1024, 4096, 65536];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a ne oko
/// poziva, pa se broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`.
/// Krug duži od 100 ms meri se tri puta, a duži od sekunde samo jednom.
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
        let enough = match spent.as_millis() {
            0..100 => ROUNDS,
            100..1000 => 3,
            _ => 1,
        };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Učestalosti za `k` slova u zadatom rasporedu; nijedna nije nula.
fn counts(layout: &str, k: usize, random: &mut Random) -> Vec<u64> {
    let mut list: Vec<u64> = match layout {
        // Zipfov oblik: r-to slovo se javlja r puta ređe od prvog.
        "zipf" => (1..=k as u64)
            .map(|r| 100_000_000 / r + random.next() % 50)
            .collect(),
        "jednake" => vec![1 + random.next() % 1000; k],
        _ => (0..k).map(|_| 1 + random.next() % 1_000_000).collect(),
    };
    if layout == "uredjen" {
        list.sort_unstable();
    } else {
        for i in (1..k).rev() {
            list.swap(i, random.next() as usize % (i + 1));
        }
    }
    list
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["slucajan", "zipf", "uredjen", "jednake"] {
        let mut rows = Vec::new();
        for k in SIZES {
            let inputs: Vec<Vec<u64>> = (0..(8192 / k).clamp(4, 512))
                .map(|_| counts(layout, k, &mut random))
                .collect();
            let mut fields = vec![format!("\"n\": {k}")];
            for (name, solve) in SOLUTIONS {
                if name == "scan" && k > 4096 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(|| {
                    for input in &inputs {
                        black_box(solve(black_box(input)));
                    }
                }) / inputs.len() as f64;
                println!("{layout:<9} k={k:>6}  {name:<11} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }

    // Veličina izlaza i brzina čitanja, na četiri teksta od po 100.000 bajtova.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let page =
        std::fs::read(format!("{root}/../../concepts/src/pohlepni-izbor.md")).expect("tekst");
    const SIZE: usize = 100_000;
    let texts: [(&str, Vec<u8>); 4] = [
        ("page", page.iter().copied().cycle().take(SIZE).collect()),
        ("random", (0..SIZE).map(|_| random.next() as u8).collect()),
        (
            "few",
            (0..SIZE)
                .map(|_| random.next().trailing_zeros().min(9) as u8)
                .collect(),
        ),
        (
            "rare",
            (0..SIZE)
                .map(|_| u8::from(random.next().is_multiple_of(100)))
                .collect(),
        ),
    ];
    let mut rows = Vec::new();
    for (name, text) in &texts {
        let counts = count_bytes(text);
        let kinds = counts.iter().filter(|&&c| c > 0).count();
        let lengths = two_queues::code_lengths(&counts);
        let size = text.len() as f64;
        let entropy: f64 = counts
            .iter()
            .filter(|&&c| c > 0)
            .map(|&c| c as f64 / size * (size / c as f64).log2())
            .sum();
        let bits = total_bits(&counts, &lengths) as f64 / size;
        let bytes = codec::encode(text, &lengths);
        let by_bit = measure(|| {
            black_box(codec::decode_by_bit(
                black_box(&bytes),
                &lengths,
                text.len(),
            ));
        }) / size;
        let by_table = measure(|| {
            black_box(codec::decode_by_table(
                black_box(&bytes),
                &lengths,
                text.len(),
            ));
        }) / size;
        let longest = lengths.iter().max().unwrap();
        let row = format!(
            "    {{\"text\": \"{name}\", \"kinds\": {kinds}, \"longest\": {longest}, \"entropy\": {entropy:.3}, \"bits\": {bits:.3}, \"by_bit\": {by_bit:.2}, \"by_table\": {by_table:.2}}}"
        );
        println!("{row}");
        rows.push(row);
    }
    sections.push(format!("  \"tekst\": [\n{}\n  ]", rows.join(",\n")));

    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
