//! Medijana ili percentil poslednjih k merenja, uživo: p95 vremena
//! odgovora, izglađivanje senzora koji ponekad poskoči.
//!
//! Prozor se drži kao uređen niz. Novo merenje je O(k), ali je to jedno
//! pomeranje bloka memorije, pa je do nekoliko stotina merenja brže od dva
//! uređena skupa. Čitanje bilo kog percentila je jedan pristup nizu.

use std::cmp::Ordering;
use std::collections::VecDeque;

/// Poslednjih `size` merenja, i njihov redosled po veličini.
///
/// ```
/// use methods::rolling_ranks::RollingRanks;
///
/// let mut times = RollingRanks::by(4, f64::total_cmp);
/// for ms in [12.0, 900.0, 11.0, 13.0, 14.0] {
///     times.push(ms);
/// }
/// // Merenje 12 je ispalo; ostala su 11, 13, 14 i 900.
/// assert_eq!(times.percentile(50.0), Some(13.0));
/// assert_eq!(times.percentile(95.0), Some(900.0));
/// assert_eq!(times.middle(), Some((13.0, 14.0)));
/// ```
#[derive(Clone, Debug)]
pub struct RollingRanks<T> {
    size: usize,
    // Redom kojim su stigla, da se zna koje ispada.
    recent: VecDeque<T>,
    sorted: Vec<T>,
    compare: fn(&T, &T) -> Ordering,
}

impl<T: Copy + Ord> RollingRanks<T> {
    pub fn new(size: usize) -> Self {
        Self::by(size, T::cmp)
    }
}

impl<T: Copy> RollingRanks<T> {
    /// Za tipove bez potpunog poretka: `RollingRanks::by(100, f64::total_cmp)`.
    pub fn by(size: usize, compare: fn(&T, &T) -> Ordering) -> Self {
        assert!(size > 0, "prozor mora da ima bar jedno merenje");
        RollingRanks {
            size,
            recent: VecDeque::with_capacity(size),
            sorted: Vec::with_capacity(size),
            compare,
        }
    }

    /// Novo merenje; kad je prozor pun, najstarije ispada.
    pub fn push(&mut self, value: T) {
        let compare = self.compare;
        let to = self
            .sorted
            .partition_point(|x| compare(x, &value) == Ordering::Less);
        if self.recent.len() < self.size {
            self.sorted.insert(to, value);
        } else if let Some(oldest) = self.recent.pop_front() {
            let from = self
                .sorted
                .partition_point(|x| compare(x, &oldest) == Ordering::Less);
            // Pomera se samo ono između starog i novog mesta.
            if from < to {
                self.sorted.copy_within(from + 1..to, from);
                self.sorted[to - 1] = value;
            } else {
                self.sorted.copy_within(to..from, to + 1);
                self.sorted[to] = value;
            }
        }
        self.recent.push_back(value);
    }

    /// Najmanje merenje od kog bar `percent` odsto prozora nije veće.
    pub fn percentile(&self, percent: f64) -> Option<T> {
        // Prvo množenje: 7 / 100 · 100 bi dalo malo više od 7.
        let rank = (percent.clamp(0.0, 100.0) * self.sorted.len() as f64 / 100.0).ceil() as usize;
        self.sorted.get(rank.saturating_sub(1)).copied()
    }

    /// Dva srednja merenja; kod neparnog broja isto dvaput. Medijana je
    /// njihov prosek, a kako se računa zavisi od tipa.
    pub fn middle(&self) -> Option<(T, T)> {
        let n = self.sorted.len();
        let high = *self.sorted.get(n / 2)?;
        Some((self.sorted[(n - 1) / 2], high))
    }

    pub fn len(&self) -> usize {
        self.sorted.len()
    }

    pub fn is_empty(&self) -> bool {
        self.sorted.is_empty()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn same_as_sorting_every_window() {
        let mut seed = 3_u32;
        let mut next = |below: u32| {
            seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
            (seed >> 16) % below
        };
        for size in [1, 2, 3, 7, 20] {
            // Malo različitih vrednosti, da jednakih bude mnogo.
            for range in [3, 1_000] {
                let mut live = RollingRanks::new(size);
                let mut all = Vec::new();
                assert_eq!((live.percentile(50.0), live.middle()), (None, None));
                for _ in 0..300 {
                    let value = next(range);
                    live.push(value);
                    all.push(value);
                    let mut window = all[all.len().saturating_sub(size)..].to_vec();
                    window.sort_unstable();
                    assert_eq!(live.sorted, window);
                    let n = window.len();
                    assert_eq!(live.middle(), Some((window[(n - 1) / 2], window[n / 2])));
                    for percent in [0.0, 50.0, 95.0, 100.0] {
                        let got = live.percentile(percent).unwrap();
                        let enough = |x: u32| {
                            window.iter().filter(|w| **w <= x).count() as f64
                                >= percent * n as f64 / 100.0
                        };
                        let first = *window.iter().find(|x| enough(**x)).unwrap();
                        assert_eq!(got, first);
                    }
                }
            }
        }
    }

    #[test]
    fn percentile_of_a_hundred_is_the_rank() {
        let mut live = RollingRanks::new(100);
        (1..=100).for_each(|value| live.push(value));
        for percent in 1..=100 {
            assert_eq!(live.percentile(f64::from(percent)), Some(percent));
        }
    }

    #[test]
    fn nan_has_its_place() {
        let mut live = RollingRanks::by(2, f64::total_cmp);
        for value in [f64::NAN, 1.0, 2.0] {
            live.push(value);
        }
        // NaN je ispao iz prozora i nije ostavio trag.
        assert_eq!(live.middle(), Some((1.0, 2.0)));
        assert_eq!(live.len(), 2);
        assert!(!live.is_empty());
    }
}
