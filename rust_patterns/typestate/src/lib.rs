//! Typestate instead of runtime flags: veza sa serverom za poruke. Dve
//! zastavice, stanje kao deo tipa, i `enum` za stanje poznato tek u radu.
//!
//! Ispravan redosled se prevodi i radi:
//!
//! ```
//! use pat_typestate::typestate::*;
//! let conn = Connection::new().open();
//! let Ok(mut conn) = conn.login("ana") else { panic!() };
//! conn.send("zdravo");
//! let conn = conn.close();
//! assert_eq!(conn.wire(), ["HELLO", "LOGIN ana", "SEND ana: zdravo", "BYE"]);
//! ```
//!
//! Od dvanaest parova (stanje, poziv) sedam ne postoji. Zatvorena veza:
//!
//! ```compile_fail,E0599
//! use pat_typestate::typestate::*;
//! let c = Connection::new();
//! let _ = c.login("ana");
//! ```
//!
//! ```compile_fail,E0599
//! use pat_typestate::typestate::*;
//! let c = Connection::new();
//! let _ = c.send("zdravo");
//! ```
//!
//! ```compile_fail,E0599
//! use pat_typestate::typestate::*;
//! let c = Connection::new();
//! let _ = c.close();
//! ```
//!
//! Otvorena veza; prvi red je i greška sa početnog primera:
//!
//! ```compile_fail,E0599
//! use pat_typestate::typestate::*;
//! let c = Connection::new();
//! let c = c.open();
//! let _ = c.send("zdravo");
//! ```
//!
//! ```compile_fail,E0599
//! use pat_typestate::typestate::*;
//! let c = Connection::new();
//! let c = c.open();
//! let _ = c.open();
//! ```
//!
//! Prijavljena veza:
//!
//! ```compile_fail,E0599
//! use pat_typestate::typestate::*;
//! let c = Connection::new();
//! let c = c.open();
//! let Ok(c) = c.login("ana") else { panic!() };
//! let _ = c.open();
//! ```
//!
//! ```compile_fail,E0599
//! use pat_typestate::typestate::*;
//! let c = Connection::new();
//! let c = c.open();
//! let Ok(c) = c.login("ana") else { panic!() };
//! let _ = c.login("ana");
//! ```
//!
//! Prelaz je potrošio staru vrednost:
//!
//! ```compile_fail,E0382
//! use pat_typestate::typestate::*;
//! let open = Connection::new().open();
//! let logged = open.login("ana");
//! let _ = open.close();
//! ```
//!
//! Parametar koji se nigde ne koristi traži `PhantomData`:
//!
//! ```compile_fail,E0392
//! struct Conn<S> {
//!     wire: Vec<String>,
//! }
//! ```
//!
//! Stanje ne može da se upiše spolja, jer su polja privatna:
//!
//! ```compile_fail,E0451
//! use pat_typestate::typestate::*;
//! let c: Connection<Open> = Connection { wire: vec![], state: Open };
//! ```
//!
//! Ni tuđe stanje ne može da se doda, jer je trait zapečaćen:
//!
//! ```compile_fail,E0277
//! use pat_typestate::typestate::*;
//! struct Mine;
//! impl Online for Mine {}
//! ```
//!
//! Ista promenljiva ne može da promeni tip, na primer u petlji:
//!
//! ```compile_fail,E0308
//! use pat_typestate::typestate::*;
//! let mut c = Connection::new();
//! for _ in 0..2 {
//!     c = c.open();
//! }
//! ```
//!
//! Ni `Vec` ne prima dva stanja:
//!
//! ```compile_fail,E0308
//! use pat_typestate::typestate::*;
//! let list = vec![Connection::new(), Connection::new().open()];
//! ```
//!
//! Iz polja iza `&mut self` vrednost ne može da se potroši:
//!
//! ```compile_fail,E0507
//! use pat_typestate::typestate::*;
//! struct Client {
//!     conn: Connection<Closed>,
//! }
//! impl Client {
//!     fn start(&mut self) {
//!         let _ = self.conn.open();
//!     }
//! }
//! ```
//!
//! Tip koji ima `Drop` ne može da preda svoja polja sledećem stanju:
//!
//! ```compile_fail,E0509
//! struct Conn<S> {
//!     wire: Vec<String>,
//!     state: S,
//! }
//! impl<S> Drop for Conn<S> {
//!     fn drop(&mut self) {}
//! }
//! fn become_state<S, T>(c: Conn<S>, state: T) -> Conn<T> {
//!     Conn { wire: c.wire, state }
//! }
//! ```
//!
//! A `Drop` samo za jedno stanje ne postoji:
//!
//! ```compile_fail,E0366
//! struct Open;
//! struct Conn<S>(S);
//! impl Drop for Conn<Open> {
//!     fn drop(&mut self) {}
//! }
//! ```
//!
//! Prelaz čiji se rezultat zanemari prijavljuje `#[must_use]`:
//!
//! ```compile_fail
//! #![deny(unused_must_use)]
//! use pat_typestate::typestate::*;
//! Connection::new().open();
//! ```

pub mod flags;
pub mod machine;
pub mod typestate;

#[cfg(test)]
mod tests {
    use super::{flags, machine, typestate};
    use std::mem::size_of;

    /// Server: prijava važi od LOGIN do kraja te iste veze. Vraća broj
    /// primljenih i broj izgubljenih poruka.
    fn server(wire: &[String]) -> (usize, usize) {
        let (mut logged, mut received, mut lost) = (false, 0, 0);
        for line in wire {
            match line.split(' ').next() {
                Some("HELLO" | "BYE") => logged = false,
                Some("LOGIN") => logged = true,
                _ if logged => received += 1,
                _ => lost += 1,
            }
        }
        (received, lost)
    }

    /// Primer sa stranice: druga poruka ide bez prijave. Zastavice je
    /// puste i ona se izgubi, a `enum` je odbije.
    #[test]
    fn page_example() {
        let calls = [
            "otvori", "prijavi", "pošalji", "zatvori", "otvori", "pošalji",
        ];
        let (wire, refused) = flags::run(&calls);
        assert_eq!((server(&wire), refused), ((1, 1), 0));
        let (wire, refused) = machine::run(&calls);
        assert_eq!((server(&wire), refused), ((1, 0), 1));
    }

    /// Zaostala zastavica odbije i ispravnu ponovnu prijavu.
    #[test]
    fn stale_flag_refuses_login() {
        let calls = ["otvori", "prijavi", "zatvori", "otvori", "prijavi"];
        assert_eq!(flags::run(&calls).1, 1);
        assert_eq!(machine::run(&calls).1, 0);
    }

    /// Svi nizovi do šest poziva: `enum` nikad ne izgubi poruku, a
    /// zastavice greše samo posle zatvaranja prijavljene veze.
    #[test]
    fn every_order() {
        let names = ["otvori", "prijavi", "pošalji", "zatvori"];
        for len in 0..=6u32 {
            for code in 0..4usize.pow(len) {
                let calls: Vec<_> = (0..len).map(|i| names[code / 4usize.pow(i) % 4]).collect();
                let (wire, refused) = machine::run(&calls);
                assert_eq!(server(&wire).1, 0);
                let mut lines = wire.iter().skip_while(|l| !l.starts_with("LOGIN"));
                if !lines.any(|l| l == "BYE") {
                    assert_eq!(flags::run(&calls), (wire, refused));
                }
            }
        }
    }

    /// Od dvanaest parova pet je dozvoljeno.
    #[test]
    fn five_transitions() {
        use machine::{Call, Connection, State};
        let mut allowed = 0;
        for state in 0..3 {
            for call in [Call::Open, Call::Login("a"), Call::Send("b"), Call::Close] {
                let state = match state {
                    0 => State::Closed,
                    1 => State::Open,
                    _ => State::LoggedIn { user: "a".into() },
                };
                let wire = vec![];
                allowed += Connection { wire, state }.apply(call).is_ok() as u32;
            }
        }
        assert_eq!(allowed, 5);
    }

    /// Neuspeo prelaz vraća otvorenu vezu, pa može ponovo.
    #[test]
    fn failed_login_gives_connection_back() {
        let open = typestate::Connection::new().open();
        let Err((open, error)) = open.login("") else {
            panic!("prazno ime je prošlo")
        };
        assert_eq!(error, typestate::EmptyName);
        assert_eq!(open.wire(), ["HELLO"]);
        assert!(open.login("ana").is_ok());
    }

    /// Stanje bez podataka ne zauzima ništa, a ime samo dok postoji.
    #[test]
    fn sizes() {
        use std::marker::PhantomData;
        use typestate::{Closed, Connection, LoggedIn, Open};
        #[allow(dead_code)]
        struct Marked<S> {
            wire: Vec<String>,
            state: PhantomData<S>,
        }
        let wire = size_of::<Vec<String>>();
        assert_eq!(size_of::<Connection<Closed>>(), wire);
        assert_eq!(size_of::<Connection<Open>>(), wire);
        assert_eq!(size_of::<Marked<String>>(), wire);
        let logged = size_of::<Connection<LoggedIn>>();
        assert_eq!(logged, wire + size_of::<String>());
        // Brojevi sa slike važe za 64-bitni sistem.
        #[cfg(target_pointer_width = "64")]
        {
            assert_eq!((wire, logged), (24, 48));
            assert_eq!(size_of::<machine::Connection>(), 48);
            assert_eq!(size_of::<flags::Connection>(), 56);
        }
    }

    /// Spoj oba oblika: `enum` čuva, a svaka varijanta drži svoj tip.
    #[test]
    fn enum_around_typestate() {
        use typestate::{Closed, Connection, LoggedIn, Open};
        enum Any {
            Closed(Connection<Closed>),
            Open(Connection<Open>),
            LoggedIn(Connection<LoggedIn>),
        }
        let Ok(logged) = Connection::new().open().login("ana") else {
            panic!("prijava nije prošla")
        };
        let list = vec![
            Any::Closed(Connection::new()),
            Any::LoggedIn(logged),
            Any::Open(Connection::new().open()),
        ];
        let mut sent = 0;
        for any in list {
            // Jedna provera, a u grani opet važi sve iz tipa.
            if let Any::LoggedIn(mut conn) = any {
                conn.send("zdravo");
                sent += 1;
            } else if let Any::Closed(conn) = any {
                assert!(conn.wire().is_empty());
            } else if let Any::Open(conn) = any {
                assert_eq!(conn.close().wire(), ["HELLO", "BYE"]);
            }
        }
        assert_eq!(sent, 1);
    }
}
