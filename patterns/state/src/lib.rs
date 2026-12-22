//! State (GoF, Behavioral): porudžbina koja se plaća, šalje i otkazuje. Isti
//! niz radnji sa zastavicama, sa objektom po stanju i sa `enum`-om.
//!
//! Stanje u tipu (typestate), iz taba „Dublje“:
//!
//! ```
//! struct New;
//! struct Paid;
//! struct Order<S>(S);
//! impl Order<New> {
//!     fn pay(self) -> Order<Paid> {
//!         Order(Paid)
//!     }
//! }
//! impl Order<Paid> {
//!     fn ship(self) {}
//! }
//! Order(New).pay().ship();
//! ```
//!
//! Slanje neplaćene porudžbine se ne prevodi:
//!
//! ```compile_fail,E0599
//! struct New;
//! struct Paid;
//! struct Order<S>(S);
//! impl Order<Paid> {
//!     fn ship(self) {}
//! }
//! Order(New).ship();
//! ```

pub mod flags;
pub mod machine;
pub mod state;

#[cfg(test)]
mod tests {
    use super::machine::{Action, State};
    use super::{flags, machine, state};

    /// Primer sa stranice: zastavice pošalju otkazanu porudžbinu.
    #[test]
    fn page_example() {
        let actions = ["pošalji", "plati", "otkaži", "pošalji"];
        assert_eq!(state::run(&actions), "otkazana uz povraćaj, odbijeno: 2");
        assert_eq!(machine::run(&actions), "otkazana uz povraćaj, odbijeno: 2");
        assert_eq!(flags::run(&actions), "poslata, odbijeno: 1");
    }

    #[test]
    fn usual_path() {
        for run in [flags::run, state::run, machine::run] {
            assert_eq!(run(&[]), "nova, odbijeno: 0");
            assert_eq!(run(&["plati", "pošalji"]), "poslata, odbijeno: 0");
            assert_eq!(run(&["otkaži"]), "otkazana, odbijeno: 0");
            assert_eq!(run(&["plati", "pošalji", "otkaži"]), "poslata, odbijeno: 1");
        }
    }

    /// Od dvanaest parova dozvoljena su četiri.
    #[test]
    fn four_transitions() {
        let states = [
            State::New,
            State::Paid,
            State::Shipped,
            State::Canceled { refund: true },
        ];
        let actions = [Action::Pay, Action::Ship, Action::Cancel];
        let allowed = states
            .iter()
            .flat_map(|s| actions.iter().filter_map(|&a| s.next(a)))
            .count();
        assert_eq!(allowed, 4);
    }

    /// Novo stanje iz drugog paketa radi bez izmene postojećih.
    #[test]
    fn foreign_state() {
        struct OnHold;
        impl state::State for OnHold {
            fn pay(&self) -> Option<Box<dyn state::State>> {
                Some(Box::new(state::Paid))
            }
            fn name(&self) -> &'static str {
                "na čekanju"
            }
        }
        use state::State as _;
        assert!(OnHold.ship().is_none());
        assert_eq!(OnHold.pay().map(|s| s.name()), Some("plaćena"));
    }

    /// Svi nizovi do šest radnji: objekti i `enum` se slažu, a zastavice
    /// greše samo ako posle uspešnog otkazivanja dođe još nešto.
    #[test]
    fn solutions_agree() {
        let names = ["plati", "pošalji", "otkaži"];
        for len in 0..=6u32 {
            for code in 0..3usize.pow(len) {
                let actions: Vec<_> = (0..len).map(|i| names[code / 3usize.pow(i) % 3]).collect();
                let want = machine::run(&actions);
                assert_eq!(state::run(&actions), want);
                if !want.starts_with("otkazana") {
                    assert_eq!(flags::run(&actions), want);
                }
            }
        }
    }
}
