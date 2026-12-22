//! 2n prolazaka kroz rampu, n različitih tablica, slučajnim redom.
//! „pogled“: ključ je `&str`. „vlasnistvo“: ključ je `String`, a stiže `&str`.
//! `hits_*`: brojač dolazaka sa ključem `String` kad su sve tablice poznate.
//! `cargo run --release -p pat_entry_api --example bench`

use pat_entry_api::{owned, with_contains, with_entry, with_remove};
use std::collections::HashMap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Medijana po pozivu, u nanosekundama. `call` dobija redni broj poziva.
fn measure(mut call: impl FnMut(usize)) -> f64 {
    let mut calls = 1;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            loop {
                let start = Instant::now();
                for i in 0..calls {
                    call(i);
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / calls as f64;
                }
                calls *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Dan kroz rampu: mapa se isprazni, a zauzeto mesto ostaje.
macro_rules! day {
    ($days:expr, $n:expr, $pass:path) => {{
        let mut inside = HashMap::with_capacity($n);
        measure(|i| {
            inside.clear();
            let mut paid = 0;
            for (hour, plate) in $days[i % $days.len()].iter().enumerate() {
                paid += $pass(&mut inside, plate, hour as u32).unwrap_or(0);
            }
            black_box(paid);
        })
    }};
}

fn main() {
    let mut seed = 7_u64;
    let mut sections = [
        ("pogled", Vec::<String>::new()),
        ("vlasnistvo", Vec::<String>::new()),
    ];
    for n in [10, 100, 1_000, 10_000, 100_000] {
        let plates: Vec<String> = (0..n).map(|i| format!("BG{i:06}")).collect();
        // Više različitih dana, da procesor ne nauči jedan napamet.
        let days: Vec<Vec<&str>> = (0..(200_000 / n).clamp(4, 512))
            .map(|_| {
                (0..2 * n)
                    .map(|_| {
                        seed = seed * 48271 % 2147483647;
                        plates[seed as usize % n].as_str()
                    })
                    .collect()
            })
            .collect();
        let times = [
            [
                day!(days, n, with_contains::pass),
                day!(days, n, with_remove::pass),
                day!(days, n, with_entry::pass),
            ],
            [
                day!(days, n, owned::contains),
                day!(days, n, owned::remove),
                day!(days, n, owned::entry),
            ],
        ];
        // Brojač dolazaka kad su sve tablice već poznate: samo pogoci.
        let known = || -> HashMap<String, u32> { plates.iter().map(|p| (p.clone(), 1)).collect() };
        let (mut a, mut b) = (known(), known());
        let hits_entry = measure(|i| {
            for plate in &days[i % days.len()] {
                owned::count_entry(&mut a, black_box(plate));
            }
        });
        let hits_get_mut = measure(|i| {
            for plate in &days[i % days.len()] {
                owned::count_get_mut(&mut b, black_box(plate));
            }
        });
        println!("pogoci     n={n:>6}  entry {hits_entry:>12.1}  get_mut {hits_get_mut:>12.1} ns");
        let hits =
            format!(", \"hits_entry\": {hits_entry:.1}, \"hits_get_mut\": {hits_get_mut:.1}");
        for ((name, rows), [contains, remove, entry]) in sections.iter_mut().zip(times) {
            println!(
                "{name:<10} n={n:>6}  contains {contains:>12.1}  remove {remove:>12.1}  entry {entry:>12.1} ns"
            );
            rows.push(format!(
                "    {{\"n\": {n}, \"with_contains\": {contains:.1}, \"with_remove\": {remove:.1}, \"with_entry\": {entry:.1}{}}}",
                if *name == "vlasnistvo" { hits.as_str() } else { "" }
            ));
        }
    }
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let body: Vec<String> = sections
        .iter()
        .map(|(name, rows)| format!("  \"{name}\": [\n{}\n  ]", rows.join(",\n")))
        .collect();
    let text = format!("{{\n{}\n}}\n", body.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}
