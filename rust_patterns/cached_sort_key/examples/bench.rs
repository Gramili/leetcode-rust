//! Ređanje imena fajlova. `imena` su izmešana, `uredjena` su ista ta imena
//! već poređana, a `jeftin` ređa izmešana imena samo po dužini, pa je ključ
//! jedno čitanje broja. Svaki poziv dobija drugi raspored.
//! `cargo run --release -p pat_cached_sort_key --example bench`

use pat_cached_sort_key::{borrowed, cached, every_compare};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Medijana po pozivu, u nanosekundama. Pre svakog poziva se u `work`
/// prepiše sledeći raspored; to su samo pokazivači, bez samih imena.
fn measure(inputs: &[Vec<&str>], sort: impl Fn(&mut [&str])) -> f64 {
    let mut work = inputs[0].clone();
    let mut at = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut calls = 1u32;
            loop {
                let start = Instant::now();
                for _ in 0..calls {
                    work.copy_from_slice(&inputs[at]);
                    at = (at + 1) % inputs.len();
                    sort(black_box(&mut work));
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / f64::from(calls);
                }
                calls *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Jedan red za `bench.json`.
fn row(layout: &str, n: usize, values: &[(&str, f64)]) -> String {
    let mut fields = vec![format!("\"n\": {n}")];
    for (name, ns) in values {
        println!("{layout:<8} n={n:>7}  {name:<13} {ns:>14.1} ns");
        fields.push(format!("\"{name}\": {ns:.1}"));
    }
    format!("    {{{}}}", fields.join(", "))
}

/// Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
fn save(sections: &[(&str, Vec<String>)]) {
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let body: Vec<String> = sections
        .iter()
        .map(|(name, rows)| format!("  \"{name}\": [\n{}\n  ]", rows.join(",\n")))
        .collect();
    let text = format!("{{\n{}\n}}\n", body.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}

#[allow(clippy::unnecessary_sort_by)] // namerno, da se izmeri i taj oblik
fn main() {
    let mut seed = 1_u32;
    let mut next = |n: usize| {
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        (seed >> 8) as usize % n
    };
    let (mut names, mut ordered, mut cheap) = (Vec::new(), Vec::new(), Vec::new());
    for n in [10, 100, 1_000, 10_000, 100_000] {
        // Reči različite dužine, da se i po dužini ima šta ređati.
        let owned: Vec<String> = (0..n)
            .map(|_| {
                let word = ["slika", "Slika", "plan", "Racun", "izvestaj_", "IMG_"][next(6)];
                format!("{word}{}", next(10 * n))
            })
            .collect();
        let base: Vec<&str> = owned.iter().map(String::as_str).collect();
        // Kratkih nizova ima mnogo, da procesor ne nauči raspored napamet.
        let mixed: Vec<Vec<&str>> = (0..(20_000 / n).clamp(4, 1000))
            .map(|_| {
                let mut list = base.clone();
                for i in (1..n).rev() {
                    list.swap(i, next(i + 1));
                }
                list
            })
            .collect();
        let mut in_order = base.clone();
        cached::sort(&mut in_order);
        let in_order = [in_order];
        for (rows, layout, inputs) in [
            (&mut names, "imena", &mixed[..]),
            (&mut ordered, "uredjena", &in_order[..]),
        ] {
            let values = [
                ("borrowed", measure(inputs, borrowed::sort)),
                ("cached", measure(inputs, cached::sort)),
                ("every_compare", measure(inputs, every_compare::sort)),
            ];
            rows.push(row(layout, n, &values));
        }
        let values = [
            (
                "borrowed",
                measure(&mixed, |v| v.sort_by(|a, b| a.len().cmp(&b.len()))),
            ),
            (
                "cached",
                measure(&mixed, |v| v.sort_by_cached_key(|name| name.len())),
            ),
            (
                "every_compare",
                measure(&mixed, |v| v.sort_by_key(|name| name.len())),
            ),
        ];
        cheap.push(row("jeftin", n, &values));
    }
    save(&[("imena", names), ("uredjena", ordered), ("jeftin", cheap)]);
}
