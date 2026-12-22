//! Koliko puta je koja reč viđena: tačno, Count-Min Sketch i oblik sa
//! opreznim dodavanjem.

pub mod conservative;
pub mod exact;
pub mod sketch;

/// Zajednički oblik, za testove i merenje.
pub trait Count {
    fn add(&mut self, word: &str);
    fn remove(&mut self, word: &str);
    fn count(&self, word: &str) -> u64;
}

macro_rules! count {
    ($($name:ty),*) => {$(
        impl Count for $name {
            fn add(&mut self, word: &str) {
                self.add(word);
            }
            fn remove(&mut self, word: &str) {
                self.remove(word);
            }
            fn count(&self, word: &str) -> u64 {
                self.count(word)
            }
        }
    )*};
}
count!(exact::Counter, sketch::Sketch, conservative::Sketch);

#[cfg(test)]
mod tests {
    use super::{Count, conservative, exact, sketch};
    use std::f64::consts::E;

    struct Random(u64);

    impl Random {
        fn next(&mut self) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            self.0 >> 11
        }
        /// Od 0 do 1.
        fn part(&mut self) -> f64 {
            self.next() as f64 / (1u64 << 53) as f64
        }
        /// Redni broj reči: mali su česti, veliki retki (oko Zipfove raspodele).
        fn rank(&mut self, words: usize) -> usize {
            ((words as f64).powf(self.part()) as usize).min(words) - 1
        }
    }

    fn word(i: usize) -> String {
        format!("reč {i}")
    }

    fn feed(counters: &mut [&mut dyn Count], ranks: &[usize]) {
        for &rank in ranks {
            let word = word(rank);
            counters.iter_mut().for_each(|counter| counter.add(&word));
        }
    }

    /// Pravilo sa stranice: nikad manje od pravog broja, a oprezno dodavanje
    /// nikad više od običnog.
    #[test]
    fn never_below_the_truth() {
        for seed in 1..=5 {
            for (width, rows) in [(8, 1), (64, 3), (1_024, 5)] {
                let mut random = Random(seed);
                let ranks: Vec<usize> = (0..20_000).map(|_| random.rank(5_000)).collect();
                let mut real = exact::Counter::default();
                let mut plain = sketch::Sketch::new(width, rows);
                let mut careful = conservative::Sketch::new(width, rows);
                feed(&mut [&mut real, &mut plain, &mut careful], &ranks);
                for i in 0..6_000 {
                    let word = word(i);
                    let (real, plain) = (real.count(&word), plain.count(&word));
                    let careful = careful.count(&word);
                    assert!(real <= careful && careful <= plain);
                }
            }
        }
    }

    /// Granica: višak preko e · N / w ima u proseku najviše e^-d pitanja, a
    /// u jednom redu je prosečan višak oko N / w.
    #[test]
    fn error_bound() {
        let (width, words, total) = (512, 20_000, 200_000);
        for rows in 1..=5 {
            for zipf in [false, true] {
                let (mut over, mut asked, mut extra) = (0, 0, 0);
                for seed in 1..=5 {
                    let mut random = Random(seed * 77);
                    let mut real = vec![0u64; words];
                    let mut sketch = sketch::Sketch::new(width, rows);
                    // Svaki krug ima druge reči, dakle i druge sudare.
                    let name = |i: usize| format!("{seed} {i}");
                    for _ in 0..total {
                        let i = if zipf {
                            random.rank(words)
                        } else {
                            random.next() as usize % words
                        };
                        real[i] += 1;
                        sketch.add(&name(i));
                    }
                    for (i, &real) in real.iter().enumerate() {
                        let more = sketch.count(&name(i)) - real;
                        extra += more;
                        asked += 1;
                        over += usize::from(more as f64 > E * total as f64 / width as f64);
                    }
                }
                let share = over as f64 / asked as f64;
                assert!(share <= (-(rows as f64)).exp(), "{rows} {zipf} {share}");
                if rows == 1 {
                    let mean = extra as f64 / asked as f64;
                    let expected = total as f64 / width as f64;
                    assert!((mean / expected - 1.0).abs() < 0.2, "{zipf} {mean}");
                }
            }
        }
    }

    /// Veličina iz tražene greške: 0,1 % i 1 % daju 4.096 brojača u 5 redova.
    #[test]
    fn size_from_error() {
        let mut chosen = sketch::Sketch::with_error(0.001, 0.01);
        let mut same = sketch::Sketch::new(4_096, 5);
        chosen.add("mango");
        same.add("mango");
        // Spajanje prima samo istu veličinu.
        same.merge(&chosen);
        assert_eq!(same.count("mango"), 2);
    }

    /// Posle povlačenja je sve kao da tih reči nije ni bilo.
    #[test]
    fn removal_is_exact_undo() {
        let mut random = Random(5);
        let kept: Vec<usize> = (0..5_000).map(|_| random.rank(2_000)).collect();
        let gone: Vec<usize> = (0..5_000).map(|_| random.rank(2_000)).collect();
        let (mut one, mut two) = (sketch::Sketch::new(256, 4), sketch::Sketch::new(256, 4));
        feed(&mut [&mut one], &gone);
        feed(&mut [&mut one, &mut two], &kept);
        gone.iter().for_each(|&i| one.remove(&word(i)));
        assert!((0..3_000).all(|i| one.count(&word(i)) == two.count(&word(i))));
    }

    /// Dva dela spojena daju isto što i sve odjednom.
    #[test]
    fn merge_is_the_same_as_together() {
        let mut random = Random(6);
        let ranks: Vec<usize> = (0..9_000).map(|_| random.rank(2_000)).collect();
        let mut all = sketch::Sketch::new(256, 4);
        let (mut one, mut two) = (sketch::Sketch::new(256, 4), sketch::Sketch::new(256, 4));
        feed(&mut [&mut all], &ranks);
        feed(&mut [&mut one], &ranks[..4_000]);
        feed(&mut [&mut two], &ranks[4_000..]);
        one.merge(&two);
        assert!((0..3_000).all(|i| one.count(&word(i)) == all.count(&word(i))));
    }
}
