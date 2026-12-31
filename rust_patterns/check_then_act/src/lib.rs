//! Check and act under one lock: prijave na radionicu sa malo mesta.
//! Provera i upis kao dve metode, upis pa provera, i jedna metoda koja
//! radi oboje pod istom bravom.
//!
//! Čuvar za čitanje nema metodu za prelazak u pisanje, pa ni `RwLock` ne
//! spaja proveru i upis sam od sebe:
//!
//! ```compile_fail,E0596
//! let names = std::sync::RwLock::new(vec!["mila"]);
//! let seen = names.read().unwrap();
//! if seen.len() < 2 {
//!     seen.push("ana");
//! }
//! ```

pub mod one_call;
pub mod two_calls;
pub mod undo;

#[cfg(test)]
mod tests {
    use super::{one_call, two_calls, undo};
    use std::collections::{HashMap, HashSet};
    use std::sync::{Barrier, Mutex, RwLock};
    use std::{fs, thread};

    const NAMES: [&str; 3] = ["ana", "boban", "vera"];

    fn start() -> Vec<String> {
        vec!["mila".into()]
    }

    /// Jedan polaznik: koliko je koraka prošao i šta je dobio.
    #[derive(Clone, Copy, Default)]
    struct Person {
        step: u32,
        got: Option<bool>,
    }

    /// Telo `two_calls::sign_up`, jedan poziv metode po potezu.
    fn two_calls_step(w: &two_calls::Workshop, name: &str, p: &mut Person) {
        match p.step {
            0 => p.got = (!w.has_room()).then_some(false),
            _ => {
                w.add(name);
                p.got = Some(true);
            }
        }
        p.step += 1;
    }

    /// Telo `undo::sign_up`, jedan poziv metode po potezu.
    fn undo_step(w: &undo::Workshop, name: &str, p: &mut Person) {
        match p.step {
            0 => w.add(name),
            1 => p.got = (!w.is_over()).then_some(true),
            _ => {
                w.remove(name);
                p.got = Some(false);
            }
        }
        p.step += 1;
    }

    fn one_call_step(w: &one_call::Workshop, name: &str, p: &mut Person) {
        p.got = Some(w.sign_up(name).is_ok());
    }

    /// Potezi zadatim redom, pa ostatak osobu po osobu.
    fn run<W>(w: &W, people: usize, order: &[usize], step: fn(&W, &str, &mut Person)) -> Vec<bool> {
        let mut all = vec![Person::default(); people];
        let rest = (0..people).flat_map(|i| [i; 3]);
        for i in order.iter().copied().chain(rest) {
            if all[i].got.is_none() {
                step(w, NAMES[i], &mut all[i]);
            }
        }
        all.iter().map(|p| p.got.unwrap()).collect()
    }

    #[test]
    fn page_example() {
        // Dva mesta, jedno zauzeto, raspored A B A B A B.
        let order = [0, 1, 0, 1, 0, 1];
        let w = two_calls::Workshop::new(2, start());
        assert_eq!(run(&w, 2, &order, two_calls_step), [true, true]);
        assert_eq!(w.names(), ["mila", "ana", "boban"]);

        let w = undo::Workshop::new(2, start());
        assert_eq!(run(&w, 2, &order, undo_step), [false, false]);
        assert_eq!(w.names(), ["mila"]);

        let w = one_call::Workshop::new(2, start());
        assert_eq!(run(&w, 2, &order, one_call_step), [true, false]);
        assert_eq!(w.names(), ["mila", "ana"]);
    }

    /// Kad prijave idu jedna za drugom, sva tri rešenja rade isto.
    #[test]
    fn one_after_another_all_agree() {
        for places in 1..=5 {
            let a = two_calls::Workshop::new(places, start());
            let b = undo::Workshop::new(places, start());
            let c = one_call::Workshop::new(places, start());
            for (i, name) in NAMES.iter().enumerate() {
                let fits = i + 1 < places;
                assert_eq!(two_calls::sign_up(&a, name), fits);
                assert_eq!(undo::sign_up(&b, name), fits);
                assert_eq!(c.sign_up(name).is_ok(), fits);
            }
            assert_eq!(a.names(), b.names());
            assert_eq!(b.names(), c.names());
        }
    }

    /// Svi rasporedi od devet poteza tri osobe. Prvo rešenje ume da
    /// primi previše, drugo da odbije uz slobodno mesto, treće nijedno.
    #[test]
    fn every_schedule() {
        let (mut over, mut empty) = (0, 0);
        for places in 1..=4usize {
            let right = (places - 1).min(3);
            for code in 0..3usize.pow(9) {
                let order: Vec<usize> = (0..9).map(|i| code / 3usize.pow(i) % 3).collect();
                let count = |got: Vec<bool>| got.iter().filter(|&&g| g).count();

                let w = two_calls::Workshop::new(places, start());
                let got = count(run(&w, 3, &order, two_calls_step));
                assert!(got >= right);
                over += (got > right) as u32;

                let w = undo::Workshop::new(places, start());
                let got = count(run(&w, 3, &order, undo_step));
                assert!(got <= right);
                empty += (got < right) as u32;

                let w = one_call::Workshop::new(places, start());
                assert_eq!(count(run(&w, 3, &order, one_call_step)), right);
            }
        }
        assert!(over > 0 && empty > 0);
    }

    /// Prave niti: primljeno je tačno koliko ima mesta, a redni brojevi
    /// se ne ponavljaju, jer nastaju pod istom bravom kao i upis.
    #[test]
    fn real_threads_fill_exactly() {
        let w = one_call::Workshop::new(100, Vec::new());
        let gate = Barrier::new(8);
        let mut numbers = thread::scope(|s| {
            let ask = || {
                gate.wait();
                (0..50).filter_map(|_| w.sign_up("x").ok()).collect()
            };
            let hands: Vec<_> = (0..8).map(|_| s.spawn(ask)).collect();
            let join = |h: thread::ScopedJoinHandle<Vec<usize>>| h.join().unwrap();
            hands.into_iter().flat_map(join).collect::<Vec<_>>()
        });
        numbers.sort();
        assert_eq!(numbers, (1..=100).collect::<Vec<_>>());
    }

    /// Redni broj uzet posebnim pozivom može da bude tuđ.
    #[test]
    fn number_from_a_second_call() {
        let names = Mutex::new(start());
        let add = |name: &str| names.lock().unwrap().push(name.into());
        let len = || names.lock().unwrap().len();
        add("ana");
        add("boban");
        // Oboje pitaju tek sada, i oboje dobiju 3.
        assert_eq!((len(), len()), (3, 3));
    }

    /// Metoda koja drži bravu ne sme da zove drugu koja je traži.
    #[test]
    fn second_lock_in_the_same_thread_would_wait() {
        let names = Mutex::new(start());
        let guard = names.lock().unwrap();
        assert!(names.try_lock().is_err());
        // Zato zajednički deo prima podatke, a ne bravu.
        fn has_room(names: &[String], places: usize) -> bool {
            names.len() < places
        }
        assert!(has_room(&guard, 2));
    }

    /// `RwLock`: provera pod čitanjem, upis pod pisanjem, ista praznina.
    /// Ponovna provera pod bravom za pisanje je zatvara.
    #[test]
    fn read_then_write_has_the_same_gap() {
        let names = RwLock::new(start());
        let has_room = || names.read().unwrap().len() < 2;
        let (a, b) = (has_room(), has_room());
        assert!(a && b);
        for name in ["ana", "boban"] {
            let mut names = names.write().unwrap();
            if names.len() < 2 {
                names.push(name.into());
            }
        }
        assert_eq!(*names.read().unwrap(), ["mila", "ana"]);
    }

    /// Pozivi iz standardne biblioteke koji pitaju i urade odjednom.
    #[test]
    fn std_calls_that_do_both() {
        let mut seen = HashSet::new();
        assert!(seen.insert("ana"));
        assert!(!seen.insert("ana"));

        let mut jobs = vec!["posao"];
        assert_eq!(jobs.pop(), Some("posao"));
        assert_eq!(jobs.pop(), None);

        let mut rooms: HashMap<&str, u32> = HashMap::new();
        assert_eq!(*rooms.entry("sala").or_insert(1), 1);
        assert_eq!(*rooms.entry("sala").or_insert(2), 1);

        let name = format!("check_then_act_{}", std::process::id());
        let path = std::env::temp_dir().join(name);
        assert!(fs::File::create_new(&path).is_ok());
        let again = fs::File::create_new(&path).unwrap_err();
        fs::remove_file(&path).unwrap();
        assert_eq!(again.kind(), std::io::ErrorKind::AlreadyExists);
    }
}
