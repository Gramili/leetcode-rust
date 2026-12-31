//! Meri vreme i memoriju praktičnih oblika i upisuje `cards/bench.json`.
//! `cargo run --release -p methods --example measure [kartica]`
//!
//! Vreme je medijana po pozivu. Memorija je najveće zauzeće tokom poziva
//! preko onoga što je već bilo zauzeto (ulaz), i uključuje rezultat.

use methods::*;
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::{BTreeMap, HashMap, HashSet};
use std::hint::black_box;
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

/// Alokator koji broji zauzete bajtove i pamti najveću vrednost.
struct Counting;
static NOW: AtomicUsize = AtomicUsize::new(0);
static PEAK: AtomicUsize = AtomicUsize::new(0);

// SAFETY: sve prosleđuje sistemskom alokatoru, a uz to samo broji.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        let now = NOW.fetch_add(layout.size(), Relaxed) + layout.size();
        PEAK.fetch_max(now, Relaxed);
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        NOW.fetch_sub(layout.size(), Relaxed);
        unsafe { System.dealloc(at, layout) }
    }
    unsafe fn realloc(&self, at: *mut u8, layout: Layout, size: usize) -> *mut u8 {
        // Dok se sadržaj prepisuje, postoje i staro i novo mesto.
        let both = NOW.fetch_add(size, Relaxed) + size;
        PEAK.fetch_max(both, Relaxed);
        NOW.fetch_sub(layout.size(), Relaxed);
        unsafe { System.realloc(at, layout, size) }
    }
}

#[global_allocator]
static ALLOCATOR: Counting = Counting;

const ROUNDS: usize = 9;

/// `make(i)` pravi i-ti ulaz van merenja; `run` ga potroši i vrati rezultat.
/// Meri se ceo krug poziva odjednom, jer samo čitanje sata traje oko 1 µs.
fn cell<I, O>(make: impl Fn(usize) -> I, run: impl Fn(I) -> O) -> String {
    let input = make(0);
    let before = NOW.load(Relaxed);
    PEAK.store(before, Relaxed);
    let start = Instant::now();
    let result = black_box(run(black_box(input)));
    let once = start.elapsed();
    let bytes = PEAK.load(Relaxed) - before;
    drop(result);

    // Toliko poziva da krug traje bar 2 ms, a ulazi ne pojedu memoriju.
    let calls = (2_000_000 / once.as_nanos().max(20)).clamp(1, 5_000) as usize;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|round| {
            let (mut spent, mut done) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(2) {
                let inputs: Vec<I> = (0..calls).map(|i| make(round * calls + i)).collect();
                let mut results = Vec::with_capacity(calls);
                let start = Instant::now();
                for input in inputs {
                    results.push(run(black_box(input)));
                }
                spent += start.elapsed();
                done += black_box(results).len();
            }
            spent.as_nanos() as f64 / done as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    format!("[{:.0}, {bytes}]", samples[ROUNDS / 2])
}

/// Ponovljiv niz slučajnih brojeva.
struct Random(u64);
impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % limit as u64) as usize
    }
    fn word(&mut self, len: usize) -> String {
        (0..len)
            .map(|_| (b'a' + self.below(26) as u8) as char)
            .collect()
    }
}

/// Jedna kartica: kolone su načini, a redovi veličine ulaza.
struct Table {
    only: Option<String>,
    cards: Vec<String>,
}
type Cells<'a> = Vec<(&'a str, usize, Box<dyn Fn(usize) -> String>)>;

impl Table {
    /// Uz svaki način ide najveća veličina do koje se meri; preko nje `null`.
    fn add(&mut self, card: &str, n_is: &str, sizes: &[usize], ways: Cells) {
        if self.only.as_ref().is_some_and(|only| only != card) {
            return;
        }
        let rows: Vec<String> = sizes
            .iter()
            .map(|&n| {
                let cells: Vec<String> = ways
                    .iter()
                    .map(|(_, up_to, run)| if n <= *up_to { run(n) } else { "null".into() })
                    .collect();
                println!("{card} {n}: {}", cells.join(" "));
                format!("[{n}, {}]", cells.join(", "))
            })
            .collect();
        let names: Vec<String> = ways.iter().map(|w| format!("\"{}\"", w.0)).collect();
        self.cards.push(format!(
            "  \"{card}\": {{\n    \"n\": \"{n_is}\",\n    \"ways\": [{}],\n    \"rows\": [\n      {}\n    ]\n  }}",
            names.join(", "),
            rows.join(",\n      ")
        ));
    }
}

macro_rules! ways {
    ($($name:literal, $up_to:expr, |$n:ident| $cell:expr);+ $(;)?) => {
        vec![$(($name, $up_to, Box::new(move |$n: usize| $cell) as Box<dyn Fn(usize) -> String>)),+]
    };
}

const ALL: usize = usize::MAX;

/// Promene brojača (ključ, da li raste), uz pitanje za najveći i najmanji
/// posle svake `every`-te. Tri načina, isti odgovor.
fn counts_in_map(changes: &[(u64, bool)], every: usize) -> u64 {
    let (mut counts, mut seen) = (HashMap::<u64, u64>::new(), 0);
    for (i, &(key, up)) in changes.iter().enumerate() {
        if up {
            *counts.entry(key).or_insert(0) += 1;
        } else if let Some(count) = counts.get_mut(&key) {
            *count -= 1;
            if *count == 0 {
                counts.remove(&key);
            }
        }
        if i % every == 0 {
            seen += counts.values().max().unwrap_or(&0);
            seen += counts.values().min().unwrap_or(&0);
        }
    }
    seen
}

fn counts_in_tree(changes: &[(u64, bool)], every: usize) -> u64 {
    let mut counts = HashMap::<u64, u64>::new();
    let (mut ranked, mut seen) = (std::collections::BTreeSet::new(), 0);
    for (i, &(key, up)) in changes.iter().enumerate() {
        let old = counts.get(&key).copied().unwrap_or(0);
        if old > 0 {
            ranked.remove(&(old, key));
        }
        let new = if up { old + 1 } else { old.saturating_sub(1) };
        if new > 0 {
            counts.insert(key, new);
            ranked.insert((new, key));
        } else {
            counts.remove(&key);
        }
        if i % every == 0 {
            seen += ranked.last().map_or(0, |last| last.0);
            seen += ranked.first().map_or(0, |first| first.0);
        }
    }
    seen
}

fn counts_live(changes: &[(u64, bool)], every: usize) -> u64 {
    let (mut live, mut seen) = (live_counts::LiveCounts::new(), 0);
    for (i, &(key, up)) in changes.iter().enumerate() {
        if up {
            live.add(key);
        } else {
            live.remove(&key);
        }
        if i % every == 0 {
            seen += live.most().map_or(0, |most| most.1);
            seen += live.least().map_or(0, |least| least.1);
        }
    }
    seen
}

/// p95 poslednjih `size` merenja: donji skup drži najmanjih 95 odsto, pa je
/// odgovor njegov najveći član. Uz vrednost ide i mesto, zbog jednakih.
fn p95_in_two_sets(all: &[u64], size: usize) -> u64 {
    use std::collections::BTreeSet;
    let (mut low, mut high) = (BTreeSet::new(), BTreeSet::new());
    let mut seen = 0;
    for (i, &x) in all.iter().enumerate() {
        if i >= size {
            let old = (all[i - size], i - size);
            if !low.remove(&old) {
                high.remove(&old);
            }
        }
        if low.last().is_some_and(|last| (x, i) < *last) {
            low.insert((x, i));
        } else {
            high.insert((x, i));
        }
        let want = ((low.len() + high.len()) * 95).div_ceil(100);
        while low.len() > want {
            high.extend(low.pop_last());
        }
        while low.len() < want {
            low.extend(high.pop_first());
        }
        seen ^= low.last().map_or(0, |last| last.0);
    }
    seen
}

fn ranges(n: usize) -> Vec<(u64, u64)> {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    (0..n)
        .map(|_| {
            let start = random.below(n * 100) as u64;
            (start, start + random.below(100) as u64)
        })
        .collect()
}

/// Svaki ključ iz `0..n` tačno jednom, izmešano.
fn shuffled(n: usize, seed: u64) -> Vec<(u64, u64)> {
    let mut random = Random(seed);
    let mut items: Vec<(u64, u64)> = (0..n as u64).map(|i| (i * 7_919, i)).collect();
    for i in (1..n).rev() {
        items.swap(i, random.below(i + 1));
    }
    items
}

/// Stablo od `n` čvorova po nivoima, sa po `width` dece dok ih ima.
struct Tree(u64, Vec<Tree>);
fn tree(n: usize, width: usize) -> Tree {
    fn node(at: usize, n: usize, width: usize) -> Tree {
        let below = at * width + 1..(at * width + 1 + width).min(n);
        Tree(at as u64, below.map(|i| node(i, n, width)).collect())
    }
    node(0, n, width)
}

fn sum_recursive(tree: &Tree) -> u64 {
    tree.1
        .iter()
        .map(sum_recursive)
        .fold(tree.0, u64::wrapping_add)
}

type Row = (u64, Option<u64>);

fn sum_by_scan(rows: &[Row]) -> Vec<u64> {
    fn below(id: u64, rows: &[Row]) -> u64 {
        1 + rows
            .iter()
            .filter(|r| r.1 == Some(id))
            .map(|r| below(r.0, rows))
            .sum::<u64>()
    }
    rows.iter().map(|r| below(r.0, rows)).collect()
}

fn sum_by_map(rows: &[Row]) -> Vec<u64> {
    fn visit(
        row: usize,
        rows: &[Row],
        children: &HashMap<u64, Vec<usize>>,
        out: &mut [u64],
    ) -> u64 {
        let below = children.get(&rows[row].0).into_iter().flatten();
        out[row] = 1 + below.map(|&i| visit(i, rows, children, out)).sum::<u64>();
        out[row]
    }
    let children = group_by_key::group_by_map(0..rows.len(), |&i| rows[i].1);
    // Redovi bez roditelja su pod ključem None, a ostali pod svojim.
    let mut by_id: HashMap<u64, Vec<usize>> = HashMap::new();
    let mut roots = Vec::new();
    for (key, group) in children {
        match key {
            Some(id) => drop(by_id.insert(id, group)),
            None => roots = group,
        }
    }
    let mut out = vec![0; rows.len()];
    for root in roots {
        visit(root, rows, &by_id, &mut out);
    }
    out
}

fn try_all(cost: &[Vec<i64>], before: usize) -> i64 {
    let Some((row, rest)) = cost.split_first() else {
        return 0;
    };
    let total =
        |(at, &here): (usize, &i64)| here + if at == before { 0 } else { 20 } + try_all(rest, at);
    row.iter().enumerate().map(total).min().unwrap()
}

fn main() {
    let mut table = Table {
        only: std::env::args().nth(1),
        cards: Vec::new(),
    };
    let sizes = [10, 1_000, 100_000];

    table.add(
        "spajanje-opsega",
        "broj opsega",
        &sizes,
        ways! {
            "sortiraj i spoji", ALL, |n| { let all = ranges(n); cell(|_| all.clone(), |mut r| { overlapping_ranges::merge_ranges(&mut r); r }) };
            "ubaci jedan u uređene", ALL, |n| {
                let mut all = ranges(n);
                overlapping_ranges::merge_ranges(&mut all);
                // Mesto za još jedan, da se ne meri i povećanje niza.
                all.reserve(1);
                let copy = |_| { let mut c = Vec::with_capacity(all.len() + 1); c.extend_from_slice(&all); c };
                let mut random = Random(99);
                let new: Vec<u64> = (0..1_000).map(|_| random.below(n * 100) as u64).collect();
                cell(|i| (copy(i), new[i % 1_000]), |(mut r, at)| { overlapping_ranges::insert_range(&mut r, (at, at + 50)); r })
            };
        },
    );

    table.add(
        "uparivanje-po-kljucu",
        "zapisa u svakom od dva spiska",
        &sizes,
        ways! {
            "petlja u petlji", 10_000, |n| {
                let (l, r) = (shuffled(n, 3), shuffled(n, 5));
                cell(|_| (), |()| l.iter().map(|a| (a.0, r.iter().find(|b| b.0 == a.0).map(|b| b.1))).collect::<Vec<_>>())
            };
            "mapa", ALL, |n| { let (l, r) = (shuffled(n, 3), shuffled(n, 5)); cell(|_| (), |()| join_by_key::join_by_map(&l, &r, |a| a.0, |b| b.0).len()) };
            "uredi pa polovi", ALL, |n| { let (l, r) = (shuffled(n, 3), shuffled(n, 5)); cell(|_| r.clone(), |mut r| join_by_key::join_by_search(&l, &mut r, |a| a.0, |b| b.0).len()) };
        },
    );

    let grouped = |n: usize| {
        let mut random = Random(11);
        (0..n)
            .map(|i| (random.below(n.div_ceil(10)) as u64 * 31, i as u64))
            .collect::<Vec<_>>()
    };
    table.add(
        "grupisanje",
        "broj zapisa, oko 10 po grupi",
        &sizes,
        ways! {
            "mapa sa nizovima", ALL, |n| { let all = grouped(n); cell(|_| all.clone(), |r| group_by_key::group_by_map(r, |x| x.0)) };
            "uredi u mestu", ALL, |n| { let all = grouped(n); cell(|_| all.clone(), |mut r| group_by_key::group_in_place(&mut r, |x| x.0).map(<[_]>::len).max()) };
            "samo broj", ALL, |n| { let all = grouped(n); cell(|_| (), |()| group_by_key::count_by(&all, |x| x.0)) };
        },
    );

    table.add(
        "opseg-u-uredjenom",
        "broj zapisa; traženi deo ima oko 10",
        &[10, 1_000, 100_000, 1_000_000],
        ways! {
            "prolaz kroz sve", ALL, |n| {
                let all: Vec<(u64, u64)> = (0..n as u64).map(|i| (i * 3, i)).collect();
                let all = &all;
                cell(|i| (i * 7_919 % n) as u64 * 3, |from| all.iter().filter(|x| x.0 >= from && x.0 < from + 30).count())
            };
            "polovljenje", ALL, |n| {
                let all: Vec<(u64, u64)> = (0..n as u64).map(|i| (i * 3, i)).collect();
                cell(|i| (i * 7_919 % n) as u64 * 3, |from| range_in_sorted::range_of(&all, |x| x.0, from, from + 30).len())
            };
        },
    );

    // Zapisa je n, a događaja `share` puta manje, raspoređenih kroz isto vreme.
    let two_logs = |n: usize, share: usize| {
        let mut random = Random(29);
        let mut list = |len: usize| {
            let mut v: Vec<u64> = (0..len).map(|_| random.below(n * 8) as u64).collect();
            v.sort_unstable();
            v
        };
        (list((n / share).max(1)), list(n))
    };
    let every_pair = |events: &[u64], records: &[u64]| {
        events
            .iter()
            .map(|e| (0..records.len()).min_by_key(|&i| records[i].abs_diff(*e)))
            .collect::<Vec<_>>()
    };
    let halving = |events: &[u64], records: &[u64]| {
        events
            .iter()
            .map(|e| {
                let at = records.partition_point(|r| r < e);
                (at.saturating_sub(1)..(at + 1).min(records.len()))
                    .min_by_key(|&i| records[i].abs_diff(*e))
            })
            .collect::<Vec<_>>()
    };
    let step_by_step = |events: &[u64], records: &[u64]| {
        let mut at = 0;
        events
            .iter()
            .map(|e| {
                while at < records.len() && records[at] < *e {
                    at += 1;
                }
                (at.saturating_sub(1)..(at + 1).min(records.len()))
                    .min_by_key(|&i| records[i].abs_diff(*e))
            })
            .collect::<Vec<_>>()
    };
    let leaping = |events: &[u64], records: &[u64]| {
        nearest_event::nearest(events, |e| *e, records, |r| *r, u64::MAX)
    };
    table.add(
        "najblizi-dogadjaj",
        "zapisa; događaja je isto toliko, ili 1000 puta manje",
        &[1_000, 100_000, 1_000_000],
        ways! {
            "svi parovi, isto toliko", 1_000, |n| { let (e, r) = two_logs(n, 1); cell(|_| (), |()| every_pair(&e, &r)) };
            "polovljenje, isto toliko", ALL, |n| { let (e, r) = two_logs(n, 1); cell(|_| (), |()| halving(&e, &r)) };
            "korak po korak, isto toliko", ALL, |n| { let (e, r) = two_logs(n, 1); cell(|_| (), |()| step_by_step(&e, &r)) };
            "skokovi (nearest), isto toliko", ALL, |n| { let (e, r) = two_logs(n, 1); cell(|_| (), |()| leaping(&e, &r)) };
            "polovljenje, malo događaja", ALL, |n| { let (e, r) = two_logs(n, 1000); cell(|_| (), |()| halving(&e, &r)) };
            "korak po korak, malo događaja", ALL, |n| { let (e, r) = two_logs(n, 1000); cell(|_| (), |()| step_by_step(&e, &r)) };
            "skokovi (nearest), malo događaja", ALL, |n| { let (e, r) = two_logs(n, 1000); cell(|_| (), |()| leaping(&e, &r)) };
        },
    );

    let sources = |n: usize| {
        let mut random = Random(17);
        (0..16)
            .map(|_| {
                let mut s: Vec<u64> = (0..n / 16).map(|_| random.below(1 << 40) as u64).collect();
                s.sort_unstable();
                s
            })
            .collect::<Vec<_>>()
    };
    table.add(
        "spajanje-uredjenih",
        "zapisa ukupno, iz 16 izvora",
        &[160, 16_000, 1_600_000],
        ways! {
            "nadoveži pa sort", ALL, |n| { let all = sources(n); cell(|_| (), |()| merge_sorted::merge_all(&all)) };
            "hip nad tokovima", ALL, |n| { let all = sources(n); cell(|_| (), |()| merge_sorted::merge_streams(all.iter().map(|s| s.iter().copied()).collect()).fold(0, |a, x| a ^ x)) };
        },
    );

    let repeated = |n: usize| {
        let mut random = Random(23);
        (0..n)
            .map(|_| random.below(n / 2) as u64 * 7_919)
            .collect::<Vec<_>>()
    };
    table.add(
        "bez-duplikata",
        "broj zapisa, različitih oko 43 %",
        &sizes,
        ways! {
            "traži u rezultatu", 10_000, |n| {
                let all = repeated(n);
                cell(|_| (), |()| { let mut out: Vec<u64> = Vec::new(); for &x in &all { if !out.contains(&x) { out.push(x); } } out })
            };
            "sort i dedup", ALL, |n| { let all = repeated(n); cell(|_| all.clone(), |mut r| { unique::sort_unique(&mut r); r }) };
            "skup viđenih", ALL, |n| { let all = repeated(n); cell(|_| all.clone(), |mut r| { unique::keep_first(&mut r, |&x| x); r }) };
            "skup pa u niz", ALL, |n| { let all = repeated(n); cell(|_| (), |()| all.iter().copied().collect::<HashSet<u64>>().into_iter().collect::<Vec<_>>()) };
        },
    );

    let times = |n: usize| {
        let mut random = Random(29);
        let mut t = 0;
        (0..n)
            .map(|_| {
                t += random.below(20) as u64;
                t
            })
            .collect::<Vec<u64>>()
    };
    table.add(
        "najduzi-deo",
        "broj događaja; u prozoru je oko 100",
        &sizes,
        ways! {
            "ispočetka za svaki", ALL, |n| {
                let all = times(n);
                cell(|_| (), |()| (0..all.len()).map(|s| all[s..].iter().take_while(|&&t| t - all[s] < 1_000).count()).max())
            };
            "klizni prozor", ALL, |n| { let all = times(n); cell(|_| (), |()| longest_window::busiest_window(&all, 1_000)) };
            "opšti oblik, zbir", ALL, |n| {
                let mut random = Random(53);
                let all: Vec<u64> = (0..n).map(|_| random.below(20) as u64).collect();
                cell(|_| (), |()| longest_window::longest_segment(&all, 0, |s, x| *s += x, |s, x| *s -= x, |&s| s < 1_000))
            };
        },
    );

    // Isti tekst sa po jednom izmenom na svakih dvadesetak slova.
    let texts = |n: usize| {
        let a = Random(31).word(n);
        let mut random = Random(37);
        let b: String = a
            .chars()
            .map(|c| if random.below(20) == 0 { 'x' } else { c })
            .collect();
        (a, b)
    };
    table.add(
        "slican-tekst",
        "slova u svakom tekstu",
        &[10, 100, 1_000, 5_000],
        ways! {
            "jedan red tabele", ALL, |n| { let (a, b) = texts(n); cell(|_| (), |()| similar_text::edit_distance(&a, &b)) };
            "do 3 izmene", ALL, |n| { let (a, b) = texts(n); cell(|_| (), |()| similar_text::within(&a, &b, 3)) };
            "bitovi (zadatak 72)", ALL, |n| { let (a, b) = texts(n); cell(|_| (a.clone(), b.clone()), |(a, b)| leetcode_0072_edit_distance::bit_columns::min_distance(a, b)) };
        },
    );

    fn every_place(text: &[u8], wanted: &[u8]) -> usize {
        text.windows(wanted.len()).filter(|w| *w == wanted).count()
    }
    let log = |n: usize| {
        let mut random = Random(41);
        let mut text = String::new();
        while text.len() < n {
            text += &random.word(6);
            text.push(' ');
        }
        text.truncate(n);
        text
    };
    table.add(
        "tekst-u-tekstu",
        "slova u tekstu; traži se reč od 8 slova",
        &[100, 10_000, 1_000_000],
        ways! {
            "na svakom mestu", ALL, |n| { let t = log(n); cell(|_| (), |()| every_place(t.as_bytes(), b"greskaxy")) };
            "match_indices", ALL, |n| { let t = log(n); cell(|_| (), |()| find_text::positions(&t, "greskaxy").count()) };
        },
    );
    table.add(
        "tekst-u-tekstu-ponavljanja",
        "znakova =, traži se 1.000 znakova = i tačka",
        &[2_000, 20_000, 200_000],
        ways! {
            "na svakom mestu", ALL, |n| { let (t, w) = ("=".repeat(n), "=".repeat(1_000) + "."); cell(|_| (), |()| every_place(t.as_bytes(), w.as_bytes())) };
            "match_indices", ALL, |n| { let (t, w) = ("=".repeat(n), "=".repeat(1_000) + "."); cell(|_| (), |()| find_text::positions(&t, &w).count()) };
        },
    );

    let nested = |n: usize| {
        let mut random = Random(43);
        let (mut text, mut open) = (String::new(), Vec::new());
        while text.len() + open.len() < n {
            if open.is_empty() || random.below(2) == 0 {
                let (a, b) = [('(', ')'), ('[', ']'), ('{', '}')][random.below(3)];
                text.push(a);
                open.push(b);
            } else {
                text.push(open.pop().unwrap());
            }
        }
        text.extend(open.into_iter().rev());
        text
    };
    table.add(
        "ugnjezdjenost",
        "broj zagrada",
        &sizes,
        ways! {
            "briši parove", 10_000, |n| {
                let t = nested(n);
                cell(|_| t.clone(), |mut t| loop {
                    let shorter = t.replace("()", "").replace("[]", "").replace("{}", "");
                    if shorter.len() == t.len() { return t.is_empty(); }
                    t = shorter;
                })
            };
            "stek", ALL, |n| { let t = nested(n); cell(|_| (), |()| nesting::first_fault(&t).is_none()) };
        },
    );

    let path = |n: usize| format!("{}/2024-03.csv", Random(47).word(n - 12));
    table.add(
        "sablon-sa-zvezdicom",
        "slova u tekstu, šablon *e*/2024-*.csv",
        &[20, 100, 1_000],
        ways! {
            "poslednja zvezdica", ALL, |n| { let t = path(n); cell(|_| (), |()| glob::glob_match(&t, "*e*/2024-*.csv")) };
            "tabela (zadatak 44)", ALL, |n| { let t = path(n); cell(|_| (t.clone(), "*e*/2024-*.csv".to_string()), |(t, p)| leetcode_0044_wildcard_matching::dp_row::is_match(t, p)) };
        },
    );
    table.add(
        "sablon-sa-zvezdicom-najgore",
        "slova a u tekstu, šablon * pa n/2 slova a pa b",
        &[20, 100, 1_000],
        ways! {
            "poslednja zvezdica", ALL, |n| { let (t, p) = ("a".repeat(n), format!("*{}b", "a".repeat(n / 2))); cell(|_| (), |()| glob::glob_match(&t, &p)) };
            "komadi (zadatak 44)", ALL, |n| { let (t, p) = ("a".repeat(n), format!("*{}b", "a".repeat(n / 2))); cell(|_| (t.clone(), p.clone()), |(t, p)| leetcode_0044_wildcard_matching::star_pieces::is_match(t, p)) };
        },
    );

    table.add(
        "sve-kombinacije",
        "stavki; bira se po 3",
        &[10, 50, 200],
        ways! {
            "sve u niz (zadatak 77)", ALL, |n| cell(|_| (), |()| leetcode_0077_combinations::next_combination::combine(n as i32, 3));
            "jedna po jedna", ALL, |n| {
                let items: Vec<u64> = (1..=n as u64).collect();
                cell(|_| (), |()| { let mut sum = 0; combinations::each_combination(&items, 3, |c| { sum += c[0] ^ c[1] ^ c[2]; true }); sum })
            };
        },
    );

    let nested_tree = |n: usize| tree(n, 10);
    table.add(
        "stablo",
        "čvorova, do 10 dece po čvoru",
        &sizes,
        ways! {
            "rekurzija", ALL, |n| { let t = nested_tree(n); cell(|_| (), |()| sum_recursive(&t)) };
            "walk", ALL, |n| { let t = nested_tree(n); cell(|_| (), |()| tree_walk::walk(&t, |t| &t.1).map(|(d, t)| t.0 ^ d as u64).fold(0, u64::wrapping_add)) };
            "levels", ALL, |n| { let t = nested_tree(n); cell(|_| (), |()| tree_walk::levels(&t, |t| &t.1).flatten().map(|t| t.0).fold(0, u64::wrapping_add)) };
            "first_difference, ista", ALL, |n| { let (a, b) = (nested_tree(n), nested_tree(n)); cell(|_| (), |()| tree_walk::first_difference(&a, &b, |t| &t.1, |a, b| a.0 == b.0)) };
        },
    );
    // Roditelj je slučajan raniji red, a redovi stižu izmešani.
    let rows = |n: usize| {
        let mut random = Random(61);
        let parents: Vec<Option<u64>> = (0..n)
            .map(|i| (i > 0).then(|| random.below(i.max(1)) as u64 * 7_919))
            .collect();
        shuffled(n, 67)
            .into_iter()
            .map(|(id, i)| (id, parents[i as usize]))
            .collect::<Vec<_>>()
    };
    table.add(
        "stablo-iz-redova",
        "redova (id, roditelj); zbir ispod svakog reda",
        &sizes,
        ways! {
            "za svaki red traži decu", 1_000, |n| { let r = rows(n); cell(|_| (), |()| sum_by_scan(&r)) };
            "mapa dece i rekurzija", ALL, |n| { let r = rows(n); cell(|_| (), |()| sum_by_map(&r)) };
            "arrange i sum_up", ALL, |n| {
                let r = rows(n);
                cell(|_| (), |()| {
                    let places = tree_walk::arrange(&r, |r| r.0, |r| r.1).unwrap();
                    let mut sums = vec![1u64; r.len()];
                    tree_walk::sum_up(&places, &mut sums);
                    sums
                })
            };
        },
    );

    // Cene 1–9, strana mreže je koren iz broja polja.
    let grid = |side: usize| {
        let mut random = Random(71);
        (0..side)
            .map(|_| (0..side).map(|_| 1 + random.below(9) as i32).collect())
            .collect::<Vec<Vec<i32>>>()
    };
    table.add(
        "najjeftiniji-put",
        "polja u kvadratnoj mreži",
        &[100, 10_000, 1_000_000],
        ways! {
            "samo cena, jedan red (zadatak 64)", ALL, |n| { let g = grid(n.isqrt()); cell(|_| g.clone(), leetcode_0064_minimum_path_sum::one_row::min_path_sum) };
            "forward, sa putem", ALL, |n| { let (g, side) = (grid(n.isqrt()), n.isqrt()); cell(|_| (), |()| cheapest_path::forward(side, side, |r, c| Some(g[r][c]))) };
            "any_direction, četiri smera", ALL, |n| { let (g, side) = (grid(n.isqrt()), n.isqrt()); cell(|_| (), |()| cheapest_path::any_direction(side, side, (0, 0), (side - 1, side - 1), |r, c| Some(g[r][c] as u64))) };
        },
    );
    let stages = |n: usize| {
        let mut random = Random(73);
        (0..n)
            .map(|_| (0..10).map(|_| random.below(100) as i64).collect())
            .collect::<Vec<Vec<i64>>>()
    };
    table.add(
        "najjeftiniji-put-koraci",
        "koraka, po 10 mogućnosti; promena izbora košta 20",
        &[5, 100, 10_000],
        ways! {
            "svi nizovi izbora", 5, |n| { let c = stages(n); cell(|_| (), |()| try_all(&c, 0)) };
            "through_stages", ALL, |n| { let c = stages(n); cell(|_| (), |()| cheapest_path::through_stages(&c, |_, at| (0..10).map(move |before| (before, if before == at { 0 } else { 20 })))) };
        },
    );

    // Šetnja: svaki dan cena malo gore ili dole, kao prava serija.
    let walk = |n: usize| {
        let mut random = Random(97);
        let mut value = 1_000_000_i64;
        (0..n)
            .map(|_| {
                value += random.below(201) as i64 - 100;
                value
            })
            .collect::<Vec<i64>>()
    };
    table.add(
        "najveci-rast",
        "vrednosti u seriji (nasumična šetnja)",
        &sizes,
        ways! {
            "svaki par", 1_000, |n| {
                let v = walk(n);
                cell(|_| (), |()| (0..v.len()).flat_map(|f| (f + 1..v.len()).map(move |t| (f, t))).map(|(f, t)| v[t] - v[f]).max())
            };
            "biggest_rise, sa indeksima", ALL, |n| { let v = walk(n); cell(|_| (), |()| biggest_rise::biggest_rise(&v)) };
            "biggest_rise_amount", ALL, |n| { let v = walk(n); cell(|_| (), |()| biggest_rise::biggest_rise_amount(&v)) };
            "max_drawdown", ALL, |n| { let v = walk(n); cell(|_| (), |()| biggest_rise::max_drawdown(&v)) };
        },
    );

    // Vrednosti iz opsega 2n, pa nizova bez rupe ima, ali nisu dugački.
    let scattered = |n: usize| {
        let mut random = Random(101);
        (0..n)
            .map(|_| random.below(2 * n) as i64)
            .collect::<Vec<i64>>()
    };
    table.add(
        "najduzi-niz-vrednosti",
        "neuređenih vrednosti, iz opsega dvaput većeg",
        &sizes,
        ways! {
            "longest_run_of_values, uredi pa prolaz", ALL, |n| { let v = scattered(n); cell(|_| v.clone(), |mut v| longest_window::longest_run_of_values(&mut v)) };
            "HashSet, brojanje od početka niza", ALL, |n| {
                let v = scattered(n);
                cell(|_| (), |()| {
                    let set: HashSet<i64> = v.iter().copied().collect();
                    set.iter().filter(|&&x| !set.contains(&(x - 1))).map(|&x| (x..).take_while(|y| set.contains(y)).count()).max()
                })
            };
            "longest_streak, uslov po zapisu", ALL, |n| { let v = scattered(n); cell(|_| (), |()| longest_window::longest_streak(&v, |&x| x % 7 != 0)) };
        },
    );

    // Mreža side × side, oko 60 % polja otvoreno.
    let board = |n: usize| {
        let mut random = Random(103);
        let side = n.isqrt().max(1);
        (
            (0..side * side)
                .map(|_| random.below(10) < 6)
                .collect::<Vec<bool>>(),
            side,
        )
    };
    let around = |at: usize, side: usize| {
        let (r, c) = (at / side, at % side);
        [
            (r > 0).then(|| at - side),
            (r + 1 < side).then(|| at + side),
            (c > 0).then(|| at - 1),
            (c + 1 < side).then(|| at + 1),
        ]
    };
    table.add(
        "povezane-oblasti",
        "polja u kvadratnoj mreži, 60 % otvoreno",
        &sizes,
        ways! {
            "touching_edge, sopstveni stek", ALL, |n| { let (g, side) = board(n); cell(|_| (), |()| connected_areas::touching_edge(&g, side, |&c| c)) };
            "isto, red VecDeque", ALL, |n| {
                let (g, side) = board(n);
                cell(|_| (), |()| {
                    let mut seen = vec![false; g.len()];
                    let mut queue: std::collections::VecDeque<usize> = connected_areas::edge_cells(g.len(), side).filter(|&i| g[i]).collect();
                    for &i in &queue { seen[i] = true; }
                    while let Some(at) = queue.pop_front() {
                        for next in around(at, side).into_iter().flatten() {
                            if g[next] && !seen[next] { seen[next] = true; queue.push_back(next); }
                        }
                    }
                    seen
                })
            };
            "DisjointSets, spoji sve pa pitaj", ALL, |n| {
                let (g, side) = board(n);
                cell(|_| (), |()| {
                    // Dodatni čvor `len` je spoljni svet, spojen sa ivicom.
                    let mut sets = connected_areas::DisjointSets::new(g.len() + 1);
                    for at in (0..g.len()).filter(|&i| g[i]) {
                        if around(at, side).iter().any(Option::is_none) { sets.union(at, g.len()); }
                        for next in around(at, side).into_iter().flatten().filter(|&j| j > at && g[j]) { sets.union(at, next); }
                    }
                    (0..g.len()).map(|i| g[i] && sets.find(i) == sets.find(g.len())).collect::<Vec<bool>>()
                })
            };
            "label_areas, sve oblasti", ALL, |n| { let (g, side) = board(n); cell(|_| (), |()| connected_areas::label_areas(&g, side, |&c| c)) };
        },
    );

    // Reči od 6 slova iz azbuke od 8; sused se razlikuje u jednom slovu.
    let dictionary = |n: usize| {
        let mut random = Random(107);
        let words: Vec<[u8; 6]> = (0..n)
            .map(|_| std::array::from_fn(|_| b'a' + random.below(8) as u8))
            .collect();
        let set: HashSet<[u8; 6]> = words.iter().copied().collect();
        (words, set)
    };
    let variants = |set: &HashSet<[u8; 6]>, w: &[u8; 6]| {
        let mut out = Vec::new();
        for i in 0..6 {
            for letter in b'a'..b'a' + 8 {
                let mut v = *w;
                v[i] = letter;
                if letter != w[i] && set.contains(&v) {
                    out.push(v);
                }
            }
        }
        out
    };
    table.add(
        "najmanje-koraka",
        "reči od 6 slova (azbuka od 8), sused = jedno slovo drugačije",
        &sizes,
        ways! {
            "poređenje sa svima", 1_000, |n| {
                let (w, _) = dictionary(n);
                let differ = |a: &[u8; 6], b: &[u8; 6]| a.iter().zip(b).filter(|(x, y)| x != y).count() == 1;
                cell(|_| (), |()| fewest_steps::shortest_path(w[0], &w[n - 1], |x| w.iter().copied().filter(|y| differ(x, y)).collect::<Vec<_>>()).map(|p| p.len()))
            };
            "shortest_path", ALL, |n| { let (w, s) = dictionary(n); cell(|_| (), |()| fewest_steps::shortest_path(w[0], &w[n - 1], |x| variants(&s, x)).map(|p| p.len())) };
            "shortest_path_both_ways", ALL, |n| { let (w, s) = dictionary(n); cell(|_| (), |()| fewest_steps::shortest_path_both_ways(w[0], w[n - 1], |x| variants(&s, x)).map(|p| p.len())) };
            "all_shortest_paths", ALL, |n| { let (w, s) = dictionary(n); cell(|_| (), |()| fewest_steps::all_shortest_paths(w[0], &w[n - 1], |x| variants(&s, x)).len()) };
            "distance_to_nearest, deset izvora", ALL, |n| { let (w, s) = dictionary(n); cell(|_| (), |()| fewest_steps::distance_to_nearest(w[..10].iter().copied(), |x| variants(&s, x)).len()) };
            "posebna pretraga od svakog od deset", ALL, |n| { let (w, s) = dictionary(n); cell(|_| (), |()| w[..10].iter().map(|&one| fewest_steps::distance_to_nearest([one], |x| variants(&s, x)).len()).sum::<usize>()) };
        },
    );

    // Promene stanja oko nule, malo naviše u zbiru.
    let flows = |n: usize| {
        let mut random = Random(109);
        (0..n)
            .map(|_| random.below(201) as i64 - 99)
            .collect::<Vec<i64>>()
    };
    table.add(
        "najnize-stanje",
        "promena stanja (ciklus od n mesta)",
        &sizes,
        ways! {
            "svako mesto kao početak", 1_000, |n| {
                let c = flows(n);
                cell(|_| (), |()| (0..n).find(|&s| { let mut b = 0; (0..n).all(|k| { b += c[(s + k) % n]; b >= 0 }) }))
            };
            "niz zbirova pa najmanji", ALL, |n| {
                let c = flows(n);
                cell(|_| (), |()| {
                    let sums: Vec<i64> = c.iter().scan(0, |b, x| { *b += x; Some(*b) }).collect();
                    sums.iter().enumerate().min_by_key(|p| p.1).map(|(i, _)| (i + 1) % n)
                })
            };
            "pohlepno, iznova posle pada", ALL, |n| {
                let c = flows(n);
                cell(|_| (), |()| {
                    let (mut start, mut b, mut total) = (0, 0_i64, 0_i64);
                    for (i, &x) in c.iter().enumerate() {
                        b += x;
                        total += x;
                        if b < 0 { start = i + 1; b = 0; }
                    }
                    (total >= 0).then_some(start % n)
                })
            };
            "cycle_start, najniža tačka", ALL, |n| { let c = flows(n); cell(|_| (), |()| lowest_balance::cycle_start(&c)) };
        },
    );

    #[derive(Clone)]
    struct Record {
        id: u64,
        parent: Option<u64>,
        links: [u64; 2],
    }
    // Ključevi su retki (id iz baze), a veze vode na nasumične zapise.
    let records = |n: usize| {
        let mut random = Random(113);
        let id = |i: usize| i as u64 * 7_919 + 13;
        (0..n)
            .map(|i| Record {
                id: id(i),
                parent: (i > 0).then(|| id(random.below(i))),
                links: [id(random.below(n)), id(random.below(n))],
            })
            .collect::<Vec<Record>>()
    };
    let relink = |r: &mut Record, new: &dyn Fn(u64) -> u64| {
        r.id = new(r.id);
        r.parent = r.parent.map(new);
        r.links = r.links.map(new);
    };
    table.add(
        "kopija-sa-vezama",
        "zapisa, svaki sa roditeljem i dve veze",
        &sizes,
        ways! {
            "duplicate, mapa stari → novi", ALL, |n| {
                let r = records(n);
                cell(|_| (), |()| { let mut next = 1 << 40; copy_with_links::duplicate(&r, |x| x.id, |_| { next += 1; next }, relink) })
            };
            "uređeni ključevi i binarna pretraga", ALL, |n| {
                let r = records(n);
                cell(|_| (), |()| {
                    let mut old: Vec<(u64, u64)> = r.iter().enumerate().map(|(i, x)| (x.id, (1 << 40) + 1 + i as u64)).collect();
                    old.sort_unstable();
                    let new = |k: u64| old.binary_search_by_key(&k, |p| p.0).map_or(k, |i| old[i].1);
                    r.iter().map(|x| { let mut c = x.clone(); relink(&mut c, &new); c }).collect::<Vec<_>>()
                })
            };
            "duplicate_indexed, veze kao indeksi", ALL, |n| {
                let r: Vec<(Option<usize>, [usize; 2])> = records(n).iter().map(|x| (x.parent.map(|p| ((p - 13) / 7_919) as usize), x.links.map(|l| ((l - 13) / 7_919) as usize))).collect();
                cell(|_| r.clone(), |mut r| { copy_with_links::duplicate_indexed(&mut r, |x, s| { x.0 = x.0.map(|p| p + s); x.1 = x.1.map(|l| l + s); }); r })
            };
        },
    );

    // Tekst od nasumičnih reči rečnika (1.000 reči od 3 do 8 slova, azbuka
    // od 6 slova, pa ima i lažnih početaka), spojen bez razmaka.
    // Ostaje do kraja programa, pa ga zatvaranja u tabeli smeju da pozajme.
    let lexicon: &'static Vec<String> = Box::leak(Box::new({
        let mut random = Random(127);
        (0..1_000)
            .map(|_| {
                let len = 3 + random.below(6);
                (0..len)
                    .map(|_| (b'a' + random.below(6) as u8) as char)
                    .collect()
            })
            .collect()
    }));
    let joined = |n: usize| {
        let mut random = Random(131);
        let mut text = String::new();
        while text.len() < n {
            text.push_str(&lexicon[random.below(lexicon.len())]);
        }
        text
    };
    let lexicon_set = || {
        lexicon
            .iter()
            .map(String::as_str)
            .collect::<HashSet<&str>>()
    };
    table.add(
        "rastavljanje-na-reci",
        "slova teksta, rečnik od 1.000 reči",
        &[10, 100, 1_000],
        ways! {
            "da ili ne, DP nad prefiksima", ALL, |n| {
                let (t, w) = (joined(n), lexicon_set());
                cell(|_| (), |()| {
                    let b = t.as_bytes();
                    let mut ok = vec![false; b.len() + 1];
                    ok[0] = true;
                    for e in 1..=b.len() {
                        ok[e] = (e.saturating_sub(8)..e).any(|s| ok[s] && w.contains(&t[s..e]));
                    }
                    ok[b.len()]
                })
            };
            "split_words, najmanje reči", ALL, |n| { let (t, w) = (joined(n), lexicon_set()); cell(|_| (), |()| word_split::split_words(&t, &w, 8).map(|v| v.len())) };
            "split_best, cena po reči", ALL, |n| {
                let (t, w) = (joined(n), lexicon_set());
                cell(|_| (), |()| word_split::split_best(&t, 8, |x| w.contains(x).then(|| 10 - x.len() as u64)).map(|v| v.len()))
            };
            "all_splits, najviše 100", ALL, |n| { let (t, w) = (joined(n), lexicon_set()); cell(|_| (), |()| word_split::all_splits(&t, &w, 8, 100).len()) };
        },
    );

    // Lanac 0 → 1 → … → n−1, a poslednji vodi nazad na sredinu.
    let looped = |n: usize| {
        (0..n)
            .map(|i| Some(if i + 1 < n { i + 1 } else { n / 2 }))
            .collect::<Vec<Option<usize>>>()
    };
    table.add(
        "krug-u-lancu",
        "zapisa u lancu; druga polovina je krug",
        &sizes,
        ways! {
            "cycle_members, skup viđenih", ALL, |n| { let c = looped(n); cell(|_| (), |()| cycle_in_chain::cycle_members(0, |&i| c[i]).map(|m| m.len())) };
            "cycle_floyd", ALL, |n| { let c = looped(n); cell(|_| (), |()| cycle_in_chain::cycle_floyd(0, |&i| c[i])) };
            "cycle_brent", ALL, |n| { let c = looped(n); cell(|_| (), |()| cycle_in_chain::cycle_brent(0, |&i| c[i])) };
            "follow_limited, granica 2n", ALL, |n| { let c = looped(n); cell(|_| (), |()| cycle_in_chain::follow_limited(0, |&i| c[i], 2 * n).is_err()) };
        },
    );

    // Posao je (broj, koga čeka). Brojevi su izmešani, da red u ulazu ništa ne
    // odaje. Za manje n ima više grafova, da procesor ne nauči jedan napamet.
    let graphs = |n: usize, shape: &str| -> Vec<Vec<(usize, Vec<usize>)>> {
        (0..if n > 1_000 { 1 } else { 16 })
            .map(|seed| {
                let mut random = Random(61 + seed);
                let mut names: Vec<usize> = (0..n).collect();
                for i in (1..n).rev() {
                    names.swap(i, random.below(i + 1));
                }
                let mut jobs: Vec<(usize, Vec<usize>)> = (0..n)
                    .map(|i| {
                        let count = if shape == "chain" { 1 } else { 3 };
                        let pick =
                            |r: &mut Random| if shape == "chain" { i - 1 } else { r.below(i) };
                        let needs = (0..if i == 0 { 0 } else { count })
                            .map(|_| names[pick(&mut random)])
                            .collect();
                        (names[i], needs)
                    })
                    .collect();
                if shape == "cycle" {
                    // Tri posla iz sredine čekaju jedan drugog.
                    let mid = n / 2;
                    for k in 0..3 {
                        jobs[mid + k].1.push(names[mid + (k + 1) % 3]);
                    }
                }
                for i in (1..n).rev() {
                    jobs.swap(i, random.below(i + 1));
                }
                jobs
            })
            .collect()
    };
    table.add(
        "redosled-zavisnosti",
        "broj poslova; u nasumičnom svaki čeka do tri druga, u lancu tačno jednog",
        &sizes,
        ways! {
            "run_order, nasumično", ALL, |n| { let g = graphs(n, "random"); cell(|i| i % g.len(), |i| dependency_order::run_order(&g[i], |j| j.0, |j| j.1.iter().copied()).map(|o| o.len())) };
            "run_order_near_input, nasumično", ALL, |n| { let g = graphs(n, "random"); cell(|i| i % g.len(), |i| dependency_order::run_order_near_input(&g[i], |j| j.0, |j| j.1.iter().copied()).map(|o| o.len())) };
            "parallel_groups, nasumično", ALL, |n| { let g = graphs(n, "random"); cell(|i| i % g.len(), |i| dependency_order::parallel_groups(&g[i], |j| j.0, |j| j.1.iter().copied()).map(|o| o.len())) };
            "repeated_passes, nasumično", 1_000, |n| { let g = graphs(n, "random"); cell(|i| i % g.len(), |i| dependency_order::repeated_passes(&g[i], |j| j.0, |j| j.1.iter().copied()).map(|o| o.len())) };
            "run_order, krug", ALL, |n| { let g = graphs(n, "cycle"); cell(|i| i % g.len(), |i| dependency_order::run_order(&g[i], |j| j.0, |j| j.1.iter().copied()).map(|o| o.len())) };
            "run_order, lanac", ALL, |n| { let g = graphs(n, "chain"); cell(|i| i % g.len(), |i| dependency_order::run_order(&g[i], |j| j.0, |j| j.1.iter().copied()).map(|o| o.len())) };
            "repeated_passes, lanac", 1_000, |n| { let g = graphs(n, "chain"); cell(|i| i % g.len(), |i| dependency_order::repeated_passes(&g[i], |j| j.0, |j| j.1.iter().copied()).map(|o| o.len())) };
        },
    );

    // Imena od slogova, kakva su i prava: dele početke, i imaju naša slova.
    let names = |n: usize, seed: u64| {
        let mut random = Random(seed);
        (0..n)
            .map(|_| {
                (0..2 + random.below(5))
                    .flat_map(|_| {
                        let consonants = [
                            "b", "č", "d", "g", "k", "l", "m", "n", "p", "r", "s", "š", "t", "v",
                            "ž",
                        ];
                        [
                            consonants[random.below(15)],
                            ["a", "e", "i", "o", "u"][random.below(5)],
                        ]
                    })
                    .collect::<String>()
            })
            .collect::<Vec<String>>()
    };
    // Početci postojećih imena, od 2 do 6 znakova; svaki poziv dobija druge.
    let typed = |keys: &[String], seed: usize| {
        let mut random = Random(0x9E37_79B9 ^ (seed as u64 + 1));
        (0..1_000)
            .map(|_| {
                let key = &keys[random.below(keys.len())];
                key.chars().take(2 + random.below(5)).collect()
            })
            .collect::<Vec<String>>()
    };
    let pairs = |keys: &[String]| keys.iter().cloned().zip(0usize..).collect::<Vec<_>>();
    let trie_of = |keys: &[String]| {
        let mut trie = prefix_search::PrefixTrie::new();
        for (key, i) in keys.iter().zip(0usize..) {
            trie.insert(key, i);
        }
        trie
    };
    table.add(
        "pretraga-po-prefiksu",
        "broj ključeva; „upiti“ je 1.000 upita, svaki uzme prvih 10 pogodaka; „dodavanje“ je 1.000 novih ključeva u postojeće; „obrnuto“ je 1.000 puta najduži ključ kojim tekst počinje",
        &sizes,
        ways! {
            "prolaz kroz spisak, upiti", 1_000, |n| {
                let keys = names(n, 43);
                cell(|i| typed(&keys, i), |asks| { let sum: usize = asks.iter().map(|p| keys.iter().zip(0usize..).filter(|(k, _)| k.starts_with(p.as_str())).take(10).map(|(_, i)| i).sum::<usize>()).sum(); (sum, asks) })
            };
            "PrefixIndex, upiti", ALL, |n| {
                let keys = names(n, 43);
                let index = prefix_search::PrefixIndex::new(pairs(&keys));
                cell(|i| typed(&keys, i), |asks| { let sum: usize = asks.iter().map(|p| index.matches(p).iter().take(10).map(|e| e.1).sum::<usize>()).sum(); (sum, asks) })
            };
            "with_prefix nad BTreeMap, upiti", ALL, |n| {
                let keys = names(n, 43);
                let map: BTreeMap<String, usize> = pairs(&keys).into_iter().collect();
                cell(|i| typed(&keys, i), |asks| { let sum: usize = asks.iter().map(|p| prefix_search::with_prefix(&map, p).take(10).map(|e| e.1).sum::<usize>()).sum(); (sum, asks) })
            };
            "PrefixTrie, upiti", ALL, |n| {
                let keys = names(n, 43);
                let trie = trie_of(&keys);
                cell(|i| typed(&keys, i), |asks| { let sum: usize = asks.iter().map(|p| trie.matches(p, 10).into_iter().sum::<usize>()).sum(); (sum, asks) })
            };
            "PrefixIndex, pravljenje", ALL, |n| { let keys = names(n, 43); cell(|_| (), |()| prefix_search::PrefixIndex::new(keys.iter().cloned().zip(0usize..))) };
            "BTreeMap, pravljenje", ALL, |n| { let keys = names(n, 43); cell(|_| (), |()| keys.iter().cloned().zip(0usize..).collect::<BTreeMap<_, _>>()) };
            "PrefixTrie, pravljenje", ALL, |n| { let keys = names(n, 43); cell(|_| (), |()| trie_of(&keys)) };
            "BTreeMap, dodavanje", ALL, |n| {
                let map: BTreeMap<String, usize> = pairs(&names(n, 43)).into_iter().collect();
                cell(|i| (map.clone(), names(1_000, 47 + i as u64)), |(mut m, new)| { for k in new { m.insert(k, 1); } m })
            };
            "PrefixTrie, obrnuto", ALL, |n| {
                let keys = names(n, 43);
                let trie = trie_of(&keys);
                cell(|i| names(1_000, 47 + i as u64), |texts| { let sum: usize = texts.iter().filter_map(|t| trie.longest_prefix_of(t)).map(|e| *e.1).sum(); (sum, texts) })
            };
            "HashMap po svim početcima, obrnuto", ALL, |n| {
                let keys = names(n, 43);
                let map: HashMap<&str, usize> = keys.iter().map(String::as_str).zip(0usize..).collect();
                cell(|i| names(1_000, 47 + i as u64), |texts| { let sum: usize = texts.iter().filter_map(|t| (0..=t.len()).rev().filter(|&e| t.is_char_boundary(e)).find_map(|e| map.get(&t[..e]))).sum(); (sum, texts) })
            };
        },
    );

    // Kapacitet n, ključevi iz 2n, pa je pogodaka oko pola. 1 od 3 je put.
    let cache_ops = |n: usize| {
        let mut random = Random(137);
        (0..10_000)
            .map(|_| (random.below(3) == 0, random.below(2 * n) as u64))
            .collect::<Vec<(bool, u64)>>()
    };
    table.add(
        "lru-kes",
        "kapacitet keša; 10.000 naredbi po pozivu",
        &[10, 1_000, 100_000],
        ways! {
            "SmallLru, jedan niz", 1_000, |n| {
                let ops = cache_ops(n);
                cell(|_| (), |()| { let mut c = bounded_cache::SmallLru::new(n); ops.iter().filter(|&&(put, k)| if put { c.put(k, k).is_some() } else { c.get(&k).is_some() }).count() })
            };
            "LruCache, mapa i lista u nizu", ALL, |n| {
                let ops = cache_ops(n);
                cell(|_| (), |()| { let mut c = bounded_cache::LruCache::new(n); ops.iter().filter(|&&(put, k)| if put { c.put(k, k).is_some() } else { c.get(&k).is_some() }).count() })
            };
        },
    );

    // Izvor daje komade od 4 do 4.096 bajtova; čita se po 100 bajtova.
    let stream = |n: usize| -> (Vec<u8>, usize) { ((0..n).map(|i| (i % 251) as u8).collect(), 0) };
    let reader_of = |data: &'static [u8], size: usize| {
        let mut at = 0;
        chunked_read::ChunkReader::new(move || {
            (at < data.len()).then(|| {
                let end = (at + size).min(data.len());
                let c = data[at..end].to_vec();
                at = end;
                c
            })
        })
    };
    table.add(
        "citanje-u-delovima",
        "bajtova u izvoru; čita se po 100 bajtova",
        &[1_000, 100_000, 1_000_000],
        ways! {
            "read_n nad komadima od 4", ALL, |n| {
                let data: &'static [u8] = Box::leak(stream(n).0.into_boxed_slice());
                cell(|_| reader_of(data, 4), |mut r| { let mut total = 0; while let Ok(b) = chunked_read::read_n(&mut r, 100) { total += b.len(); } total })
            };
            "BufReader oko komada od 4", ALL, |n| {
                let data: &'static [u8] = Box::leak(stream(n).0.into_boxed_slice());
                cell(|_| std::io::BufReader::new(reader_of(data, 4)), |mut r| { let mut total = 0; while let Ok(b) = chunked_read::read_n(&mut r, 100) { total += b.len(); } total })
            };
            "read_n nad komadima od 4.096", ALL, |n| {
                let data: &'static [u8] = Box::leak(stream(n).0.into_boxed_slice());
                cell(|_| reader_of(data, 4_096), |mut r| { let mut total = 0; while let Ok(b) = chunked_read::read_n(&mut r, 100) { total += b.len(); } total })
            };
            "read_to_end, pa isečci", ALL, |n| {
                let data: &'static [u8] = Box::leak(stream(n).0.into_boxed_slice());
                cell(|_| reader_of(data, 4_096), |mut r| { let mut all = Vec::new(); std::io::Read::read_to_end(&mut r, &mut all).unwrap(); all.chunks_exact(100).count() * 100 })
            };
        },
    );

    // n verzija oblika "1.12.03", tri ili četiri dela; svaki poziv dobija
    // drugačiji spisak, da se redosled poređenja ne nauči napamet.
    let versions = |n: usize, seed: usize| {
        let mut random = Random(0x9E37_79B9 ^ (seed as u64 + 1));
        (0..n)
            .map(|_| {
                let parts = 3 + random.below(2);
                (0..parts)
                    .map(|_| format!("{:0w$}", random.below(20), w = random.below(3)))
                    .collect::<Vec<_>>()
                    .join(".")
            })
            .collect::<Vec<String>>()
    };
    table.add(
        "poredjenje-verzija",
        "verzija u spisku koji se uređuje",
        &sizes,
        ways! {
            "sort_by(compare_versions)", ALL, |n| {
                cell(|i| versions(n, i), |mut v| { v.sort_by(|a, b| compare_versions::compare_versions(a, b)); v.len() })
            };
            "sort_versions, ključ jednom", ALL, |n| {
                cell(|i| versions(n, i), |mut v| { compare_versions::sort_versions(&mut v); v.len() })
            };
            "sort_by_key, ključ pri svakom poređenju", ALL, |n| {
                cell(|i| versions(n, i), |mut v| {
                    // sort_by_key pravi ključ pri svakom poređenju, ne jednom po verziji
                    v.sort_by_key(|a| compare_versions::version_key(a));
                    v.len()
                })
            };
        },
    );

    // Zapisi (id, vrednost), svaki poziv drugi. `rising` je najgore za gomilu:
    // svaki sledeći zapis izbaci najslabijeg.
    let scored = |n: usize, i: usize, rising: bool| {
        let mut random = Random(79 + i as u64 * 1_000_003);
        (0..n)
            .map(|at| {
                let value = random.below(1_000_000);
                (at as u64, if rising { at * 10 + value % 10 } else { value })
            })
            .collect::<Vec<(u64, usize)>>()
    };
    table.add(
        "najveci-k",
        "zapisa od 16 bajtova; vrednosti su izmešane osim gde piše da rastu",
        &sizes,
        ways! {
            "top_k, k = 10", ALL, |n| cell(|i| scored(n, i, false), |v| top_k::top_k(v, 10, |x| x.1));
            "top_k_in_place, k = 10", ALL, |n| cell(|i| scored(n, i, false), |mut v| { top_k::top_k_in_place(&mut v, 10, |x| x.1); v });
            "uredi sve", ALL, |n| cell(|i| scored(n, i, false), |v| top_k::sort_all(v, 10, |x| x.1));
            "top_k, k = 10, rastu", ALL, |n| cell(|i| scored(n, i, true), |v| top_k::top_k(v, 10, |x| x.1));
            "top_k, k je n/2", ALL, |n| cell(|i| scored(n, i, false), |v| top_k::top_k(v, n / 2, |x| x.1));
            "top_k_in_place, k je n/2", ALL, |n| cell(|i| scored(n, i, false), |mut v| { top_k::top_k_in_place(&mut v, n / 2, |x| x.1); v });
            "percentile, p95", ALL, |n| cell(|i| scored(n, i, false), |mut v| { black_box(top_k::percentile(&mut v, 950, |x| x.1)); v });
        },
    );

    // Zapisi (grupa, vrednost). Malo grupa je 10, a mnogo je n/10.
    let ranked = |n: usize, groups: usize| {
        let mut random = Random(89);
        (0..n)
            .map(|_| (random.below(groups) as u64 * 31, random.below(1_000_000)))
            .collect::<Vec<_>>()
    };
    // Isti posao sa mapom svih zapisa, pa uređivanjem svake grupe.
    let whole_groups = |r: Vec<(u64, usize)>| {
        let mut all = group_by_key::group_by_map(r, |x| x.0);
        for group in all.values_mut() {
            group.sort_unstable_by_key(|x| std::cmp::Reverse(x.1));
            group.truncate(3);
        }
        all
    };
    table.add(
        "prvih-k-po-grupi",
        "broj zapisa; k je 3 osim u prvoj koloni, malo grupa je 10, mnogo je n/10",
        &sizes,
        ways! {
            "k = 1: mapa, mnogo grupa", ALL, |n| { let v = ranked(n, n.div_ceil(10)); cell(|_| v.clone(), |v| top_per_group::best_per_group(v, |x| x.0, |x| x.1)) };
            "gomila po grupi, malo grupa", ALL, |n| { let v = ranked(n, 10); cell(|_| v.clone(), |v| top_per_group::top_per_group(v, 3, |x| x.0, |x| x.1)) };
            "uredi u mestu, malo grupa", ALL, |n| { let v = ranked(n, 10); cell(|_| v.clone(), |mut v| top_per_group::top_in_place(&mut v, 3, |x| x.0, |x| x.1).map(<[_]>::len).sum::<usize>()) };
            "cele grupe, malo grupa", ALL, |n| { let v = ranked(n, 10); cell(|_| v.clone(), whole_groups) };
            "gomila po grupi, mnogo grupa", ALL, |n| { let v = ranked(n, n.div_ceil(10)); cell(|_| v.clone(), |v| top_per_group::top_per_group(v, 3, |x| x.0, |x| x.1)) };
            "uredi u mestu, mnogo grupa", ALL, |n| { let v = ranked(n, n.div_ceil(10)); cell(|_| v.clone(), |mut v| top_per_group::top_in_place(&mut v, 3, |x| x.0, |x| x.1).map(<[_]>::len).sum::<usize>()) };
            "cele grupe, mnogo grupa", ALL, |n| { let v = ranked(n, n.div_ceil(10)); cell(|_| v.clone(), whole_groups) };
        },
    );

    // Zapisi (početak, kraj, vrednost), svaki poziv drugi. Malo preklapanja:
    // odjednom ih traje oko pet. Mnogo: oko četvrtine.
    let lasting = |n: usize, i: usize, long: bool| {
        let mut random = Random(83 + i as u64 * 1_000_003);
        (0..n)
            .map(|_| {
                let start = random.below(n * 10) as i64;
                let most = if long { n * 5 } else { 100 };
                let end = start + 1 + random.below(most) as i64;
                (start, end, random.below(1_000) as i64)
            })
            .collect::<Vec<(i64, i64, i64)>>()
    };
    table.add(
        "najvece-istovremeno",
        "zapisa (početak, kraj, vrednost); malo: traje ih oko pet odjednom, mnogo: oko četvrtine",
        &sizes,
        ways! {
            "busiest, malo", ALL, |n| cell(|i| lasting(n, i, false), |v| overlap_peak::busiest(&v, |x| (x.0, x.1)));
            "busiest, mnogo", ALL, |n| cell(|i| lasting(n, i, true), |v| overlap_peak::busiest(&v, |x| (x.0, x.1)));
            "sum_over_time, malo", ALL, |n| cell(|i| lasting(n, i, false), |v| overlap_peak::sum_over_time(&v, |x| (x.0, x.1), |x| x.2));
            "highest_over_time, malo", ALL, |n| cell(|i| lasting(n, i, false), |v| overlap_peak::highest_over_time(&v, |x| (x.0, x.1), |x| x.2));
            "highest_over_time, mnogo", ALL, |n| cell(|i| lasting(n, i, true), |v| overlap_peak::highest_over_time(&v, |x| (x.0, x.1), |x| x.2));
            "assign, malo", ALL, |n| cell(|i| lasting(n, i, false), |v| overlap_peak::assign(&v, |x| (x.0, x.1)));
            "assign, mnogo", ALL, |n| cell(|i| lasting(n, i, true), |v| overlap_peak::assign(&v, |x| (x.0, x.1)));
            "svaki sa svakim, malo", 1_000, |n| cell(|i| lasting(n, i, false), |v| overlap_peak::busiest_naive(&v, |x| (x.0, x.1)));
        },
    );

    // Formula sa n vrednosti, svaki poziv druga. Svaka četvrta vrednost je
    // zagrada sa dva broja, a u dubinu je `(1 - (2 - (3 + ...)))`.
    let formula = |n: usize, i: usize, deep: bool, names: bool| {
        let mut random = Random(139 + i as u64 * 1_000_003);
        let mut text = String::new();
        let mut open = 0;
        for at in 0..n {
            if at > 0 {
                text.push_str([" + ", " - ", " * ", " / "][random.below(if deep { 2 } else { 4 })]);
            }
            let digit = 1 + random.below(9);
            if names {
                text.push_str(["price", "cost", "quantity"][random.below(3)]);
            } else if deep {
                text.push_str(&format!("({digit}"));
                open += 1;
            } else if random.below(4) == 0 {
                text.push_str(&format!("({digit} + {}.5)", random.below(9)));
            } else {
                text.push_str(&digit.to_string());
            }
        }
        text.push_str(&")".repeat(open));
        text
    };
    let parsed = move |n, i, names| expression::Formula::<f64>::parse(&formula(n, i, false, names));
    let row = HashMap::from([("price", 12.5), ("cost", 8.25), ("quantity", 3.0)]);
    table.add(
        "izraz-iz-teksta",
        "brojeva ili imena u formuli; računa se u f64, a imena se traže u mapi od tri reda",
        &sizes,
        ways! {
            "evaluate: pročitaj i izračunaj", ALL, |n| cell(|i| formula(n, i, false, false), |s| expression::evaluate::<f64>(&s));
            "isto, zagrade u dubinu", ALL, |n| cell(|i| formula(n, i, true, false), |s| expression::evaluate::<f64>(&s));
            "samo Formula::parse", ALL, |n| cell(|i| formula(n, i, false, false), |s| expression::Formula::<f64>::parse(&s));
            "samo eval, brojevi", ALL, |n| { let f: Vec<_> = (0..16).map(|i| parsed(n, i, false).unwrap()).collect(); cell(|i| i % 16, move |i| f[i].eval(|_| None)) };
            "samo eval, imena", ALL, |n| { let f: Vec<_> = (0..16).map(|i| parsed(n, i, true).unwrap()).collect(); let row = row.clone(); cell(|i| i % 16, move |i| f[i].eval(|name| row.get(name).copied())) };
        },
    );

    // Opterećenje servera kao nasumičan broj. Za prozor po vremenu razmaci
    // su od 0 do 19 sekundi, u proseku skoro 10.
    let loads = |n: usize, i: usize| {
        let (mut random, mut now) = (Random(71 + i as u64), 0);
        (0..n)
            .map(|_| {
                now += random.below(20) as u64;
                (now, random.below(2_000) as i64 - 1_000)
            })
            .collect::<Vec<(u64, i64)>>()
    };
    let values = move |n, i| loads(n, i).into_iter().map(|m| m.1).collect::<Vec<i64>>();
    let half = |n: usize| n / 2;
    // Najveće posle svakog merenja; rezultat se sabira, da se meri samo tok.
    let follow = |all: Vec<(u64, i64)>, span: u64| {
        let (mut recent, mut sum) = (window_max::Recent::highest(), 0);
        for (now, value) in all {
            recent.push(now, value);
            recent.forget_before(now.saturating_sub(span));
            sum += recent.best().map_or(0, |best| best.1);
        }
        sum
    };
    table.add(
        "maksimum-u-prozoru",
        "merenja; kratak prozor: 8 merenja (po vremenu 80 s), dugačak: pola niza; Recent daje najveće posle svakog merenja",
        &sizes,
        ways! {
            "rolling, kratak", ALL, |n| cell(|i| values(n, i), |v| window_max::rolling(&v, 8, i64::max));
            "rolling, dugačak", ALL, |n| cell(|i| values(n, i), |v| window_max::rolling(&v, half(n), i64::max));
            "Recent po vremenu, kratak", ALL, |n| cell(|i| loads(n, i), |v| follow(v, 80));
            "Recent po vremenu, dugačak", ALL, |n| cell(|i| loads(n, i), |v| follow(v, n as u64 * 5));
            "svaki prozor ispočetka, kratak", ALL, |n| cell(|i| values(n, i), |v| window_max::rolling_naive(&v, 8, i64::max));
            "svaki prozor ispočetka, dugačak", 1_000, |n| cell(|i| values(n, i), |v| window_max::rolling_naive(&v, half(n), i64::max));
        },
    );

    // Provera od oko mikrosekunde; u stvarnosti traje i minutima, pa je odnos bitan.
    let check = |value: u64, change: u64| {
        let work = (0..1_000u64).fold(value, |x, i| black_box(x ^ i));
        black_box(work);
        value >= change
    };
    // Mesto promene: bilo gde, ili među prvih osam.
    let anywhere = |n: usize, i: usize| Random(i as u64 * 7919 + 1).below(n) as u64;
    let early = |_: usize, i: usize| i as u64 % 8;
    let last = |n: usize| n as u64 - 1;
    table.add(
        "prva-promena-odgovora",
        "mogućih vrednosti; svaka provera traje oko jedne mikrosekunde",
        &[1_000, 100_000, 1_000_000],
        ways! {
            "redom, promena bilo gde", 1_000, |n| cell(|i| anywhere(n, i), |c| (0..n as u64).find(|&v| check(v, c)));
            "polovljenje (first_true), bilo gde", ALL, |n| cell(|i| anywhere(n, i), |c| first_change::first_true(0..=last(n), |v| check(v, c)));
            "skokovi (first_true_from), bilo gde", ALL, |n| cell(|i| anywhere(n, i), |c| first_change::first_true_from(0, |v| check(v, c)));
            "redom, među prvih osam", ALL, |n| cell(|i| early(n, i), |c| (0..n as u64).find(|&v| check(v, c)));
            "polovljenje (first_true), među prvih osam", ALL, |n| cell(|i| early(n, i), |c| first_change::first_true(0..=last(n), |v| check(v, c)));
            "skokovi (first_true_from), među prvih osam", ALL, |n| cell(|i| early(n, i), |c| first_change::first_true_from(0, |v| check(v, c)));
        },
    );

    // Polovina poslova je od jednog korisnika, a ostali su od √n drugih.
    let jobs = |n: usize| {
        let (mut random, users) = (Random(281), n.isqrt());
        (0..n)
            .map(|i| match random.below(2) {
                0 => (0, i),
                _ => (1 + random.below(users), i),
            })
            .collect::<Vec<(usize, usize)>>()
    };
    let by_user = move |n: usize| {
        let mut sources: Vec<Vec<(usize, usize)>> = Vec::new();
        for job in jobs(n) {
            if job.0 >= sources.len() {
                sources.resize_with(job.0 + 1, Vec::new);
            }
            sources[job.0].push(job);
        }
        sources
    };
    table.add(
        "naizmenicno-opsluzivanje",
        "poslova; pola je od jednog korisnika, ostalo od √n drugih",
        &[100, 10_000, 100_000],
        ways! {
            "običan red (nije pravedan)", ALL, |n| { let all = jobs(n); cell(|_| all.clone(), |v| { let mut q: std::collections::VecDeque<_> = v.into_iter().collect(); std::iter::from_fn(|| q.pop_front()).map(|j| j.1).fold(0, |a, b| a ^ b) }) };
            "traženje u zajedničkom spisku", 10_000, |n| { let all = jobs(n); cell(|_| all.clone(), fair_queue::interleave_naive) };
            "FairQueue, dodaj pa uzmi sve", ALL, |n| { let all = jobs(n); cell(|_| all.clone(), |v| { let mut q = fair_queue::FairQueue::default(); for (k, j) in v { q.push(k, j); } std::iter::from_fn(|| q.pop()).map(|j| j.1).fold(0, |a, b| a ^ b) }) };
            "interleave, spiskovi već podeljeni", ALL, |n| { let all = by_user(n); cell(|_| all.clone(), fair_queue::interleave) };
        },
    );

    // Ključeva je oko √n, manji su češći. Isti sme ponovo 8 koraka kasnije.
    let spaced = |n: usize| {
        let (mut random, keys) = (Random(43), n.isqrt() + 2);
        (0..n)
            .map(|i| (random.below(keys).min(random.below(keys)) as u64, i))
            .collect::<Vec<_>>()
    };
    table.add(
        "razmak-istih-poslova",
        "poslova; ključeva oko √n, razmak 8 koraka",
        &[100, 10_000, 100_000],
        ways! {
            "pregled svih ključeva u svakom koraku", ALL, |n| { let all = spaced(n); cell(|_| all.clone(), |v| spaced_jobs::spaced_order_naive(v, 8)) };
            "spaced_order, gomila i red", ALL, |n| { let all = spaced(n); cell(|_| all.clone(), |v| spaced_jobs::spaced_order(v, 8)) };
            "CooldownQueue, dodaj pa uzmi sve", ALL, |n| { let all = spaced(n); cell(|_| all.clone(), |v| { let mut q = spaced_jobs::CooldownQueue::new(8); for (k, j) in v { q.push(k, j); } let (mut now, mut seen) = (0, 0); loop { match q.pop(now) { spaced_jobs::Next::Ready(_, j) => { seen ^= j; now += 1; } spaced_jobs::Next::WaitUntil(at) => now = at, spaced_jobs::Next::Empty => break seen } } }) };
        },
    );

    // `moved` stavki je prevučeno na slučajno mesto; ključ je novo mesto stavke.
    let dragged = |n: usize, moved: usize| {
        let mut random = Random(41);
        let new: Vec<u64> = (0..n as u64).map(|i| i * 7919 + 13).collect();
        let mut old = new.clone();
        for _ in 0..moved {
            let item = old.remove(random.below(n));
            old.insert(random.below(n), item);
        }
        (old, new)
    };
    // Tabela umesto repova: za svaki član najduži rastući podniz koji se tu završava.
    let by_table = |old: &[u64], new: &[u64]| {
        let place: HashMap<u64, usize> = new.iter().enumerate().map(|(i, k)| (*k, i)).collect();
        let target: Vec<usize> = old.iter().map(|k| place[k]).collect();
        let mut best = vec![1usize; target.len()];
        for i in 0..target.len() {
            for j in 0..i {
                if target[j] < target[i] {
                    best[i] = best[i].max(best[j] + 1);
                }
            }
        }
        old.len() - best.into_iter().max().unwrap_or(0)
    };
    // Najprostije: sve čije se mesto promenilo. Brzo, ali prijavi previše izmena.
    let place_by_place = |old: &[u64], new: &[u64]| {
        (0..old.len())
            .filter(|&i| old[i] != new[i])
            .collect::<Vec<_>>()
    };
    table.add(
        "najmanje-premestanja",
        "stavki; prevučeno ih je 5, ili onoliko koliko ih ima",
        &[20, 1_000, 20_000],
        ways! {
            "mesto po mesto (previše izmena), 5", ALL, |n| { let (o, w) = dragged(n, 5); cell(|_| (), |()| place_by_place(&o, &w)) };
            "tabela O(n²), 5", 1_000, |n| { let (o, w) = dragged(n, 5); cell(|_| (), |()| by_table(&o, &w)) };
            "repovi (plan), 5", ALL, |n| { let (o, w) = dragged(n, 5); cell(|_| (), |()| fewest_moves::plan(&o, &w)) };
            "tabela O(n²), izmešano", 1_000, |n| { let (o, w) = dragged(n, n); cell(|_| (), |()| by_table(&o, &w)) };
            "repovi (plan), izmešano", ALL, |n| { let (o, w) = dragged(n, n); cell(|_| (), |()| fewest_moves::plan(&o, &w)) };
        },
    );

    let amounts = |n: usize| {
        let mut random = Random(43);
        (0..n)
            .map(|_| random.below(2_000) as i64 - 1_000)
            .collect::<Vec<i64>>()
    };
    // Po 1000 pitanja nad slučajnim opsezima; `changes` izmena pre svakog.
    let asked = |n: usize, changes: usize| {
        let mut random = Random(47);
        (0..1_000)
            .map(|_| {
                let (a, b) = (random.below(n + 1), random.below(n + 1));
                let edits: Vec<(usize, i64)> = (0..changes)
                    .map(|_| (random.below(n), random.below(2_000) as i64 - 1_000))
                    .collect();
                (a.min(b)..a.max(b), edits)
            })
            .collect::<Vec<_>>()
    };
    table.add(
        "zbir-dela-niza",
        "brojeva; 1000 pitanja, a kod izmena po jedna pre svakog",
        &[100, 1_000, 10_000, 100_000],
        ways! {
            "sabiranje dela, bez izmena", ALL, |n| { let (v, q) = (amounts(n), asked(n, 0)); cell(|_| (), |()| q.iter().map(|(r, _)| v[r.clone()].iter().sum::<i64>()).fold(0, |a, b| a ^ b)) };
            "PrefixSums sa pravljenjem, bez izmena", ALL, |n| { let (v, q) = (amounts(n), asked(n, 0)); cell(|_| (), |()| { let s = range_sum::PrefixSums::new(v.iter().copied()); q.iter().map(|(r, _)| s.sum(r.clone())).fold(0, |a, b| a ^ b) }) };
            "sabiranje dela, sa izmenama", ALL, |n| { let (v, q) = (amounts(n), asked(n, 1)); cell(|_| v.clone(), |mut v| q.iter().map(|(r, e)| { for &(at, x) in e { v[at] = x; } v[r.clone()].iter().sum::<i64>() }).fold(0, |a, b| a ^ b)) };
            "PrefixSums iznova posle svake izmene", 10_000, |n| { let (v, q) = (amounts(n), asked(n, 1)); cell(|_| v.clone(), |mut v| q.iter().map(|(r, e)| { for &(at, x) in e { v[at] = x; } range_sum::PrefixSums::new(v.iter().copied()).sum(r.clone()) }).fold(0, |a, b| a ^ b)) };
            "ChangingSums sa pravljenjem, sa izmenama", ALL, |n| { let (v, q) = (amounts(n), asked(n, 1)); cell(|_| v.clone(), |v| { let mut s = range_sum::ChangingSums::new(v); q.iter().map(|(r, e)| { for &(at, x) in e { s.set(at, x); } s.sum(r.clone()) }).fold(0, |a, b| a ^ b) }) };
        },
    );

    // Svaki zapis ima do 8 od 40 osobina; traže se oni koji imaju sve tri zadate.
    let labelled = |n: usize| {
        let mut random = Random(53);
        (0..n)
            .map(|_| {
                (0..8)
                    .map(|_| random.below(40) as u32)
                    .collect::<HashSet<u32>>()
            })
            .collect::<Vec<_>>()
    };
    let names = || label_set::Labels::new((0..40).collect::<Vec<u32>>()).expect("40 osobina");
    const WANTED: [u32; 3] = [3, 17, 29];
    table.add(
        "skup-osobina",
        "zapisa sa do 8 od 40 osobina; prebroj one koji imaju sve tri tražene",
        &[100, 10_000, 100_000],
        ways! {
            "HashSet po zapisu", ALL, |n| { let all = labelled(n); cell(|_| (), |()| all.iter().filter(|s| WANTED.iter().all(|w| s.contains(w))).count()) };
            "uređen Vec po zapisu", ALL, |n| { let all: Vec<Vec<u32>> = labelled(n).into_iter().map(|s| { let mut v: Vec<u32> = s.into_iter().collect(); v.sort_unstable(); v }).collect(); cell(|_| (), |()| all.iter().filter(|s| WANTED.iter().all(|w| s.binary_search(w).is_ok())).count()) };
            "bitovi (Set), skupovi spremni", ALL, |n| { let l = names(); let all: Vec<_> = labelled(n).iter().map(|s| l.set(s).expect("poznate")).collect(); let w = l.set(&WANTED).expect("poznate"); cell(|_| (), |()| all.iter().filter(|s| s.has_all(w)).count()) };
            "bitovi (Set), sa pravljenjem skupova", ALL, |n| { let l = names(); let all: Vec<Vec<u32>> = labelled(n).into_iter().map(|s| s.into_iter().collect()).collect(); let w = l.set(&WANTED).expect("poznate"); cell(|_| (), |()| all.iter().filter(|s| l.set(*s).expect("poznate").has_all(w)).count()) };
        },
    );

    let every_later = |keys: &[u64]| {
        (0..keys.len())
            .map(|i| keys[i + 1..].iter().filter(|k| **k < keys[i]).count() as u64)
            .sum::<u64>()
    };
    // Fenwick tree po rednim brojevima različitih ključeva, otpozadi.
    let by_fenwick = |keys: &[u64]| {
        let mut ranks = keys.to_vec();
        ranks.sort_unstable();
        ranks.dedup();
        let mut tree = vec![0u32; ranks.len() + 1];
        let mut total = 0u64;
        for key in keys.iter().rev() {
            let rank = ranks.partition_point(|r| r < key);
            let mut i = rank;
            while i > 0 {
                total += u64::from(tree[i]);
                i &= i - 1;
            }
            i = rank + 1;
            while i < tree.len() {
                tree[i] += 1;
                i += i & i.wrapping_neg();
            }
        }
        total
    };
    let keys = |n: usize| {
        let mut random = Random(59);
        (0..n)
            .map(|_| random.below(1 << 40) as u64)
            .collect::<Vec<u64>>()
    };
    table.add(
        "neslaganje-redosleda",
        "ključeva slučajnim redom",
        &[20, 1_000, 100_000],
        ways! {
            "svaki sa svakim", 1_000, |n| { let k = keys(n); cell(|_| (), |()| every_later(&k)) };
            "Fenwick po rednim brojevima", ALL, |n| { let k = keys(n); cell(|_| (), |()| by_fenwick(&k)) };
            "spajanje (inversions)", ALL, |n| { let k = keys(n); cell(|_| (), |()| rank_disagreement::inversions(&k)) };
        },
    );

    // Fakture od 1.000 do 50.000 para; uplata je zbir svake treće.
    let invoices = |n: usize| {
        let mut random = Random(61);
        let items: Vec<usize> = (0..n).map(|_| 1_000 + random.below(49_000)).collect();
        let paid: usize = items.iter().step_by(3).sum();
        (items, paid)
    };
    let every_subset = |items: &[usize], total: usize| {
        (0u32..1 << items.len()).find(|mask| {
            let taken = (0..items.len()).filter(|i| mask >> i & 1 == 1);
            taken.map(|i| items[i]).sum::<usize>() == total
        })
    };
    // Najviše sto izbora, koliko bi se i prikazalo korisniku.
    let hundred = |items: &[usize], total: usize| {
        let mut found = 0;
        exact_sum::each_choice(items, total, |_| {
            found += 1;
            found < 100
        });
        found
    };
    let plain_table = |sizes: &[usize], total: usize| {
        let mut least = vec![usize::MAX; total + 1];
        least[0] = 0;
        for sum in 1..=total {
            for &s in sizes {
                if s <= sum && least[sum - s] != usize::MAX {
                    least[sum] = least[sum].min(least[sum - s] + 1);
                }
            }
        }
        least[total]
    };
    const COINS: [usize; 8] = [1, 2, 5, 10, 20, 50, 100, 200];
    table.add(
        "izbor-do-zbira",
        "faktura; kod komada je zbir 1000 puta veći od tog broja, sa 8 veličina",
        &[10, 20, 100],
        ways! {
            "uplata: svi podskupovi", 20, |n| { let (v, t) = invoices(n); cell(|_| (), |()| every_subset(&v, t)) };
            "uplata: each_choice, najviše 100 izbora", ALL, |n| { let (v, t) = invoices(n); cell(|_| (), |()| hundred(&v, t)) };
            "komadi: prosta tabela", ALL, |n| { cell(|_| (), |()| plain_table(&COINS, n * 1_000)) };
            "komadi: fewest_items", ALL, |n| { cell(|_| (), |()| exact_sum::fewest_items(&COINS, n * 1_000)) };
        },
    );

    // Jedna duga linija isečena na deonice, izmešane; tačke su koordinate.
    type Point = (u64, u64);
    let line = |n: usize| -> Vec<(Point, Point)> {
        let mut random = Random(71);
        let mut parts: Vec<_> = (0..n as u64)
            .map(|i| ((i, i * 7), (i + 1, i * 7 + 7)))
            .collect();
        for i in (1..n).rev() {
            parts.swap(i, random.below(i + 1));
        }
        parts
    };
    let search_each_next = |parts: &[(Point, Point)]| {
        let start = parts
            .iter()
            .position(|a| parts.iter().all(|b| b.1 != a.0))?;
        let mut path = vec![start];
        while let Some(next) = parts
            .iter()
            .position(|p| p.0 == parts[path[path.len() - 1]].1)
        {
            path.push(next);
        }
        Some(path)
    };
    table.add(
        "spajanje-deonica",
        "deonica jedne linije, izmešanih",
        &[10, 1_000, 100_000],
        ways! {
            "za svaku traži sledeću", 1_000, |n| { let v = line(n); cell(|_| (), |()| search_each_next(&v)) };
            "separate_chains", ALL, |n| { let v = line(n); cell(|_| (), |()| chain_segments::separate_chains(&v)) };
            "one_path", ALL, |n| { let v = line(n); cell(|_| (), |()| chain_segments::one_path(&v)) };
        },
    );

    // Sve se izda, pa se n puta vrati slučajan broj i odmah izda sledeći.
    let returned = |n: usize| {
        let mut random = Random(47);
        (0..n).map(|_| random.below(n)).collect::<Vec<_>>()
    };
    table.add(
        "slobodan-broj",
        "brojeva; svi se izdaju, pa n puta vraćanje i nova dodela",
        &[100, 10_000, 1_000_000],
        ways! {
            "niz oznaka, prolaz od početka", 10_000, |n| { let back = returned(n); cell(|_| (), |()| { let mut free = vec![false; n]; back.iter().fold(0, |seen, &b| { free[b] = true; let at = free.iter().position(|f| *f).unwrap(); free[at] = false; seen ^ at }) }) };
            "BTreeSet slobodnih", ALL, |n| { let back = returned(n); cell(|_| (), |()| { let mut free: std::collections::BTreeSet<usize> = (0..n).collect(); while free.pop_first().is_some() {} back.iter().fold(0, |seen, &b| { free.insert(b); seen ^ free.pop_first().unwrap() }) }) };
            "LowestFree, uvek najmanji", ALL, |n| { let back = returned(n); cell(|_| (), |()| { let mut pool = number_pool::LowestFree::new(n); while pool.take().is_some() {} back.iter().fold(0, |seen, &b| { pool.give_back(b); seen ^ pool.take().unwrap() }) }) };
            "NumberPool, bilo koji", ALL, |n| { let back = returned(n); cell(|_| (), |()| { let mut pool = number_pool::NumberPool::new(n); while pool.take().is_some() {} back.iter().fold(0, |seen, &b| { pool.give_back(b); seen ^ pool.take().unwrap() }) }) };
        },
    );

    // Svaki ključ se prvo javi jednom, pa slede tri promene po ključu,
    // rast i pad podjednako česti.
    let changes = |n: usize| {
        let mut random = Random(61);
        let first = (0..n as u64).map(|key| (key, true));
        let rest: Vec<_> = (0..3 * n)
            .map(|_| (random.below(n) as u64, random.below(2) == 0))
            .collect();
        first.chain(rest).collect::<Vec<(u64, bool)>>()
    };
    table.add(
        "najcesci-uz-promene",
        "ključeva, četiri puta toliko promena; posle svake najveći i najmanji",
        &[10, 1_000, 100_000],
        ways! {
            "HashMap, prolaz pri pitanju", 1_000, |n| { let c = changes(n); cell(|_| (), |()| counts_in_map(&c, 1)) };
            "HashMap i BTreeSet parova", ALL, |n| { let c = changes(n); cell(|_| (), |()| counts_in_tree(&c, 1)) };
            "LiveCounts", ALL, |n| { let c = changes(n); cell(|_| (), |()| counts_live(&c, 1)) };
        },
    );
    table.add(
        "najcesci-uz-promene-retko",
        "ključeva, četiri puta toliko promena; pita se posle svake hiljadite",
        &[10, 1_000, 100_000],
        ways! {
            "HashMap, prolaz pri pitanju", ALL, |n| { let c = changes(n); cell(|_| (), |()| counts_in_map(&c, 1_000)) };
            "HashMap i BTreeSet parova", ALL, |n| { let c = changes(n); cell(|_| (), |()| counts_in_tree(&c, 1_000)) };
            "LiveCounts", ALL, |n| { let c = changes(n); cell(|_| (), |()| counts_live(&c, 1_000)) };
        },
    );

    let same = changes(1_000);
    assert_eq!(counts_live(&same, 7), counts_in_map(&same, 7));
    assert_eq!(counts_live(&same, 7), counts_in_tree(&same, 7));

    // Zahteva i resursa je podjednako, a veličine su slučajne.
    let requests = |n: usize| {
        let mut random = Random(83);
        let mut sizes = || (0..n).map(|_| random.below(1_000_000)).collect::<Vec<_>>();
        (sizes(), sizes())
    };
    table.add(
        "najmanji-dovoljan",
        "zahteva i isto toliko resursa, veličine slučajne",
        &[10, 1_000, 100_000],
        ways! {
            "najmanji dovoljan, prolaz za svaki zahtev", 10_000, |n| { let (needs, sizes) = requests(n); cell(|_| (), |()| { let mut free = sizes.clone(); needs.iter().filter(|&&need| { let at = (0..free.len()).filter(|&i| free[i] >= need).min_by_key(|&i| free[i]); at.map(|i| free.swap_remove(i)).is_some() }).count() }) };
            "assign, sve poznato unapred", ALL, |n| { let (needs, sizes) = requests(n); cell(|_| (), |()| smallest_enough::assign(&needs, &sizes).iter().flatten().count()) };
            "Available, jedan po jedan", ALL, |n| { let (needs, sizes) = requests(n); cell(|_| (), |()| { let mut free = smallest_enough::Available::new(); for (i, &size) in sizes.iter().enumerate() { free.put(size, i); } needs.iter().filter(|need| free.take(need).is_some()).count() }) };
        },
    );

    // Tri zapisa po učesniku, iznosi do 10.000.
    let debts = |n: usize| {
        let mut random = Random(97);
        let entries = (0..3 * n).map(|_| {
            (
                random.below(n),
                random.below(n),
                1 + random.below(10_000) as i64,
            )
        });
        entries.collect::<Vec<_>>()
    };
    table.add(
        "poravnanje-dugova",
        "učesnika, tri zapisa po učesniku",
        &[10, 1_000, 100_000],
        ways! {
            "traženje najvećeg prolazom", 1_000, |n| { let entries = debts(n); cell(|_| (), |()| { let mut left = settle_up::balances(entries.iter().copied()); let mut count = 0; loop { let from = (0..left.len()).min_by_key(|&i| left[i].1); let to = (0..left.len()).max_by_key(|&i| left[i].1); let (Some(from), Some(to)) = (from, to) else { break count }; let amount = left[to].1.min(-left[from].1); if amount == 0 { break count } left[from].1 += amount; left[to].1 -= amount; count += 1; } }) };
            "balances i settle", ALL, |n| { let entries = debts(n); cell(|_| (), |()| settle_up::settle(&settle_up::balances(entries.iter().copied())).unwrap().len()) };
        },
    );
    table.add(
        "poravnanje-tacno",
        "učesnika, tri zapisa po učesniku",
        &[10, 15, 20],
        ways! {
            "settle, malo plaćanja", ALL, |n| { let entries = debts(n); cell(|_| (), |()| settle_up::settle(&settle_up::balances(entries.iter().copied())).unwrap().len()) };
            "fewest, tačno najmanje", ALL, |n| { let entries = debts(n); cell(|_| (), |()| settle_up::fewest(&settle_up::balances(entries.iter().copied())).unwrap().len()) };
        },
    );

    // Uvek 100.000 merenja, a menja se dužina prozora.
    let stream = || {
        let mut random = Random(101);
        (0..100_000)
            .map(|_| random.below(1_000_000) as u64)
            .collect::<Vec<_>>()
    };
    table.add(
        "klizni-percentil",
        "merenja u prozoru; 100.000 merenja, p95 posle svakog",
        &[10, 100, 1_000, 10_000],
        ways! {
            "uređivanje svakog prozora", 100, |n| { let all = stream(); cell(|_| (), |()| { let mut window = Vec::with_capacity(n); all.windows(n).fold(0, |seen, w| { window.clear(); window.extend_from_slice(w); window.sort_unstable(); seen ^ window[(n * 95).div_ceil(100) - 1] }) }) };
            "RollingRanks", ALL, |n| { let all = stream(); cell(|_| (), |()| { let mut live = rolling_ranks::RollingRanks::new(n); all.iter().fold(0, |seen, &x| { live.push(x); seen ^ live.percentile(95.0).unwrap() }) }) };
            "dva uređena skupa", ALL, |n| { let all = stream(); cell(|_| (), |()| p95_in_two_sets(&all, n)) };
        },
    );

    // 10.000 izbora nad istim težinama, zajedno sa pripremom.
    let weights = |n: usize| {
        let mut random = Random(103);
        (0..n)
            .map(|_| 1 + random.below(1_000) as u64)
            .collect::<Vec<_>>()
    };
    table.add(
        "izbor-po-tezini",
        "članova; 10.000 izbora, zajedno sa pripremom",
        &[10, 100, 1_000, 10_000],
        ways! {
            "pick_in_order", ALL, |n| { let w = weights(n); cell(|_| (), |()| { let mut random = Random(7); (0..10_000).fold(0, |seen, _| seen ^ weighted_pick::pick_in_order(&w, |n| random.below(n as usize) as u64).unwrap()) }) };
            "Weighted", ALL, |n| { let w = weights(n); cell(|_| (), |()| { let mut random = Random(7); let live = weighted_pick::Weighted::new(&w).unwrap(); (0..10_000).fold(0, |seen, _| seen ^ live.pick(|n| random.below(n as usize) as u64)) }) };
            "Alias", ALL, |n| { let w = weights(n); cell(|_| (), |()| { let mut random = Random(7); let live = weighted_pick::Alias::new(&w).unwrap(); (0..10_000).fold(0, |seen, _| seen ^ live.pick(|n| random.below(n as usize) as u64)) }) };
        },
    );

    // Jedan naslov, a pod njim poglavlja, svako sa dve podstavke.
    let outline = |n: usize| {
        (0..n)
            .map(|i| {
                if i == 0 {
                    0
                } else {
                    1 + usize::from(i % 3 != 1)
                }
            })
            .collect::<Vec<usize>>()
    };
    table.add(
        "stablo-iz-uvlacenja",
        "redova u tri nivoa; roditelj svakog reda iz dubine",
        &[100, 10_000, 1_000_000],
        ways! {
            "unazad do prvog plićeg", 10_000, |n| { let d = outline(n); cell(|_| (), |()| (0..d.len()).map(|i| (0..i).rev().find(|&j| d[j] < d[i])).collect::<Vec<_>>()) };
            "parents", ALL, |n| { let d = outline(n); cell(|_| (), |()| indented::parents(d.iter().copied())) };
            "parents_by_width", ALL, |n| { let d = outline(n); cell(|_| (), |()| indented::parents_by_width(d.iter().copied())) };
        },
    );

    // Celina 2^20 × 2^20 isečena na n delova; odgovor je „da“, pa niko ne
    // sme da stane ranije.
    let cut = |n: usize| {
        let mut random = Random(59);
        let mut parts = vec![[0, 0, 1 << 20, 1 << 20]];
        while parts.len() < n {
            let i = random.below(parts.len());
            let side = random.below(2);
            let [from, to] = [parts[i][side], parts[i][side + 2]];
            if to - from > 1 {
                let middle = from + 1 + random.below((to - from - 1) as usize) as i32;
                let mut right = parts[i];
                (parts[i][side + 2], right[side]) = (middle, middle);
                parts.push(right);
            }
        }
        parts
    };
    let as_lists = move |n: usize| cut(n).iter().map(|p| p.to_vec()).collect::<Vec<_>>();
    table.add(
        "tacno-pokrivanje",
        "delova u dve ose; sve je u redu",
        &[20, 1_000, 20_000],
        ways! {
            "svaki par (zadatak 391)", 1_000, |n| { let p = as_lists(n); cell(|_| p.clone(), leetcode_0391_perfect_rectangle::every_pair::is_rectangle_cover) };
            "površina i temena (zadatak 391)", ALL, |n| { let p = as_lists(n); cell(|_| p.clone(), leetcode_0391_perfect_rectangle::corners::is_rectangle_cover) };
            "check_area, i mesto greške", ALL, |n| {
                let p: Vec<_> = cut(n).iter().map(|p| ((p[0], p[2]), (p[1], p[3]))).collect();
                cell(|_| (), |()| exact_cover::check_area(&p, ((0, 1 << 20), (0, 1 << 20))))
            };
        },
    );

    // Svaka jedinica je vezana za slučajnu raniju, a pitanja su slučajna.
    let units = |n: usize| {
        let mut random = Random(83);
        let pair = |a: usize, b: usize| vec![format!("j{a}"), format!("j{b}")];
        let known: Vec<_> = (1..n).map(|i| pair(i, random.below(i))).collect();
        let ratios: Vec<f64> = (1..n)
            .map(|_| 0.5 + random.below(100) as f64 / 64.0)
            .collect();
        let asked: Vec<_> = (0..n)
            .map(|_| pair(random.below(n), random.below(n)))
            .collect();
        (known, ratios, asked)
    };
    table.add(
        "preracunavanje-jedinica",
        "jedinica; upis svih odnosa i isto toliko pitanja",
        &[10, 1_000, 100_000],
        ways! {
            "obilazak za svako pitanje (zadatak 399)", 1_000, |n| { let u = units(n); cell(|_| u.clone(), |(k, r, q)| leetcode_0399_evaluate_division::walk::calc_equation(k, r, q)) };
            "jedinica grupe, odnosi miruju (zadatak 399)", ALL, |n| { let u = units(n); cell(|_| u.clone(), |(k, r, q)| leetcode_0399_evaluate_division::one_unit::calc_equation(k, r, q)) };
            "Ratios", ALL, |n| {
                let u = units(n);
                cell(|_| u.clone(), |(k, r, q)| {
                    let mut known = known_ratios::Ratios::new(1e-9);
                    for (pair, ratio) in k.iter().zip(r) {
                        known.relate(pair[0].as_str(), pair[1].as_str(), ratio).unwrap();
                    }
                    q.iter().map(|p| known.ratio(p[0].as_str(), p[1].as_str()).unwrap_or(-1.0)).collect::<Vec<_>>()
                })
            };
        },
    );

    // Napuni skup, pa n puta izbaci jednog, dodaj novog i izvuci slučajnog.
    let picked = |n: usize| {
        let mut random = Random(53);
        (0..n)
            .map(|i| (i as u64 * 7919, (n + i) as u64 * 7919, random.below(n)))
            .collect::<Vec<_>>()
    };
    table.add(
        "slucajan-clan",
        "članova; n puta izbaci, dodaj i izvuci slučajnog",
        &[10, 1_000, 100_000],
        ways! {
            "HashSet, prolaz do k-tog", 1_000, |n| { let v = picked(n); cell(|_| (), |()| { let mut set: HashSet<u64> = v.iter().map(|s| s.0).collect(); v.iter().fold(0, |seen, s| { set.remove(&s.0); set.insert(s.1); seen ^ set.iter().nth(s.2).unwrap() }) }) };
            "samo Vec", 1_000, |n| { let v = picked(n); cell(|_| (), |()| { let mut all: Vec<u64> = v.iter().map(|s| s.0).collect(); v.iter().fold(0, |seen, s| { let at = all.iter().position(|m| *m == s.0).unwrap(); all.swap_remove(at); if !all.contains(&s.1) { all.push(s.1); } seen ^ all[s.2] }) }) };
            "RandomSet, niz i mapa mesta", ALL, |n| { let v = picked(n); cell(|_| (), |()| { let mut set = random_member::RandomSet::default(); for s in &v { set.insert(s.0); } v.iter().fold(0, |seen, s| { set.remove(&s.0); set.insert(s.1); seen ^ set.pick(|_| s.2).unwrap() }) }) };
        },
    );

    // Trajanja zahteva u ms: većina kratka, rep dugačak.
    let latencies = |n: usize| {
        let mut random = Random(71);
        (0..n)
            .map(|_| {
                let share = random.below(1_000_000) as f64 / 1e6;
                10f64.powf(share * share * 4.0)
            })
            .collect::<Vec<f64>>()
    };
    table.add(
        "percentil-toka",
        "merenja; sva stignu, pa se jednom pita za p50, p95 i p99",
        &[1_000, 100_000, 10_000_000],
        ways! {
            "sva sačuvana i uređena", ALL, |n| { let v = latencies(n); cell(|_| (), |()| { let mut all = Vec::new(); for &x in &v { all.push(x); } all.sort_unstable_by(f64::total_cmp); [500, 950, 990].map(|p| all[(n * p).div_ceil(1000) - 1]) }) };
            "sva sačuvana, select_nth", ALL, |n| { let v = latencies(n); cell(|_| (), |()| { let mut all = Vec::new(); for &x in &v { all.push(x); } [500, 950, 990].map(|p| *all.select_nth_unstable_by((n * p).div_ceil(1000) - 1, f64::total_cmp).1) }) };
            "Percentiles, greška 1 %", ALL, |n| { let v = latencies(n); cell(|_| (), |()| { let mut live = stream_percentile::Percentiles::new(0.01, 0.1, 1e6); for &x in &v { live.add(x); } [50.0, 95.0, 99.0].map(|p| live.percentile(p)) }) };
        },
    );

    // Adrese stranica: n se upiše, pa se pita za n drugih, neviđenih.
    let urls = |from: usize, n: usize| {
        let name = |i| format!("https://primer.rs/proizvodi/strana-{i:010}");
        (from..from + n).map(name).collect::<Vec<String>>()
    };
    table.add(
        "vec-vidjeno",
        "adresa od 45 znakova; n unosa, pa n pitanja za neviđene",
        &[1_000, 100_000, 3_000_000],
        ways! {
            "HashSet<String>", ALL, |n| { let (old, new) = (urls(0, n), urls(n, n)); cell(|_| (), |()| { let mut set = HashSet::new(); for u in &old { set.insert(u.clone()); } (new.iter().filter(|u| set.contains(*u)).count(), set) }) };
            "HashSet<u64>, samo heš", ALL, |n| { let (old, new) = (urls(0, n), urls(n, n)); cell(|_| (), |()| { use std::hash::{BuildHasher, RandomState}; let hasher = RandomState::new(); let mut set = HashSet::new(); for u in &old { set.insert(hasher.hash_one(u)); } (new.iter().filter(|u| set.contains(&hasher.hash_one(u))).count(), set) }) };
            "Seen, 1 % pogrešnih", ALL, |n| { let (old, new) = (urls(0, n), urls(n, n)); cell(|_| (), |()| { let mut set = seen_filter::Seen::new(n, 0.01); for u in &old { set.insert(u); } (new.iter().filter(|u| set.contains(*u)).count(), set) }) };
            "SeenRemovable", ALL, |n| { let (old, new) = (urls(0, n), urls(n, n)); cell(|_| (), |()| { let mut set = seen_filter::SeenRemovable::new(n); for u in &old { set.insert(u).unwrap(); } (new.iter().filter(|u| set.contains(*u)).count(), set) }) };
        },
    );

    // Mapa 100 × 100 km u metrima. Zbijeno: devet od deset je u gradu od
    // 2 × 2 km. Pitanja su tamo gde su i predmeti.
    type Spot = [f64; 2];
    let spots = |seed: u64, n: usize, city: bool| {
        let mut random = Random(seed);
        (0..n)
            .map(|_| {
                let (low, side) = match city && random.below(10) > 0 {
                    true => (40_000.0, 2_000_000),
                    false => (0.0, 100_000_000),
                };
                [0; 2].map(|_: u8| low + random.below(side) as f64 / 1e3)
            })
            .collect::<Vec<Spot>>()
    };
    let around = |p: &Spot, far: f64| [p.map(|x| x - far), p.map(|x| x + far)];
    fn touch(a: &[Spot; 2], b: &[Spot; 2]) -> bool {
        (0..2).all(|k| a[0][k] <= b[1][k] && b[0][k] <= a[1][k])
    }
    fn far(a: &Spot, b: &Spot) -> f64 {
        (a[0] - b[0]).powi(2) + (a[1] - b[1]).powi(2)
    }
    table.add(
        "mapa-miruje",
        "zgrada; pravljenje, pa 1.000 pitanja šta dodiruje pogled od 200 × 200 m i 1.000 za najbližu",
        &[100, 10_000, 1_000_000],
        ways! {
            "prolaz kroz sve", 10_000, |n| { let b: Vec<_> = spots(5, n, true).iter().map(|p| around(p, 10.0)).collect(); let q = spots(6, 1_000, true); cell(|_| (), |()| q.iter().map(|p| { let w = around(p, 100.0); let near = b.iter().map(|r| far(&[0, 1].map(|k| p[k].clamp(r[0][k], r[1][k])), p)).min_by(f64::total_cmp); (b.iter().filter(|r| touch(r, &w)).count(), near) }).collect::<Vec<_>>()) };
            "Boxes", ALL, |n| { let b: Vec<_> = spots(5, n, true).iter().map(|p| around(p, 10.0)).collect(); let q = spots(6, 1_000, true); cell(|_| (), |()| { let tree = map_index::Boxes::new(&b); (q.iter().map(|p| (tree.touching(&around(p, 100.0)).len(), tree.nearest(*p))).collect::<Vec<_>>(), tree) }) };
        },
    );
    // Mreža polja u heš mapi, sa stranicom kao u pogledu. Kao i stablo,
    // za svako pitanje vraća spisak.
    fn grid_moves(start: &[Spot], moves: &[(usize, Spot)]) -> usize {
        let field = |p: &Spot| p.map(|x| (x / 200.0).floor() as i64);
        let (mut at, mut grid) = (
            start.to_vec(),
            HashMap::<[i64; 2], Vec<(usize, Spot)>>::new(),
        );
        for (i, p) in start.iter().enumerate() {
            grid.entry(field(p)).or_default().push((i, *p));
        }
        let one = |(id, p): &(usize, Spot)| {
            let list = grid.get_mut(&field(&at[*id])).unwrap();
            let place = list.iter().position(|item| item.0 == *id).unwrap();
            list.swap_remove(place);
            grid.entry(field(p)).or_default().push((*id, *p));
            at[*id] = *p;
            let w = [p.map(|x| x - 100.0), p.map(|x| x + 100.0)];
            let (a, b) = (field(&w[0]), field(&w[1]));
            let mut found = Vec::new();
            for x in a[0]..=b[0] {
                for y in a[1]..=b[1] {
                    let list = grid.get(&[x, y]).into_iter().flatten();
                    found.extend(list.filter(|item| touch(&[item.1; 2], &w)).map(|i| i.0));
                }
            }
            black_box(found).len()
        };
        moves.iter().map(one).sum()
    }
    fn scan_moves(start: &[Spot], moves: &[(usize, Spot)]) -> usize {
        let mut at = start.to_vec();
        let one = |(id, p): &(usize, Spot)| {
            at[*id] = *p;
            let w = [p.map(|x| x - 100.0), p.map(|x| x + 100.0)];
            at.iter().filter(|q| touch(&[**q; 2], &w)).count()
        };
        moves.iter().map(one).sum()
    }
    fn tree_moves(start: &[Spot], moves: &[(usize, Spot)]) -> usize {
        let mut live = map_index::MovingPoints::new([[0.0; 2], [100_000.0; 2]]);
        for (i, p) in start.iter().enumerate() {
            live.put(i, *p);
        }
        let one = |(id, p): &(usize, Spot)| {
            live.put(*id, *p);
            let w = [p.map(|x| x - 100.0), p.map(|x| x + 100.0)];
            black_box(live.within(&w)).len()
        };
        moves.iter().map(one).sum()
    }
    // Pomak do 50 m od početnog mesta.
    let moves = |start: &[Spot]| {
        let mut random = Random(8);
        (0..10_000)
            .map(|_| {
                let id = random.below(start.len());
                let p = start[id].map(|x| x + random.below(100_000) as f64 / 1e3 - 50.0);
                (id, p)
            })
            .collect::<Vec<_>>()
    };
    table.add(
        "mapa-krece-se",
        "vozila, 90 % u jednom gradu; upis svih, pa 10.000 pomaka, posle svakog ko je u 200 × 200 m",
        &[100, 10_000, 1_000_000],
        ways! {
            "prolaz kroz sve", 10_000, |n| { let s = spots(5, n, true); let m = moves(&s); cell(|_| (), |()| scan_moves(&s, &m)) };
            "mreža polja u HashMap", ALL, |n| { let s = spots(5, n, true); let m = moves(&s); cell(|_| (), |()| grid_moves(&s, &m)) };
            "MovingPoints", ALL, |n| { let s = spots(5, n, true); let m = moves(&s); cell(|_| (), |()| tree_moves(&s, &m)) };
        },
    );
    table.add(
        "mapa-krece-se-ravnomerno",
        "vozila, ravnomerno po mapi; upis svih, pa 10.000 pomaka, posle svakog ko je u 200 × 200 m",
        &[100, 10_000, 1_000_000],
        ways! {
            "prolaz kroz sve", 10_000, |n| { let s = spots(5, n, false); let m = moves(&s); cell(|_| (), |()| scan_moves(&s, &m)) };
            "mreža polja u HashMap", ALL, |n| { let s = spots(5, n, false); let m = moves(&s); cell(|_| (), |()| grid_moves(&s, &m)) };
            "MovingPoints", ALL, |n| { let s = spots(5, n, false); let m = moves(&s); cell(|_| (), |()| tree_moves(&s, &m)) };
        },
    );
    table.add(
        "mapa-najblizi",
        "vozila koja se kreću; 1.000 pomaka, posle svakog najbliže vozilo zadatom mestu",
        &[100, 10_000, 1_000_000],
        ways! {
            "prolaz kroz sve", 10_000, |n| { let s = spots(5, n, true); let m = moves(&s); let q = spots(6, 1_000, true); cell(|_| s.clone(), |mut at| q.iter().zip(&m).map(|(q, (id, p))| { at[*id] = *p; at.iter().map(|p| far(p, q)).min_by(f64::total_cmp) }).collect::<Vec<_>>()) };
            "MovingPoints", ALL, |n| { let s = spots(5, n, true); let m = moves(&s); let q = spots(6, 1_000, true); let mut live = map_index::MovingPoints::new([[0.0; 2], [100_000.0; 2]]); s.iter().enumerate().for_each(|(i, p)| live.put(i, *p)); cell(|_| live.clone(), |mut live| q.iter().zip(&m).map(|(q, (id, p))| { live.put(*id, *p); live.nearest(*q) }).collect::<Vec<_>>()) };
        },
    );
    let few = spots(5, 2_000, true);
    let steps = moves(&few);
    assert_eq!(tree_moves(&few, &steps), scan_moves(&few, &steps));
    assert_eq!(grid_moves(&few, &steps), scan_moves(&few, &steps));

    // Dve kopije se razlikuju u deset zapisa. Mreža se ne meri.
    let copies = |n: usize| {
        let mut random = Random(13);
        let mine: Vec<(u64, u64)> = (0..n as u64).map(|k| (k, k * 31)).collect();
        let mut theirs = mine.clone();
        for _ in 0..10 {
            theirs[random.below(n)].1 += 1;
        }
        (mine, theirs)
    };
    table.add(
        "razlike-kopija",
        "zapisa, razlika u deset; samo račun, bez čekanja mreže",
        &[1_000, 100_000, 1_000_000],
        ways! {
            "svi heševi na jednom mestu, HashMap", ALL, |n| { let (a, b) = copies(n); cell(|_| (), |()| { let map: HashMap<u64, u64> = a.iter().copied().collect(); b.iter().filter(|(k, h)| map.get(k) != Some(h)).count() }) };
            "CopyTree, oba stabla iznova", ALL, |n| { let (a, b) = copies(n); cell(|_| (), |()| { let [a, b] = [&a, &b].map(|c| copy_diff::CopyTree::from_records(n / 30, c.iter().copied())); a.different_parts(|q| b.answer(q)) }) };
            "CopyTree, stabla se stalno održavaju", ALL, |n| { let (a, b) = copies(n); let [a, b] = [&a, &b].map(|c| copy_diff::CopyTree::from_records(n / 30, c.iter().copied())); cell(|_| (), |()| a.different_parts(|q| b.answer(q))) };
        },
    );

    let pairs = |n: usize| (0..n as u64).map(|k| (k * 7919, k)).collect::<Vec<_>>();
    table.add(
        "stare-verzije",
        "parova; 100 puta sačuvaj verziju pa izmeni jedan par, sve ostaju",
        &[100, 10_000, 100_000],
        ways! {
            "HashMap, kopija po verziji", ALL, |n| { let map: HashMap<u64, u64> = pairs(n).into_iter().collect(); cell(|_| map.clone(), |mut map| { let mut saved = Vec::new(); for i in 0..100 { saved.push(map.clone()); map.insert((i * 37 % n as u64) * 7919, i); } (map, saved) }) };
            "VersionedMap", ALL, |n| { let map: versioned_map::VersionedMap<u64, u64> = pairs(n).into_iter().collect(); cell(|_| map.clone(), |mut map| { let mut saved = Vec::new(); for i in 0..100 { saved.push(map.clone()); map.insert((i * 37 % n as u64) * 7919, i); } (map, saved) }) };
        },
    );
    table.add(
        "stare-verzije-obicna-mapa",
        "parova; pravljenje i po jedno čitanje svakog, bez ijedne verzije",
        &[100, 10_000, 1_000_000],
        ways! {
            "HashMap", ALL, |n| { let v = pairs(n); cell(|_| (), |()| { let map: HashMap<u64, u64> = v.iter().copied().collect(); (v.iter().map(|p| map[&p.0]).sum::<u64>(), map) }) };
            "VersionedMap", ALL, |n| { let v = pairs(n); cell(|_| (), |()| { let map: versioned_map::VersionedMap<u64, u64> = v.iter().copied().collect(); (v.iter().map(|p| *map.get(&p.0).unwrap()).sum::<u64>(), map) }) };
        },
    );

    // Oznake kupaca: prva polovina raspona je gusta (svaki treći), a druga
    // retka (svaki hiljaditi).
    let buyers = |seed: u64, n: usize| {
        let mut random = Random(seed);
        (0..n as u32)
            .filter(|&i| random.below(if i < n as u32 / 2 { 3 } else { 1_000 }) == 0)
            .collect::<Vec<u32>>()
    };
    table.add(
        "skupovi-brojeva",
        "raspon brojeva; prva polovina gusta, druga retka; presek dva gotova skupa",
        &[1_000, 1_000_000, 100_000_000],
        ways! {
            "HashSet", 1_000_000, |n| { let [a, b] = [3, 4].map(|s| buyers(s, n).into_iter().collect::<HashSet<u32>>()); cell(|_| (), |()| a.intersection(&b).copied().collect::<HashSet<u32>>()) };
            "uređen Vec", ALL, |n| { let [a, b] = [3, 4].map(|s| buyers(s, n)); cell(|_| (), |()| { let (mut i, mut j, mut out) = (0, 0, Vec::new()); while i < a.len() && j < b.len() { let (x, y) = (a[i], b[j]); if x == y { out.push(x); } i += usize::from(x <= y); j += usize::from(y <= x); } out }) };
            "bit za svaki broj", ALL, |n| { let [a, b] = [3, 4].map(|s| { let mut w = vec![0u64; n.div_ceil(64)]; for i in buyers(s, n) { w[i as usize / 64] |= 1 << (i % 64); } w }); cell(|_| (), |()| a.iter().zip(&b).map(|(a, b)| a & b).collect::<Vec<u64>>()) };
            "NumberSet", ALL, |n| { let [a, b] = [3, 4].map(|s| buyers(s, n).into_iter().collect::<number_set::NumberSet>()); cell(|_| (), |()| a.and(&b)) };
        },
    );
    table.add(
        "skupovi-brojeva-pravljenje",
        "raspon brojeva, isti skup; pravljenje iz uređenog spiska, memorija je ceo skup",
        &[1_000, 1_000_000, 100_000_000],
        ways! {
            "HashSet", 1_000_000, |n| { let v = buyers(3, n); cell(|_| (), |()| v.iter().copied().collect::<HashSet<u32>>()) };
            "uređen Vec", ALL, |n| { let v = buyers(3, n); cell(|_| (), |()| v.to_vec()) };
            "bit za svaki broj", ALL, |n| { let v = buyers(3, n); cell(|_| (), |()| { let mut w = vec![0u64; n.div_ceil(64)]; for &i in &v { w[i as usize / 64] |= 1 << (i % 64); } w }) };
            "NumberSet", ALL, |n| { let v = buyers(3, n); cell(|_| (), |()| v.iter().copied().collect::<number_set::NumberSet>()) };
        },
    );

    assert!(!table.cards.is_empty(), "nema takve kartice");
    if table.only.is_some() {
        println!("merena je samo jedna kartica, pa se bench.json ne menja");
        return;
    }
    // Putanja se čita pri pokretanju, vidi CLAUDE.md.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/../../cards/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", table.cards.join(",\n"))).expect("upis");
    println!("-> {path}");
}
