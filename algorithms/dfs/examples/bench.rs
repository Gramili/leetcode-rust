//! Meri sva rešenja i upisuje `bench.json`, zajedno sa najdužim lancem koji
//! rekurzija izdrži na steku od 2 i 8 MB.
//! `cargo run --release -p algo_dfs --example bench`
//!
//! Tri rasporeda: lanac (dubina je broj čvorova), redak graf bez kruga (tri
//! strelice po čvoru) i gust graf bez kruga (polovina svih mogućih strelica).
//! Kruga nigde nema, pa svako rešenje mora da pregleda ceo graf.

use algo_dfs::SOLUTIONS;
use std::hint::black_box;
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const DENSE: [usize; 4] = [10, 100, 1_000, 3_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
/// Rešenje koje kreće iz svakog čvora na većim grafovima traje predugo.
const REACH_LIMIT: usize = 10_000;

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0
    }

    fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }

    /// Brojevi od `from` do `n - 1` slučajnim redom, a pre njih redom oni manji.
    fn shuffled(&mut self, from: usize, n: usize) -> Vec<usize> {
        let mut all: Vec<usize> = (0..n).collect();
        for i in (from + 1..n).rev() {
            all.swap(i, from + self.below(i - from + 1));
        }
        all
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a ne oko
/// poziva, pa se broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut times = 1u32;
            loop {
                let start = Instant::now();
                for _ in 0..times {
                    round();
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / f64::from(times);
                }
                times *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Lanac koji počinje čvorom 0, a ostali su ispremeštani. Zato rekurzija ode
/// do pune dubine, a sledeći čvor u lancu nije i sledeći u memoriji.
fn chain(n: usize, random: &mut Random) -> Vec<Vec<usize>> {
    let names = random.shuffled(1, n);
    let mut graph = vec![Vec::new(); n];
    for pair in names.windows(2) {
        graph[pair[0]].push(pair[1]);
    }
    graph
}

/// Strelice idu samo napred po slučajnom redosledu čvorova, pa kruga nema.
fn sparse(n: usize, random: &mut Random) -> Vec<Vec<usize>> {
    let names = random.shuffled(0, n);
    let mut graph = vec![Vec::new(); n];
    for _ in 0..3 * n {
        let (a, b) = (random.below(n), random.below(n));
        if a != b {
            graph[names[a.min(b)]].push(names[a.max(b)]);
        }
    }
    graph
}

fn dense(n: usize, random: &mut Random) -> Vec<Vec<usize>> {
    let names = random.shuffled(0, n);
    let mut graph = vec![Vec::new(); n];
    for a in 0..n {
        for b in a + 1..n {
            if random.next() >> 63 == 1 {
                graph[names[a]].push(names[b]);
            }
        }
    }
    graph
}

/// Da li rekurzija izdrži lanac od n čvorova. Prepunjen stek gasi ceo program,
/// pa se proba u zasebnom procesu.
fn survives(n: usize, megabytes: usize) -> bool {
    let program = std::env::current_exe().expect("putanja programa");
    Command::new(program)
        .args(["dubina", &n.to_string(), &megabytes.to_string()])
        .stderr(Stdio::null())
        .status()
        .expect("proba dubine")
        .success()
}

/// Najduži lanac koji prolazi, polovljenjem, na oko 2 % tačno.
fn deepest(megabytes: usize) -> usize {
    let (mut good, mut bad) = (1_000, 1_000_000);
    while bad - good > good / 50 {
        let middle = good + (bad - good) / 2;
        if survives(middle, megabytes) {
            good = middle;
        } else {
            bad = middle;
        }
    }
    good
}

fn on_stack(megabytes: usize, work: impl FnOnce() + Send + 'static) {
    std::thread::Builder::new()
        .stack_size(megabytes << 20)
        .spawn(work)
        .expect("nit")
        .join()
        .expect("merenje");
}

fn run() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["lanac", "redak", "gust"] {
        let mut rows = Vec::new();
        let sizes = if layout == "gust" {
            &DENSE[..]
        } else {
            &SIZES[..]
        };
        for &n in sizes {
            // Više različitih grafova u krugu, da se grananja ne nauče napamet.
            let count = (20_000 / n).clamp(1, 256);
            let graphs: Vec<_> = (0..count)
                .map(|_| match layout {
                    "lanac" => chain(n, &mut random),
                    "redak" => sparse(n, &mut random),
                    _ => dense(n, &mut random),
                })
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let limit = if layout == "gust" { 1_000 } else { REACH_LIMIT };
                if name == "reach" && n > limit {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                assert!(graphs.iter().all(|g| solve(g).is_ok()));
                let ns = measure(|| {
                    for graph in &graphs {
                        black_box(solve(black_box(graph)).is_ok());
                    }
                }) / count as f64;
                println!("{layout:<6} n={n:>7}  {name:<9} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Ovde je n veličina steka u megabajtima, a vrednost najduži lanac.
    let depths: Vec<String> = [2, 8]
        .iter()
        .map(|&mb| format!("    {{\"n\": {mb}, \"recursive\": {}}}", deepest(mb)))
        .collect();
    println!("dubina:\n{}", depths.join("\n"));
    sections.push(format!("  \"dubina\": [\n{}\n  ]", depths.join(",\n")));
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if let [_, mode, n, megabytes] = &args[..]
        && mode == "dubina"
    {
        let n: usize = n.parse().expect("broj čvorova");
        let megabytes = megabytes.parse().expect("megabajti");
        let graph: Vec<Vec<usize>> = (0..n)
            .map(|v| (v + 1 < n).then_some(v + 1).into_iter().collect())
            .collect();
        on_stack(megabytes, move || {
            black_box(algo_dfs::recursive::order(black_box(&graph)).is_ok());
        });
        return;
    }
    // Rekurzija na lancu od 100.000 ne staje na običan stek, pa se sve meri u
    // niti sa stekom od 256 MB.
    on_stack(256, run);
}
