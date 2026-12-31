//! Meri četiri rešenja, i uz njih `str::find` za svaku reč posebno i
//! Rabin-Karp za svaku dužinu posebno. Upisuje `bench.json`.
//! `cargo run --release -p algo_aho_corasick --example bench`
//!
//! Tekst uvek ima 50.000 bajtova, a n je broj reči. Polja sa `_build` su
//! ista funkcija nad praznim tekstom, dakle sama priprema, a `_mem` je
//! najveće zauzeće pri tome, u bajtovima.

use algo_aho_corasick::{Finder, SOLUTIONS};
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::BTreeMap;
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const COUNTS: [usize; 9] = [1, 3, 10, 30, 100, 300, 1_000, 3_000, 10_000];
/// Rešenja koja tekst čitaju za svaku reč ne mere se preko ovoliko reči.
const SLOW: usize = 1_000;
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

/// Alokator koji, kad je uključen, pamti najveće zauzeće. Dok se meri vreme
/// je isključen, da brojanje ne uspori rešenje koje često traži memoriju.
struct Counting;
static ON: AtomicBool = AtomicBool::new(false);
static NOW: AtomicUsize = AtomicUsize::new(0);
static PEAK: AtomicUsize = AtomicUsize::new(0);

// SAFETY: sve prosleđuje sistemskom alokatoru, a uz to samo broji.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        if ON.load(Relaxed) {
            let now = NOW.fetch_add(layout.size(), Relaxed) + layout.size();
            PEAK.fetch_max(now, Relaxed);
        }
        unsafe { System.alloc(layout) }
    }
    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
        if ON.load(Relaxed) {
            let now = NOW.fetch_add(layout.size(), Relaxed) + layout.size();
            PEAK.fetch_max(now, Relaxed);
        }
        unsafe { System.alloc_zeroed(layout) }
    }
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        if ON.load(Relaxed) {
            NOW.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.dealloc(at, layout) }
    }
    unsafe fn realloc(&self, at: *mut u8, layout: Layout, size: usize) -> *mut u8 {
        if ON.load(Relaxed) {
            // Dok se sadržaj prepisuje, postoje i staro i novo mesto.
            let both = NOW.fetch_add(size, Relaxed) + size;
            PEAK.fetch_max(both, Relaxed);
            NOW.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.realloc(at, layout, size) }
    }
}

#[global_allocator]
static ALLOCATOR: Counting = Counting;

/// Najveće zauzeće tokom jednog poziva, u bajtovima.
fn peak(run: impl FnOnce()) -> usize {
    NOW.store(0, Relaxed);
    PEAK.store(0, Relaxed);
    ON.store(true, Relaxed);
    run();
    ON.store(false, Relaxed);
    PEAK.load(Relaxed)
}

/// Medijana po krugu, u nanosekundama; krug duži od 50 ms meri se tri puta.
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
        if spent.as_millis() >= 50 && samples.len() >= 3 {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn by_end(mut found: Found, words: &[&str]) -> Found {
    found.sort_by_key(|&(start, w)| (start + words[w].len(), start, w));
    found
}

/// Merilo: biblioteka, reč po reč, i sa preklopljenim mestima.
fn std_find(text: &str, words: &[&str]) -> Found {
    let mut found = Vec::new();
    for (w, word) in words.iter().enumerate() {
        let mut from = 0;
        while let Some(at) = text[from..].find(word) {
            found.push((from + at, w));
            from += at + 1; // tekst je sav od slova sa jednim bajtom
        }
    }
    by_end(found, words)
}

/// Reči podeljene po dužini, pa jedan prolaz za svaku grupu.
fn hash_groups(text: &str, words: &[&str]) -> Found {
    let mut groups: BTreeMap<usize, (Vec<&str>, Vec<usize>)> = BTreeMap::new();
    for (w, word) in words.iter().enumerate() {
        let group = groups.entry(word.len()).or_default();
        group.0.push(word);
        group.1.push(w);
    }
    let mut found = Vec::new();
    for (group, numbers) in groups.values() {
        let hits = algo_rabin_karp::rabin_karp::find_any(text, group);
        found.extend(hits.into_iter().map(|(at, w)| (at, numbers[w])));
    }
    by_end(found, words)
}

/// Običan srpski tekst: opisi pojmova iz ovog projekta. Naša slova su
/// izostavljena, da se svuda sme seći.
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

/// Različite reči od bar četiri slova, izmešane, uvek istim redom.
fn vocabulary(corpus: &str, random: &mut Random) -> Vec<String> {
    let mut words: Vec<String> = corpus
        .split(|c: char| !c.is_ascii_alphabetic())
        .filter(|w| w.len() >= 4)
        .map(String::from)
        .collect();
    words.sort();
    words.dedup();
    for i in (1..words.len()).rev() {
        words.swap(i, random.below(i + 1));
    }
    words
}

fn input(
    layout: &str,
    count: usize,
    corpus: &str,
    vocabulary: &[String],
    random: &mut Random,
) -> (String, Vec<String>) {
    match layout {
        "obican" => {
            let from = random.below(corpus.len() - TEXT);
            let words = vocabulary.iter().take(count).cloned().collect();
            (corpus[from..from + TEXT].to_string(), words)
        }
        "dnk" => {
            let text: String = (0..TEXT)
                .map(|_| ['A', 'C', 'G', 'T'][random.below(4)])
                .collect();
            // Isečci samog teksta, od 8 do 24 slova.
            let words = (0..count).map(|_| {
                let from = random.below(TEXT - 24);
                text[from..from + 8 + random.below(17)].to_string()
            });
            let words = words.collect();
            (text, words)
        }
        // Svaka reč se sa svakim mestom slaže 100 slova, pa promaši.
        _ => {
            let words = (0..count).map(|w| format!("{}b{w}", "a".repeat(100)));
            ("a".repeat(TEXT), words.collect())
        }
    }
}

fn main() {
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let corpus = corpus(&root);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let vocabulary = vocabulary(&corpus, &mut random);
    println!("različitih reči: {}", vocabulary.len());
    assert!(vocabulary.len() >= 10_000);
    let mut sections = Vec::new();
    for layout in ["obican", "dnk", "najgore"] {
        let mut rows = Vec::new();
        for count in COUNTS {
            let (text, words) = input(layout, count, &corpus, &vocabulary, &mut random);
            let words: Vec<&str> = words.iter().map(String::as_str).collect();
            let expected = SOLUTIONS[2].1(&text, &words);
            let mut fields = vec![format!("\"n\": {count}")];
            for (name, find) in SOLUTIONS
                .into_iter()
                .chain([("std", std_find as Finder), ("hash_groups", hash_groups)])
            {
                if count > SLOW && ["word_by_word", "std"].contains(&name) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                assert_eq!(find(&text, &words), expected, "{name}");
                let ns = measure(|| {
                    black_box(find(black_box(&text), black_box(&words)));
                });
                println!("{layout:<8} reči={count:>6}  {name:<13} {ns:>13.0} ns");
                fields.push(format!("\"{name}\": {ns:.0}"));
                if ["aho_corasick", "full_table"].contains(&name) {
                    let ns = measure(|| {
                        black_box(find(black_box(""), black_box(&words)));
                    });
                    let mem = peak(|| drop(black_box(find("", &words))));
                    println!("{layout:<8} reči={count:>6}  {name:<8} build {ns:>12.0} ns  {mem} B");
                    fields.push(format!("\"{name}_build\": {ns:.0}"));
                    fields.push(format!("\"{name}_mem\": {mem}"));
                }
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
