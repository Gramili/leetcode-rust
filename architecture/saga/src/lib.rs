//! Saga: putovanje iz više rezervacija, svaka kod drugog servisa. Kad jedna ne
//! uspe, prethodne treba poništiti, a i poništavanje može da ne uspe.

pub mod coordinator;
pub mod forward;
pub mod undo;

#[cfg(test)]
mod tests {
    use super::coordinator::{Saga, Step, TRIES};
    use super::{coordinator, forward, undo};

    /// `full` je mesto servisa bez mesta, `stuck` onog koji ne otkazuje.
    macro_rules! trip {
        ($module:ident, $full:expr, $stuck:expr, $broken:expr) => {
            (0..3)
                .map(|i| $module::Service {
                    full: $full == Some(i),
                    broken: if $stuck == Some(i) { $broken } else { 0 },
                    booked: false,
                })
                .collect::<Vec<_>>()
        };
    }

    macro_rules! left {
        ($services:expr) => {
            $services.iter().map(|s| s.booked).collect::<Vec<_>>()
        };
    }

    fn run(services: &mut [coordinator::Service]) -> Saga {
        let mut saga = Saga::new(services.len());
        while saga.advance(services) {}
        saga
    }

    /// Prevoza nema, a hotel dvaput ne prihvati otkazivanje.
    #[test]
    fn page_example() {
        let mut a = trip!(forward, Some(2), Some(1), 2);
        assert!(forward::book(&mut a).is_err());
        assert_eq!(left!(a), [true, true, false]);

        let mut b = trip!(undo, Some(2), Some(1), 2);
        assert!(undo::book(&mut b).is_err());
        assert_eq!(left!(b), [false, true, false]);

        let mut c = trip!(coordinator, Some(2), Some(1), 2);
        let saga = run(&mut c);
        assert_eq!(left!(c), [false, false, false]);
        let end = [Step::Canceled, Step::Canceled, Step::Waiting];
        assert_eq!(saga.steps, end);
    }

    #[test]
    fn everything_succeeds() {
        let mut a = trip!(forward, None::<usize>, None::<usize>, 0);
        let mut b = trip!(undo, None::<usize>, None::<usize>, 0);
        let mut c = trip!(coordinator, None::<usize>, None::<usize>, 0);
        assert!(forward::book(&mut a).is_ok() && undo::book(&mut b).is_ok());
        assert_eq!(run(&mut c).steps, [Step::Booked; 3]);
        assert_eq!(left!(a), [true; 3]);
        assert_eq!(left!(b), [true; 3]);
        assert_eq!(left!(c), [true; 3]);
    }

    /// Kupac odustane posle svega: isti zapis, samo u drugom smeru.
    #[test]
    fn canceled_after_success() {
        let mut c = trip!(coordinator, None::<usize>, None::<usize>, 0);
        let mut saga = run(&mut c);
        saga.undoing = true;
        while saga.advance(&mut c) {}
        assert_eq!(saga.steps, [Step::Canceled; 3]);
        assert_eq!(left!(c), [false; 3]);
    }

    /// Hotel nikad ne prihvati: let se ipak otkaže, a hotel ostaje zapisan.
    #[test]
    fn stuck_step_is_reported() {
        let mut c = trip!(coordinator, Some(2), Some(1), 99);
        let saga = run(&mut c);
        assert_eq!(left!(c), [false, true, false]);
        assert_eq!(saga.steps, [Step::Canceled, Step::Stuck, Step::Waiting]);
    }

    /// Program se ugasi posle bilo kog koraka, i nastavi iz sačuvanog zapisa.
    #[test]
    fn continues_from_the_record() {
        for full in [None, Some(0), Some(1), Some(2)] {
            for stuck in [None, Some(0), Some(1)] {
                for broken in 1..=TRIES + 1 {
                    let mut whole = trip!(coordinator, full, stuck, broken);
                    let expected = run(&mut whole);
                    for stop in 0..12 {
                        let mut c = trip!(coordinator, full, stuck, broken);
                        let mut first = Saga::new(3);
                        for _ in 0..stop {
                            first.advance(&mut c);
                        }
                        let mut second = first.clone();
                        drop(first);
                        while second.advance(&mut c) {}
                        assert_eq!(second, expected);
                        assert_eq!(left!(c), left!(whole));
                    }
                }
            }
        }
    }

    /// Ugasi se posle poziva, a pre zapisa: korak se ponovi. Ovde to ne smeta,
    /// jer druga rezervacija ne pravi drugu, a drugo otkazivanje ništa ne menja.
    #[test]
    fn repeated_step_is_harmless() {
        let mut c = trip!(coordinator, Some(2), None::<usize>, 0);
        let mut saga = Saga::new(3);
        loop {
            let before = saga.clone();
            if !saga.advance(&mut c) {
                break;
            }
            // Zapis je izgubljen, a servis je već uradio svoje.
            saga = before;
            saga.advance(&mut c);
        }
        assert_eq!(left!(c), [false; 3]);
        assert!(saga.undoing);
    }

    /// Isto poništavanje usred `iter_mut`: grana izlazi, pa pozajmica prestaje.
    #[test]
    fn undo_inside_iter_mut() {
        fn book(services: &mut [undo::Service]) -> bool {
            for (at, service) in services.iter_mut().enumerate() {
                if service.reserve().is_err() {
                    for done in services[..at].iter_mut().rev() {
                        let _ = done.cancel();
                    }
                    return false;
                }
            }
            true
        }
        let mut b = trip!(undo, Some(2), None::<usize>, 0);
        assert!(!book(&mut b));
        assert_eq!(left!(b), [false; 3]);
    }

    /// Između koraka drugi vide rezervaciju koja će nestati.
    #[test]
    fn others_see_the_middle() {
        let mut c = trip!(coordinator, Some(2), None::<usize>, 0);
        let mut saga = Saga::new(3);
        let mut seen = vec![];
        while saga.advance(&mut c) {
            seen.push(c.iter().filter(|s| s.booked).count());
        }
        assert_eq!(seen, [1, 2, 2, 1, 0]);
    }
}
