//! Circuit breaker: prodavnica pita kurirsku službu za cenu dostave, a služba
//! se neko vreme ne javlja. Samo rok, ponovni pokušaj, i prekidač.

pub mod breaker;
pub mod retry;
pub mod timeout;

#[cfg(test)]
mod tests {
    use super::breaker::{Breaker, State};
    use super::{breaker, retry, timeout};

    /// Kupac toliko sekundi čeka odgovor, pa odlazi.
    const PATIENCE: u32 = 6;

    fn arrivals(n: u32) -> Vec<u32> {
        (0..n).map(|i| i * 2).collect()
    }

    fn new_breaker() -> Breaker {
        Breaker {
            state: State::Closed { failures: 0 },
            threshold: 2,
            cooldown: 6,
        }
    }

    /// Sa cenom, bez cene, i kupaca koji nisu dočekali odgovor.
    fn count(arrivals: &[u32], served: &[(u32, bool)]) -> (usize, usize, usize) {
        let mut out = (0, 0, 0);
        for (at, (done, priced)) in arrivals.iter().zip(served) {
            match (done - at > PATIENCE, priced) {
                (true, _) => out.2 += 1,
                (false, true) => out.0 += 1,
                (false, false) => out.1 += 1,
            }
        }
        out
    }

    /// Ista porudžbina kroz sva tri rešenja, i najduže čekanje kod prekidača.
    fn all(n: u32, from: u32, to: u32) -> ([(usize, usize, usize); 3], u32) {
        let at = arrivals(n);
        let a = timeout::serve(&at, &timeout::Courier { from, to });
        let b = retry::serve(&at, &retry::Courier { from, to });
        let courier = breaker::Courier { from, to };
        let c = breaker::serve(&at, &courier, &mut new_breaker());
        let a: Vec<_> = a.iter().map(|s| (s.done, s.priced)).collect();
        let b: Vec<_> = b.iter().map(|s| (s.done, s.priced)).collect();
        let c: Vec<_> = c.iter().map(|s| (s.done, s.priced)).collect();
        let wait = at.iter().zip(&c).map(|(at, s)| s.0 - at).max();
        let counts = [count(&at, &a), count(&at, &b), count(&at, &c)];
        (counts, wait.unwrap_or(0))
    }

    #[test]
    fn page_example() {
        assert_eq!(all(10, 4, 18).0, [(3, 2, 5), (2, 0, 8), (3, 7, 0)]);
    }

    /// Kratka smetnja: ponovni pokušaj svima nabavi cenu, prekidač ne.
    #[test]
    fn short_glitch_favors_retry() {
        assert_eq!(all(10, 4, 6).0, [(9, 1, 0), (10, 0, 0), (9, 1, 0)]);
    }

    /// Služba se vratila, a prekidač još čeka: cena je nepotrebno izostala.
    #[test]
    fn breaker_misses_early_recovery() {
        let [plain, _, broken] = all(10, 4, 13).0;
        assert_eq!((plain, broken), ((6, 2, 2), (3, 7, 0)));
    }

    /// Svaki prekid koji može da se unese na stranici.
    #[test]
    fn nobody_leaves_with_breaker() {
        let mut longest = 0;
        for n in 1..=10 {
            for from in 0..=24 {
                for to in from..=24 {
                    let (counts, wait) = all(n, from, to);
                    assert_eq!(counts[2].2, 0, "{n} {from} {to}");
                    longest = longest.max(wait);
                }
            }
        }
        assert_eq!(longest, 6);
    }

    #[test]
    fn failed_probe_opens_again() {
        let mut b = new_breaker();
        b.record(false, 10);
        assert_eq!(b.state, State::Closed { failures: 1 });
        b.record(false, 12);
        assert_eq!(b.state, State::Open { until: 18 });
        assert!(!b.allows(17));
        assert!(b.allows(18));
        b.record(false, 22);
        assert_eq!(b.state, State::Open { until: 28 });
        assert!(b.allows(28));
        b.record(true, 29);
        assert_eq!(b.state, State::Closed { failures: 0 });
    }

    /// Uspeh briše brojač: broje se samo greške zaredom.
    #[test]
    fn success_resets_the_count() {
        let mut b = new_breaker();
        for now in 0..10 {
            b.record(now % 2 == 0, now);
            assert!(b.allows(now));
        }
    }

    /// Dok proba traje, ostali pozivaoci se odbijaju. Ako se njen ishod nikad
    /// ne upiše, prekidač zauvek ostaje na probi.
    #[test]
    fn only_one_probe() {
        let mut b = new_breaker();
        b.state = State::Open { until: 5 };
        assert!(b.allows(5));
        assert!(!b.allows(5));
        assert!(!b.allows(1000));
    }

    /// Prekidač dele niti: brava se drži samo dok se pita, a ne dok traje poziv.
    #[test]
    fn shared_between_threads() {
        let shared = std::sync::Mutex::new(new_breaker());
        shared.lock().unwrap().state = State::Open { until: 5 };
        let passed: usize = std::thread::scope(|s| {
            let ask = || usize::from(shared.lock().unwrap().allows(5));
            let threads: Vec<_> = (0..8).map(|_| s.spawn(ask)).collect();
            threads.into_iter().map(|t| t.join().unwrap()).sum()
        });
        assert_eq!(passed, 1);
    }

    /// Poziv krenuo pre otvaranja, a odgovor stigao posle.
    #[test]
    fn late_answer_does_not_close() {
        let mut b = new_breaker();
        b.state = State::Open { until: 9 };
        b.record(true, 7);
        assert_eq!(b.state, State::Open { until: 9 });
    }
}
