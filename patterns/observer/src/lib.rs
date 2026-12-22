//! Observer (GoF, Behavioral): termometar u hladnjači i tri slušaoca. Isti
//! niz merenja sa pozivima po imenu, sa prijavljenim slušaocima i sa redovima.

pub mod channel;
pub mod direct;
pub mod observer;

#[cfg(test)]
mod tests {
    use super::{channel, direct, observer};
    use std::cell::{Cell, RefCell};
    use std::rc::{Rc, Weak};

    /// Primer sa stranice: ispravka pređe granicu, a poziv alarma je zaboravljen.
    #[test]
    fn page_example() {
        let events = ["5", "7", "~9", "6"];
        let want = "merenja 3, displej 6, alarma 1, maks 9";
        assert_eq!(observer::run(8, &events), want);
        assert_eq!(channel::run(8, &events), want);
        let got = "merenja 3, displej 6, alarma 0, maks 9";
        assert_eq!(direct::run(8, &events), got);
    }

    /// Nov slušalac ne traži nijednu izmenu termometra.
    #[test]
    fn foreign_observer() {
        struct Sum(Cell<i32>);
        impl observer::Observer for Sum {
            fn update(&self, value: i32) {
                self.0.set(self.0.get() + value);
            }
        }
        let sum = Rc::new(Sum(Cell::new(0)));
        let mut sensor = observer::Sensor::default();
        sensor.subscribe(&sum);
        sensor.measure(4);
        sensor.correct(6);
        assert_eq!(sum.0.get(), 10);
    }

    /// Odjava je nestajanje slušaoca, u oba rešenja.
    #[test]
    fn dropped_listener_is_forgotten() {
        struct Probe(Rc<Cell<usize>>);
        impl observer::Observer for Probe {
            fn update(&self, _: i32) {
                self.0.set(self.0.get() + 1);
            }
        }
        let calls = Rc::new(Cell::new(0));
        let probe = Rc::new(Probe(calls.clone()));
        let mut sensor = observer::Sensor::default();
        sensor.subscribe(&probe);
        sensor.measure(1);
        drop(probe);
        sensor.measure(2);
        assert_eq!(calls.get(), 1);

        let mut sensor = channel::Sensor::default();
        let kept = sensor.subscribe();
        drop(sensor.subscribe());
        sensor.measure(3);
        sensor.measure(4);
        drop(sensor);
        assert_eq!(kept.iter().collect::<Vec<_>>(), [3, 4]);
    }

    /// Zamka iz figure: dva jaka pokazivača u krug se nikad ne oslobode.
    #[test]
    fn strong_cycle_leaks() {
        struct Screen {
            _source: Rc<RefCell<Vec<Rc<Screen>>>>,
        }
        let source = Rc::new(RefCell::new(Vec::new()));
        let screen = Rc::new(Screen {
            _source: source.clone(),
        });
        source.borrow_mut().push(screen.clone());
        let watch: Weak<Screen> = Rc::downgrade(&screen);
        drop(screen);
        drop(source);
        assert!(watch.upgrade().is_some());
        // Da test ne ostavi curenje, krug se preseče ručno.
        if let Some(screen) = watch.upgrade() {
            screen._source.borrow_mut().clear();
        }
        assert!(watch.upgrade().is_none());
    }

    /// Svi nizovi do pet događaja: oba rešenja se slažu, a pozivi po imenu
    /// greše tačno kad ispravka pređe granicu.
    #[test]
    fn solutions_agree() {
        let kinds = ["3", "9", "~3", "~9"];
        for len in 1..=5u32 {
            for code in 0..4usize.pow(len) {
                let events: Vec<_> = (0..len).map(|i| kinds[code / 4usize.pow(i) % 4]).collect();
                let want = observer::run(8, &events);
                assert_eq!(channel::run(8, &events), want);
                assert_eq!(direct::run(8, &events) == want, !events.contains(&"~9"));
            }
        }
    }
}
