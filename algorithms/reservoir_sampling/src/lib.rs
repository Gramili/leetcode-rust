//! Uzorak od k elemenata iz toka nepoznate dužine: sačuvaj sve, Algoritam R
//! (jedno bacanje po elementu) i Algoritam L (bacanje kaže koliko preskočiti).

pub mod algorithm_l;
pub mod algorithm_r;
pub mod save_all;

/// Imena rešenja su imena modula, a njih koristi i stranica sa animacijom.
pub const NAMES: [&str; 3] = ["save_all", "algorithm_r", "algorithm_l"];

/// Rešenja su opšta po toku i generatoru, pa ne mogu u spisak pokazivača na
/// funkcije; ovde se biraju po imenu.
pub fn run<T>(
    name: &str,
    stream: impl Iterator<Item = T>,
    k: usize,
    next: impl FnMut() -> u64,
) -> Vec<T> {
    match name {
        "save_all" => save_all::sample(stream, k, next),
        "algorithm_r" => algorithm_r::sample(stream, k, next),
        "algorithm_l" => algorithm_l::sample(stream, k, next),
        _ => panic!("nepoznato rešenje {name}"),
    }
}

/// SplitMix64: brojač koji raste za stalan korak, pa tri koraka mešanja.
/// Isti postupak je u `algorithm.js`, da animacija i Rust daju isti uzorak.
pub fn split_mix(mut state: u64) -> impl FnMut() -> u64 {
    move || {
        state = state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::Cell;
    use std::collections::HashMap;

    /// Poznate vrednosti za seme 0, da se vidi da je generator pravi.
    #[test]
    fn split_mix_matches_published_values() {
        let mut next = split_mix(0);
        assert_eq!(next(), 0xE220_A839_7B1D_CDAF);
        assert_eq!(next(), 0x6E78_9E6A_A1B9_65F4);
        assert_eq!(next(), 0x06C4_5D18_8009_454F);
    }

    /// Primeri sa stranice. Isti uzorci stoje u `algorithm.js`, pa su
    /// animacija i Rust uporedo provereni, sve do generatora i logaritama.
    #[test]
    fn page_examples() {
        let long: Vec<&str> = "A B C D E F G H I J K L".split(' ').collect();
        let lines: Vec<&str> = "r1 r2 r3 r4 r5 r6 r7 r8".split(' ').collect();
        for (items, k, seed, want) in [
            (&long[..], 3, 11, ["DAI", "AJC", "AIC"]),
            (&lines[..], 1, 4, ["r4", "r2", "r6"]),
            (&long[..], 3, 2, ["HJA", "ABH", "FHJ"]),
            (&long[..3], 5, 1, ["BCA", "ABC", "ABC"]),
            (&long[..4], 4, 1, ["CDBA", "ABCD", "ABCD"]),
            (&long[..5], 4, 3, ["ADBC", "EBCD", "ABED"]),
        ] {
            for (name, want) in NAMES.into_iter().zip(want) {
                let got = run(name, items.iter().copied(), k, split_mix(seed));
                assert_eq!(got.concat(), want, "{name} k={k} seed={seed}");
            }
        }
    }

    /// Veličina je min(k, n), a svako mesto toka je najviše jednom u uzorku.
    #[test]
    fn size_and_no_repeats() {
        let mut next = split_mix(7);
        for n in 0..40usize {
            for k in 0..45 {
                for name in NAMES {
                    let mut got = run(name, 0..n, k, &mut next);
                    assert_eq!(got.len(), k.min(n), "{name} n={n} k={k}");
                    got.sort();
                    got.dedup();
                    assert_eq!(got.len(), k.min(n), "{name} n={n} k={k}");
                    assert!(got.iter().all(|&x| x < n));
                }
            }
        }
    }

    #[test]
    fn k_not_smaller_than_stream_keeps_everything() {
        for name in NAMES {
            let mut got = run(name, "ABC".chars(), 10, split_mix(1));
            got.sort();
            assert_eq!(got, ['A', 'B', 'C'], "{name}");
            assert!(run(name, "".chars(), 3, split_mix(1)).is_empty());
            assert!(run(name, "ABC".chars(), 0, split_mix(1)).is_empty());
        }
        // Ogromno k ne sme da zauzme memoriju unapred.
        for name in NAMES {
            assert_eq!(run(name, 0..5, usize::MAX, split_mix(1)).len(), 5);
        }
    }

    /// Tok koji posle kraja nastavi: rešenja ne smeju da ga nastave.
    #[test]
    fn stops_at_the_first_end() {
        for name in NAMES {
            let mut calls = 0;
            let stream = std::iter::from_fn(|| {
                calls += 1;
                (calls != 3).then_some(calls)
            })
            .take(50);
            let mut got = run(name, stream, 5, split_mix(1));
            got.sort();
            assert_eq!(got, [1, 2], "{name}");
        }
    }

    const SAMPLES: usize = 60_000;

    /// Hi-kvadrat nad skupovima: n = 6, k = 3 ima 20 skupova, dakle 19
    /// stepeni slobode. Iznad 43,8 ispravan postupak izađe jednom u hiljadu.
    fn chi_square_of_sets(mut sample: impl FnMut() -> Vec<usize>) -> f64 {
        let mut count: HashMap<u32, usize> = HashMap::new();
        for _ in 0..SAMPLES {
            let set = sample().iter().fold(0, |bits, x| bits | 1 << x);
            *count.entry(set).or_default() += 1;
        }
        let expected = SAMPLES as f64 / 20.0;
        let seen: f64 = count
            .values()
            .map(|&c| (c as f64 - expected).powi(2) / expected)
            .sum();
        // Skup koji se nikad ne pojavi doprinosi celim očekivanim brojem.
        seen + (20 - count.len()) as f64 * expected
    }

    #[test]
    fn every_set_is_equally_likely() {
        for name in NAMES {
            let mut next = split_mix(2026);
            let chi = chi_square_of_sets(|| run(name, 0..6, 3, &mut next));
            assert!(chi < 43.8, "{name}: {chi}");
        }
    }

    /// Duži tok: mesta su podeljena u 20 grupa, pa se vidi da ni početak ni
    /// kraj nisu u prednosti. Za L je ovo i provera preskoka.
    #[test]
    fn long_stream_is_even() {
        for name in NAMES {
            for k in [1, 5, 40] {
                let (mut next, mut count) = (split_mix(11), [0usize; 20]);
                let rounds = 20_000 / k;
                for _ in 0..rounds {
                    for x in run(name, 0..2_000usize, k, &mut next) {
                        count[x / 100] += 1;
                    }
                }
                let expected = (rounds * k) as f64 / 20.0;
                let chi: f64 = count
                    .iter()
                    .map(|&c| (c as f64 - expected).powi(2) / expected)
                    .sum();
                assert!(chi < 43.8, "{name} k={k}: {chi}");
            }
        }
    }

    /// Pogrešne verzije sa stranice. Ista provera mora da ih uhvati, inače
    /// ne bi vredela ništa ni kod ispravnih.
    #[test]
    fn wrong_rules_fail_the_same_check() {
        fn wrong(k: usize, n: usize, mut slot: impl FnMut(usize) -> usize) -> Vec<usize> {
            let mut kept: Vec<usize> = (0..k).collect();
            for x in k..n {
                let j = slot(x + 1);
                if j < k {
                    kept[j] = x;
                }
            }
            kept
        }
        let mut next = split_mix(2026);
        let mut below = |n: usize| ((next() as u128 * n as u128) >> 64) as usize;
        // Uvek 1/2: od 2k mesta polovina ne postoji.
        let half = chi_square_of_sets(|| wrong(3, 6, |_| below(6)));
        assert!(half > 1_000.0, "{half}");
        // Za jedan u granici: i - 1 umesto i.
        let short = chi_square_of_sets(|| wrong(3, 6, |i| below(i - 1)));
        assert!(short > 1_000.0, "{short}");
        // Ispravno pravilo kroz istu pomoćnu funkciju prolazi.
        let right = chi_square_of_sets(|| wrong(3, 6, &mut below));
        assert!(right < 43.8, "{right}");
        // Za k = 1 pogrešna granica prvi element izbaci uvek.
        assert!((0..1_000).all(|_| wrong(1, 5, |i| below(i - 1)) != [0]));
    }

    /// Svaki četvrti od slučajnog početka: pojedinci imaju jednaku šansu, a
    /// skupovi nemaju. Susedi nikad nisu zajedno.
    #[test]
    fn equal_chance_for_each_is_not_equal_chance_for_sets() {
        let mut next = split_mix(5);
        let (mut each, mut pairs) = ([0; 4], HashMap::new());
        for _ in 0..10_000 {
            let start = (next() >> 63) as usize;
            let set = [start, start + 2];
            set.iter().for_each(|&x| each[x] += 1);
            *pairs.entry(set).or_insert(0) += 1;
        }
        assert!(each.iter().all(|&c| (4_800..5_200).contains(&c)));
        assert_eq!(pairs.len(), 2); // a parova ima 6
    }

    /// Redosled u rezervoaru nije slučajan: prvi element ostaje na mestu 0.
    #[test]
    fn order_in_reservoir_is_not_random() {
        let mut next = split_mix(3);
        for _ in 0..1_000 {
            for name in ["algorithm_r", "algorithm_l"] {
                let got = run(name, 0..9, 3, &mut next);
                assert!(!got[1..].contains(&0), "{name}");
            }
        }
        // Izvlačenje iz celog niza, naprotiv, daje i slučajan redosled.
        assert!((0..100).any(|_| run("save_all", 0..9, 3, &mut next)[1..].contains(&0)));
    }

    /// Koliko se brojeva baci, za brojke u tekstu: n = 1.000.000, k = 10.
    #[test]
    fn random_numbers_used() {
        let used = |name, rounds: u32| {
            let calls = Cell::new(0u64);
            let mut next = split_mix(9);
            for _ in 0..rounds {
                run(name, 0..1_000_000u32, 10, || {
                    calls.set(calls.get() + 1);
                    next()
                });
            }
            calls.get() as f64 / f64::from(rounds)
        };
        assert_eq!(used("save_all", 1), 10.0);
        assert_eq!(used("algorithm_r", 1), 999_990.0);
        // Očekivano: 2 + 3 · k · (H(n) - H(k)), a to je oko 346.
        let l = used("algorithm_l", 2_000);
        assert!((340.0..352.0).contains(&l), "{l}");
    }

    /// Pristrasnost ostatka, na generatoru od 8 bita i n = 100: prolaze se
    /// svih 256 mogućih bacanja, pa nema slučajnosti u proveri.
    #[test]
    fn remainder_is_biased() {
        let count = |pick: &dyn Fn(u32) -> Option<u32>| {
            let mut c = [0; 100];
            (0..256).filter_map(pick).for_each(|x| c[x as usize] += 1);
            (*c.iter().min().unwrap(), *c.iter().max().unwrap())
        };
        // Brojevi 0..=55 izlaze tri puta, a 56..=99 dvaput.
        assert_eq!(count(&|r| Some(r % 100)), (2, 3));
        // Samo množenje ne leči, nego raspe višak po celom rasponu.
        assert_eq!(count(&|r| Some((r * 100) >> 8)), (2, 3));
        // Množenje i ponovno bacanje viška: svi tačno dvaput.
        let exact = |r: u32| (((r * 100) & 255) >= 256 % 100).then_some((r * 100) >> 8);
        assert_eq!(count(&exact), (2, 2));
    }
}
