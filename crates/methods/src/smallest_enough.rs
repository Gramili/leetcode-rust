//! Svaki zahtev traži resurs bar zadate veličine (grupa i sala, pošiljka i
//! vozilo), a svaki resurs se daje samo jednom. Cilj je što više
//! ispunjenih zahteva.
//!
//! `assign` je za slučaj kad su svi zahtevi poznati unapred, a `Available`
//! kad stižu jedan po jedan.

use std::collections::BTreeMap;

/// Za svaki zahtev mesto dodeljenog resursa, ili `None`.
///
/// Zahtevi se uzimaju od najmanjeg, i svaki dobija najmanji slobodan resurs
/// koji mu je dovoljan. Kad nema za sve, ostaju bez resursa najveći zahtevi.
/// Vreme O(m log m + n log n).
pub fn assign<S: Ord>(needs: &[S], sizes: &[S]) -> Vec<Option<usize>> {
    let mut by_need: Vec<usize> = (0..needs.len()).collect();
    let mut by_size: Vec<usize> = (0..sizes.len()).collect();
    // Drugi član čuva redosled iz ulaza među jednakima.
    by_need.sort_unstable_by_key(|&i| (&needs[i], i));
    by_size.sort_unstable_by_key(|&i| (&sizes[i], i));
    let mut given = vec![None; needs.len()];
    let mut free = by_size.into_iter();
    for request in by_need {
        // Resurs premali za ovaj zahtev premali je i za sve posle njega,
        // pa sme da se preskoči zauvek.
        match free.find(|&i| sizes[i] >= needs[request]) {
            Some(resource) => given[request] = Some(resource),
            None => break,
        }
    }
    given
}

/// Slobodni resursi, za zahteve koji stižu jedan po jedan.
#[derive(Debug, Clone)]
pub struct Available<S, T> {
    // Uz svaku veličinu svi slobodni te veličine. Prazan spisak se ne čuva.
    by_size: BTreeMap<S, Vec<T>>,
}

impl<S: Ord + Clone, T> Available<S, T> {
    pub fn new() -> Self {
        Self {
            by_size: BTreeMap::new(),
        }
    }

    /// Dodaje slobodan resurs, nov ili vraćen. O(log n).
    pub fn put(&mut self, size: S, resource: T) {
        self.by_size.entry(size).or_default().push(resource);
    }

    /// Uzima najmanji slobodan resurs veličine bar `need`. O(log n).
    pub fn take(&mut self, need: &S) -> Option<(S, T)> {
        let (size, same) = self.by_size.range_mut(need..).next()?;
        let size = size.clone();
        let resource = same.pop()?;
        if same.is_empty() {
            self.by_size.remove(&size);
        }
        Some((size, resource))
    }

    pub fn is_empty(&self) -> bool {
        self.by_size.is_empty()
    }
}

impl<S: Ord + Clone, T> Default for Available<S, T> {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Najviše ispunjenih zahteva, probom svih dodela.
    fn best(needs: &[u32], sizes: &mut Vec<u32>) -> usize {
        let Some((&need, rest)) = needs.split_first() else {
            return 0;
        };
        let mut most = best(rest, sizes);
        for i in 0..sizes.len() {
            if sizes[i] >= need {
                let size = sizes.swap_remove(i);
                most = most.max(1 + best(rest, sizes));
                sizes.push(size);
                let last = sizes.len() - 1;
                sizes.swap(i, last);
            }
        }
        most
    }

    #[test]
    fn as_many_as_trying_everything() {
        let mut seed = 7_u32;
        let mut next = |below: u32| {
            seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
            (seed >> 16) % below
        };
        for _ in 0..2_000 {
            let needs: Vec<u32> = (0..next(6)).map(|_| next(8)).collect();
            let sizes: Vec<u32> = (0..next(6)).map(|_| next(8)).collect();
            let most = best(&needs, &mut sizes.clone());

            let given = assign(&needs, &sizes);
            let mut used = vec![false; sizes.len()];
            for (need, resource) in needs.iter().zip(&given) {
                if let Some(i) = *resource {
                    assert!(sizes[i] >= *need);
                    assert!(!std::mem::replace(&mut used[i], true));
                }
            }
            assert_eq!(given.iter().flatten().count(), most);

            // Redosled dolaska ne menja broj ispunjenih, samo koji su to.
            let mut free = Available::new();
            for (i, &size) in sizes.iter().enumerate() {
                free.put(size, i);
            }
            let served = needs.iter().filter(|n| free.take(n).is_some()).count();
            assert_eq!(served, most);
        }
    }

    #[test]
    fn smallest_enough_then_returned() {
        // Prvi dovoljan bi grupi od 3 dao salu za 50, i grupa od 40 bi
        // ostala bez mesta.
        assert_eq!(assign(&[3, 40], &[50, 4]), [Some(1), Some(0)]);
        // Kad nema za sve, bez resursa ostaje najveći zahtev.
        assert_eq!(assign(&[9, 2, 5], &[6, 9]), [None, Some(0), Some(1)]);

        let mut free = Available::new();
        free.put(4, "mala");
        free.put(50, "velika");
        assert_eq!(free.take(&3), Some((4, "mala")));
        assert_eq!(free.take(&3), Some((50, "velika")));
        assert_eq!(free.take(&3), None);
        assert!(free.is_empty());
        free.put(4, "mala");
        assert_eq!(free.take(&5), None);
        assert_eq!(free.take(&4), Some((4, "mala")));
    }
}
