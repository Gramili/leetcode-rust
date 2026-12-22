//! Meri sva tri rešenja na pet vrsta grafova i upisuje `bench.json`.
//! `cargo run --release -p algo_bellman_ford --example bench`
//!
//! „dobar“ i „los“ su isti graf (lanac jeftinih ivica uz skupe prečice), a razlikuje se
//! samo redosled ivica. „talasi“ je graf na kom se skoro svaki čvor menja u skoro svakom
//! talasu, pa je i red promenjenih čvorova spor. „redak“ je slučajan graf sa negativnim cenama bez negativnog kruga.
//! „merilo“ je isti takav graf bez negativnih cena. Dijkstra se meri svuda osim na „redak“,
//! jer samo tu cene smeju da budu negativne, pa bi vratio pogrešan odgovor.

use algo_bellman_ford::{SOLUTIONS, Solver, dijkstra};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 30, 100, 300, 1_000, 3_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
/// Svaki poziv dobija sledeći graf, da procesor ne nauči grananje napamet.
const GRAPHS: usize = 8;

type Edge = (usize, usize, i64);

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % n as u64) as usize
    }

    fn shuffle(&mut self, list: &mut [Edge]) {
        for i in (1..list.len()).rev() {
            list.swap(i, self.below(i + 1));
        }
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a ne oko
/// poziva, pa se broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut times = 1u32;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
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

/// Lanac 0 → 1 → 2 → ... po ceni 1, uz 2n prečica unapred koje su uvek skuplje od lanca.
/// Najjeftiniji put do poslednjeg čvora zato ima svih n - 1 ivica.
fn chain(n: usize, good: bool, random: &mut Random) -> Vec<Edge> {
    let mut list: Vec<Edge> = (1..n).map(|v| (v - 1, v, 1)).collect();
    for _ in 0..2 * n {
        let (a, b) = (random.below(n), random.below(n));
        if a < b {
            list.push((a, b, (b - a) as i64 + 1 + random.below(1000) as i64));
        }
    }
    // Po polaznom čvoru: kad ivica dođe na red, njen početak je već konačan.
    list.sort_unstable();
    if !good {
        list.reverse();
    }
    list
}

/// Iz svakog čvora ivice 3, 2 i 1 mesto unapred, sa cenom oko 10 · dužina². Dva kratka koraka
/// su jeftinija od jednog dugog, pa svaka dodatna ivica na putu još malo spusti cenu. Duža
/// ivica je ispred kraće, pa se dalji čvorovi obrade pre nego što bliži dobiju pravu cenu.
fn waves(n: usize, random: &mut Random) -> Vec<Edge> {
    let mut nodes: Vec<usize> = (0..n).collect();
    for i in (1..n).rev() {
        nodes.swap(i, random.below(i + 1));
    }
    let mut list = Vec::new();
    for u in nodes {
        for step in (1..=3).rev() {
            if u + step < n {
                list.push((u, u + step, (10 * step * step + random.below(3)) as i64));
            }
        }
    }
    list
}

/// Oko 3 ivice po čvoru, izmešanim redom; iz čvora 0 se stiže svuda. Ako se traže negativne
/// cene, svaka se pomeri za visina[u] - visina[v]. Na krugu se visine ponište, pa zbir
/// ostaje pozitivan i negativan krug ne može da nastane.
fn sparse(n: usize, negative: bool, random: &mut Random) -> Vec<Edge> {
    let height: Vec<i64> = (0..n)
        .map(|_| {
            if negative {
                random.below(1000) as i64
            } else {
                0
            }
        })
        .collect();
    let mut list = Vec::new();
    let mut add = |u: usize, v: usize, cost: usize| {
        list.push((u, v, 1 + cost as i64 + height[u] - height[v]));
    };
    for v in 1..n {
        add(random.below(v), v, random.below(1000));
    }
    for _ in 0..2 * n {
        let (u, v) = (random.below(n), random.below(n));
        if u != v {
            add(u, v, random.below(1000));
        }
    }
    random.shuffle(&mut list);
    list
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["redak", "los", "dobar", "talasi", "merilo"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let graphs: Vec<Vec<Edge>> = (0..GRAPHS)
                .map(|_| match layout {
                    "redak" => sparse(n, true, &mut random),
                    "merilo" => sparse(n, false, &mut random),
                    "talasi" => waves(n, &mut random),
                    _ => chain(n, layout == "dobar", &mut random),
                })
                .collect();
            let mut solvers: Vec<(&str, Solver)> = SOLUTIONS.to_vec();
            if layout != "redak" {
                solvers.push(("dijkstra", dijkstra));
            }
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in solvers {
                // Na lancu tabela ima n redova po n polja od 24 bajta: za 3.000 je to 216 MB.
                if name == "table" && n > 1_000 && matches!(layout, "los" | "dobar" | "talasi") {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let mut turn = 0;
                let ns = measure(|| {
                    turn = (turn + 1) % GRAPHS;
                    let _ = black_box(solve(n, black_box(&graphs[turn]), 0));
                });
                println!("{layout:<6} n={n:>5}  {name:<9} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
