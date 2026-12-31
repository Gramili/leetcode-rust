//! Percentili toka na pet načina: sve vrednosti, slučajan uzorak, korpe iste
//! širine, korpe koje rastu i t-digest.

pub mod growing;
pub mod histogram;
pub mod sample;
pub mod sorted;
pub mod t_digest;

#[cfg(test)]
mod tests {
    use super::growing::Growing;
    use super::histogram::Histogram;
    use super::sample::Sample;
    use super::sorted::Sorted;
    use super::t_digest::TDigest;

    struct Random(u64);

    impl Random {
        /// Ravnomerno između 0 i 1, bez krajeva.
        fn unit(&mut self) -> f64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 12) as f64 + 0.5) / (1u64 << 52) as f64
        }
        fn normal(&mut self) -> f64 {
            let angle = 2.0 * std::f64::consts::PI * self.unit();
            (-2.0 * self.unit().ln()).sqrt() * angle.cos()
        }
    }

    type Shape = fn(&mut Random) -> f64;
    /// Oblici podataka: ravno, dva brega, vremena odgovora sa dugim repom, i
    /// samo nekoliko različitih vrednosti.
    const SHAPES: [(&str, Shape); 4] = [
        ("ravno", |r| r.unit() * 1_000.0),
        ("dva brega", |r| {
            let hill = if r.unit() < 0.7 { 20.0 } else { 900.0 };
            hill + r.normal()
        }),
        ("dug rep", |r| match r.unit() {
            x if x < 0.97 => (3.4 + 0.5 * r.normal()).exp(),
            _ => 200.0 / r.unit(),
        }),
        ("malo različitih", |r| (r.unit() * 5.0).floor()),
    ];

    fn data(shape: Shape, n: usize, seed: u64) -> Vec<f64> {
        let mut random = Random(seed);
        (0..n).map(|_| shape(&mut random)).collect()
    }

    fn sorted(values: &[f64]) -> Vec<f64> {
        let mut out = values.to_vec();
        out.sort_by(f64::total_cmp);
        out
    }

    /// Najprostije merilo: prva vrednost od koje bar toliki deo nije veći.
    fn plain(values: &[f64], permille: usize) -> f64 {
        let all = sorted(values);
        let fits = |&&x: &&f64| {
            let below = all.iter().filter(|&&y| y <= x).count();
            below * 1_000 >= values.len() * permille
        };
        *all.iter().find(fits).unwrap()
    }

    /// Za koliko odsto svih mesta je `got` daleko od traženog percentila.
    fn off(all: &[f64], permille: usize, got: f64) -> f64 {
        let (n, want) = (all.len() as f64, permille as f64 / 10.0);
        let low = all.partition_point(|x| *x < got) as f64 / n * 100.0;
        let high = all.partition_point(|x| *x <= got) as f64 / n * 100.0;
        (low - want).max(want - high).max(0.0)
    }

    fn digest(values: &[f64], delta: u32, batch: usize) -> TDigest {
        let mut digest = TDigest::new(delta, batch);
        values.iter().for_each(|&value| digest.add(value));
        digest
    }

    #[test]
    fn sorted_is_exact() {
        for (_, shape) in SHAPES {
            for n in [1, 2, 3, 10, 99, 100, 101] {
                let values = data(shape, n, 7);
                let mut mine = Sorted::default();
                for (i, &value) in values.iter().enumerate() {
                    mine.add(value);
                    // Pitanje usred dodavanja ne sme ništa da pokvari.
                    if i % 7 == 0 {
                        mine.percentile(500);
                    }
                }
                for permille in [1, 70, 500, 950, 990, 1_000] {
                    let expected = Some(plain(&values, permille));
                    assert_eq!(mine.percentile(permille), expected);
                }
            }
        }
    }

    #[test]
    fn empty() {
        assert_eq!(Sorted::default().percentile(500), None);
        assert_eq!(Histogram::new(1.0, 4).percentile(500), None);
        assert_eq!(Growing::new(0.1, 1.0, 9.0).percentile(500), None);
        assert_eq!(Sample::new(4, 1).percentile(500), None);
        assert_eq!(TDigest::new(20, 8).percentile(500), None);
        let mut both = TDigest::new(20, 8);
        both.merge(&TDigest::new(20, 8));
        assert_eq!(both.percentile(500), None);
    }

    /// Dok vrednost staje u opseg, greška je najviše pola korpe; preko opsega
    /// histogram zna samo donju granicu.
    #[test]
    fn histogram_error_is_half_a_bin() {
        for seed in 1..=20 {
            let values = data(SHAPES[2].1, 5_000, seed);
            let mut mine = Histogram::new(10.0, 100);
            values.iter().for_each(|&value| mine.add(value));
            let all = sorted(&values);
            for permille in [1, 500, 950, 990, 999, 1_000] {
                let exact = all[(5_000usize * permille).div_ceil(1_000) - 1];
                let got = mine.percentile(permille as u64).unwrap();
                if exact < 1_000.0 {
                    assert!((got - exact).abs() <= 5.0 + 1e-9);
                } else {
                    assert_eq!(got, 1_000.0);
                }
            }
        }
    }

    /// Kod korpi koje se šire greška je procenat same vrednosti.
    #[test]
    fn growing_error_is_relative() {
        for seed in 1..=20 {
            let values = data(SHAPES[2].1, 5_000, seed);
            // Tri dela, pa spojena: isto kao jedan histogram.
            let mut mine = Growing::new(0.01, 0.001, 1e9);
            for part in values.chunks(1_700) {
                let mut one = Growing::new(0.01, 0.001, 1e9);
                part.iter().for_each(|&value| one.add(value));
                mine.merge(&one);
            }
            let all = sorted(&values);
            for permille in [1, 500, 950, 990, 999, 1_000] {
                let exact = all[(5_000usize * permille).div_ceil(1_000) - 1];
                let got = mine.percentile(permille as u64).unwrap();
                assert!((got / exact - 1.0).abs() <= 0.01 + 1e-9);
            }
        }
    }

    /// Van opsega se ne pada, ali se i ne zna više od krajnje korpe.
    #[test]
    fn growing_out_of_range() {
        for value in [0.0, -7.0, 0.5, 1e300] {
            for low in [1.0, 0.01, 50.0] {
                let mut mine = Growing::new(0.01, low, 100.0);
                mine.add(value);
                let got = mine.percentile(500).unwrap();
                let want = value.clamp(low, 100.0);
                assert!((got / want - 1.0).abs() < 0.03, "{got} {want}");
            }
        }
    }

    /// Daleko od nule je i jedan odsto mnogo: sve padne u nekoliko korpi.
    #[test]
    fn growing_is_coarse_far_from_zero() {
        let values = data(|r| 1e6 + 100.0 * r.unit(), 10_000, 9);
        let mut bins = Growing::new(0.01, 0.001, 1e9);
        values.iter().for_each(|&value| bins.add(value));
        let mut mine = digest(&values, 200, 400);
        let exact = plain_fast(&values, 500);
        assert!((bins.percentile(500).unwrap() - exact).abs() > 1_000.0);
        assert!((mine.percentile(500).unwrap() - exact).abs() < 1.0);
    }

    fn plain_fast(values: &[f64], permille: usize) -> f64 {
        sorted(values)[(values.len() * permille).div_ceil(1_000) - 1]
    }

    /// Svaki element ostaje u uzorku sa istom šansom, k / n.
    #[test]
    fn sample_is_fair() {
        let (n, k, runs) = (40, 10, 40_000u32);
        let mut kept = vec![0; n];
        for seed in 1..=u64::from(runs) {
            // Susedna semena daju slične prve brojeve, pa se razmaknu.
            let mut mine = Sample::new(k, seed.wrapping_mul(0x9E37_79B9_7F4A_7C15));
            (0..n).for_each(|x| mine.add(x as f64));
            // Uzorak od k vrednosti: svaki percentil po k / 100 je jedna.
            for part in 1..=k {
                let value = mine.percentile(part * 1_000 / k).unwrap();
                kept[value as usize] += 1;
            }
        }
        for times in kept {
            let share = f64::from(times) / f64::from(runs);
            assert!((share - 0.25).abs() < 0.015, "{share}");
        }
    }

    /// Posle svakog dodavanja: grupa je najviše δ + 1, uređene su, i u njima
    /// su sve vrednosti.
    #[test]
    fn groups_stay_few() {
        for (_, shape) in SHAPES {
            for (delta, batch) in [(4, 1), (20, 8), (100, 400)] {
                let mut mine = TDigest::new(delta, batch);
                for (i, value) in data(shape, 3_000, 5).into_iter().enumerate() {
                    mine.add(value);
                    let groups = mine.groups();
                    assert!(groups.len() <= delta as usize + 1);
                    let held: f64 = groups.iter().map(|group| group.1).sum();
                    assert_eq!(held, i as f64 + 1.0);
                    // Proseci susednih grupa istih vrednosti smeju da se
                    // razlikuju za grešku zaokruživanja.
                    let fine = |w: &[(f64, f64)]| w[0].0 <= w[1].0 + 1e-9;
                    assert!(groups.windows(2).all(fine));
                }
            }
        }
    }

    /// Dok nijedne dve vrednosti ne smeju u istu grupu, odgovor je tačan.
    #[test]
    fn exact_while_few() {
        for (_, shape) in SHAPES {
            for n in 1..=63 {
                let values = data(shape, n, 11);
                let mut mine = digest(&values, 100, 400);
                assert_eq!(mine.groups().len(), n);
                for permille in [1, 500, 950, 990, 1_000] {
                    let got = mine.percentile(permille as u32);
                    assert_eq!(got, Some(plain(&values, permille)));
                }
            }
        }
    }

    /// Najveća greška po percentilu, u odsto mesta, za sve oblike.
    fn worst(build: impl Fn(&[f64]) -> TDigest) -> [f64; 5] {
        let mut worst = [0.0f64; 5];
        for (_, shape) in SHAPES {
            for seed in 1..=10 {
                let values = data(shape, 100_000, seed);
                let (all, mut mine) = (sorted(&values), build(&values));
                for (i, permille) in [500, 900, 950, 990, 999].into_iter().enumerate() {
                    let got = mine.percentile(permille as u32).unwrap();
                    worst[i] = worst[i].max(off(&all, permille, got));
                }
            }
        }
        worst
    }

    /// Brojke sa stranice: δ = 200, a u sredini se greši više nego na kraju.
    #[test]
    fn small_error_at_the_ends() {
        let worst = worst(|values| digest(values, 200, 400));
        for (got, most) in worst.into_iter().zip([0.4, 0.15, 0.1, 0.08, 0.05]) {
            assert!(got <= most, "{worst:?}");
        }
        assert!(worst[3] < worst[0]);
    }

    /// Deset servera, svaki sa svojim delom: spojeno greši kao i jedno.
    #[test]
    fn merged_is_as_good() {
        let worst = worst(|values| {
            let mut all = TDigest::new(200, 400);
            for part in values.chunks(values.len() / 10) {
                all.merge(&digest(part, 200, 400));
            }
            all
        });
        for (got, most) in worst.into_iter().zip([0.4, 0.15, 0.1, 0.08, 0.05]) {
            assert!(got <= most, "{worst:?}");
        }
    }

    #[test]
    fn merge_of_exact_ones() {
        let values = data(SHAPES[2].1, 1_000, 3);
        let (mut a, mut b) = (Sorted::default(), Sorted::default());
        let mut whole = Histogram::new(10.0, 50);
        let mut left = Histogram::new(10.0, 50);
        let mut right = Histogram::new(10.0, 50);
        for (i, &value) in values.iter().enumerate() {
            whole.add(value);
            if i % 3 == 0 {
                a.add(value);
                left.add(value);
            } else {
                b.add(value);
                right.add(value);
            }
        }
        a.merge(&b);
        left.merge(&right);
        for permille in [500, 950, 990] {
            assert_eq!(a.percentile(permille), Some(plain(&values, permille)));
            let permille = permille as u64;
            assert_eq!(left.percentile(permille), whole.percentile(permille));
        }
    }

    /// Slika „Zašto prosek percentila nije percentil“: 90 brzih zahteva na
    /// jednom serveru, 10 sporih na drugom.
    #[test]
    fn average_of_percentiles_lies() {
        let (mut a, mut b) = (TDigest::new(100, 400), TDigest::new(100, 400));
        (0..90).for_each(|_| a.add(10.0));
        (0..10).for_each(|_| b.add(500.0));
        for (permille, truth) in [(900, 10.0), (950, 500.0)] {
            let mean = (a.percentile(permille).unwrap() + b.percentile(permille).unwrap()) / 2.0;
            assert_eq!(mean, 255.0);
            let mut both = TDigest::new(100, 400);
            both.merge(&a);
            both.merge(&b);
            let got = both.percentile(permille).unwrap();
            assert!((got - truth).abs() < 1e-9, "{got}");
        }
    }

    /// Kad su vrednosti raspoređene na stotine redova veličine, prosek grupe
    /// je skoro jednak njenoj najvećoj, i mesto između grupa se promaši.
    #[test]
    fn wild_values_hurt() {
        let mut worst = 0.0f64;
        for seed in 1..=10 {
            let wild = data(|r| 10f64.powf(r.unit() * 300.0), 100_000, seed);
            let mut mine = digest(&wild, 200, 400);
            let all = sorted(&wild);
            for permille in 300..=700 {
                let got = mine.percentile(permille as u32).unwrap();
                worst = worst.max(off(&all, permille, got));
            }
        }
        assert!(worst > 5.0, "{worst}");
    }

    #[test]
    #[should_panic]
    fn nan_is_refused() {
        TDigest::new(20, 8).add(f64::NAN);
    }

    /// Početni primer sa stranice, isti brojevi kao na slici.
    #[test]
    fn page_example() {
        let stream = [
            31, 44, 28, 52, 37, 1240, 41, 35, 29, 63, 38, 47, 33, 40, 56, 30, 45, 880, 36, 42, 27,
            49, 34, 39, 58, 32, 43, 71, 46, 37, 2100, 50, 35, 41, 29, 54, 38, 44, 33, 48,
        ];
        let stream = stream.map(f64::from);
        let mut all = Sorted::default();
        stream.iter().for_each(|&x| all.add(x));
        let got = [500, 950, 990].map(|p| all.percentile(p).unwrap());
        assert_eq!(got, [41.0, 880.0, 2100.0]);
        let mut bins = Histogram::new(50.0, 10);
        stream.iter().for_each(|&x| bins.add(x));
        let got = [500, 950, 990].map(|p| bins.percentile(p).unwrap());
        assert_eq!(got, [25.0, 500.0, 500.0]);
        let mut wider = Growing::new(0.2, 1.0, 10_000.0);
        stream.iter().for_each(|&x| wider.add(x));
        println!(
            "{:?}",
            [500, 950, 990].map(|p| wider.percentile(p).unwrap())
        );
        let mut some = Sample::new(10, 1);
        stream.iter().for_each(|&x| some.add(x));
        let got = [500, 950, 990].map(|p| some.percentile(p).unwrap());
        assert_eq!(got, [40.0, 50.0, 50.0]);
        let mut mine = digest(&stream, 20, 8);
        let got = [500, 950, 990].map(|p| mine.percentile(p).unwrap().round());
        assert_eq!(got, [41.0, 861.0, 2100.0]);
        let sizes: Vec<f64> = mine.groups().iter().map(|group| group.1).collect();
        assert_eq!(
            sizes,
            [1.0, 2.0, 3.0, 5.0, 5.0, 4.0, 5.0, 4.0, 5.0, 3.0, 2.0, 1.0]
        );
    }
}
