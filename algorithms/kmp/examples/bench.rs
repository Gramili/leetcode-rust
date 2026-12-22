//! Meri tri rešenja i petlju oko `str::find`, i upisuje `bench.json`.
//! `cargo run --release -p algo_kmp --example bench`
//!
//! Svaki krug prolazi kroz više različitih parova teksta i reči, da procesor
//! ne bi naučio grananja napamet. Svi traže sva mesta, i preklopljena.

use algo_kmp::SOLUTIONS;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [100, 300, 1_000, 3_000, 10_000, 30_000, 100_000];
/// Toliko bajtova ukupno imaju tekstovi jednog kruga.
const POOL: usize = 200_000;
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

/// Merilo: biblioteka, sa nastavkom jedno slovo iza početka pogotka.
fn std_find(text: &str, word: &str) -> Vec<usize> {
    let mut found = Vec::new();
    let step = word.chars().next().map_or(1, char::len_utf8);
    let mut from = 0;
    while let Some(at) = text[from..].find(word) {
        found.push(from + at);
        from += at + step;
    }
    found
}

/// Običan srpski tekst: opisi pojmova iz ovog projekta, jedan za drugim.
fn corpus(root: &str) -> String {
    let dir = format!("{root}/../../concepts/src");
    let mut files: Vec<_> = std::fs::read_dir(dir)
        .expect("concepts/src")
        .map(|f| f.expect("fajl").path())
        .collect();
    files.sort();
    files
        .iter()
        .map(|f| std::fs::read_to_string(f).expect("tekst"))
        .collect()
}

/// Najbliže mesto od `at` naviše na kom sme da se seče.
fn boundary(s: &str, at: usize) -> usize {
    (at..=s.len())
        .find(|&i| s.is_char_boundary(i))
        .expect("kraj teksta")
}

/// Jedan par: tekst od oko n bajtova i reč koja se u njemu sigurno javlja.
fn input(n: usize, layout: &str, corpus: &str, random: &mut Random) -> (String, String) {
    match layout {
        // Svaki promašaj je tek na poslednjem slovu reči.
        "najgore" => return ("a".repeat(n - 1) + "b", "a".repeat(n / 10 - 1) + "b"),
        // Pogodak na svakom mestu: pojavljivanja se preklapaju.
        "preklapanja" => return ("a".repeat(n), "a".repeat(n / 10)),
        _ => {}
    }
    let (text, len) = if layout == "obican" {
        let from = boundary(corpus, random.below(corpus.len() - 2 * n));
        (corpus[from..boundary(corpus, from + n)].to_string(), 10)
    } else {
        let letter = |_| ["A", "C", "G", "T"][random.below(4)];
        ((0..n).map(letter).collect(), 16)
    };
    // Reč je isečak iz druge polovine teksta.
    let from = boundary(&text, n / 2 + random.below(n / 2 - 2 * len));
    let word = text[from..boundary(&text, from + len)].to_string();
    (text, word)
}

fn main() {
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let corpus = corpus(&root);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["obican", "dnk", "najgore", "preklapanja"] {
        let same = matches!(layout, "najgore" | "preklapanja");
        let mut rows = Vec::new();
        for n in SIZES {
            // Kod pravilnih tekstova su svi parovi isti, pa je dovoljan jedan.
            let count = if same { 1 } else { (POOL / n).max(16) };
            let pool: Vec<(String, String)> = (0..count)
                .map(|_| input(n, layout, &corpus, &mut random))
                .collect();
            let hits: usize = pool.iter().map(|(t, w)| std_find(t, w).len()).sum();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, find) in SOLUTIONS
                .into_iter()
                .chain([("std", std_find as fn(&str, &str) -> Vec<usize>)])
            {
                let ns = measure(|| {
                    for (text, word) in &pool {
                        black_box(find(black_box(text), black_box(word)));
                    }
                }) / count as f64;
                println!("{layout:<12} n={n:>7}  {name:<11} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            fields.push(format!("\"hits\": {:.1}", hits as f64 / count as f64));
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
