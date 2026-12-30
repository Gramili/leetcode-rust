//! Slučajan izbor po težini: ko ima dvaput veću težinu, bira se dvaput češće.
//!
//! Slučajan broj daje pozivalac: `below(n)` vraća broj manji od n, svaki sa
//! istom šansom. Sve je u celim brojevima, pa zaokruživanje ne menja šanse.

/// Zbirovi težina do svakog člana, uključujući i njega. Priprema je O(n),
/// a izbor O(log n).
#[derive(Debug, Clone)]
pub struct Weighted {
    ends: Vec<u64>,
}

impl Weighted {
    /// `None` kad nema koga da se bira (sve težine su 0) ili zbir ne staje
    /// u `u64`.
    pub fn new(weights: &[u64]) -> Option<Self> {
        let mut total = 0u64;
        let ends = weights.iter().map(|&w| {
            total = total.checked_add(w)?;
            Some(total)
        });
        let ends = ends.collect::<Option<Vec<_>>>()?;
        (total > 0).then_some(Self { ends })
    }

    pub fn total(&self) -> u64 {
        self.ends.last().copied().unwrap_or(0)
    }

    /// Mesto izabranog člana.
    pub fn pick(&self, below: impl FnOnce(u64) -> u64) -> usize {
        let point = below(self.total());
        // Prvi čiji je kraj strogo iza tačke. Sa `<` umesto `<=` bi član
        // težine 0 mogao da bude izabran, a prvi bi dobio jednu šansu više.
        self.ends.partition_point(|&end| end <= point)
    }
}

/// Isti izbor bez pripreme: težine se redom oduzimaju. Za jedan izbor, ili
/// kad se težine menjaju pred svaki.
pub fn pick_in_order(weights: &[u64], below: impl FnOnce(u64) -> u64) -> Option<usize> {
    let total = weights
        .iter()
        .try_fold(0u64, |sum, &w| sum.checked_add(w))?;
    if total == 0 {
        return None;
    }
    let mut point = below(total);
    weights.iter().position(|&w| {
        let here = point < w;
        if !here {
            point -= w;
        }
        here
    })
}

/// Alias method: izbor je O(1), a priprema O(n), ali skuplja od zbirova.
/// Svaki član ima stubac iste visine, a u stupcu su najviše dva člana.
#[derive(Debug, Clone)]
pub struct Alias {
    // Donji deo stupca pripada njegovom članu, a ostatak drugom.
    columns: Vec<(u64, usize)>,
    height: u64,
}

impl Alias {
    /// `None` kao kod `Weighted`, i kad zbir puta broj članova ne staje
    /// u `u64`.
    pub fn new(weights: &[u64]) -> Option<Self> {
        let n = weights.len() as u64;
        let height = weights
            .iter()
            .try_fold(0u64, |sum, &w| sum.checked_add(w))?;
        if height == 0 {
            return None;
        }
        height.checked_mul(n)?;
        // Težina puta n: ukupno je tada tačno n stubaca visine `height`.
        let mut left: Vec<u64> = weights.iter().map(|&w| w * n).collect();
        let mut columns: Vec<(u64, usize)> = (0..weights.len()).map(|i| (height, i)).collect();
        let (mut small, mut large): (Vec<usize>, Vec<usize>) =
            (0..weights.len()).partition(|&i| left[i] < height);
        while let Some(i) = small.pop() {
            // Prosek je tačno `height`: dok nekom fali, neko ima dovoljno.
            let rich = *large.last().expect("neko ima bar prosek");
            columns[i] = (left[i], rich);
            left[rich] -= height - left[i];
            if left[rich] < height {
                large.pop();
                small.push(rich);
            }
        }
        Some(Self { columns, height })
    }

    /// Mesto izabranog člana. Jedan slučajan broj daje i stubac i visinu.
    pub fn pick(&self, below: impl FnOnce(u64) -> u64) -> usize {
        let point = below(self.columns.len() as u64 * self.height);
        let column = (point / self.height) as usize;
        let (own, other) = self.columns[column];
        if point % self.height < own {
            column
        } else {
            other
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Prolazi kroz sve ishode slučajnog broja, pa je raspodela tačna.
    fn counts(n: usize, all: u64, pick: impl Fn(u64) -> usize) -> Vec<u64> {
        let mut seen = vec![0; n];
        (0..all).for_each(|point| seen[pick(point)] += 1);
        seen
    }

    #[test]
    fn every_outcome_matches_the_weights() {
        // Sve četvorke težina od 0 do 4.
        for code in 1..625u64 {
            let weights: Vec<u64> = (0..4).map(|i| code / 5u64.pow(i) % 5).collect();
            let total: u64 = weights.iter().sum();
            let sums = Weighted::new(&weights).unwrap();
            assert_eq!(sums.total(), total);
            assert_eq!(counts(4, total, |p| sums.pick(|_| p)), weights);
            let in_order = counts(4, total, |p| pick_in_order(&weights, |_| p).unwrap());
            assert_eq!(in_order, weights);
            // Alias ima n puta više ishoda, pa i svaki član n puta više.
            let alias = Alias::new(&weights).unwrap();
            let expected: Vec<u64> = weights.iter().map(|w| w * 4).collect();
            assert_eq!(counts(4, total * 4, |p| alias.pick(|_| p)), expected);
        }
    }

    #[test]
    fn asks_for_the_right_range() {
        let ask = |expected: u64| {
            move |n: u64| {
                assert_eq!(n, expected);
                n - 1
            }
        };
        assert_eq!(Weighted::new(&[3, 0, 2, 0]).unwrap().pick(ask(5)), 2);
        assert_eq!(pick_in_order(&[3, 0, 2, 0], ask(5)), Some(2));
        Alias::new(&[3, 0, 2, 0]).unwrap().pick(ask(20));
    }

    #[test]
    fn nothing_to_pick_and_overflow() {
        for weights in [&[][..], &[0], &[0, 0], &[u64::MAX, 1]] {
            assert!(Weighted::new(weights).is_none());
            assert!(Alias::new(weights).is_none());
            assert_eq!(pick_in_order(weights, |_| 0), None);
        }
        assert!(Weighted::new(&[u64::MAX]).is_some());
        assert!(Alias::new(&[u64::MAX / 2, 1, 1]).is_none());
    }
}
