//! Panic and unwinding: kojim redom nestaju okviri i njihovi vlasnici.
//!
//! Kroz `catch_unwind` ne prolazi `&mut`, jer bi se posle panike videla
//! izmena koja nije dovršena:
//! ```compile_fail,E0277
//! use std::panic::catch_unwind;
//! let mut count = 2;
//! let result = catch_unwind(|| count += 1);
//! println!("{} {count}", result.is_ok());
//! ```

pub mod caught;
pub mod on_a_copy;
pub mod passing;
pub mod twice;

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;
    use std::panic::{AssertUnwindSafe, catch_unwind, resume_unwind};
    use std::process::Command;

    #[test]
    fn page_example() {
        assert_eq!(caught::run("hvala"), "ulaz: greška");
        assert_eq!(on_a_copy::run("hvala"), "true 4");
        // Isti programi kad stigne broj.
        assert_eq!(passing::run("42"), "ulaz: 44");
        assert_eq!(caught::run("42"), "ulaz: 44");
        assert_eq!(on_a_copy::run("7"), "false 5");
    }

    #[test]
    #[should_panic(expected = "nije broj")]
    fn the_panic_passes_through_every_frame() {
        passing::run("hvala");
    }

    struct Loud<'a>(&'static str, &'a RefCell<Vec<&'static str>>);
    impl Drop for Loud<'_> {
        fn drop(&mut self) {
            self.1.borrow_mut().push(self.0);
        }
    }

    /// Od najnovijeg okvira ka najstarijem, a u okviru unazad. Isto kao
    /// kod običnog povratka, samo bez ostatka tela.
    #[test]
    fn owners_leave_in_the_usual_order() {
        fn check(fails: bool, log: &RefCell<Vec<&'static str>>) {
            let _clean = Loud("clean", log);
            assert!(!fails, "namerno");
        }
        fn load(fails: bool, log: &RefCell<Vec<&'static str>>) {
            let _first = Loud("first", log);
            let _second = Loud("second", log);
            check(fails, log);
            log.borrow_mut().push("ostatak");
        }
        let log = RefCell::new(Vec::new());
        let run = |fails| catch_unwind(AssertUnwindSafe(|| load(fails, &log)));
        assert!(run(true).is_err());
        assert_eq!(log.take(), ["clean", "second", "first"]);
        assert!(run(false).is_ok());
        assert_eq!(log.take(), ["clean", "ostatak", "second", "first"]);
    }

    /// Premeštena vrednost se ne pušta dvaput ni pri panici.
    #[test]
    fn a_moved_value_leaves_once() {
        let log = RefCell::new(Vec::new());
        let result = catch_unwind(AssertUnwindSafe(|| {
            let a = Loud("a", &log);
            let _b = a;
            panic!("namerno");
        }));
        assert!(result.is_err());
        assert_eq!(log.take(), ["a"]);
    }

    /// Err nosi ono što je dato panici: običan tekst je `&str`, a tekst
    /// sa umetnutim vrednostima `String`.
    #[test]
    fn what_the_error_carries() {
        let plain = catch_unwind(|| panic!("nije broj")).unwrap_err();
        assert_eq!(plain.downcast_ref::<&str>(), Some(&"nije broj"));
        let n = std::hint::black_box(7);
        let made = catch_unwind(|| panic!("nije broj: {n}")).unwrap_err();
        assert_eq!(made.downcast_ref::<String>().unwrap(), "nije broj: 7");
        // Uhvaćena panika može i da se pusti dalje.
        let again = AssertUnwindSafe(|| resume_unwind(plain));
        let again = catch_unwind(again).unwrap_err();
        assert!(again.is::<&str>());
    }

    /// Tvrdnja da je bezbedno samo utiša grešku: ostaje pola izmene.
    #[test]
    fn asserting_does_not_repair() {
        let (mut count, mut sum) = (2, 8);
        let result = catch_unwind(AssertUnwindSafe(|| {
            count += 1;
            assert!(count < 3, "namerno");
            sum += 5;
        }));
        assert!(result.is_err());
        assert_eq!((count, sum, sum / count), (3, 8, 2));
    }

    /// Mutex sam pamti da je panika prekinula izmenu, pa sme kroz granicu.
    #[test]
    fn a_mutex_remembers() {
        let total = std::sync::Mutex::new(8);
        let result = catch_unwind(|| {
            let _guard = total.lock().unwrap();
            panic!("namerno");
        });
        assert!(result.is_err() && total.is_poisoned());
    }

    /// Panika iz `drop`-a dok već traje panika gasi ceo proces, i nikakav
    /// `catch_unwind` je ne hvata. Zato test pušta samog sebe kao dete.
    #[test]
    fn a_second_panic_aborts() {
        if std::env::var_os("MEM_PANIC_TWICE").is_some() {
            let _ = catch_unwind(|| twice::run("hvala"));
            println!("preživelo");
            return;
        }
        let child = Command::new(std::env::current_exe().unwrap())
            .args(["--exact", "tests::a_second_panic_aborts", "--nocapture"])
            .env("MEM_PANIC_TWICE", "1")
            .output()
            .unwrap();
        let (out, err) = (
            String::from_utf8_lossy(&child.stdout),
            String::from_utf8_lossy(&child.stderr),
        );
        assert!(!child.status.success() && !out.contains("preživelo"));
        assert!(err.contains("panic in a destructor during cleanup"));
        #[cfg(unix)]
        {
            use std::os::unix::process::ExitStatusExt;
            assert_eq!(child.status.signal(), Some(6));
        }
    }

    /// Čuvar koji padne bez prethodne panike izaziva običnu paniku.
    #[test]
    fn a_single_panic_in_drop_is_caught() {
        assert!(catch_unwind(|| twice::run("42")).is_err());
    }
}
