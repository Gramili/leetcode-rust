//! Isti ključ (sajt, primalac, mašina) sme ponovo tek posle zadatog razmaka.

use std::cmp::Reverse;
use std::collections::{BinaryHeap, HashMap, VecDeque};
use std::hash::Hash;

/// Šta red kaže na pitanje „ima li posla sada“.
#[derive(Debug, PartialEq, Eq)]
pub enum Next<K, T> {
    Ready(K, T),
    /// Poslova ima, ali svi čekaju. Pre ovog trenutka ne vredi pitati.
    WaitUntil(u64),
    Empty,
}

/// Poslovi stižu stalno. Vreme zadaje pozivalac (milisekunde, sekunde,
/// koraci) i ne sme da ide unazad.
///
/// Važi uvek: ključ iz mape je ili među spremnima ili među onima koji
/// miruju, tačno jednom. Kad odmor prođe a posla nema, izlazi iz mape.
#[derive(Debug)]
pub struct CooldownQueue<K, T> {
    gap: u64,
    waiting: HashMap<K, VecDeque<T>>,
    ready: VecDeque<K>,
    /// Razmak je svima isti, pa je red uređen po vremenu sam od sebe.
    resting: VecDeque<(u64, K)>,
}

impl<K: Hash + Eq + Clone, T> CooldownQueue<K, T> {
    pub fn new(gap: u64) -> Self {
        Self {
            gap,
            waiting: HashMap::new(),
            ready: VecDeque::new(),
            resting: VecDeque::new(),
        }
    }

    pub fn push(&mut self, key: K, job: T) {
        if let Some(jobs) = self.waiting.get_mut(&key) {
            // Ključ je već spreman ili miruje: mesto mu se ne menja.
            jobs.push_back(job);
        } else {
            self.waiting.insert(key.clone(), VecDeque::from([job]));
            self.ready.push_back(key);
        }
    }

    /// Sledeći posao čiji ključ sme u trenutku `now`. Razmak se računa od
    /// uzimanja posla, a ne od njegovog završetka.
    pub fn pop(&mut self, now: u64) -> Next<K, T> {
        while self.resting.front().is_some_and(|rest| rest.0 <= now)
            && let Some((_, key)) = self.resting.pop_front()
        {
            if self.waiting[&key].is_empty() {
                self.waiting.remove(&key);
            } else {
                self.ready.push_back(key);
            }
        }
        if let Some(key) = self.ready.pop_front()
            && let Some(job) = self.waiting.get_mut(&key).and_then(VecDeque::pop_front)
        {
            self.resting.push_back((now + self.gap, key.clone()));
            return Next::Ready(key, job);
        }
        let next = self
            .resting
            .iter()
            .find(|(_, key)| !self.waiting[key].is_empty());
        next.map_or(Next::Empty, |&(until, _)| Next::WaitUntil(until))
    }
}

/// Najmanje koraka za sve poslove, kad jedan traje jedan korak, a isti ključ
/// sme ponovo `gap` koraka kasnije. `counts` je broj poslova po ključu.
pub fn least_slots(counts: impl IntoIterator<Item = usize>, gap: usize) -> usize {
    let (mut total, mut most, mut tops) = (0, 0, 0);
    for count in counts.into_iter().filter(|&count| count > 0) {
        total += count;
        if count > most {
            (most, tops) = (count, 0);
        }
        tops += usize::from(count == most);
    }
    // Najčešći ključ zadaje kostur; ostali popunjavaju praznine.
    total.max(most.saturating_sub(1) * gap.max(1) + tops)
}

/// Ceo spisak je poznat: raspored sa najmanje koraka. `None` je korak u kom
/// niko ne sme. Unutar ključa red poslova ostaje. O(koraka · log ključeva).
pub fn spaced_order<K: Hash + Eq, T>(jobs: Vec<(K, T)>, gap: usize) -> Vec<Option<T>> {
    let mut place = HashMap::new();
    let mut by_key: Vec<VecDeque<T>> = Vec::new();
    for (key, job) in jobs {
        let at = *place.entry(key).or_insert(by_key.len());
        if at == by_key.len() {
            by_key.push(VecDeque::new());
        }
        by_key[at].push_back(job);
    }
    // Na vrhu je ključ kome je ostalo najviše; pri istom broju, raniji.
    let mut ready: BinaryHeap<_> = by_key
        .iter()
        .enumerate()
        .map(|(at, jobs)| (jobs.len(), Reverse(at)))
        .collect();
    let mut resting: VecDeque<(usize, usize)> = VecDeque::new();
    let mut out = Vec::new();
    while !(ready.is_empty() && resting.is_empty()) {
        if resting.front().is_some_and(|rest| rest.0 <= out.len())
            && let Some((_, at)) = resting.pop_front()
        {
            ready.push((by_key[at].len(), Reverse(at)));
        }
        let Some((_, Reverse(at))) = ready.pop() else {
            out.push(None);
            continue;
        };
        let job = by_key[at].pop_front();
        if !by_key[at].is_empty() {
            resting.push_back((out.len() + gap.max(1), at));
        }
        out.push(job);
    }
    out
}

/// Prost oblik za poređenje: u svakom koraku se pregledaju svi ključevi.
pub fn spaced_order_naive<K: Hash + Eq, T>(jobs: Vec<(K, T)>, gap: usize) -> Vec<Option<T>> {
    let (mut left, mut place) = (jobs.len(), HashMap::new());
    let mut by_key: Vec<(usize, VecDeque<T>)> = Vec::new();
    for (key, job) in jobs {
        let at = *place.entry(key).or_insert(by_key.len());
        if at == by_key.len() {
            by_key.push((0, VecDeque::new()));
        }
        by_key[at].1.push_back(job);
    }
    let mut out = Vec::new();
    while left > 0 {
        let now = out.len();
        let allowed = by_key.iter_mut().filter(|k| k.0 <= now && !k.1.is_empty());
        let job = allowed.max_by_key(|k| k.1.len()).and_then(|key| {
            key.0 = now + gap.max(1);
            key.1.pop_front()
        });
        left -= usize::from(job.is_some());
        out.push(job);
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn queue_waits_only_for_the_same_key() {
        let mut queue = CooldownQueue::new(10);
        assert_eq!(queue.pop(0), Next::Empty);
        queue.push("a", 1);
        queue.push("a", 2);
        queue.push("b", 3);
        assert_eq!(queue.pop(0), Next::Ready("a", 1));
        assert_eq!(queue.pop(1), Next::Ready("b", 3));
        assert_eq!(queue.pop(2), Next::WaitUntil(10));
        // „b“ nema poslova, ali još miruje: nov posao ne sme odmah.
        queue.push("b", 4);
        assert_eq!(queue.pop(9), Next::WaitUntil(10));
        assert_eq!(queue.pop(10), Next::Ready("a", 2));
        assert_eq!(queue.pop(10), Next::WaitUntil(11));
        assert_eq!(queue.pop(11), Next::Ready("b", 4));
        assert_eq!(queue.pop(50), Next::Empty);
        assert!(queue.waiting.is_empty() && queue.resting.is_empty());
    }

    #[test]
    fn known_schedules() {
        assert_eq!(least_slots([3, 3], 3), 8);
        assert_eq!(least_slots([3, 3], 0), 6);
        assert_eq!(least_slots([], 5), 0);
        assert_eq!(least_slots([1], 5), 1);
        let jobs = vec![('a', 1), ('a', 2), ('b', 3)];
        let order = spaced_order(jobs, 3);
        assert_eq!(order, [Some(1), Some(3), None, Some(2)]);
        assert!(spaced_order(Vec::<(u8, u8)>::new(), 3).is_empty());
    }

    /// Razmak između istih ključeva i red unutar ključa.
    fn check(order: &[Option<(u64, usize)>], gap: usize) {
        let mut last: HashMap<u64, (usize, usize)> = HashMap::new();
        for (at, job) in order.iter().enumerate() {
            let Some((key, id)) = *job else { continue };
            if let Some((before, earlier)) = last.insert(key, (at, id)) {
                assert!(at - before >= gap.max(1) && id > earlier);
            }
        }
    }

    #[test]
    fn all_ways_keep_the_gap_and_are_shortest() {
        let mut seed = 17u64;
        let mut below = |limit: u64| {
            seed = seed * 48271 % 2147483647;
            seed % limit
        };
        for round in 0..600 {
            let (keys, gap) = (1 + round % 7, below(6) as usize);
            let jobs: Vec<_> = (0..below(40) as usize)
                .map(|id| {
                    let key = below(keys).min(below(keys));
                    (key, (key, id))
                })
                .collect();
            let mut counts = [0; 7];
            jobs.iter().for_each(|job| counts[job.0 as usize] += 1);
            let shortest = least_slots(counts, gap);
            for order in [
                spaced_order(jobs.clone(), gap),
                spaced_order_naive(jobs.clone(), gap),
            ] {
                check(&order, gap);
                assert_eq!(order.len(), shortest);
                assert_eq!(order.iter().flatten().count(), jobs.len());
            }
            // Red koji ne zna budućnost sme da bude duži, ali ne i pogrešan.
            let mut queue = CooldownQueue::new(gap.max(1) as u64);
            jobs.iter().for_each(|&(key, job)| queue.push(key, job));
            let mut order = Vec::new();
            loop {
                match queue.pop(order.len() as u64) {
                    Next::Ready(_, job) => order.push(Some(job)),
                    Next::WaitUntil(at) => order.resize(at as usize, None),
                    Next::Empty => break,
                }
            }
            check(&order, gap);
            assert!(order.len() >= shortest);
            assert_eq!(order.iter().flatten().count(), jobs.len());
        }
    }
}
