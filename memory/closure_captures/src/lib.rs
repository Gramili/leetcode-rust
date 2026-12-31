//! Closures capture fields: koje delove strukture zatvorenje uzme.
//!
//! U izdanju 2018 zatvorenje pozajmi celu promenljivu:
//! ```compile_fail,E0502,edition2018
//! let mut pair = (String::from("Iva"), String::from("hvala"));
//! let size = || pair.1.len();
//! pair.0.push('!');
//! println!("{}", size());
//! ```
//! Isti program u izdanju 2021 prolazi:
//! ```edition2021
//! let mut pair = (String::from("Iva"), String::from("hvala"));
//! let size = || pair.1.len();
//! pair.0.push('!');
//! assert_eq!(size(), 5);
//! ```
//! Metoda i bez `move` zauzme celu strukturu:
//! ```compile_fail,E0502
//! struct Message {
//!     from: String,
//!     body: String,
//! }
//! impl Message {
//!     fn size(&self) -> usize {
//!         self.body.len()
//!     }
//! }
//! let mut msg = Message {
//!     from: String::from("Iva"),
//!     body: String::from("hvala"),
//! };
//! let size = || msg.size();
//! msg.from.push('!');
//! println!("{}", size());
//! ```
//! Element niza nije polje, pa se uzme ceo niz:
//! ```compile_fail,E0502
//! let mut both = [String::from("Iva"), String::from("hvala")];
//! let size = || both[1].len();
//! both[0].push('!');
//! println!("{}", size());
//! ```
//! Iza `Rc` se polje ne vidi, pa odlazi ceo `Rc`:
//! ```compile_fail,E0382
//! use std::rc::Rc;
//! let pair = Rc::new((String::from("Iva"), String::from("hvala")));
//! let size = move || pair.1.len();
//! println!("{} {}", pair.0, size());
//! ```
//! Uz `move` se i `Box` uzima ceo:
//! ```compile_fail,E0382
//! let pair = Box::new((String::from("Iva"), String::from("hvala")));
//! let size = move || pair.1.len();
//! println!("{} {}", pair.0, size());
//! ```
//! `let _ = &msg;` namerno uzme sve:
//! ```compile_fail,E0382
//! let pair = (String::from("Iva"), String::from("hvala"));
//! let size = move || {
//!     let _ = &pair;
//!     pair.1.len()
//! };
//! println!("{} {}", pair.0, size());
//! ```

pub mod guard_left;
pub mod moved_field;
pub mod one_field;
pub mod whole;

#[cfg(test)]
mod tests {
    use super::*;

    struct Message {
        from: String,
        body: String,
    }

    impl Message {
        fn size(&self) -> usize {
            self.from.len() + self.body.len()
        }

        fn shout(&mut self) -> usize {
            let size = || self.body.len();
            self.from.make_ascii_uppercase();
            size()
        }
    }

    fn message() -> Message {
        Message {
            from: String::from("Iva"),
            body: String::from("hvala"),
        }
    }

    #[test]
    fn page_example() {
        assert_eq!(one_field::run("hvala"), "IVA 5");
        assert_eq!(moved_field::run("hvala"), "Iva 5");
        assert_eq!(guard_left::run("hvala"), "5 false");
        assert_eq!(whole::run("hvala"), "5 true");
    }

    /// Veličina zatvorenja pokazuje šta je u njemu.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn size_shows_what_was_captured() {
        assert_eq!(size_of::<Message>(), 48);

        let msg = message();
        let one = || msg.body.len();
        let two = || msg.from.len() + msg.body.len();
        let method = || msg.size();
        assert_eq!((one(), two(), method()), (5, 8, 8));
        assert_eq!((size_of_val(&one), size_of_val(&two)), (8, 16));
        assert_eq!(size_of_val(&method), 8);

        let field = move || msg.body.len();
        assert_eq!((field(), size_of_val(&field)), (5, 24));
        let msg = message();
        let all = move || msg.size();
        assert_eq!((all(), size_of_val(&all)), (8, 48));
        let msg = message();
        let forced = move || {
            let _ = &msg;
            msg.body.len()
        };
        assert_eq!((forced(), size_of_val(&forced)), (5, 48));
    }

    /// Kroz pogled se uzima samo pogled, i uz `move`.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn move_through_a_reference_takes_the_reference() {
        let msg = message();
        let r = &msg;
        let size = move || r.body.len();
        assert_eq!((size(), size_of_val(&size)), (5, 8));
        assert_eq!(msg.from, "Iva");
    }

    /// `Drop` menja samo preuzimanje. Pogled i tada uzme jedno polje.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn drop_matters_only_with_move() {
        struct Loud {
            from: String,
            body: String,
        }
        impl Drop for Loud {
            fn drop(&mut self) {
                self.from.clear();
            }
        }
        let mut msg = Loud {
            from: String::from("Iva"),
            body: String::from("hvala"),
        };
        let size = || msg.body.len();
        msg.from.push('!');
        assert_eq!((size(), size_of_val(&size)), (5, 8));
        let size = move || msg.body.len();
        assert_eq!((size(), size_of_val(&size)), (5, 48));
    }

    /// U metodi se kroz `self` pozajmi samo polje koje telo pominje.
    #[test]
    fn one_field_through_self() {
        let mut msg = message();
        assert_eq!((msg.shout(), msg.from.as_str()), (5, "IVA"));
    }

    /// `let _ = x` ne čita vrednost, pa se ne uzima ništa.
    #[test]
    fn a_wildcard_captures_nothing() {
        let msg = message();
        let nothing = move || {
            let _ = msg;
        };
        nothing();
        assert_eq!(size_of_val(&nothing), 0);
        assert_eq!(msg.body, "hvala");
    }

    /// Popravka za metodu: tekst se iznese, pa zatvorenje uzme samo njega.
    #[test]
    fn a_local_variable_narrows_the_capture() {
        let msg = message();
        let body = msg.body;
        let size = move || body.len();
        assert_eq!((msg.from.as_str(), size()), ("Iva", 5));
    }

    /// Brava prestane kad nestane zatvorenje koje je nosi.
    #[test]
    fn the_guard_lives_in_the_closure() {
        use std::cell::Cell;
        struct Lock<'a>(&'a Cell<bool>);
        impl Drop for Lock<'_> {
            fn drop(&mut self) {
                self.0.set(false);
            }
        }
        let locked = Cell::new(true);
        let job = (String::from("hvala"), Lock(&locked));
        let size = move || {
            let _ = &job;
            job.0.len()
        };
        assert_eq!((size(), locked.get()), (5, true));
        drop(size);
        assert!(!locked.get());
    }
}
