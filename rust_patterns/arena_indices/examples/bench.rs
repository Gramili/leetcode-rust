//! Stablo od n foldera: pravljenje, obilazak (`total`) i oslobađanje, pa
//! memorija i najveća dubina koju oslobađanje podnosi na steku od 2 MB.
//! `cargo run --release -p pat_arena_indices --example bench`
//!
//! Oblik stabla je isti u oba rasporeda (roditelj je nasumičan raniji
//! folder), a razlikuje se redosled pravljenja:
//! - `uredno`: kojim ih obilazak i čita, pa susedi stoje jedan do drugog;
//! - `mesano`: nasumičan, pa obilazak skače po memoriji.
//!
//! Imena su prazna, da se ne meri pravljenje teksta. Svako merenje ide u
//! nov proces, jer se `Rc` čvorovi zauzimaju jedan po jedan.

use leetcode_types::bench::in_fresh_process;
use pat_arena_indices::{arena, rc_cycle, rc_weak};
use std::hint::black_box;
use std::process::Command;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
/// Toliko foldera je u jednoj grupi stabala, da kratka ne bi bila uvek ista.
const GROUP: usize = 20_000;
const FORMS: [&str; 3] = ["rc_cycle", "arena", "rc_weak"];

type Parents = Vec<Option<usize>>;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

/// Roditelj svakog foldera, po redosledu pravljenja.
fn parents(order: &str, n: usize, random: &mut Random) -> Parents {
    let mixed: Parents = (0..n).map(|i| (i > 0).then(|| random.below(i))).collect();
    if order == "mesano" {
        return mixed;
    }
    // Isto stablo, sa brojevima po redu obilaska.
    let mut children = vec![Vec::new(); n];
    for (i, parent) in mixed.iter().enumerate() {
        if let Some(parent) = *parent {
            children[parent].push(i);
        }
    }
    let mut ordered = Vec::with_capacity(n);
    let mut stack = vec![(0, None)];
    while let Some((i, parent)) = stack.pop() {
        let here = ordered.len();
        ordered.push(parent);
        stack.extend(children[i].iter().rev().map(|&child| (child, Some(here))));
    }
    ordered
}

/// Jedan oblik stabla: napravi, obiđi, oslobodi.
trait Form: Sized {
    fn build(parents: &Parents) -> Self;
    fn total(&self) -> u64;
    /// Ono što ostaje posle merenja; krug se ovde ručno prekida.
    fn release(self);
}

struct InArena(arena::Tree, arena::NodeId);
/// Oba oblika sa `Rc` drže samo koren, kao što bi radio i program.
struct Cycle(rc_cycle::Link);
struct WeakUp(rc_weak::Link);

impl Form for InArena {
    fn build(parents: &Parents) -> Self {
        let mut tree = arena::Tree::default();
        let mut ids = Vec::with_capacity(parents.len());
        for parent in parents {
            let above = parent.map(|i| ids[i]);
            ids.push(tree.add("", 1, above));
        }
        InArena(tree, ids[0])
    }
    fn total(&self) -> u64 {
        self.0.total(self.1)
    }
    fn release(self) {}
}

impl Form for Cycle {
    fn build(parents: &Parents) -> Self {
        let mut all = Vec::with_capacity(parents.len());
        for parent in parents {
            let node = rc_cycle::folder("", 1);
            if let Some(i) = *parent {
                rc_cycle::attach(&all[i], &node);
            }
            all.push(node);
        }
        Cycle(all.swap_remove(0))
    }
    fn total(&self) -> u64 {
        rc_cycle::total(&self.0)
    }
    fn release(self) {
        rc_cycle::dismantle(&self.0);
    }
}

impl Form for WeakUp {
    fn build(parents: &Parents) -> Self {
        let mut all = Vec::with_capacity(parents.len());
        for parent in parents {
            let node = rc_weak::folder("", 1);
            if let Some(i) = *parent {
                rc_weak::attach(&all[i], &node);
            }
            all.push(node);
        }
        WeakUp(all.swap_remove(0))
    }
    fn total(&self) -> u64 {
        rc_weak::total(&self.0)
    }
    fn release(self) {}
}

/// Medijana po stablu, u nanosekundama. Sat se čita oko cele grupe.
fn time<F: Form>(work: &str, order: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let trees = (GROUP / n).max(1);
    let rounds = if n >= 1_000_000 { 7 } else { 15 };
    let lists: Vec<Parents> = (0..trees).map(|_| parents(order, n, &mut random)).collect();
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                // Veliki zahtev natera alokator da spoji sitne komade.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let mut group: Vec<F> = Vec::with_capacity(trees);
                let start = Instant::now();
                group.extend(lists.iter().map(|list| F::build(black_box(list))));
                let built = start.elapsed();
                let start = Instant::now();
                for tree in &group {
                    black_box(black_box(tree).total());
                }
                let walked = start.elapsed();
                let start = Instant::now();
                group.into_iter().for_each(F::release);
                let freed = start.elapsed();
                spent += match work {
                    "pravljenje" => built,
                    "obilazak" => walked,
                    _ => freed,
                };
                calls += trees;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

/// Zauzeta memorija procesa, u bajtovima (Linux, stranice od 4 KB).
fn resident() -> f64 {
    let text = std::fs::read_to_string("/proc/self/statm").expect("statm");
    let pages = text
        .split(' ')
        .nth(1)
        .and_then(|field| field.parse::<f64>().ok());
    pages.expect("broj stranica") * 4096.0
}

/// Bajtova po folderu, računajući i ono što alokator doda.
fn memory<F: Form>(n: usize) -> f64 {
    let list = parents("mesano", n, &mut Random(0x2545_F491_4F6C_DD1D));
    let before = resident();
    let tree = black_box(F::build(&list));
    (resident() - before) / tree.total() as f64
}

/// Lanac od n foldera na steku od 2 MB; proces padne ako je predubok.
fn chain(form: &str, n: usize) {
    let list: Parents = (0..n).map(|i| i.checked_sub(1)).collect();
    let arena = form == "arena";
    let work = move || {
        if arena {
            InArena::build(&list).release();
        } else {
            WeakUp::build(&list).release();
        }
    };
    let thread = std::thread::Builder::new().stack_size(2 << 20);
    thread.spawn(work).expect("nit").join().expect("lanac");
}

/// Najduži lanac koji se oslobodi, zaokružen na dve cifre, do 10 miliona.
fn depth(form: &str) -> f64 {
    let program = std::env::current_exe().expect("putanja programa");
    let survives = |n: usize| {
        let mut command = Command::new(&program);
        command.env("BENCH_CHAIN", format!("{form} {n}"));
        command.output().expect("nov proces").status.success()
    };
    let (mut low, mut high) = (1_000, 10_000_000);
    if survives(high) {
        return high as f64;
    }
    while high - low > low / 100 {
        let middle = (low + high) / 2;
        if survives(middle) {
            low = middle
        } else {
            high = middle
        }
    }
    low as f64
}

/// Jedan red za `bench.json`; `None` je mera koja nema smisla.
fn row(section: &str, n: usize, values: &[(&str, Option<f64>)]) -> String {
    let mut fields = vec![format!("\"n\": {n}")];
    for (name, value) in values {
        match value {
            Some(value) => {
                println!("{section:<20} n={n:>8}  {name:<9} {value:>14.1}");
                fields.push(format!("\"{name}\": {value:.1}"));
            }
            None => fields.push(format!("\"{name}\": null")),
        }
    }
    format!("    {{{}}}", fields.join(", "))
}

/// Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
fn save(sections: &[(String, Vec<String>)]) {
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let body: Vec<String> = sections
        .iter()
        .map(|(name, rows)| format!("  \"{name}\": [\n{}\n  ]", rows.join(",\n")))
        .collect();
    let text = format!("{{\n{}\n}}\n", body.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}

fn main() {
    if let Ok(wanted) = std::env::var("BENCH_CHAIN") {
        let (form, n) = wanted.split_once(' ').expect("oblik i dužina");
        return chain(form, n.parse().expect("dužina"));
    }
    let mut sections = Vec::new();
    for (work, order) in [
        ("obilazak", "uredno"),
        ("obilazak", "mesano"),
        ("pravljenje", "uredno"),
        ("pravljenje", "mesano"),
        ("oslobadjanje", "uredno"),
        ("oslobadjanje", "mesano"),
    ] {
        let section = format!("{work}_{order}");
        let rows = SIZES.iter().map(|&n| {
            let values = FORMS.map(|form| {
                // Krug se ne oslobađa, pa nema šta da se meri.
                let skip = work == "oslobadjanje" && form == "rc_cycle";
                let id = format!("{section}/{form}/{n}");
                let value = (!skip).then(|| {
                    in_fresh_process(&id, || match form {
                        "arena" => time::<InArena>(work, order, n),
                        "rc_cycle" => time::<Cycle>(work, order, n),
                        _ => time::<WeakUp>(work, order, n),
                    })
                });
                (form, value)
            });
            row(&section, n, &values)
        });
        let rows = rows.collect();
        sections.push((section, rows));
    }
    let bytes = FORMS.map(|form| {
        let value = in_fresh_process(&format!("memorija/{form}"), || match form {
            "arena" => memory::<InArena>(1_000_000),
            "rc_cycle" => memory::<Cycle>(1_000_000),
            _ => memory::<WeakUp>(1_000_000),
        });
        (form, Some(value))
    });
    sections.push(("memorija".into(), vec![row("memorija", 1_000_000, &bytes)]));
    // Sa 10 miliona foldera lanac traži i po gigabajt memorije.
    let depths = ["arena", "rc_weak"].map(|form| {
        let value = in_fresh_process(&format!("dubina/{form}"), || depth(form));
        (form, Some(value))
    });
    sections.push(("dubina".into(), vec![row("dubina", 2 << 20, &depths)]));
    save(&sections);
}
