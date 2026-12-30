//! Brojevi od 0 do n - 1 se izdaju i vraćaju: portovi, sedišta, mesta u nizu.

/// Bilo koji slobodan broj, O(1) po pozivu.
///
/// Slobodna mesta čine lanac upisan u sam niz: svako pamti sledeće slobodno.
/// Izdato mesto nosi oznaku `TAKEN`, pa se dvostruko vraćanje primeti.
#[derive(Debug, Clone)]
pub struct NumberPool {
    next: Vec<u32>,
    first: u32,
    free: usize,
}

const TAKEN: u32 = u32::MAX;
const END: u32 = u32::MAX - 1;

impl NumberPool {
    /// # Panics
    /// Kad brojeva ima preko oko četiri milijarde.
    pub fn new(size: usize) -> Self {
        assert!(size < END as usize, "previše brojeva za u32");
        let mut next: Vec<u32> = (1..=size as u32).collect();
        if let Some(last) = next.last_mut() {
            *last = END;
        }
        Self {
            first: if size == 0 { END } else { 0 },
            next,
            free: size,
        }
    }

    /// Poslednji vraćen se izdaje prvi.
    pub fn take(&mut self) -> Option<usize> {
        if self.first == END {
            return None;
        }
        let number = self.first as usize;
        self.first = std::mem::replace(&mut self.next[number], TAKEN);
        self.free -= 1;
        Some(number)
    }

    pub fn is_free(&self, number: usize) -> bool {
        self.next.get(number).is_some_and(|&next| next != TAKEN)
    }

    /// `false` ako broj nije bio izdat, ili uopšte ne postoji.
    pub fn give_back(&mut self, number: usize) -> bool {
        if self.next.get(number) != Some(&TAKEN) {
            return false;
        }
        self.next[number] = self.first;
        self.first = number as u32;
        self.free += 1;
        true
    }

    pub fn free(&self) -> usize {
        self.free
    }
}

/// Uvek najmanji slobodan broj, a troši oko jedan bit po broju.
///
/// Dole je bit za svaki broj, a iznad bit za svaku reč od 64 koji kaže ima
/// li u njoj slobodnih. Za milion brojeva su to četiri sprata.
#[derive(Debug, Clone)]
pub struct LowestFree {
    size: usize,
    levels: Vec<Vec<u64>>,
}

impl LowestFree {
    pub fn new(size: usize) -> Self {
        let (mut levels, mut count) = (Vec::new(), size);
        loop {
            let mut words = vec![u64::MAX; count.div_ceil(64).max(1)];
            if !count.is_multiple_of(64) || count == 0 {
                // U poslednjoj reči postoje samo bitovi do `count`.
                words[count / 64] = (1 << (count % 64)) - 1;
            }
            count = words.len();
            levels.push(words);
            if count == 1 {
                return Self { size, levels };
            }
        }
    }

    pub fn take(&mut self) -> Option<usize> {
        let mut at = 0;
        for words in self.levels.iter().rev() {
            let word = words[at];
            if word == 0 {
                return None;
            }
            at = at * 64 + word.trailing_zeros() as usize;
        }
        self.reserve(at);
        Some(at)
    }

    /// Zauzima baš zadat broj. `false` ako je već izdat ili ne postoji.
    pub fn reserve(&mut self, number: usize) -> bool {
        if !self.is_free(number) {
            return false;
        }
        let mut at = number;
        for words in &mut self.levels {
            words[at / 64] &= !(1 << (at % 64));
            if words[at / 64] != 0 {
                break;
            }
            // Reč je ostala bez slobodnih, pa to mora da zna i sprat iznad.
            at /= 64;
        }
        true
    }

    pub fn is_free(&self, number: usize) -> bool {
        number < self.size && self.levels[0][number / 64] >> (number % 64) & 1 == 1
    }

    /// `false` ako broj nije bio izdat, ili uopšte ne postoji.
    pub fn give_back(&mut self, number: usize) -> bool {
        if number >= self.size || self.is_free(number) {
            return false;
        }
        let mut at = number;
        for words in &mut self.levels {
            let before = words[at / 64];
            words[at / 64] = before | 1 << (at % 64);
            if before != 0 {
                break;
            }
            at /= 64;
        }
        true
    }
}

/// Najmanji broj od `from` naviše kog nema među zauzetima. Jedan prolaz,
/// bez uređivanja; ponavljanja i brojevi van opsega ne smetaju.
pub fn first_free(used: &[u64], from: u64) -> u64 {
    // Od n zauzetih bar jedan od prvih n + 1 brojeva je slobodan.
    let mut seen = vec![false; used.len() + 1];
    for &number in used {
        let place = number
            .checked_sub(from)
            .and_then(|p| usize::try_from(p).ok());
        if let Some(seen) = place.and_then(|p| seen.get_mut(p)) {
            *seen = true;
        }
    }
    let hole = seen.iter().position(|&seen| !seen);
    from + hole.unwrap_or(used.len()) as u64
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    #[test]
    fn returned_twice_is_not_issued_twice() {
        let mut pool = NumberPool::new(3);
        assert_eq!([pool.take(), pool.take()], [Some(0), Some(1)]);
        assert!(pool.give_back(0) && !pool.give_back(0));
        assert!(!pool.give_back(2) && !pool.give_back(99));
        assert_eq!([pool.take(), pool.take()], [Some(0), Some(2)]);
        assert_eq!((pool.take(), pool.free()), (None, 0));
        assert_eq!(NumberPool::new(0).take(), None);
        assert_eq!(LowestFree::new(0).take(), None);
        assert!(!LowestFree::new(0).give_back(0));
    }

    /// Nasumični pozivi, prema uređenom skupu slobodnih.
    #[test]
    fn both_pools_match_a_plain_set() {
        let mut seed = 23u64;
        let mut below = |limit: usize| {
            seed = seed * 48271 % 2147483647;
            seed as usize % limit
        };
        for size in [1, 2, 63, 64, 65, 200, 4096, 4097] {
            let (mut any, mut lowest) = (NumberPool::new(size), LowestFree::new(size));
            let mut any_free: BTreeSet<usize> = (0..size).collect();
            let mut low_free = any_free.clone();
            for step in 0..6 * size + 50 {
                // Prvo se skoro sve izda, pa se izdavanje i vraćanje mešaju.
                if step < size || below(2) == 0 {
                    let number = any.take();
                    assert_eq!(number.is_some(), !any_free.is_empty());
                    assert!(number.is_none_or(|n| any_free.remove(&n)));
                    assert_eq!(lowest.take(), low_free.pop_first());
                } else {
                    let number = below(size + 2);
                    let known = number < size;
                    assert_eq!(any.give_back(number), known && any_free.insert(number));
                    assert_eq!(lowest.give_back(number), known && low_free.insert(number));
                    let wanted = below(size);
                    assert_eq!(lowest.reserve(wanted), low_free.remove(&wanted));
                }
                let asked = below(size);
                assert_eq!(any.is_free(asked), any_free.contains(&asked));
                assert_eq!(lowest.is_free(asked), low_free.contains(&asked));
                assert_eq!(any.free(), any_free.len());
            }
        }
    }

    #[test]
    fn first_free_skips_noise() {
        assert_eq!(first_free(&[], 1), 1);
        assert_eq!(first_free(&[3, 1, 1, 0, u64::MAX], 1), 2);
        assert_eq!(first_free(&[1, 2, 3], 1), 4);
        assert_eq!(first_free(&[1000, 1002, 1001, 5], 1000), 1003);
    }
}
