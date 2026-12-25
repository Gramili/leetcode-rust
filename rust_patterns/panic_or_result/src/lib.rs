//! Panic or Result: garderoba izdaje stvari po broju. Gost može da kaže
//! pogrešan broj, a program može da ima grešku. Sve kao panika, sve kao
//! `Err`, i svaka vrsta kvara na svoj način.
//!
//! `Result` koji niko ne pogleda je upozorenje, koje projekat može da
//! proglasi greškom. Panika takvo podsećanje nema:
//!
//! ```compile_fail
//! #![deny(unused_must_use)]
//! fn save() -> Result<(), String> {
//!     Err("disk je pun".to_string())
//! }
//! save();
//! ```

pub mod all_error;
pub mod all_panic;
pub mod split;

#[cfg(test)]
mod tests {
    use super::{all_error, all_panic, split};
    use std::cell::Cell;
    use std::collections::BTreeMap;
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::sync::{Mutex, PoisonError};

    /// Kuke redom: broj i stvar. Prazan tekst je prazna kuka uz izdat broj.
    macro_rules! room {
        ($unit:ident, $hooks:expr) => {{
            let hooks = $hooks;
            let filled = |&(_, t): &(u32, &str)| (!t.is_empty()).then(|| t.to_string());
            $unit::Cloakroom {
                tickets: hooks.iter().enumerate().map(|(i, h)| (h.0, i)).collect(),
                hooks: hooks.iter().map(filled).collect(),
            }
        }};
    }

    const BROKEN: [(u32, &str); 3] = [(11, "kaput"), (12, ""), (13, "šal")];
    const GUESTS: [u32; 4] = [11, 99, 12, 13];

    /// Poruka panike, ili prazno kad je nije bilo.
    fn message<T>(run: impl FnOnce() -> T) -> String {
        let Err(payload) = catch_unwind(AssertUnwindSafe(run)) else {
            return String::new();
        };
        match payload.downcast::<String>() {
            Ok(text) => *text,
            Err(other) => other.downcast_ref::<&str>().unwrap().to_string(),
        }
    }

    #[test]
    fn page_example() {
        // Sve panika: pogrešan broj drugog gosta zaustavi sve.
        let mut room = room!(all_panic, BROKEN);
        let text = message(|| all_panic::serve(&mut room, &GUESTS));
        assert_eq!(text, "called `Option::unwrap()` on a `None` value");
        assert_eq!(room.tickets.keys().collect::<Vec<_>>(), [&12, &13]);

        // Sve Err: gost sa ispravnim brojem 12 dobija pogrešan razlog.
        let mut room = room!(all_error, BROKEN);
        let said = all_error::serve(&mut room, &GUESTS);
        assert_eq!(said, ["kaput", "nepoznat broj", "nepoznat broj", "šal"]);

        // Razdvojeno: 99 je odgovor, a prazna kuka je prijavljena greška.
        let mut room = room!(split, BROKEN);
        let text = message(|| split::serve(&mut room, &GUESTS));
        assert_eq!(text, "izdat broj treba da pokazuje na punu kuku");
        assert_eq!(room.tickets.keys().collect::<Vec<_>>(), [&13]);
    }

    /// Dok je program ispravan, dva rešenja sa `Result` rade isto.
    #[test]
    fn same_without_a_bug() {
        let hooks = [(11, "kaput"), (12, "kapa"), (13, "šal")];
        for code in 0..256u32 {
            let guests: Vec<u32> = (0..4).map(|i| 11 + (code >> (2 * i) & 3)).collect();
            let (mut a, mut b) = (room!(all_error, hooks), room!(split, hooks));
            assert_eq!(
                all_error::serve(&mut a, &guests),
                split::serve(&mut b, &guests)
            );
        }
        let mut room = room!(split, hooks);
        assert_eq!(room.take(11).as_deref(), Ok("kaput"));
        assert_eq!(room.take(11), Err(split::Error::UnknownTicket));
    }

    /// Posle `Err` nestane i trag: broj 12 je obrisan, pa se više ne vidi
    /// da je nešto bilo pokvareno.
    #[test]
    fn swallowed_bug_leaves_no_trace() {
        let mut room = room!(all_error, BROKEN);
        assert_eq!(room.take(12), Err(all_error::Error::UnknownTicket));
        assert_eq!(room.take(12), room.take(99));
        assert!(!room.tickets.contains_key(&12));
    }

    /// Svaki gost u svojoj niti: panika obori samo onu u kojoj je nastala.
    #[test]
    fn panic_stops_at_the_thread() {
        let served = |poison_is_fatal: bool| -> Vec<Option<String>> {
            let room = Mutex::new(room!(split, BROKEN));
            GUESTS
                .iter()
                .map(|&n| {
                    std::thread::scope(|s| {
                        let work = || {
                            let mut room = match room.lock() {
                                Ok(room) => room,
                                Err(e) if poison_is_fatal => panic!("{e}"),
                                Err(e) => PoisonError::into_inner(e),
                            };
                            room.take(n).unwrap_or("nepoznat broj".to_string())
                        };
                        s.spawn(work).join().ok()
                    })
                })
                .collect()
        };
        let some = |t: &str| Some(t.to_string());
        // Panika pod bravom zatruje bravu, pa padne i sledeći gost.
        let strict = served(true);
        assert_eq!(strict, [some("kaput"), some("nepoznat broj"), None, None]);
        // Ko svesno nastavi, usluži i broj 13.
        let brave = served(false);
        assert_eq!(
            brave,
            [some("kaput"), some("nepoznat broj"), None, some("šal")]
        );
    }

    /// U izdanju bez provera se izraz iz `debug_assert!` i ne izvrši.
    #[test]
    fn debug_assert_depends_on_the_build() {
        let asked = Cell::new(0);
        let check = || {
            asked.set(asked.get() + 1);
            true
        };
        assert!(check());
        debug_assert!(check());
        assert_eq!(asked.get(), if cfg!(debug_assertions) { 2 } else { 1 });

        let caught = catch_unwind(|| debug_assert!(BROKEN.iter().all(|h| !h.1.is_empty())));
        assert_eq!(caught.is_err(), cfg!(debug_assertions));
    }

    /// Isti pristup van granice, napisan na oba načina.
    #[test]
    fn brackets_and_get() {
        let hooks: Vec<&str> = "kaput kapa šal".split(' ').collect();
        let i = hooks.len() + 4;
        assert_eq!(hooks.get(i), None);
        let text = message(|| hooks[i].to_string());
        assert_eq!(text, "index out of bounds: the len is 3 but the index is 7");
        let map = BTreeMap::from([(11, 0)]);
        assert_eq!(map.get(&99), None);
        assert!(!message(|| map[&99]).is_empty());
    }

    /// Tekst je tuđ, a osnovu bira onaj ko piše kod.
    #[test]
    fn one_function_two_exits() {
        assert!(u32::from_str_radix("8o", 16).is_err());
        assert!(!message(|| u32::from_str_radix("8", 40)).is_empty());
    }

    /// Provera cele garderobe sa taba „Dublje“ pada čim je pravilo prekršeno.
    #[test]
    fn whole_room_check() {
        let whole = |hooks: &[(u32, &str)]| {
            let room = room!(split, hooks);
            room.tickets.values().all(|&h| room.hooks[h].is_some())
        };
        assert!(whole(&[(11, "kaput"), (13, "šal")]));
        assert!(!whole(&BROKEN));
    }

    /// `expect` nad `Err` ispiše i razlog i samu grešku.
    #[test]
    fn expect_keeps_the_error() {
        let text = message(|| "8o".parse::<u32>().expect("broj je iz našeg koda"));
        assert_eq!(
            text,
            "broj je iz našeg koda: ParseIntError { kind: InvalidDigit }"
        );
    }
}
