//! Deadline propagation: kupac je odustao, a servisi na dnu lanca i dalje rade.
//! Isti rok za svakog, podeljeni rokovi, i preostalo vreme koje putuje uz poziv.

pub mod own_timeout;
pub mod propagated;
pub mod shares;

#[cfg(test)]
mod tests {
    use super::{own_timeout, propagated, shares};
    use propagated::Step;

    /// Ishod za kupca, i koliko se sekundi radilo posle toga.
    type Summary = (Result<u32, u32>, u32);

    fn after(reply: Result<u32, u32>, spans: &[(u32, u32)]) -> Summary {
        let Err(gone) = reply else { return (reply, 0) };
        let late = |&(from, to): &(u32, u32)| to.saturating_sub(from.max(gone));
        (reply, spans.iter().map(late).sum())
    }

    fn exact(works: &[u32]) -> Vec<Step> {
        works
            .iter()
            .map(|&work| Step { usual: work, work })
            .collect()
    }

    fn all(works: &[u32], patience: u32) -> [Summary; 3] {
        let (a, b) = (
            own_timeout::run(works, patience),
            shares::run(works, patience),
        );
        let c = propagated::run(&exact(works), patience);
        [
            after(a.reply, &a.spans),
            after(b.reply, &b.spans),
            after(c.reply, &c.spans),
        ]
    }

    #[test]
    fn page_example() {
        let got = all(&[1, 5, 1, 5], 8);
        assert_eq!(got, [(Err(8), 4), (Err(7), 2), (Err(7), 0)]);
        // Najskuplji servis: 5 s, 2 s, i nijedna.
        assert_eq!(own_timeout::run(&[1, 5, 1, 5], 8).spans[3], (7, 12));
        assert_eq!(shares::run(&[1, 5, 1, 5], 8).spans[3], (7, 9));
        assert_eq!(propagated::run(&exact(&[1, 5, 1, 5]), 8).spans.len(), 3);
    }

    /// Početak je bio brz, pa vremena ima, ali podeljeni rok to ne zna.
    #[test]
    fn shares_cut_a_good_request() {
        let got = all(&[1, 1, 1, 4], 8);
        assert_eq!(got, [(Ok(7), 0), (Err(5), 0), (Ok(7), 0)]);
    }

    #[test]
    fn everything_fast() {
        assert_eq!(all(&[1, 1, 1, 1], 8), [(Ok(4), 0); 3]);
    }

    /// Već prvi servis je spor: posao koji ne može da stane i ne počinje.
    #[test]
    fn slow_from_the_start() {
        let got = all(&[9, 1, 1, 1], 8);
        assert_eq!(got, [(Err(8), 0), (Err(8), 0), (Err(0), 0)]);
    }

    /// Svi lanci sa poslom od 1 do 9 i rokom od 4 do 12: uz tačnu procenu
    /// rok koji putuje odgovori uvek kad može, i nikad ne radi uzalud.
    #[test]
    fn propagated_is_exact() {
        for code in 0..9u32.pow(4) {
            let works: Vec<u32> = (0..4).map(|i| code / 9u32.pow(i) % 9 + 1).collect();
            let total: u32 = works.iter().sum();
            for patience in 4..=12 {
                let [a, b, c] = all(&works, patience);
                assert_eq!(c.0.is_ok(), total <= patience);
                assert_eq!(a.0.is_ok(), total <= patience);
                assert!(b.0.is_err() || total <= patience);
                assert_eq!(c.1, 0);
                // Greška nikad ne stigne kasnije nego kod istog roka za sve.
                assert!(c.0.is_ok() || c.0.unwrap_err() <= a.0.unwrap_err());
            }
        }
    }

    /// Procena koja je prevelika odbije zahtev koji bi stigao.
    #[test]
    fn pessimistic_guess_refuses_a_good_request() {
        let mut steps = exact(&[1, 1, 1, 4]);
        steps[3].usual = 6;
        assert_eq!(propagated::run(&steps, 8).reply, Err(3));
    }

    /// Procena koja je premala: posao krene, ali stane na roku.
    #[test]
    fn optimistic_guess_still_stops_at_the_deadline() {
        let mut steps = exact(&[1, 1, 1, 9]);
        steps[3].usual = 2;
        let got = propagated::run(&steps, 8);
        assert_eq!((got.reply, got.spans[3]), (Err(8), (3, 8)));
    }

    /// Figura „Rešenje“: jedan radnik, zahtev svake 2 s, posao 3 s, a kupac
    /// čeka 5 s. Vraća kraj obrade za svaki zahtev, ili ništa ako ne počne.
    fn queue(start: impl Fn(u32, u32) -> bool) -> Vec<Option<u32>> {
        let mut free = 0;
        (0..8)
            .map(|i| {
                let (now, deadline) = (free.max(i * 2), i * 2 + 5);
                start(now, deadline).then(|| {
                    free = now + 3;
                    free
                })
            })
            .collect()
    }

    fn in_time(ends: &[Option<u32>]) -> usize {
        let pairs = (0..).zip(ends);
        pairs
            .filter(|(i, e)| e.is_some_and(|e| e <= i * 2 + 5))
            .count()
    }

    #[test]
    fn queue_of_abandoned_requests() {
        let blind = queue(|_, _| true);
        let expired = queue(|now, deadline| now < deadline);
        let fits = queue(|now, deadline| now + 3 <= deadline);
        assert_eq!(in_time(&blind), 3);
        assert_eq!(in_time(&fits), 6);
        // Provera „da li je rok prošao“ ovde ne spase nijedan zahtev.
        assert_eq!(in_time(&expired), 3);
        let refused = |ends: &[Option<u32>]| ends.iter().filter(|e| e.is_none()).count();
        assert_eq!(
            [refused(&blind), refused(&expired), refused(&fits)],
            [0, 1, 2]
        );
    }

    /// Istek roka kod pozivaoca ne zaustavlja nit koja radi.
    #[test]
    fn caller_timeout_does_not_stop_the_worker() {
        use std::sync::mpsc::{RecvTimeoutError, channel};
        use std::time::Duration;
        let ((go, wait), (send, reply)) = (channel::<()>(), channel());
        let worker = std::thread::spawn(move || {
            wait.recv().unwrap();
            // Primaoca više nema, a posao je ipak urađen.
            (6 * 7, send.send(()).is_err())
        });
        let late = reply.recv_timeout(Duration::from_millis(1));
        assert_eq!(late, Err(RecvTimeoutError::Timeout));
        drop(reply);
        go.send(()).unwrap();
        assert_eq!(worker.join().unwrap(), (42, true));
    }
}
