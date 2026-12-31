//! Meri četiri rešenja, i uz njih `str::find` i KMP pušten za svaku reč
//! posebno. Upisuje `bench.json`.
//! `cargo run --release -p algo_rabin_karp --example bench`
//!
//! Tekst uvek ima 50.000 bajtova, a n je broj reči koje se traže odjednom.

use algo_rabin_karp::SOLUTIONS;
use std::hint::black_box;
use std::time::{Duration, Instant};

const COUNTS: [usize; 7] = [1, 3, 10, 30, 100, 300, 1_000];
const TEXT: usize = 50_000;
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

type Found = Vec<(usize, usize)>;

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

/// Medijana po krugu, u nanosekundama; krug duži od 100 ms meri se tri puta.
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

/// Merilo: biblioteka, reč po reč, i sa preklopljenim mestima.
fn std_find(text: &str, words: &[&str]) -> Found {
    let mut found = Vec::new();
    for (w, word) in words.iter().enumerate() {
        let step = word.chars().next().map_or(1, char::len_utf8);
        let mut from = 0;
        while let Some(at) = text[from..].find(word) {
            found.push((from + at, w));
            from += at + step;
        }
    }
    found.sort_unstable();
    found
}

fn kmp_each(text: &str, words: &[&str]) -> Found {
    let mut found = Vec::new();
    for (w, word) in words.iter().enumerate() {
        found.extend(
            algo_kmp::kmp::find_all(text, word)
                .into_iter()
                .map(|at| (at, w)),
        );
    }
    found.sort_unstable();
    found
}

/// Običan srpski tekst: opisi pojmova iz ovog projekta. Naša slova su
/// zamenjena osnovnim, da se svuda sme seći.
fn corpus(root: &str) -> String {
    let dir = format!("{root}/../../concepts/src");
    let mut files: Vec<_> = std::fs::read_dir(dir)
        .expect("concepts/src")
        .map(|f| f.expect("fajl").path())
        .collect();
    files.sort();
    files
        .iter()
        .flat_map(|f| std::fs::read(f).expect("tekst"))
        .filter(u8::is_ascii)
        .map(char::from)
        .collect()
}

/// Tekst i reči; svaka druga reč je isečak samog teksta.
fn input(layout: &str, count: usize, corpus: &str, random: &mut Random) -> (String, Vec<String>) {
    let dna = |n: usize, random: &mut Random| -> String {
        (0..n)
            .map(|_| ['A', 'C', 'G', 'T'][random.below(4)])
            .collect()
    };
    if layout == "anagrami" {
        // Isti blok od 16 slova u krug: svaki prozor je anagram svake reči.
        let block: Vec<char> = ('a'..='p').collect();
        let text: String = block.iter().cycle().take(TEXT).collect();
        let words = (0..count).map(|_| {
            let mut word = block.clone();
            for i in (1..16).rev() {
                word.swap(i, random.below(i + 1));
            }
            word.into_iter().collect()
        });
        return (text, words.collect());
    }
    let m = match layout {
        "obican" => 10,
        "dnk" => 16,
        _ => 500,
    };
    let text = if layout == "dnk" {
        dna(TEXT, random)
    } else {
        let from = random.below(corpus.len() - TEXT);
        corpus[from..from + TEXT].to_string()
    };
    let words = (0..count)
        .map(|w| {
            let source = if layout == "dnk" || w % 2 == 0 {
                &text
            } else {
                corpus
            };
            if layout == "dnk" && w % 2 == 1 {
                return dna(m, random);
            }
            let from = random.below(source.len() - m);
            source[from..from + m].to_string()
        })
        .collect();
    (text, words)
}

fn main() {
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let corpus = corpus(&root);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["obican", "dnk", "duge", "anagrami"] {
        let mut rows = Vec::new();
        for count in COUNTS {
            let (text, words) = input(layout, count, &corpus, &mut random);
            let words: Vec<&str> = words.iter().map(String::as_str).collect();
            let expected = SOLUTIONS[0].1(&text, &words);
            let mut fields = vec![format!("\"n\": {count}")];
            for (name, find) in SOLUTIONS.into_iter().chain([
                ("std", std_find as algo_rabin_karp::Finder),
                ("kmp", kmp_each),
            ]) {
                assert_eq!(find(&text, &words), expected, "{name}");
                let ns = measure(|| {
                    black_box(find(black_box(&text), black_box(&words)));
                });
                println!("{layout:<9} reči={count:>5}  {name:<13} {ns:>13.0} ns");
                fields.push(format!("\"{name}\": {ns:.0}"));
            }
            fields.push(format!("\"hits\": {}", expected.len()));
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
