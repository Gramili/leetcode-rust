//! Redacted Debug for secrets: podešavanja sa lozinkom i tri reda u
//! dnevniku. `derive(Debug)` ispiše lozinku, ručni `Debug` je sakrije u
//! jednoj strukturi, a tip `Secret` svuda kuda lozinka ode. Svi podaci
//! su izmišljeni.
//!
//! `Secret` nema `Display`:
//!
//! ```compile_fail,E0277
//! use pat_redacted_debug::by_type::Secret;
//! let password = Secret::new("mesec7".to_string());
//! println!("lozinka: {password}");
//! ```
//!
//! Do vrednosti se ne može ni preko polja:
//!
//! ```compile_fail,E0616
//! use pat_redacted_debug::by_type::Secret;
//! let password = Secret::new("mesec7".to_string());
//! println!("lozinka: {}", password.0);
//! ```
//!
//! Rastavljanje podseti na novo polje, jer šablon mora da ih navede sva:
//!
//! ```compile_fail,E0027
//! struct Config { user: String, password: String, host: String }
//! fn shown(config: &Config) -> String {
//!     let Config { user, password: _ } = config;
//!     user.clone()
//! }
//! ```
//!
//! Struktura sa poljem bez `Debug` ne može da izvede svoj:
//!
//! ```compile_fail,E0277
//! struct Hidden(String);
//! #[derive(Debug)]
//! struct Config {
//!     password: Hidden,
//! }
//! ```

pub mod by_derive;
pub mod by_hand;
pub mod by_type;

#[cfg(test)]
mod tests {
    use super::by_type::Secret;
    use super::{by_derive, by_hand, by_type};

    const PASSWORD: &str = "mesec7";
    const EVENTS: [&str; 3] = ["start", "prijava", "adresa"];

    /// Podešavanja iz datog modula, sa zadatom lozinkom.
    macro_rules! config {
        ($unit:ident, $password:expr) => {
            $unit::Config {
                user: "ana".to_string(),
                password: $password,
                host: "db.lokal".to_string(),
            }
        };
    }

    /// Redovi dnevnika, i da li serveru stiže prava lozinka.
    macro_rules! run {
        ($unit:ident, $password:expr) => {{
            let config = config!($unit, $password);
            assert_eq!($unit::packet(&config.login()), "ana mesec7");
            EVENTS.map(|e| $unit::log_line(e, &config))
        }};
    }

    /// Svi redovi sa slike, znak po znak.
    #[test]
    fn page_example() {
        let plain = PASSWORD.to_string();
        let login = r#"prijava: Login { user: "ana", password: "mesec7" }"#;
        let url = r#"adresa: "db://ana:mesec7@db.lokal""#;
        assert_eq!(
            run!(by_derive, plain.clone()),
            [
                r#"start: Config { user: "ana", password: "mesec7", host: "db.lokal" }"#,
                login,
                url
            ]
        );
        assert_eq!(
            run!(by_hand, plain),
            [
                r#"start: Config { user: "ana", password: "***", host: "db.lokal" }"#,
                login,
                url
            ]
        );
        assert_eq!(
            run!(by_type, Secret::new(PASSWORD.to_string())),
            [
                r#"start: Config { user: "ana", password: Secret(***), host: "db.lokal" }"#,
                r#"prijava: Login { user: "ana", password: Secret(***) }"#,
                "adresa: Secret(***)"
            ]
        );
    }

    /// Strukture oko strukture: `Debug` ide do dna, i tamo stane.
    #[test]
    fn nested_containers() {
        #[derive(Debug)]
        #[allow(dead_code)]
        struct App<C> {
            name: &'static str,
            pool: Vec<Option<C>>,
        }
        let config = config!(by_derive, PASSWORD.to_string());
        let app = App {
            name: "magacin",
            pool: vec![Some(config)],
        };
        assert!(format!("{app:?}").contains(PASSWORD));
        let config = config!(by_type, Secret::new(PASSWORD.to_string()));
        let app = App {
            name: "magacin",
            pool: vec![Some(config)],
        };
        assert!(!format!("{app:?}").contains(PASSWORD));
        assert!(!format!("{app:#?}").contains(PASSWORD));
    }

    /// Ni poruka testa koji padne ne ispiše tajnu, ni `unwrap`.
    #[test]
    fn panic_messages_use_debug() {
        fn connect<C>(config: C) -> Result<(), C> {
            Err(config)
        }
        let message = |run: Box<dyn Fn() + std::panic::UnwindSafe>| {
            let panic = std::panic::catch_unwind(run).unwrap_err();
            panic.downcast_ref::<String>().unwrap().clone()
        };
        let open = message(Box::new(|| {
            connect(config!(by_derive, PASSWORD.to_string())).unwrap()
        }));
        assert!(open.contains(PASSWORD));
        let closed = message(Box::new(|| {
            let secret = Secret::new(PASSWORD.to_string());
            connect(config!(by_type, secret)).unwrap()
        }));
        assert!(closed.contains("Secret(***)"));
        assert!(!closed.contains(PASSWORD));
    }

    /// Granica: izneta vrednost je običan tekst.
    #[test]
    fn exposed_text_is_plain_again() {
        let secret = Secret::new(PASSWORD.to_string());
        let note = format!("probam sa {}", secret.expose());
        assert!(format!("{note:?}").contains(PASSWORD));
    }

    /// Isti oblik u standardnoj biblioteci: zaključan `Mutex` ne ispiše
    /// sadržaj, nego to kaže.
    #[test]
    fn std_mutex_hides_locked_data() {
        let mutex = std::sync::Mutex::new(7);
        assert_eq!(
            format!("{mutex:?}"),
            "Mutex { data: 7, poisoned: false, .. }"
        );
        let _guard = mutex.lock().unwrap();
        let text = format!("{mutex:?}");
        assert!(text.contains("<locked>") && !text.contains('7'));
    }

    /// Omotač ne zauzima ništa preko samog teksta.
    #[test]
    fn same_size_as_string() {
        assert_eq!(size_of::<Secret>(), size_of::<String>());
    }

    #[test]
    fn finish_non_exhaustive_admits_the_gap() {
        struct Config;
        impl std::fmt::Debug for Config {
            fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
                f.debug_struct("Config")
                    .field("user", &"ana")
                    .finish_non_exhaustive()
            }
        }
        assert_eq!(format!("{Config:?}"), r#"Config { user: "ana", .. }"#);
    }
}
