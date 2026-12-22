//! Poslovi više korisnika naizmenično: ko ima hiljade, ne blokira ostale.

use std::collections::{HashMap, HashSet, VecDeque};
use std::hash::Hash;

/// Red po ključu (korisnik, sajt, izvor) i krug ključeva koji nešto čekaju.
/// Dodavanje i uzimanje su O(1), ma koliko ključeva bilo.
///
/// Važi uvek: ključ je u krugu tačno jednom ako ima poslova, inače ga nema
/// ni u mapi, pa memorija ne raste sa brojem ranije viđenih ključeva.
#[derive(Debug)]
pub struct FairQueue<K, T> {
    waiting: HashMap<K, VecDeque<T>>,
    turn: VecDeque<K>,
    len: usize,
}

impl<K, T> Default for FairQueue<K, T> {
    fn default() -> Self {
        Self {
            waiting: HashMap::new(),
            turn: VecDeque::new(),
            len: 0,
        }
    }
}

impl<K: Hash + Eq + Clone, T> FairQueue<K, T> {
    pub fn push(&mut self, key: K, job: T) {
        let jobs = self.waiting.entry(key.clone()).or_default();
        if jobs.is_empty() {
            // Prvi posao: ključ staje na kraj kruga. Samo tada, inače bi
            // jedan korisnik imao više mesta.
            self.turn.push_back(key);
        }
        jobs.push_back(job);
        self.len += 1;
    }

    /// Sledeći posao: po jedan od svakog ključa, a unutar ključa po redu.
    pub fn pop(&mut self) -> Option<(K, T)> {
        let key = self.turn.pop_front()?;
        let jobs = self.waiting.get_mut(&key)?;
        let job = jobs.pop_front()?;
        self.len -= 1;
        if jobs.is_empty() {
            self.waiting.remove(&key);
        } else {
            self.turn.push_back(key.clone());
        }
        Some((key, job))
    }

    /// Odbacuje sve poslove jednog ključa (odjavljen korisnik). O(ključeva).
    pub fn remove(&mut self, key: &K) -> Vec<T> {
        let Some(jobs) = self.waiting.remove(key) else {
            return Vec::new();
        };
        self.turn.retain(|k| k != key);
        self.len -= jobs.len();
        jobs.into()
    }

    pub fn len(&self) -> usize {
        self.len
    }

    pub fn is_empty(&self) -> bool {
        self.len == 0
    }
}

/// Svi izvori su poznati unapred: po jedan iz svakog, dok svi ne presuše.
/// Potrošeni se izbace jednom na kraju kruga, pa je ukupno O(n).
pub fn interleave<T>(sources: Vec<Vec<T>>) -> Vec<T> {
    let mut out = Vec::with_capacity(sources.iter().map(Vec::len).sum());
    let mut left: Vec<_> = sources.into_iter().map(Vec::into_iter).collect();
    while !left.is_empty() {
        out.extend(left.iter_mut().filter_map(Iterator::next));
        left.retain(|source| source.len() > 0);
    }
    out
}

/// Prost oblik za poređenje: jedan zajednički spisak, i za svaki krug traženje
/// prvog posla svakog ključa. Kvadratno kad jedan ključ ima mnogo poslova.
pub fn interleave_naive<K: Hash + Eq + Clone, T>(mut jobs: Vec<(K, T)>) -> Vec<(K, T)> {
    let mut out = Vec::with_capacity(jobs.len());
    while !jobs.is_empty() {
        let mut served = HashSet::new();
        let (now, later): (Vec<_>, Vec<_>) = jobs
            .into_iter()
            .partition(|(key, _)| served.insert(key.clone()));
        out.extend(now);
        jobs = later;
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_long_queue_does_not_block_others() {
        let mut queue = FairQueue::default();
        for i in 0..1000 {
            queue.push("big", i);
        }
        queue.push("small", 7);
        assert_eq!(queue.pop(), Some(("big", 0)));
        assert_eq!(queue.pop(), Some(("small", 7)));
        assert_eq!(queue.pop(), Some(("big", 1)));
        assert_eq!(queue.len(), 998);
        // Potrošen ključ se vraća na kraj, i ne ostaje u mapi.
        assert_eq!((queue.waiting.len(), queue.turn.len()), (1, 1));
        queue.push("small", 8);
        assert_eq!(queue.remove(&"big").len(), 998);
        assert_eq!(queue.remove(&"nobody"), Vec::<i32>::new());
        assert_eq!(queue.pop(), Some(("small", 8)));
        assert_eq!(queue.pop(), None);
        assert!(queue.is_empty() && queue.waiting.is_empty());
    }

    #[test]
    fn three_ways_agree() {
        let mut seed = 11u64;
        let mut below = |limit: u64| {
            seed = seed * 48271 % 2147483647;
            seed % limit
        };
        for round in 0..400 {
            let keys = 1 + round % 7;
            let jobs: Vec<(u64, usize)> = (0..below(40) as usize)
                .map(|i| (below(keys).min(below(keys)), i))
                .collect();
            let mut queue = FairQueue::default();
            // Red ključeva je red njihovog prvog posla.
            let mut order: Vec<u64> = Vec::new();
            for &(key, job) in &jobs {
                queue.push(key, job);
                if !order.contains(&key) {
                    order.push(key);
                }
            }
            let served: Vec<_> = std::iter::from_fn(|| queue.pop()).collect();
            // Prosti oblik u krugu ide po dolasku posla, a red po redu ključeva;
            // isti poslovi ipak moraju da budu u istom krugu.
            let rounds = |all: &[(u64, usize)]| {
                let nth = |i: usize| all[..i].iter().filter(|j| j.0 == all[i].0).count();
                let order: Vec<usize> = (0..all.len()).map(nth).collect();
                assert!(order.is_sorted(), "neko je preskočen");
                let mut pairs: Vec<_> = order.into_iter().zip(all.iter().copied()).collect();
                pairs.sort_unstable();
                pairs
            };
            assert_eq!(rounds(&served), rounds(&interleave_naive(jobs.clone())));
            let of = |k: &u64| jobs.iter().copied().filter(|j| j.0 == *k).collect();
            let sources: Vec<Vec<(u64, usize)>> = order.iter().map(of).collect();
            assert_eq!(served, interleave(sources));
        }
    }

    /// Nasumično dodavanje i uzimanje: u krugu je svaki ključ koji čeka, jednom.
    #[test]
    fn turn_and_map_stay_together() {
        let (mut queue, mut seed) = (FairQueue::default(), 5u64);
        for i in 0..20_000 {
            seed = seed * 48271 % 2147483647;
            if seed % 5 < 2 {
                queue.pop();
            } else if seed % 97 == 0 {
                queue.remove(&(seed / 100 % 9));
            } else {
                queue.push(seed / 100 % 9, i);
            }
            assert_eq!(queue.turn.len(), queue.waiting.len());
            assert!(queue.turn.iter().all(|k| !queue.waiting[k].is_empty()));
            let total: usize = queue.waiting.values().map(VecDeque::len).sum();
            assert_eq!(queue.len(), total);
        }
    }
}
