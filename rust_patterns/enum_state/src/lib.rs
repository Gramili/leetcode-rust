//! Enum state instead of flags: ekran sa porudžbinama koji se učitava,
//! prikazuje ili javlja grešku. Prvo polja jedno pored drugog, pa enum bez
//! podataka, pa enum koji uz svako stanje nosi njegove podatke.
//!
//! Do broja se ne stiže mimo stanja, jer polja `orders` na enumu nema:
//!
//! ```compile_fail,E0609
//! fn total(screen: &pat_enum_state::states::Screen) -> u32 {
//!     screen.orders
//! }
//! ```
//!
//! Učitavanje sa greškom ne može ni da se napiše:
//!
//! ```compile_fail,E0559
//! use pat_enum_state::states::Screen;
//! let screen = Screen::Loading { reason: "mreža" };
//! ```
//!
//! Kod polja jedno pored drugog ista besmislica se prevodi:
//!
//! ```
//! let screen = pat_enum_state::flags::Screen {
//!     loading: true,
//!     orders: Some(3),
//!     error: Some("mreža".to_string()),
//! };
//! assert_eq!(screen.panel(), "učitava se");
//! ```
//!
//! Stari podatak ne može da se zadrži dok traje pogled na njega:
//!
//! ```compile_fail,E0506
//! use pat_enum_state::states::Screen;
//! fn retry(screen: &mut Screen) {
//!     if let Screen::Failed { reason } = screen {
//!         *screen = Screen::Loading;
//!         println!("ponovo posle: {reason}");
//!     }
//! }
//! ```

pub mod flags;
pub mod states;
pub mod status;

#[cfg(test)]
mod tests {
    use super::{flags, states, status};

    #[derive(Clone, Copy)]
    enum Event {
        Start,
        Arrived(u32),
        Failed(&'static str),
    }
    use Event::*;

    /// Panel i značka posle svakog događaja, za jedan od tri ekrana.
    macro_rules! shown {
        ($screen:ty, $events:expr) => {{
            let mut screen = <$screen>::default();
            let mut out = Vec::new();
            for &event in $events {
                match event {
                    Start => screen.start(),
                    Arrived(n) => screen.arrived(n),
                    Failed(reason) => screen.failed(reason),
                }
                out.push((screen.panel(), screen.badge()));
            }
            out
        }};
    }

    fn wrong(got: &[(String, String)], want: &[(String, String)]) -> usize {
        got.iter().zip(want).filter(|(a, b)| a != b).count()
    }

    const PAGE: [Event; 6] = [Start, Arrived(3), Start, Failed("mreža"), Start, Arrived(5)];

    /// Primer sa stranice: posle poslednjeg događaja ekran ima 5 porudžbina.
    #[test]
    fn page_example() {
        let good = shown!(states::Screen, &PAGE);
        assert_eq!(good[5], ("porudžbina: 5".into(), "5".into()));
        assert_eq!(good[3], ("greška: mreža".into(), "-".into()));

        let flags = shown!(flags::Screen, &PAGE);
        assert_eq!(flags[5], ("greška: mreža".into(), "5".into()));
        assert_eq!(wrong(&flags, &good), 4);

        let status = shown!(status::Screen, &PAGE);
        assert_eq!(status[3], ("greška: mreža".into(), "3".into()));
        assert_eq!(wrong(&status, &good), 3);
    }

    /// Bez drugog učitavanja sva tri rade isto: zato greška prođe test.
    #[test]
    fn first_load_hides_the_bug() {
        for last in [Arrived(3), Failed("mreža")] {
            let good = shown!(states::Screen, &[Start, last]);
            assert_eq!(shown!(flags::Screen, &[Start, last]), good);
            assert_eq!(shown!(status::Screen, &[Start, last]), good);
        }
    }

    /// Svi nizovi do pet događaja: enum zavisi samo od poslednjeg.
    #[test]
    fn only_the_last_event_matters() {
        let kinds = [Start, Arrived(3), Failed("mreža")];
        for len in 1..=5u32 {
            for code in 0..3usize.pow(len) {
                let events: Vec<Event> =
                    (0..len).map(|i| kinds[code / 3usize.pow(i) % 3]).collect();
                let good = shown!(states::Screen, &events);
                let last = shown!(states::Screen, &events[events.len() - 1..]);
                assert_eq!(good.last(), last.last());
                // Panel sa statusom je uvek tačan, greši samo značka.
                for (a, b) in shown!(status::Screen, &events).iter().zip(&good) {
                    assert_eq!(a.0, b.0);
                }
            }
        }
    }

    /// Osam kombinacija polja, a četiri imaju smisla.
    #[test]
    fn combinations() {
        let two = [false, true];
        let mut meaningful = 0;
        let mut all = 0;
        for a in two {
            for b in two {
                for c in two {
                    all += 1;
                    meaningful += usize::from(u8::from(a) + u8::from(b) + u8::from(c) <= 1);
                }
            }
        }
        assert_eq!((all, meaningful), (8, 4));
    }

    #[test]
    fn sizes() {
        assert_eq!(size_of::<flags::Screen>(), 40);
        assert_eq!(size_of::<status::Screen>(), 40);
        assert_eq!(size_of::<states::Screen>(), 24);
    }

    /// Zahtev „dok se osvežava, vidi se staro“ je podatak u varijanti.
    #[test]
    fn refresh_keeps_the_old_number() {
        enum Screen {
            Loading { old: Option<u32> },
            Loaded { orders: u32 },
        }
        fn start(screen: &mut Screen) {
            let old = match screen {
                Screen::Loading { old } => *old,
                Screen::Loaded { orders } => Some(*orders),
            };
            *screen = Screen::Loading { old };
        }
        let mut screen = Screen::Loaded { orders: 3 };
        start(&mut screen);
        start(&mut screen);
        assert!(matches!(screen, Screen::Loading { old: Some(3) }));
    }

    /// Vrednost koja ne može da se kopira vadi se kroz `mem::take`.
    #[test]
    fn take_moves_the_reason_out() {
        let mut screen = states::Screen::default();
        screen.failed("mreža");
        let old = std::mem::take(&mut screen);
        assert!(matches!(old, states::Screen::Failed { reason } if reason == "mreža"));
        assert!(matches!(screen, states::Screen::Empty));
    }
}
