//! Meri mapu adresa na četiri načina i upisuje `bench.json`.
//! `cargo run --release -p ds_adaptive_radix_tree --example bench`
//!
//! Tri rasporeda adresa, uvek različitih i dodavanih nasumičnim redom:
//! - `gusto`: jedna za drugom, od 10.0.0.0;
//! - `mreze`: mreže od po 256 adresa, na razbacanim mestima, a u svakoj je
//!   zauzeto od 1 do 100 nasumičnih;
//! - `retko`: nasumični brojevi od 32 bita.
//!
//! Za svaki se meri traženje upisane adrese i memorija po adresi, a nad
//! `mreze` još i `nema` (adresa koje nema, u postojećoj mreži), `opseg` (sve
//! iz mreže nasumične adrese, u proseku oko 67, po upitu) i `dodavanje`
//! (cela mapa, po adresi).

use ds_adaptive_radix_tree::{Addresses, art, ordered, trie};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::HashMap;
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 9] = [
    "gusto",
    "mreze",
    "retko",
    "nema",
    "opseg",
    "dodavanje",
    "memorija_gusto",
    "memorija_mreze",
    "memorija_retko",
];
/// Najviše zauzetih adresa u mreži od 256; broj je nasumičan, od 1 do ovog.
const MOST: usize = 100;
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Broji bajtove na heap-u, ali samo kad se to traži, da vreme ostane čisto.
struct Counting;
static COUNT: AtomicBool = AtomicBool::new(false);
static BYTES: AtomicUsize = AtomicUsize::new(0);

// SAFETY: svaki poziv ide pravo sistemskom alokatoru, sa istim argumentima;
// brojač sa strane ne dira memoriju.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        if COUNT.load(Relaxed) {
            BYTES.fetch_add(layout.size(), Relaxed);
        }
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        if COUNT.load(Relaxed) {
            BYTES.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.dealloc(at, layout) }
    }
}

#[global_allocator]
static ALLOCATOR: Counting = Counting;

struct Random(u64);

impl Random {
    fn next(&mut self) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as u32
    }
}

/// Različitim brojevima daje različite, a razbacane adrese.
fn scatter(i: usize) -> u32 {
    let mut x = i as u32;
    x = (x ^ (x >> 16)).wrapping_mul(0x85EB_CA6B);
    x = (x ^ (x >> 13)).wrapping_mul(0xC2B2_AE35);
    x ^ (x >> 16)
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a broj
/// ponavljanja se udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut round: impl FnMut()) -> f64 {
    let (mut samples, mut times): (Vec<f64>, u32) = (Vec::new(), 1);
    loop {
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
        // Krug duži od 100 ms meri se tri puta, a duži od sekunde jednom.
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

/// Različite adrese po rasporedu, nasumičnim redom.
fn addresses(kind: &str, n: usize) -> Vec<u32> {
    let mut random = Random(0x9E37_79B9_7F4A_7C15);
    let mut list: Vec<u32> = match kind {
        "gusto" => (0..n as u32).map(|i| 0x0A00_0000 + i).collect(),
        "retko" => (0..n).map(scatter).collect(),
        _ => {
            let mut hosts: Vec<u32> = (0..256).collect();
            let mut list = Vec::new();
            for i in 0.. {
                shuffle(&mut hosts, &mut random);
                let count = 1 + random.next() as usize % MOST;
                // Gornja 24 bita: množenje neparnim brojem ne pravi iste.
                let net = (i as u32).wrapping_mul(0x9E_3779) << 8;
                list.extend(hosts[..count].iter().map(|host| net | host));
                if list.len() >= n {
                    break;
                }
            }
            list.truncate(n);
            list
        }
    };
    shuffle(&mut list, &mut random);
    list
}

fn shuffle(list: &mut [u32], random: &mut Random) {
    for i in (1..list.len()).rev() {
        list.swap(i, random.next() as usize % (i + 1));
    }
}

fn fill<T: Addresses>(list: &[u32]) -> T {
    let mut map = T::default();
    for (value, &address) in (0..).zip(list) {
        map.put(address, value);
    }
    map
}

fn run<T: Addresses>(layout: &str, n: usize) -> f64 {
    let list = addresses(layout.trim_start_matches("memorija_"), n);
    if layout == "dodavanje" {
        return measure(|| {
            black_box(fill::<T>(&list));
        }) / n as f64;
    }
    if layout.starts_with("memorija") {
        COUNT.store(true, Relaxed);
        let map = black_box(fill::<T>(&list));
        COUNT.store(false, Relaxed);
        let bytes = BYTES.load(Relaxed) as f64 / n as f64;
        drop(map);
        return bytes;
    }
    let map = black_box(fill::<T>(&list));
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let asked: Vec<u32> = (0..1 << 16)
        .map(|_| {
            let address = list[random.next() as usize % n];
            if layout != "nema" {
                return address;
            }
            // Ista mreža, prva slobodna adresa od nasumičnog mesta.
            let from = random.next();
            let hosts = (0..256).map(|i| address & !255 | (from + i) & 255);
            let free = hosts.into_iter().find(|&a| map.find(a).is_none());
            free.expect("mreža nije puna")
        })
        .collect();
    let (mut at, times) = (0, 256);
    measure(|| {
        for _ in 0..times {
            let address = black_box(asked[at]);
            if layout == "opseg" {
                let mut sum = 0u32;
                map.within(address, 3, |_, value| sum = sum.wrapping_add(value));
                black_box(sum);
            } else {
                black_box(map.find(address));
            }
            at = (at + 1) % asked.len();
        }
    }) / f64::from(times)
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 4] = [
        ("hash", run::<HashMap<u32, u32>>),
        ("ordered", run::<ordered::Hosts>),
        ("trie", run::<trie::Hosts>),
        ("art", run::<art::Hosts>),
    ];
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in &kinds {
                // Heš mapa za opseg pregleda sve, a trie bi za milion retkih
                // adresa tražio više od gigabajta.
                let slow = *name == "hash" && layout == "opseg" && n > 10_000;
                let big = *name == "trie" && layout.ends_with("retko") && n > 100_000;
                if slow || big {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // Svako merenje kreće od čiste memorije.
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {value:.2}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
