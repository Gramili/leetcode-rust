//! Take and replace instead of clone: paket koji prelazi iz stanja u stanje.
//! Kopija spiska, iznošenje celog stanja, i iznošenje samo spiska.
//!
//! Kroz `&mut` vrednost ne može prosto da se iznese:
//!
//! ```compile_fail,E0507
//! enum State {
//!     Open { items: Vec<String> },
//!     Sealed { items: Vec<String> },
//! }
//! struct Parcel {
//!     state: State,
//! }
//! impl Parcel {
//!     fn seal(&mut self) {
//!         self.state = match self.state {
//!             State::Open { items } => State::Sealed { items },
//!             State::Sealed { items } => State::Sealed { items },
//!         };
//!     }
//! }
//! ```
//!
//! Ni kad se polje popuni već u sledećem redu:
//!
//! ```compile_fail,E0507
//! fn seal(slot: &mut Vec<String>) -> Vec<String> {
//!     let items = *slot;
//!     *slot = Vec::new();
//!     items
//! }
//! ```
//!
//! Lokalna promenljiva sme da ostane prazna, jer je niko drugi ne gleda:
//!
//! ```
//! let mut slot = vec!["knjiga".to_string()];
//! let items = slot;
//! slot = Vec::new();
//! assert_eq!((items.len(), slot.len()), (1, 0));
//! ```
//!
//! `take` traži `Default`; za tip bez njega ide `replace`:
//!
//! ```compile_fail,E0277
//! enum Light {
//!     Red,
//!     Green,
//! }
//! let mut light = Light::Red;
//! let old = std::mem::take(&mut light);
//! ```
//!
//! Iz vrednosti koja ima `Drop` polje ne može da se iznese ni kad je naša:
//!
//! ```compile_fail,E0509
//! struct Worker {
//!     name: String,
//! }
//! impl Drop for Worker {
//!     fn drop(&mut self) {}
//! }
//! fn name(worker: Worker) -> String {
//!     worker.name
//! }
//! ```
//!
//! A u samom `drop` je dostupan samo `&mut self`, dok `join` troši ručku:
//!
//! ```compile_fail,E0507
//! use std::thread::JoinHandle;
//! struct Worker {
//!     handle: JoinHandle<()>,
//! }
//! impl Drop for Worker {
//!     fn drop(&mut self) {
//!         let _ = self.handle.join();
//!     }
//! }
//! ```
//!
//! Posle dodele preko celog stanja pozajmljen spisak više ne važi:
//!
//! ```compile_fail,E0506
//! enum State {
//!     Open { items: Vec<String> },
//!     Sealed { items: Vec<String> },
//! }
//! fn seal(state: &mut State) {
//!     if let State::Open { items } = state {
//!         let sealed = std::mem::take(items);
//!         *state = State::Sealed { items: sealed };
//!         items.clear();
//!     }
//! }
//! ```
//!
//! Kad se iznosi celo stanje, odbijanje mora da ga vrati:
//!
//! ```
//! use std::mem;
//! #[derive(Debug, PartialEq)]
//! enum State {
//!     Open(Vec<String>),
//!     Sealed(Vec<String>),
//! }
//! impl State {
//!     fn seal(self) -> (State, Result<(), &'static str>) {
//!         match self {
//!             State::Open(items) => (State::Sealed(items), Ok(())),
//!             same => (same, Err("već je zatvoren")),
//!         }
//!     }
//! }
//! let full = || State::Sealed(vec!["knjiga".to_string()]);
//! let mut state = full();
//! let (next, outcome) = mem::replace(&mut state, State::Open(vec![])).seal();
//! state = next;
//! assert!(outcome.is_err());
//! assert_eq!(state, full());
//! ```

pub mod copy;
pub mod field;
pub mod whole;

#[cfg(test)]
mod tests {
    use super::{copy, field, whole};
    use std::cell::Cell;
    use std::mem;
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::rc::Rc;
    use std::thread;

    /// Pušta iste događaje kroz jedno rešenje; vraća stanje kao tekst i
    /// spisak ishoda. Tekst je isti za sva tri modula, jer su tipovi isti.
    macro_rules! run {
        ($m:ident, $events:expr) => {{
            let mut parcel = $m::Parcel {
                state: $m::State::Open { items: Vec::new() },
            };
            let mut ok = Vec::new();
            for event in $events {
                let event = match event.split_once(' ') {
                    Some(("dodaj", name)) => $m::Event::Add(name.to_string()),
                    Some((_, code)) => $m::Event::Send(code.parse().unwrap()),
                    None => $m::Event::Seal,
                };
                ok.push(parcel.apply(event).is_ok());
            }
            (format!("{:?}", parcel.state), ok)
        }};
    }

    const PAGE: [&str; 5] = [
        "dodaj knjiga",
        "dodaj lampa",
        "zatvori",
        "dodaj pismo",
        "pošalji 71",
    ];

    #[test]
    fn page_example() {
        let sent = r#"Sent { items: ["knjiga", "lampa"], code: 71 }"#;
        let outcome = vec![true, true, true, false, true];
        assert_eq!(run!(copy, PAGE), (sent.to_string(), outcome.clone()));
        assert_eq!(run!(field, PAGE), (sent.to_string(), outcome));
        // Odbijen događaj je odneo ceo paket, pa ni slanje ne prolazi.
        assert_eq!(
            run!(whole, PAGE),
            (
                "Open { items: [] }".to_string(),
                vec![true, true, true, false, false]
            )
        );
    }

    /// Svi spiskovi od pet događaja: kopija i iznošenje polja se uvek slažu,
    /// a iznošenje celog stanja se slaže kad god ništa nije odbijeno.
    #[test]
    fn all_short_lists() {
        let kinds = ["dodaj a", "zatvori", "pošalji 1"];
        let mut differ = 0;
        for code in 0..3usize.pow(5) {
            let events: Vec<&str> = (0..5).map(|i| kinds[code / 3usize.pow(i) % 3]).collect();
            let good = run!(copy, &events);
            assert_eq!(good, run!(field, &events));
            let other = run!(whole, &events);
            if good.1.iter().all(|ok| *ok) {
                assert_eq!(good, other);
            }
            differ += usize::from(good != other);
        }
        assert!(differ > 0);
    }

    /// Tekst ostaje na istoj adresi kroz oba prelaza, a kopija ga premesti.
    #[test]
    fn same_buffer() {
        macro_rules! address {
            ($m:ident) => {{
                let items = vec!["knjiga".to_string()];
                let before = (items.as_ptr() as usize, items[0].as_ptr() as usize);
                let mut parcel = $m::Parcel {
                    state: $m::State::Open { items },
                };
                parcel.apply($m::Event::Seal).unwrap();
                parcel.apply($m::Event::Send(1)).unwrap();
                let $m::State::Sent { items, .. } = &parcel.state else {
                    panic!("paket nije poslat");
                };
                (items.as_ptr() as usize, items[0].as_ptr() as usize) == before
            }};
        }
        assert!(address!(field));
        assert!(address!(whole));
    }

    #[test]
    fn what_is_left_behind() {
        let mut words = vec![1, 2, 3];
        assert_eq!(mem::take(&mut words), [1, 2, 3]);
        // Prazan Vec nema zauzetu memoriju, ali nema ni stari kapacitet.
        assert_eq!((words.len(), words.capacity()), (0, 0));

        let mut name = "staro".to_string();
        assert_eq!(mem::replace(&mut name, "novo".into()), "staro");
        assert_eq!(name, "novo");

        let mut slot = Some(5);
        assert_eq!((slot.take(), slot), (Some(5), None));

        // drain isprazni isti spisak i zadrži mesto.
        let mut words = vec![1, 2, 3];
        let room = words.capacity();
        assert_eq!(words.drain(..).sum::<i32>(), 6);
        assert_eq!((words.len(), words.capacity()), (0, room));
    }

    /// Panika između iznošenja i vraćanja ostavi zamenu u polju.
    #[test]
    fn panic_leaves_the_placeholder() {
        let mut slot = vec![1, 2, 3];
        let result = catch_unwind(AssertUnwindSafe(|| {
            let old = mem::take(&mut slot);
            assert!(old.is_empty(), "namerno");
            slot = old;
        }));
        assert!(result.is_err());
        assert_eq!(slot, []);
    }

    struct Worker {
        handle: Option<thread::JoinHandle<()>>,
    }

    impl Drop for Worker {
        fn drop(&mut self) {
            if let Some(handle) = self.handle.take() {
                let _ = handle.join();
            }
        }
    }

    #[test]
    fn join_in_drop() {
        let (tx, rx) = std::sync::mpsc::channel();
        let worker = Worker {
            handle: Some(thread::spawn(move || tx.send(7).unwrap())),
        };
        drop(worker);
        // Nit je gotova pre nego što je drop završen, pa poruka već čeka.
        assert_eq!(rx.try_recv(), Ok(7));
    }

    /// Povratni poziv sme da se uzme, pozove i vrati, a da se self koristi.
    #[test]
    fn callback_round_trip() {
        type Hook = Box<dyn FnMut(&mut Panel)>;
        struct Panel {
            clicks: u32,
            hook: Option<Hook>,
        }
        impl Panel {
            fn click(&mut self) {
                if let Some(mut hook) = self.hook.take() {
                    hook(self);
                    self.hook = Some(hook);
                }
            }
        }
        let seen = Rc::new(Cell::new(0));
        let inner = Rc::clone(&seen);
        let mut panel = Panel {
            clicks: 0,
            hook: Some(Box::new(move |panel| {
                panel.clicks += 1;
                inner.set(panel.clicks);
            })),
        };
        panel.click();
        panel.click();
        assert_eq!((panel.clicks, seen.get()), (2, 2));
    }
}
