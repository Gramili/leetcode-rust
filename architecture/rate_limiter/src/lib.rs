//! Rate limiter: dozvola „5 zahteva na 10 sekundi“ na tri načina. Fiksni
//! prozor, klizni prozor i kofa sa žetonima.

pub mod fixed_window;
pub mod sliding_window;
pub mod token_bucket;

#[cfg(test)]
mod tests {
    use super::{fixed_window, sliding_window, token_bucket};

    const PAGE: &[u32] = &[7, 9, 9, 9, 9, 10, 10, 10, 10, 11, 13, 16, 18];

    /// Vremena zahteva koji su prošli.
    fn passed(times: &[u32], mut allow: impl FnMut(u32) -> bool) -> Vec<u32> {
        times.iter().copied().filter(|&t| allow(t)).collect()
    }

    fn fixed(times: &[u32]) -> Vec<u32> {
        let mut limiter = fixed_window::Limiter::default();
        passed(times, |now| limiter.allow(now))
    }

    fn sliding(times: &[u32]) -> Vec<u32> {
        let mut limiter = sliding_window::Limiter::default();
        passed(times, |now| limiter.allow(now))
    }

    fn bucket(times: &[u32], burst: u32) -> Vec<u32> {
        let mut limiter = token_bucket::Limiter::new(burst);
        passed(times, |now| limiter.allow(now))
    }

    /// Najviše zahteva u bilo kojih `width` uzastopnih sekundi.
    fn peak(times: &[u32], width: u32) -> usize {
        let inside = |from: u32| {
            times
                .iter()
                .filter(move |t| (from..from + width).contains(t))
        };
        times.iter().map(|&t| inside(t).count()).max().unwrap_or(0)
    }

    /// Propušteno ukupno, najviše u 10 s, i najviše u 2 s.
    fn sum(times: &[u32]) -> (usize, usize, usize) {
        (times.len(), peak(times, 10), peak(times, 2))
    }

    fn all(times: &[u32], burst: u32) -> [(usize, usize, usize); 3] {
        [
            sum(&fixed(times)),
            sum(&sliding(times)),
            sum(&bucket(times, burst)),
        ]
    }

    #[test]
    fn page_example() {
        assert_eq!(sum(PAGE), (13, 12, 8));
        assert_eq!(all(PAGE, 3), [(10, 10, 8), (6, 5, 4), (8, 7, 4)]);
        assert_eq!(bucket(PAGE, 3), [7, 9, 9, 9, 10, 13, 16, 18]);
        assert_eq!(sliding(PAGE), [7, 9, 9, 9, 9, 18]);
    }

    /// Ko šalje tačno po dogovoru, prolazi svuda.
    #[test]
    fn steady_customer() {
        let times: Vec<u32> = (0..12).map(|i| i * 2).collect();
        for burst in 1..=5 {
            assert_eq!(all(&times, burst), [(12, 5, 1); 3]);
        }
    }

    /// Pet odjednom posle tišine: oba prozora puste, a kofa od tri ne.
    #[test]
    fn burst_after_silence() {
        let times = [6, 6, 6, 6, 6];
        assert_eq!(all(&times, 3), [(5, 5, 5), (5, 5, 5), (3, 3, 3)]);
        assert_eq!(bucket(&times, 5).len(), 5);
    }

    /// Uporan kupac, po jedan zahtev svake sekunde.
    #[test]
    fn every_second() {
        let times: Vec<u32> = (0..16).collect();
        assert_eq!(fixed(&times), [0, 1, 2, 3, 4, 10, 11, 12, 13, 14]);
        assert_eq!(sliding(&times), [0, 1, 2, 3, 4, 10, 11, 12, 13, 14]);
        assert_eq!(bucket(&times, 3), [0, 1, 2, 3, 4, 6, 8, 10, 12, 14]);
    }

    /// Obećanja sa stranice, na mnogo slučajnih rasporeda.
    #[test]
    fn promises() {
        let mut seed = 1u64;
        let mut roll = |n: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            seed % n
        };
        let mut worst = [0; 3];
        for _ in 0..1000 {
            let mut now = 0;
            let times: Vec<u32> = (0..60)
                .map(|_| {
                    now += [0, 0, 0, 1, 1, 2, 9][roll(7) as usize];
                    now
                })
                .collect();
            let burst = 1 + roll(5) as u32;
            worst[0] = worst[0].max(peak(&fixed(&times), 10));
            worst[1] = worst[1].max(peak(&sliding(&times), 10));
            let got = bucket(&times, burst);
            worst[2] = worst[2].max(peak(&got, 10));
            // U `width` sekundi: nalet i žetoni koji stignu između njih.
            for width in 1..=20u32 {
                let most = burst + (width - 1).div_ceil(token_bucket::EVERY);
                assert!(peak(&got, width) <= most as usize);
            }
        }
        // Fiksni prozor dostigne duplo, a kofa od pet isto toliko.
        assert_eq!(worst, [10, 5, 10]);
    }

    /// Zamka: `filled = now` baci započet žeton, pa kupac koji pita svake
    /// sekunde nikad ne dočeka nov.
    #[test]
    fn dropping_the_remainder_starves() {
        let (mut tokens, mut filled) = (1u32, 0);
        let wrong = passed(&(0..12).collect::<Vec<_>>(), |now| {
            let fresh = (now - filled) / token_bucket::EVERY;
            filled = now;
            tokens = (tokens + fresh).min(1);
            let ok = tokens > 0;
            tokens = tokens.saturating_sub(1);
            ok
        });
        assert_eq!(wrong, [0]);
        let right = bucket(&(0..12).collect::<Vec<_>>(), 1);
        assert_eq!(right, [0, 2, 4, 6, 8, 10]);
    }

    /// Tri servera, svaki sa svojom kofom: kupac dobije tri dozvole.
    #[test]
    fn one_bucket_per_server() {
        let mut servers: Vec<_> = (0..3).map(|_| token_bucket::Limiter::new(3)).collect();
        let through = (0..12).filter(|i| servers[i % 3].allow(6)).count();
        assert_eq!(through, 9);
        assert_eq!(bucket(&[6; 12], 3).len(), 3);
    }

    /// Koliko se pamti po kupcu.
    #[test]
    fn state_per_customer() {
        assert_eq!(size_of::<fixed_window::Limiter>(), 8);
        assert_eq!(size_of::<token_bucket::Limiter>(), 12);
    }
}
