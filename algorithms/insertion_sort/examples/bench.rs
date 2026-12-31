//! Meri četiri rešenja i `slice::sort`, i upisuje `bench.json`.
//! `cargo run --release -p algo_insertion_sort --example bench`
//!
//! Svaki krug sortira više različitih nizova, jer bi jedan kratak niz procesor
//! naučio napamet. Sortiranje menja ulaz, pa se pre svakog poziva kopira; vreme
//! kopiranja se meri posebno i oduzima.
//!
//! Dva dodatna merenja: `krizanje` poredi umetanje sa spajanjem i podelom na
//! kratkim nizovima, a `granica` isto spajanje koje kratke delove prepušta umetanju.

use algo_insertion_sort::{SOLUTIONS, shifts};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 30, 100, 1_000, 10_000, 100_000];
/// Toliko elemenata ukupno imaju različiti nizovi jednog kruga.
const POOL: usize = 20_000;
const ROUNDS: usize = 9;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(6);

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
/// Krug duži od 100 ms meri se tri puta, a duži od pola sekunde samo jednom.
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
            100..500 => 3,
            _ => 1,
        };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn input(n: usize, layout: &str, random: &mut Random) -> Vec<i64> {
    let mut v: Vec<i64> = (0..n).map(|_| random.below(1_000_000) as i64).collect();
    match layout {
        "sortiran" => v.sort(),
        "obrnut" => v.sort_by(|a, b| b.cmp(a)),
        // Svaki je najviše desetak mesta od svog: susedi se izmešaju u
        // grupama od po osam.
        "skoro" => {
            v.sort();
            for part in v.chunks_mut(8) {
                for i in (1..part.len()).rev() {
                    part.swap(i, random.below(i + 1));
                }
            }
        }
        // Uređeno, a na kraj je stigao po jedan nov na svakih sto.
        "dodati" => {
            let fresh = (n / 100).max(1);
            v[..n - fresh].sort();
        }
        _ => {}
    }
    v
}

/// Nanosekunde po nizu, bez kopiranja.
fn per_call(pool: &[Vec<i64>], sort: &mut dyn FnMut(&mut [i64])) -> f64 {
    let mut work = vec![0i64; pool[0].len()];
    let copy = measure(|| {
        for v in pool {
            work.copy_from_slice(black_box(v));
            black_box(&mut work);
        }
    });
    let both = measure(|| {
        for v in pool {
            work.copy_from_slice(black_box(v));
            sort(black_box(&mut work));
        }
    });
    (both - copy).max(0.0) / pool.len() as f64
}

/// Spajanje sa jednim pomoćnim nizom; delove do `cutoff` uređuje umetanje.
fn merge_sort(v: &mut [i64], spare: &mut [i64], cutoff: usize) {
    if v.len() <= cutoff.max(1) {
        return shifts::sort(v);
    }
    let mid = v.len() / 2;
    let (a, b) = v.split_at_mut(mid);
    merge_sort(a, spare, cutoff);
    merge_sort(b, spare, cutoff);
    let (mut i, mut j) = (0, 0);
    for slot in spare[..a.len() + b.len()].iter_mut() {
        if j == b.len() || (i < a.len() && a[i] <= b[j]) {
            *slot = a[i];
            i += 1;
        } else {
            *slot = b[j];
            j += 1;
        }
    }
    v.copy_from_slice(&spare[..v.len()]);
}

/// Quicksort sa medijanom od tri i podelom na dva dela, bez umetanja.
fn quicksort(mut v: &mut [i64]) {
    while v.len() > 1 {
        let last = v.len() - 1;
        let (a, b, c) = (v[0], v[last / 2], v[last]);
        let middle = a.min(b).max(a.max(b).min(c));
        let at = if middle == a {
            0
        } else if middle == b {
            last / 2
        } else {
            last
        };
        v.swap(at, last);
        let mut border = 0;
        for i in 0..last {
            if v[i] < middle {
                v.swap(border, i);
                border += 1;
            }
        }
        v.swap(border, last);
        let (left, rest) = v.split_at_mut(border);
        let right = &mut rest[1..];
        if left.len() < right.len() {
            quicksort(left);
            v = right;
        } else {
            quicksort(right);
            v = left;
        }
    }
}

/// Širok zapis: ključ i još 120 bajtova koji se nose sa njim.
#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
struct Wide([u64; 16]);

type Named<T> = (&'static str, fn(&mut [T]));

/// Nizovi od po `n` članova bilo kog tipa, sva četiri rešenja i `sort`.
fn kind<T: Ord + Copy>(name: &str, n: usize, pool: &[Vec<T>]) -> String {
    let sorts: [Named<T>; 5] = [
        ("swaps", algo_insertion_sort::swaps::sort),
        ("shifts", shifts::sort),
        ("binary", algo_insertion_sort::binary::sort),
        ("shell", algo_insertion_sort::shell::sort),
        ("std", |v| v.sort()),
    ];
    let mut work = pool[0].clone();
    let copy = measure(|| {
        for v in pool {
            work.copy_from_slice(black_box(v));
            black_box(&mut work);
        }
    });
    let mut fields = vec![format!("\"kind\": \"{name}\", \"n\": {n}")];
    for (label, sort) in sorts {
        let both = measure(|| {
            for v in pool {
                work.copy_from_slice(black_box(v));
                sort(black_box(&mut work));
            }
        });
        let ns = (both - copy).max(0.0) / pool.len() as f64;
        println!("{name:<7} n={n:>4} {label:<7} {ns:>11.1} ns");
        fields.push(format!("\"{label}\": {ns:.1}"));
    }
    format!("    {{{}}}", fields.join(", "))
}

/// Isti posao kad je skupo pomeranje, i kad je skupo poređenje.
fn kinds(random: &mut Random) -> Vec<String> {
    let mut rows = Vec::new();
    for n in [30, 100] {
        let numbers = pool(n, "slucajan", random);
        rows.push(kind("broj", n, &numbers));
        let wide: Vec<Vec<Wide>> = numbers
            .iter()
            .map(|v| v.iter().map(|&x| Wide([x as u64; 16])).collect())
            .collect();
        rows.push(kind("zapis", n, &wide));
        // Putanje sa istim početkom: razlika je tek na kraju.
        let texts: Vec<Vec<String>> = numbers
            .iter()
            .map(|v| {
                v.iter()
                    .map(|x| format!("{}{x:06}", "/arhiva/2026/12".repeat(4)))
                    .collect()
            })
            .collect();
        let refs: Vec<Vec<&str>> = texts
            .iter()
            .map(|v| v.iter().map(String::as_str).collect())
            .collect();
        rows.push(kind("tekst", n, &refs));
    }
    rows
}

fn pool(n: usize, layout: &str, random: &mut Random) -> Vec<Vec<i64>> {
    (0..(POOL / n).max(1))
        .map(|_| input(n, layout, random))
        .collect()
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["slucajan", "skoro", "dodati", "sortiran", "obrnut"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let pool = pool(n, layout, &mut random);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, sort) in SOLUTIONS
                .into_iter()
                .chain([("std", (|v| v.sort()) as fn(&mut [i64]))])
            {
                let ns = per_call(&pool, &mut |v| sort(v));
                println!("{layout:<9} n={n:>7}  {name:<8} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }

    let mut rows = Vec::new();
    for n in [5, 10, 15, 20, 30, 40, 60, 80, 120, 200] {
        let pool = pool(n, "slucajan", &mut random);
        let mut spare = vec![0; n];
        let insertion = per_call(&pool, &mut shifts::sort);
        let merge = per_call(&pool, &mut |v| merge_sort(v, &mut spare, 1));
        let quick = per_call(&pool, &mut quicksort);
        println!(
            "krizanje n={n:>4} umetanje {insertion:>9.1} spajanje {merge:>9.1} podela {quick:>9.1}"
        );
        rows.push(format!(
            "    {{\"n\": {n}, \"insertion\": {insertion:.1}, \"merge\": {merge:.1}, \"quick\": {quick:.1}}}"
        ));
    }
    sections.push(format!("  \"krizanje\": [\n{}\n  ]", rows.join(",\n")));

    let mut rows = Vec::new();
    let big = pool(100_000, "slucajan", &mut random);
    let mut spare = vec![0; 100_000];
    for cutoff in [1, 4, 8, 16, 24, 32, 48, 64, 128, 256] {
        let ns = per_call(&big, &mut |v| merge_sort(v, &mut spare, cutoff));
        println!("granica {cutoff:>4}: {ns:>12.0} ns");
        rows.push(format!("    {{\"cutoff\": {cutoff}, \"ns\": {ns:.0}}}"));
    }
    sections.push(format!("  \"granica\": [\n{}\n  ]", rows.join(",\n")));

    sections.push(format!(
        "  \"vrste\": [\n{}\n  ]",
        kinds(&mut random).join(",\n")
    ));

    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
