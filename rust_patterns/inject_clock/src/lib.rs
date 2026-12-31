//! Inject the clock: kod za prijavu koji važi 300 sekundi. Funkcija koja
//! sama čita sat, funkcija koja dobija `now`, i trait za prijavu koja
//! sama čeka, pa joj sat treba više puta.
//!
//! `SystemTime` ima poznat početak, pa trenutak može da bude i konstanta:
//!
//! ```
//! use std::time::{Duration, SystemTime};
//! const T0: SystemTime = SystemTime::UNIX_EPOCH;
//! let later = T0 + Duration::from_secs(300);
//! assert_eq!(later.duration_since(T0).unwrap().as_secs(), 300);
//! // Obrnutim redom razlika ne postoji, i to je Err, a ne nula.
//! assert!(T0.duration_since(later).is_err());
//! ```

pub mod clock_trait;
pub mod own_clock;
pub mod passed_now;

#[cfg(test)]
mod tests {
    use super::{clock_trait, own_clock, passed_now};
    use std::cell::Cell;
    use std::panic::catch_unwind;
    use std::time::{Duration, SystemTime};

    const T0: SystemTime = SystemTime::UNIX_EPOCH;
    const LIFE: Duration = secs(300);

    const fn secs(n: u64) -> Duration {
        Duration::from_secs(n)
    }

    /// Sat koji pokazuje ono što mu test kaže.
    struct FakeClock<'a>(&'a Cell<SystemTime>);

    impl clock_trait::Clock for FakeClock<'_> {
        fn now(&self) -> SystemTime {
            self.0.get()
        }
    }

    /// Unosi `(sekunda, broj)`; svaki unos pomeri sat, kao da je neko kucao.
    fn login(draw: u32, attempts: &[(u64, u32)]) -> Vec<clock_trait::Answer> {
        let time = Cell::new(T0);
        let login = clock_trait::Login::start(FakeClock(&time), draw, LIFE);
        login.run(attempts.iter().map(|&(at, typed)| {
            time.set(T0 + secs(at));
            typed
        }))
    }

    #[test]
    fn page_example() {
        use passed_now::Answer::*;
        let code = passed_now::Code::issue(3711, LIFE, T0);
        assert_eq!(code.digits, 4711);
        assert_eq!(code.enter(4771, T0 + secs(60)), Wrong { left: secs(240) });
        // Poslednji trenutak u kom kod važi, i prvi u kom ne važi.
        assert_eq!(code.enter(4171, T0 + LIFE), Wrong { left: secs(0) });
        assert_eq!(code.enter(4711, T0 + LIFE), Accepted);
        assert_eq!(code.enter(4711, T0 + secs(301)), Expired);
        assert_eq!(
            code.enter(4711, T0 + LIFE + Duration::from_nanos(1)),
            Expired
        );
    }

    #[test]
    fn trait_gives_the_same_answers() {
        use clock_trait::Answer::*;
        let got = login(3711, &[(60, 4771), (300, 4171), (301, 4711)]);
        let first = Wrong { left: secs(240) };
        assert_eq!(got, [first, Wrong { left: secs(0) }, Expired]);
        assert_eq!(login(3711, &[(10, 4711), (20, 1)]), [Accepted]);
        assert_eq!(login(3711, &[]), []);
    }

    /// Dva čitanja sata: stalnim pitanjem dok kod ne istekne pogodi se
    /// razmak između njih, i pravi `own_clock` padne.
    #[test]
    fn two_reads_can_disagree() {
        let hit = (0..2000).any(|_| {
            let code = own_clock::Code::issue(Duration::from_micros(200));
            loop {
                match catch_unwind(|| code.enter(0)) {
                    Err(_) => return true,
                    Ok(own_clock::Answer::Expired) => return false,
                    Ok(_) => {}
                }
            }
        });
        assert!(hit);
    }

    /// Sve što se o prvom rešenju može tvrditi bez čekanja.
    #[test]
    fn own_clock_only_right_after_issue() {
        let code = own_clock::Code::issue(LIFE);
        assert!((1000..10000).contains(&code.digits));
        assert_eq!(code.enter(code.digits), own_clock::Answer::Accepted);
        let own_clock::Answer::Wrong { left } = code.enter(0) else {
            panic!("kod je tek izdat");
        };
        assert!(left <= LIFE);
    }

    /// Jedan `now` za petlju koja čeka: svi unosi se mere početkom.
    #[test]
    fn one_now_goes_stale_in_a_waiting_loop() {
        let code = passed_now::Code::issue(3711, LIFE, T0);
        let now = T0;
        let late = [(60, 4771), (900, 4711)].map(|(_, typed)| code.enter(typed, now));
        assert_eq!(late[1], passed_now::Answer::Accepted);
        assert_eq!(
            login(3711, &[(60, 4771), (900, 4711)])[1],
            clock_trait::Answer::Expired
        );
    }

    /// Slučajnost kao broj: ceo opseg se obiđe bez ijednog izvlačenja.
    #[test]
    fn every_draw_gives_four_digits() {
        for draw in (0..20_000).chain([u32::MAX]) {
            let code = passed_now::Code::issue(draw, LIFE, T0);
            assert!((1000..10_000).contains(&code.digits));
        }
    }

    #[test]
    fn real_clock_fits_the_same_code() {
        let login = clock_trait::Login::start(clock_trait::SystemClock, 5, LIFE);
        let got = login.run([1005].into_iter());
        assert_eq!(got, [clock_trait::Answer::Accepted]);
        assert_eq!(size_of::<clock_trait::SystemClock>(), 0);
    }
}
