//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0471_encode_string_with_shortest_length --example bench`
//!
//! n je dužina teksta; zadatak dozvoljava do 150. Rasporedi:
//! - `random`: slučajna slova od a do z, pa ponavljanja skoro da i nema;
//! - `nested`: jedinica se ponovi, doda joj se slovo, pa se sve ponovi;
//! - `same`: jedno isto slovo n puta, pa je svaki deo ponavljanje.
//!
//! `all_cuts` nije rešenje sa stranice: tabela prefiksa i dužine umesto
//! teksta, kao kod izabranog, ali se za svaki deo proba svaki rez.

use leetcode_0471_encode_string_with_shortest_length::{SOLUTIONS, Solution, decode};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [2, 5, 10, 20, 50, 100, 150];
const LAYOUTS: [&str; 3] = ["random", "nested", "same"];
const ROUNDS: usize = 11;

fn all_cuts(s: String) -> String {
    /// Dužina zapisa, i kako je nastao: jedinica ili mesto reza.
    #[derive(Clone, Copy)]
    enum Way {
        Letters,
        Unit(usize),
        Cut(usize),
    }
    fn write(s: &str, from: usize, to: usize, way: &[Vec<Way>], out: &mut String) {
        match way[from][to] {
            Way::Letters => out.push_str(&s[from..to]),
            Way::Unit(unit) => {
                *out += &format!("{}[", (to - from) / unit);
                write(s, from, from + unit, way, out);
                out.push(']');
            }
            Way::Cut(cut) => {
                write(s, from, cut, way, out);
                write(s, cut, to, way, out);
            }
        }
    }
    let n = s.len();
    let mut best = vec![vec![0_u16; n + 1]; n + 1];
    let mut way = vec![vec![Way::Letters; n + 1]; n + 1];
    for from in (0..n).rev() {
        let text = &s.as_bytes()[from..];
        let mut border = vec![0; text.len() + 1];
        let mut same = 0;
        for len in 1..=text.len() {
            if len > 1 {
                while same > 0 && text[same] != text[len - 1] {
                    same = border[same];
                }
                same += usize::from(text[same] == text[len - 1]);
                border[len] = same;
            }
            let to = from + len;
            let mut least = (len as u16, Way::Letters);
            for (cut, tail) in best.iter().enumerate().take(to).skip(from + 1) {
                let cost = best[from][cut] + tail[to];
                if cost < least.0 {
                    least = (cost, Way::Cut(cut));
                }
            }
            let shift = len - same;
            for unit in (shift..=len / 2).step_by(shift) {
                if len.is_multiple_of(unit) {
                    let cost = (len / unit).ilog10() as u16 + 3 + best[from][from + unit];
                    if cost < least.0 {
                        least = (cost, Way::Unit(unit));
                    }
                }
            }
            (best[from][to], way[from][to]) = least;
        }
    }
    let mut out = String::new();
    write(&s, 0, n, &way, &mut out);
    out
}

fn random() -> impl FnMut(usize) -> usize {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    }
}

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> String {
    let mut letter = |limit: usize| (b'a' + below(limit) as u8) as char;
    match layout {
        "random" => (0..n).map(|_| letter(26)).collect(),
        "same" => letter(26).to_string().repeat(n),
        _ => {
            // Jedinica od jednog do tri slova, pa nova slova na kraju.
            let mut s = letter(26).to_string();
            while s.len() < n {
                let times = usize::from(letter(4) as u8 - b'a') + 2;
                s = s.repeat(times);
                s.push(letter(26));
            }
            s.truncate(n);
            s
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele serije.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut below = random();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<String> = (0..32).map(|_| input(layout, n, &mut below)).collect();
                let start = Instant::now();
                for s in inputs {
                    black_box(solve(black_box(s)));
                }
                spent += start.elapsed();
                calls += 32;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let all = || {
        SOLUTIONS
            .into_iter()
            .chain([("all_cuts", all_cuts as Solution)])
    };
    // Rekurzija bez pamćenja za 20 slova traži preko milijardu poziva.
    let too_slow = |name: &str, n: usize| name == "all_splits" && n > 10;
    let mut below = random();
    for layout in LAYOUTS {
        for n in SIZES {
            for _ in 0..20 {
                let s = input(layout, n, &mut below);
                let expected = SOLUTIONS[3].1(s.clone()).len();
                for (name, solve) in all().filter(|(name, _)| !too_slow(name, n)) {
                    let code = solve(s.clone());
                    assert_eq!(decode(&code).as_ref(), Some(&s), "{name}: {s} -> {code}");
                    assert_eq!(code.len(), expected, "{name}: {s} -> {code}");
                }
            }
        }
    }

    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in all() {
                if too_slow(name, n) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<11} {ns:>12.0} ns");
                fields.push(format!("\"{name}\": {ns:.0}"));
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
