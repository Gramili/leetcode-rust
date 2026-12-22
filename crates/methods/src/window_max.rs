//! Najveća ili najmanja vrednost u prozoru koji klizi: najveće opterećenje
//! u poslednjih pet minuta, najniža cena u poslednjih 30 dana.
//!
//! `Recent` je za tok i za prozor po vremenu: merenja stižu jedno po jedno,
//! u bilo kakvim razmacima. `rolling` je za ceo niz odjednom, kad je prozor
//! zadat brojem merenja.

use std::collections::VecDeque;

/// Najbolja vrednost među skorašnjim merenjima. Prozor određuje onaj ko ga
/// koristi: javi merenje sa `push`, pa odbaci stara sa `forget_before`.
///
/// Pamti samo merenja koja još mogu da budu najbolja, pa je memorija
/// najviše koliko i prozor, a često mnogo manja. `push` i `forget_before`
/// su zajedno O(1) po merenju u proseku.
///
/// ```
/// use methods::window_max::Recent;
///
/// // (sekunda, opterećenje), u nejednakim razmacima; prozor je 5 minuta.
/// let mut load = Recent::highest();
/// for (now, value) in [(0_u64, 0.9), (200, 0.4), (290, 0.6)] {
///     load.push(now, value);
///     load.forget_before(now.saturating_sub(300));
/// }
/// assert_eq!(load.best(), Some(&(0, 0.9)));
/// // Novog merenja nema, ali vreme ide: pre čitanja opet odbaci stara.
/// load.forget_before(400 - 300);
/// assert_eq!(load.best(), Some(&(290, 0.6)));
/// ```
#[derive(Clone, Debug)]
pub struct Recent<T, V> {
    /// Vreme raste, a vrednosti su od najbolje ka najgoroj.
    queue: VecDeque<(T, V)>,
    /// Da li je prva vrednost bar toliko dobra kao druga.
    beats: fn(&V, &V) -> bool,
}

impl<T: PartialOrd, V: PartialOrd> Recent<T, V> {
    /// `best` će biti najveća vrednost.
    pub fn highest() -> Self {
        Recent {
            queue: VecDeque::new(),
            beats: |a, b| a >= b,
        }
    }

    /// `best` će biti najmanja vrednost.
    pub fn lowest() -> Self {
        Recent {
            queue: VecDeque::new(),
            beats: |a, b| a <= b,
        }
    }

    /// Novo merenje. `at` je vreme, ili redni broj kad se prozor meri brojem
    /// merenja. Sme i da zakasni, samo je tada sporije. NaN se preskače.
    pub fn push(&mut self, at: T, value: V) {
        if value.partial_cmp(&value).is_none() {
            return;
        }
        let mut place = self.queue.len();
        while place > 0 && self.queue[place - 1].0 > at {
            place -= 1;
        }
        if place < self.queue.len() {
            // Zakasnilo je. Novije i bar toliko dobro ga čini suvišnim.
            if (self.beats)(&self.queue[place].1, &value) {
                return;
            }
            while place > 0 && (self.beats)(&value, &self.queue[place - 1].1) {
                place -= 1;
                self.queue.remove(place);
            }
            self.queue.insert(place, (at, value));
            return;
        }
        // Starija i ne bolja više nikad ne mogu da budu najbolja.
        while self
            .queue
            .back()
            .is_some_and(|(_, old)| (self.beats)(&value, old))
        {
            self.queue.pop_back();
        }
        self.queue.push_back((at, value));
    }

    /// Odbaci merenja starija od `oldest`. Ono tačno u `oldest` ostaje.
    pub fn forget_before(&mut self, oldest: T) {
        while self.queue.front().is_some_and(|(at, _)| *at < oldest) {
            self.queue.pop_front();
        }
    }

    /// Najbolja vrednost i kada je izmerena; od jednakih ona najnovija.
    /// `None` kad u prozoru nema nijednog merenja.
    pub fn best(&self) -> Option<&(T, V)> {
        self.queue.front()
    }
}

/// Za svaki prozor od `k` uzastopnih elemenata spoji sve u jednu vrednost:
/// `i64::max`, `f64::min`, ili bilo šta gde grupisanje ne menja rezultat
/// (`(a ∘ b) ∘ c = a ∘ (b ∘ c)`). `result[i]` pripada prozoru `items[i..i + k]`.
/// Kad je `k` nula ili veće od broja elemenata, prozora nema.
///
/// O(n) za svako `k`, dodatna memorija O(k).
///
/// ```
/// use methods::window_max::rolling;
///
/// let prices = [12.5, 11.0, 13.0, 12.0, 14.5];
/// assert_eq!(rolling(&prices, 3, f64::min), [11.0, 11.0, 12.0]);
/// assert_eq!(rolling(&prices, 3, f64::max), [13.0, 13.0, 14.5]);
/// ```
pub fn rolling<T: Copy>(items: &[T], k: usize, combine: impl Fn(T, T) -> T) -> Vec<T> {
    if k == 0 || k > items.len() {
        return Vec::new();
    }
    let mut result = Vec::with_capacity(items.len() + 1 - k);
    // Niz se podeli na blokove dužine k, pa prozor zahvata najviše dva.
    // tail[j] je spojeno sve od mesta j do kraja bloka.
    let mut tail = items[..k].to_vec();
    for start in (0..=items.len() - k).step_by(k) {
        let (block, next) = items[start..].split_at(k);
        let mut whole = block[k - 1];
        tail[k - 1] = whole;
        for (slot, &x) in tail.iter_mut().zip(&block[..k - 1]).rev() {
            whole = combine(x, whole);
            *slot = whole;
        }
        result.push(whole);
        // Rep se skraćuje, a sa druge strane raste početak sledećeg bloka.
        let mut entering = next.iter().zip(&tail[1..]);
        if let Some((&x, &rest)) = entering.next() {
            let mut head = x;
            result.push(combine(rest, head));
            result.extend(entering.map(|(&x, &rest)| {
                head = combine(head, x);
                combine(rest, head)
            }));
        }
    }
    result
}

/// Samo za poređenje: svaki prozor ispočetka. O(n · k).
pub fn rolling_naive<T: Copy>(items: &[T], k: usize, combine: impl Fn(T, T) -> T) -> Vec<T> {
    if k == 0 {
        return Vec::new();
    }
    let one = |window: &[T]| window.iter().copied().reduce(&combine);
    items
        .windows(k)
        .map(|window| one(window).expect("k > 0"))
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn random(seed: u64) -> impl FnMut(usize) -> usize {
        let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ seed;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        }
    }

    #[test]
    fn rolling_agrees_with_definition() {
        let mut next = random(1);
        for n in 0..40 {
            let items: Vec<i64> = (0..n).map(|_| next(15) as i64 - 7).collect();
            let texts: Vec<[usize; 2]> = (0..n).map(|i| [i, i]).collect();
            for k in 0..=n + 2 {
                for combine in [i64::max, i64::min, |a, b| a + b] {
                    let want = rolling_naive(&items, k, combine);
                    assert_eq!(rolling(&items, k, combine), want, "{items:?} {k}");
                }
                // Redosled spajanja se čuva: prvi i poslednji u prozoru.
                let ends = rolling(&texts, k, |a, b| {
                    assert_eq!(a[1] + 1, b[0]);
                    [a[0], b[1]]
                });
                assert!(ends.iter().enumerate().all(|(i, w)| *w == [i, i + k - 1]));
                assert_eq!(ends.len(), want_len(n, k));
            }
        }
    }

    fn want_len(n: usize, k: usize) -> usize {
        if k == 0 { 0 } else { (n + 1).saturating_sub(k) }
    }

    /// Nejednaki razmaci, isti trenuci, kašnjenja i NaN, prema definiciji.
    #[test]
    fn recent_agrees_with_definition() {
        let mut next = random(2);
        for round in 0..2_000 {
            let span = next(20) as i64;
            let (mut high, mut low) = (Recent::highest(), Recent::lowest());
            let (mut all, mut now): (Vec<(i64, f64)>, i64) = (Vec::new(), 0);
            for _ in 0..40 {
                now += [0, 1, 1, 2, 9][next(5)];
                // Svako treće merenje u neparnim krugovima kasni.
                let late = round % 2 == 1 && next(3) == 0;
                let at = now
                    - if late {
                        next(span as usize + 1) as i64
                    } else {
                        0
                    };
                let value = if next(10) == 0 {
                    f64::NAN
                } else {
                    next(8) as f64
                };
                all.push((at, value));
                for recent in [&mut high, &mut low] {
                    recent.push(at, value);
                    recent.forget_before(now - span);
                }
                let seen = || {
                    let fresh = all.iter().filter(|m| m.0 >= now - span);
                    fresh.map(|m| m.1).filter(|v| !v.is_nan())
                };
                let newest = |best: f64| {
                    let same = all.iter().filter(|m| m.1 == best);
                    same.map(|m| (m.0, best)).max_by_key(|m| m.0)
                };
                let want = seen().reduce(f64::max).and_then(newest);
                assert_eq!(high.best().copied(), want, "{all:?} {span}");
                let want = seen().reduce(f64::min).and_then(newest);
                assert_eq!(low.best().copied(), want, "{all:?} {span}");
            }
        }
    }

    /// Sa rednim brojem umesto vremena daje isto što i `rolling`.
    #[test]
    fn recent_by_count() {
        let mut next = random(3);
        let items: Vec<i64> = (0..500).map(|_| next(50) as i64).collect();
        for k in [1, 2, 7, 500] {
            let mut recent = Recent::highest();
            let mut got = Vec::new();
            for (i, &x) in items.iter().enumerate() {
                recent.push(i, x);
                recent.forget_before((i + 1).saturating_sub(k));
                if i + 1 >= k {
                    got.push(recent.best().unwrap().1);
                }
            }
            assert_eq!(got, rolling(&items, k, i64::max), "{k}");
        }
    }

    #[test]
    fn empty_window() {
        let mut recent = Recent::lowest();
        assert_eq!(recent.best(), None);
        recent.push(10, 5);
        recent.forget_before(10);
        assert_eq!(recent.best(), Some(&(10, 5)));
        recent.forget_before(11);
        assert_eq!(recent.best(), None);
    }
}
