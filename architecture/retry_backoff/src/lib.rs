//! Retry with backoff and jitter: server se vratio, a kupci ga ponavljanjem
//! drže na kolenima. Ponavljanje odmah, sve ređe, i sve ređe uz slučajnu pauzu.

pub mod backoff;
pub mod immediate;
pub mod jitter;

#[cfg(test)]
mod tests {
    use super::{backoff, immediate, jitter};

    /// Koliko je kupaca dobilo odgovor, koliko je zahteva poslato, i u kojoj
    /// sekundi je stigao poslednji odgovor.
    type Summary = (usize, usize, Option<u32>);

    macro_rules! sum {
        ($crowd:expr) => {{
            let crowd = $crowd;
            let served = crowd.iter().filter(|c| c.served);
            let last = served.clone().filter_map(|c| c.sent.last().copied()).max();
            let sent = crowd.iter().map(|c| c.sent.len()).sum();
            (served.count(), sent, last)
        }};
    }

    fn all(clients: usize, up: u32, seed: u64) -> [Summary; 3] {
        [
            sum!(immediate::run(clients, up)),
            sum!(backoff::run(clients, up)),
            sum!(jitter::run(clients, up, seed)),
        ]
    }

    /// Više zahteva, manje odgovora.
    #[test]
    fn capacity_collapses() {
        let got: Vec<u32> = (0..=11).map(immediate::serve).collect();
        assert_eq!(got, [0, 1, 2, 3, 3, 2, 2, 1, 1, 0, 0, 0]);
        for n in 0..50 {
            assert_eq!(backoff::serve(n), immediate::serve(n));
            assert_eq!(jitter::serve(n), immediate::serve(n));
        }
    }

    #[test]
    fn page_example() {
        let lost = (0, 60, None);
        assert_eq!(all(10, 4, 7), [lost, lost, (10, 35, Some(9))]);
        // Isto i bez ikakvog kvara: dovoljno je da svi dođu zajedno.
        assert_eq!(all(10, 0, 7), [lost, lost, (10, 28, Some(7))]);
    }

    /// Sa osam kupaca se ipak izvuče i ponavljanje odmah, a sve ređe pauze
    /// bez slučajnog dela završe mnogo kasnije.
    #[test]
    fn eight_customers() {
        let got = all(8, 2, 7);
        let want = [(7, 41, Some(5)), (8, 34, Some(30)), (8, 23, Some(6))];
        assert_eq!(got, want);
    }

    /// Kratka smetnja i malo kupaca: ponavljanje odmah završi prvo.
    #[test]
    fn short_glitch_favours_immediate() {
        let got = all(3, 1, 7);
        assert_eq!(got, [(3, 6, Some(1)), (3, 6, Some(2)), (3, 6, Some(2))]);
    }

    /// Kvar duži od svih pokušaja: ni slučajna pauza ne stigne za sve.
    #[test]
    fn long_outage_exhausts_attempts() {
        let lost = (0, 60, None);
        assert_eq!(all(10, 20, 7), [lost, lost, (3, 60, Some(21))]);
    }

    /// Ishod sa stranice nije sreća: za svako seme i kvar do 5 sekundi
    /// svih deset kupaca dobije odgovor.
    #[test]
    fn jitter_works_for_every_seed() {
        for up in 0..=5 {
            for seed in 1..=999 {
                assert_eq!(all(10, up, seed)[2].0, 10, "{up} {seed}");
            }
        }
    }

    /// Figura „Rešenje“: 100 novih zahteva u sekundi, a svi propadaju. Kad se
    /// ustali, pauze ne menjaju broj zahteva u sekundi, samo ga odlože.
    #[test]
    fn pauses_do_not_reduce_a_steady_load() {
        let load = |offsets: [u32; 4], t: u32| -> u32 {
            let born = offsets.iter().filter(|o| **o <= t);
            born.count() as u32 * 100
        };
        let (at_once, rising) = ([0, 1, 2, 3], [0, 2, 6, 14]);
        assert_eq!((load(at_once, 3), load(rising, 3)), (400, 200));
        assert_eq!((load(at_once, 14), load(rising, 14)), (400, 400));
        // Budžet: na svakih deset zahteva jedno ponavljanje.
        let (mut tokens, mut sent) = (0, 0);
        for _ in 0..100 {
            sent += 1;
            tokens += 1;
            if tokens == 10 {
                tokens = 0;
                sent += 1;
            }
        }
        assert_eq!(sent, 110);
    }
}
