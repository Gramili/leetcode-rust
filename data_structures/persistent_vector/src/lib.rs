//! Persistent vector: svaka izmena može da ostavi staru verziju čitljivom.
//! Tri načina: kopija po verziji, spisak izmena i stablo čije delove dele
//! sve verzije.
//!
//! Broj dece mora da bude stepen dvojke, i to se vidi pri prevođenju:
//! ```compile_fail,E0080
//! use ds_persistent_vector::vector::Vector;
//! let mut now: Vector<u32, 3> = Vector::new();
//! now.push(1);
//! ```
//! Nova verzija ne traži da element ume da se kopira:
//! ```
//! use ds_persistent_vector::vector::Vector;
//! struct Plain;
//! fn save(now: &Vector<Plain>) -> Vector<Plain> { now.clone() }
//! ```

pub mod changes;
pub mod clones;
pub mod vector;

/// Stablo sa spiskom sačuvanih verzija, u obliku kakav imaju ostala dva.
pub mod kept {
    use crate::vector::Vector;

    pub struct History<const B: usize = 32> {
        pub now: Vector<u32, B>,
        pub saved: Vec<Vector<u32, B>>,
    }
}

/// Zajednički oblik, za testove i merenje.
pub trait Versions {
    /// Da li je svaka verzija cela kopija.
    const COPIES: bool = false;
    fn start(items: &[u32]) -> Self;
    fn save(&mut self);
    fn set(&mut self, at: usize, value: u32) -> bool;
    fn push(&mut self, value: u32);
    /// Element verzije, a za `None` element sadašnjeg stanja.
    fn read(&self, version: Option<usize>, at: usize) -> Option<u32>;
    fn sum(&self) -> u64;
    fn forget(&mut self);
}

fn total(items: &[u32]) -> u64 {
    items.iter().map(|&x| u64::from(x)).sum()
}

impl Versions for clones::History<u32> {
    const COPIES: bool = true;
    fn start(items: &[u32]) -> Self {
        Self::new(items.to_vec())
    }
    fn save(&mut self) {
        clones::History::save(self);
    }
    fn set(&mut self, at: usize, value: u32) -> bool {
        clones::History::set(self, at, value)
    }
    fn push(&mut self, value: u32) {
        clones::History::push(self, value);
    }
    fn read(&self, version: Option<usize>, at: usize) -> Option<u32> {
        match version {
            Some(k) => self.version(k)?.get(at).copied(),
            None => self.now().get(at).copied(),
        }
    }
    fn sum(&self) -> u64 {
        total(self.now())
    }
    fn forget(&mut self) {
        clones::History::forget(self);
    }
}

impl Versions for changes::History<u32> {
    fn start(items: &[u32]) -> Self {
        Self::new(items.to_vec())
    }
    fn save(&mut self) {
        changes::History::save(self);
    }
    fn set(&mut self, at: usize, value: u32) -> bool {
        changes::History::set(self, at, value)
    }
    fn push(&mut self, value: u32) {
        changes::History::push(self, value);
    }
    fn read(&self, version: Option<usize>, at: usize) -> Option<u32> {
        match version {
            Some(k) => self.version(k, at).copied(),
            None => self.now(at).copied(),
        }
    }
    fn sum(&self) -> u64 {
        total(&self.to_vec())
    }
    fn forget(&mut self) {
        changes::History::forget(self);
    }
}

impl<const B: usize> Versions for kept::History<B> {
    fn start(items: &[u32]) -> Self {
        let mut now = vector::Vector::new();
        for &item in items {
            now.push(item);
        }
        let saved = Vec::new();
        Self { now, saved }
    }
    fn save(&mut self) {
        self.saved.push(self.now.clone());
    }
    fn set(&mut self, at: usize, value: u32) -> bool {
        self.now.set(at, value)
    }
    fn push(&mut self, value: u32) {
        self.now.push(value);
    }
    fn read(&self, version: Option<usize>, at: usize) -> Option<u32> {
        match version {
            Some(k) => self.saved.get(k)?.get(at).copied(),
            None => self.now.get(at).copied(),
        }
    }
    fn sum(&self) -> u64 {
        let mut sum = 0;
        self.now.walk(|items| sum += total(items));
        sum
    }
    fn forget(&mut self) {
        self.saved.clear();
    }
}

#[cfg(test)]
mod tests {
    use super::{Versions, changes, clones, kept, vector::Vector};
    use std::rc::Rc;

    fn all<const B: usize>(v: &Vector<u32, B>) -> Vec<u32> {
        let mut items = Vec::new();
        v.walk(|part| items.extend_from_slice(part));
        items
    }

    /// Adrese listova; isti list u dve verzije ima istu adresu.
    fn leaves<const B: usize>(v: &Vector<u32, B>) -> Vec<*const u32> {
        let mut at = Vec::new();
        v.walk(|part| at.push(part.as_ptr()));
        at
    }

    /// Koliko listova prve verzije ima i druga.
    fn shared<const B: usize>(a: &Vector<u32, B>, b: &Vector<u32, B>) -> usize {
        let b = leaves(b);
        leaves(a).iter().filter(|x| b.contains(x)).count()
    }

    fn made<const B: usize>(n: u32) -> Vector<u32, B> {
        let mut v = Vector::new();
        (0..n).for_each(|x| v.push(x));
        v
    }

    /// Početni primer sa stranice: `* 2=5 * 6=0 7=9 0:2?`.
    fn example<H: Versions>() {
        let mut h = H::start(&[4, 8, 1, 6, 3, 9, 2, 7]);
        h.save();
        assert!(h.set(2, 5));
        h.save();
        assert!(h.set(6, 0) && h.set(7, 9));
        assert_eq!(h.read(Some(0), 2), Some(1));
        let row = |v| (0..8).map(|i| h.read(v, i).unwrap()).collect::<Vec<_>>();
        assert_eq!(row(Some(0)), [4, 8, 1, 6, 3, 9, 2, 7]);
        assert_eq!(row(Some(1)), [4, 8, 5, 6, 3, 9, 2, 7]);
        assert_eq!(row(None), [4, 8, 5, 6, 3, 9, 0, 9]);
        assert_eq!(h.sum(), 44);
    }

    #[test]
    fn page_example() {
        example::<clones::History<u32>>();
        example::<changes::History<u32>>();
        example::<kept::History<2>>();
        example::<kept::History>();
    }

    /// Šta tačno dele verzije na početnom primeru, sa grananjem 2.
    #[test]
    fn page_example_shares_the_rest() {
        let mut now: Vector<u32, 2> = Vector::new();
        [4, 8, 1, 6, 3, 9, 2, 7].iter().for_each(|&x| now.push(x));
        let v0 = now.clone();
        assert_eq!(shared(&v0, &now), 4);
        now.set(2, 5);
        assert_eq!(shared(&v0, &now), 3);
        let v1 = now.clone();
        now.set(6, 0);
        assert_eq!((shared(&v1, &now), shared(&v0, &now)), (3, 2));
        // Isti list opet, a vlasnik je sada jedan: nema nove kopije.
        let before = leaves(&now);
        now.set(7, 9);
        assert_eq!(leaves(&now), before);
    }

    fn edges<H: Versions>() {
        let mut h = H::start(&[]);
        h.save();
        assert!(!h.set(0, 1));
        assert_eq!((h.read(None, 0), h.read(Some(0), 0)), (None, None));
        h.push(7);
        // Stara verzija ne vidi element koji je stigao posle nje.
        assert_eq!((h.read(None, 0), h.read(Some(0), 0)), (Some(7), None));
        assert_eq!((h.read(None, 1), h.read(Some(1), 0)), (None, None));
        h.forget();
        assert_eq!((h.read(None, 0), h.read(Some(0), 0)), (Some(7), None));
    }

    #[test]
    fn edge_cases() {
        edges::<clones::History<u32>>();
        edges::<changes::History<u32>>();
        edges::<kept::History<2>>();
        edges::<kept::History>();
    }

    /// Nasumične izmene: svaka verzija mora da ostane kakva je bila.
    fn same_as_copies<H: Versions>(seed: u64, first: usize) {
        let mut state = seed;
        let mut below = |n: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 16) % n as u64) as usize
        };
        let items: Vec<u32> = (0..first as u32).collect();
        let (mut h, mut now, mut saved) = (H::start(&items), items, vec![]);
        for step in 0..600_u32 {
            match below(10) {
                0..2 => {
                    h.save();
                    saved.push(now.clone());
                }
                2..5 => {
                    h.push(step);
                    now.push(step);
                }
                5 if below(8) == 0 => {
                    h.forget();
                    saved.clear();
                }
                _ => {
                    let at = below(now.len() + 1);
                    assert_eq!(h.set(at, step), at < now.len());
                    if let Some(place) = now.get_mut(at) {
                        *place = step;
                    }
                }
            }
            if step % 50 == 0 {
                for (k, old) in saved.iter().enumerate() {
                    for at in 0..=old.len() {
                        let want = old.get(at).copied();
                        assert_eq!(h.read(Some(k), at), want);
                    }
                }
            }
            let at = below(now.len() + 1);
            assert_eq!(h.read(None, at), now.get(at).copied());
            assert_eq!(h.sum(), super::total(&now));
        }
    }

    #[test]
    fn every_version_stays() {
        for (seed, first) in [(1, 0), (2, 1), (3, 40), (4, 1_100)] {
            same_as_copies::<clones::History<u32>>(seed, first);
            same_as_copies::<changes::History<u32>>(seed, first);
            same_as_copies::<kept::History<2>>(seed, first);
            same_as_copies::<kept::History<4>>(seed, first);
            same_as_copies::<kept::History>(seed, first);
        }
    }

    /// Stablo raste za nivo tek kad je puno, i stari koren ostaje ceo.
    #[test]
    fn growing_keeps_the_old_root() {
        let old: Vector<u32> = made(1_024);
        let mut new = old.clone();
        new.push(1_024);
        assert_eq!(shared(&old, &new), 32);
        assert_eq!((old.len(), new.len()), (1_024, 1_025));
        assert_eq!((old.get(1_024), new.get(1_024)), (None, Some(&1_024)));
        assert_eq!(all(&new), (0..=1_024).collect::<Vec<_>>());
    }

    /// U nizu od milion elemenata jedna izmena prepiše jedan list.
    #[test]
    fn one_change_copies_one_leaf() {
        let old: Vector<u32> = made(1_000_000);
        let mut new = old.clone();
        assert!(new.set(700_000, 5));
        // Bez pretrage svih parova: listovi su na istim rednim brojevima.
        let (a, b) = (leaves(&old), leaves(&new));
        assert_eq!(a.len(), 31_250);
        assert_eq!(a.iter().zip(&b).filter(|(x, y)| x != y).count(), 1);
    }

    /// Iz iste stare verzije mogu da krenu dva različita nastavka.
    #[test]
    fn history_can_branch() {
        let base: Vector<u32, 2> = made(8);
        let (mut left, mut right) = (base.clone(), base.clone());
        left.set(0, 100);
        right.push(200);
        assert_eq!(all(&base), [0, 1, 2, 3, 4, 5, 6, 7]);
        assert_eq!(all(&left), [100, 1, 2, 3, 4, 5, 6, 7]);
        assert_eq!(all(&right), [0, 1, 2, 3, 4, 5, 6, 7, 200]);
    }

    /// Kad stara verzija nestane, izmena opet ide u mestu.
    #[test]
    fn a_dropped_version_frees_the_path() {
        let mut now: Vector<u32> = made(100);
        let old = now.clone();
        let before = leaves(&now);
        drop(old);
        now.set(50, 0);
        assert_eq!(leaves(&now), before);
    }

    /// `make_mut` kopira samo kad vlasnika ima više.
    #[test]
    fn make_mut_copies_only_when_shared() {
        let mut one = Rc::new(vec![1, 2]);
        let place = Rc::as_ptr(&one);
        Rc::make_mut(&mut one)[0] = 5;
        assert_eq!(Rc::as_ptr(&one), place);
        let two = Rc::clone(&one);
        Rc::make_mut(&mut one)[0] = 9;
        assert_ne!(Rc::as_ptr(&one), place);
        assert_eq!((one[0], two[0]), (9, 5));
    }
}
