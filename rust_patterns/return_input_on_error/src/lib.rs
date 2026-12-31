//! Return the input on failure: poslovi za štampu u redu sa ograničenim
//! brojem mesta. Greška bez vrednosti, kopija unapred, i greška koja
//! odbijenu vrednost vrati pozivaocu.
//!
//! Posle `push` posla više nema, ni kad poziv nije uspeo:
//!
//! ```compile_fail,E0382
//! use pat_return_input_on_error::lost::Queue;
//! let mut main = Queue { items: vec![], room: 0 };
//! let mut backup = Queue { items: vec![], room: 1 };
//! let job = String::from("račun");
//! if main.push(job).is_err() {
//!     backup.push(job).unwrap();
//! }
//! ```
//!
//! Kopija unapred traži `Clone`, a otvoren fajl ga nema:
//!
//! ```compile_fail,E0277
//! use pat_return_input_on_error::copied::{Queue, route};
//! let mut main = Queue { items: vec![], room: 1 };
//! let mut backup = Queue { items: vec![], room: 1 };
//! let file = std::fs::File::open("/dev/null").unwrap();
//! route(&mut main, &mut backup, vec![file]);
//! ```
//!
//! Greška koja nosi pozajmicu ne može u `Box<dyn Error>`, koji traži
//! `'static`:
//!
//! ```compile_fail
//! use pat_return_input_on_error::returned::Queue;
//! fn send(q: &mut Queue<&str>, s: &str) -> Result<(), Box<dyn std::error::Error>> {
//!     let mut local = Queue { items: vec![], room: q.room };
//!     local.push(s)?;
//!     Ok(())
//! }
//! ```
//!
//! Kad se vrednost pusti, ostaje samo razlog, i upitnik radi:
//!
//! ```
//! use pat_return_input_on_error::returned::Queue;
//! fn send(room: usize, s: &str) -> Result<(), Box<dyn std::error::Error>> {
//!     let mut local = Queue { items: vec![], room };
//!     local.push(s).map_err(|e| e.to_string())?;
//!     Ok(())
//! }
//! assert_eq!(send(0, "a").unwrap_err().to_string(), "red je pun");
//! ```

pub mod copied;
pub mod lost;
pub mod returned;

#[cfg(test)]
mod tests {
    use super::{copied, lost, returned};
    use std::cell::Cell;
    use std::rc::Rc;

    /// Posao koji broji prepisane strane i svoje nestajanje.
    struct Job {
        name: &'static str,
        pages: usize,
        copied: Rc<Cell<usize>>,
    }

    impl Clone for Job {
        fn clone(&self) -> Job {
            self.copied.set(self.copied.get() + self.pages);
            let copied = Rc::clone(&self.copied);
            Job { copied, ..*self }
        }
    }

    const JOBS: [(&str, usize); 5] = [
        ("račun", 3),
        ("ugovor", 40),
        ("plan", 12),
        ("ponuda", 8),
        ("knjiga", 90),
    ];

    fn jobs(count: &Rc<Cell<usize>>) -> Vec<Job> {
        JOBS.map(|(name, pages)| Job {
            name,
            pages,
            copied: Rc::clone(count),
        })
        .into()
    }

    fn names(list: &[Job]) -> Vec<&str> {
        list.iter().map(|j| j.name).collect()
    }

    macro_rules! queue {
        ($unit:ident, $room:expr) => {
            $unit::Queue {
                items: Vec::new(),
                room: $room,
            }
        };
    }

    #[test]
    fn page_example() {
        let count = Rc::new(Cell::new(0));
        let mut main = queue!(lost, 2);
        assert_eq!(lost::route(&mut main, jobs(&count)), 3);
        assert_eq!(names(&main.items), ["račun", "ugovor"]);
        // Tri posla su puštena: ostala su samo dva i brojač ovde.
        assert_eq!(Rc::strong_count(&count), 3);
        drop(main);

        let (mut main, mut backup) = (queue!(copied, 2), queue!(copied, 2));
        let left = copied::route(&mut main, &mut backup, jobs(&count));
        assert_eq!(names(&main.items), ["račun", "ugovor"]);
        assert_eq!(names(&backup.items), ["plan", "ponuda"]);
        assert_eq!(names(&left), ["knjiga"]);
        // 3 + 40 za prva dva, a za ostala po dva puta.
        assert_eq!(count.take(), 43 + 2 * (12 + 8 + 90));

        let (mut main, mut backup) = (queue!(returned, 2), queue!(returned, 2));
        let left = returned::route(&mut main, &mut backup, jobs(&count));
        assert_eq!(names(&main.items), ["račun", "ugovor"]);
        assert_eq!(names(&backup.items), ["plan", "ponuda"]);
        assert_eq!(names(&left), ["knjiga"]);
        assert_eq!(count.get(), 0);
    }

    /// Svaka kombinacija mesta: nijedan posao ne nestane, redosled isti.
    #[test]
    fn nothing_disappears() {
        for (a, b, n) in (0..216).map(|i| (i % 6, i / 6 % 6, i / 36)) {
            let list: Vec<usize> = (0..n).collect();
            let (mut m1, mut b1) = (queue!(returned, a), queue!(returned, b));
            let l1 = returned::route(&mut m1, &mut b1, list.clone());
            assert_eq!([&m1.items[..], &b1.items, &l1].concat(), list);
            let (mut m2, mut b2) = (queue!(copied, a), queue!(copied, b));
            let l2 = copied::route(&mut m2, &mut b2, list.clone());
            assert_eq!((m1.items, b1.items, l1), (m2.items, b2.items, l2));
            let mut m3 = queue!(lost, a);
            assert_eq!(lost::route(&mut m3, list), n.saturating_sub(a));
        }
    }

    /// Vraća se isti blok sa heap-a, a ne kopija; `Clone` nije potreban.
    #[test]
    fn same_allocation_comes_back() {
        let mut full = queue!(returned, 0);
        let text = String::from("ugovor");
        let address = text.as_ptr();
        let returned::Full(back) = full.push(text).unwrap_err();
        assert_eq!(back.as_ptr(), address);

        struct NoClone;
        let left = returned::route(
            &mut queue!(returned, 0),
            &mut queue!(returned, 0),
            vec![NoClone],
        );
        assert_eq!(left.len(), 1);
    }

    #[test]
    fn debug_hides_the_content() {
        let error = queue!(returned, 0).push("lozinka").unwrap_err();
        assert_eq!(format!("{error:?}"), "Full(..)");
        assert_eq!(error.to_string(), "red je pun");
    }

    /// Greška je velika koliko i vrednost, i to plaća i uspešan put.
    #[test]
    fn size_of_the_result() {
        use returned::Full;
        assert_eq!(size_of::<Result<(), lost::Full>>(), 1);
        assert_eq!(size_of::<Result<(), Full<String>>>(), 24);
        assert_eq!(size_of::<Result<(), Full<[u8; 256]>>>(), 257);
        assert_eq!(size_of::<Result<(), Full<Box<[u8; 256]>>>>(), 8);
    }

    /// Standardna biblioteka radi isto.
    #[test]
    fn std_gives_it_back() {
        use std::sync::{OnceLock, mpsc};
        let (tx, rx) = mpsc::channel();
        drop(rx);
        let error = tx.send(String::from("a")).unwrap_err();
        assert_eq!(format!("{error:?}"), "SendError { .. }");
        assert_eq!(error.0, "a");
        // `Error` ne traži ništa od T, pa ni `Debug`.
        struct Plain;
        fn is_error<E: std::error::Error>(_: &E) {}
        is_error(&mpsc::SendError(Plain));

        let (tx, _rx) = mpsc::sync_channel(0);
        match tx.try_send(7) {
            Err(mpsc::TrySendError::Full(back)) => assert_eq!(back, 7),
            other => panic!("{other:?}"),
        }

        let error = String::from_utf8(vec![b'a', 0xFF]).unwrap_err();
        assert_eq!(error.utf8_error().valid_up_to(), 1);
        assert_eq!(error.into_bytes(), [b'a', 0xFF]);

        let cell = OnceLock::new();
        assert_eq!(cell.set(1), Ok(()));
        assert_eq!(cell.set(2), Err(2));

        let short: Result<[i32; 3], Vec<i32>> = vec![1, 2].try_into();
        assert_eq!(short, Err(vec![1, 2]));
    }

    /// Druga varijanta: `Option` se isprazni samo kad poziv uspe.
    #[test]
    fn option_slot_alternative() {
        fn push<T>(items: &mut Vec<T>, room: usize, slot: &mut Option<T>) -> bool {
            if items.len() < room {
                items.extend(slot.take());
            }
            slot.is_none()
        }
        let (mut items, mut slot) = (Vec::new(), Some("a"));
        assert!(!push(&mut items, 0, &mut slot));
        assert_eq!(slot, Some("a"));
        assert!(push(&mut items, 1, &mut slot));
        assert_eq!((items, slot), (vec!["a"], None));
    }
}
