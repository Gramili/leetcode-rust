//! Functional core, imperative shell: kupovina na odloženo, sa pregledom pre
//! potvrde. Pravilo koje samo čita i upisuje, pravilo kome se sve donese
//! unapred, i pravilo koje traži podatke korak po korak.
//!
//! Jezgro dobija kopije, a ne vezu ka bazi, pa ne može ni da pokuša upis:
//!
//! ```compile_fail,E0425
//! fn decide(amount: u32, debt: u32) -> bool {
//!     world.debt += amount;
//!     debt + amount <= 5000
//! }
//! ```
//!
//! Nova vrsta odluke ne može da se zaboravi u ljusci:
//!
//! ```compile_fail,E0004
//! enum Decision {
//!     Approve,
//!     Refuse,
//!     AskManager,
//! }
//! fn execute(decision: Decision) {
//!     match decision {
//!         Decision::Approve => {}
//!         Decision::Refuse => {}
//!     }
//! }
//! ```

pub mod mixed;
pub mod read_all;
pub mod steps;

#[cfg(test)]
mod tests {
    use super::steps::{Decision, Known, Step, decide};
    use super::{mixed, read_all, steps};

    /// Svaka kupovina se prvo pregleda, pa potvrdi.
    macro_rules! shop {
        ($module:ident, $debt:expr, $late:expr, $amounts:expr) => {{
            let mut world = $module::World {
                debt: $debt,
                late: $late,
                charged: 0,
                reads: 0,
            };
            let mut replies = Vec::new();
            for &amount in $amounts {
                let shown = $module::preview(amount, &mut world);
                replies.push((shown, $module::order(amount, &mut world)));
            }
            (replies, world.charged, world.debt, world.reads)
        }};
    }

    fn pair(a: &str, b: &str) -> (String, String) {
        (a.to_string(), b.to_string())
    }

    /// Primer sa stranice: dug 2500, uredan kupac, kupovine 800 i 3000.
    #[test]
    fn page_example() {
        let good = vec![
            pair("odobreno", "odobreno"),
            pair("avans 1500", "avans 1500"),
        ];
        let amounts = &[800, 3000];
        assert_eq!(
            shop!(mixed, 2500, 0, amounts),
            (good.clone(), 3000, 7100, 4)
        );
        assert_eq!(
            shop!(read_all, 2500, 0, amounts),
            (good.clone(), 1500, 4800, 8)
        );
        assert_eq!(shop!(steps, 2500, 0, amounts), (good, 1500, 4800, 4));
    }

    /// Pregled koji upisuje ume i da promeni odgovor.
    #[test]
    fn preview_changes_the_answer() {
        let amounts = &[3000];
        let (replies, _, debt, _) = shop!(mixed, 1500, 1, amounts);
        assert_eq!(replies, [pair("odobreno", "odbijeno")]);
        assert_eq!(debt, 4500);
        let (replies, _, debt, _) = shop!(steps, 1500, 1, amounts);
        assert_eq!(replies, [pair("odobreno", "odobreno")]);
        assert_eq!(debt, 4500);
    }

    const AMOUNTS: [u32; 6] = [1, 1000, 1001, 2500, 5000, 5001];

    /// Oba čista pravila uvek daju isto, a koraci nikad ne čitaju više.
    #[test]
    fn both_cores_agree() {
        for debt in [0, 1, 2500, 3999, 4000, 5000, 9000] {
            for late in [0, 1, 7] {
                for a in AMOUNTS {
                    for b in AMOUNTS {
                        let all = shop!(read_all, debt, late, &[a, b]);
                        let one = shop!(steps, debt, late, &[a, b]);
                        assert_eq!((&all.0, all.1, all.2), (&one.0, one.1, one.2));
                        assert_eq!(all.3, 8);
                        assert!(one.3 <= all.3);
                    }
                }
            }
        }
    }

    /// Pravilo stane posle najviše dva pitanja, i nijedno ne ponovi.
    #[test]
    fn never_asks_twice() {
        for amount in AMOUNTS {
            for debt in [0, 4000, 5000] {
                for late in [0, 3] {
                    let mut known = Known::default();
                    let mut asked = Vec::new();
                    loop {
                        let step = decide(amount, known);
                        match step {
                            Step::NeedDebt => known.debt = Some(debt),
                            Step::NeedLate => known.late = Some(late),
                            Step::Done(_) => break,
                        }
                        assert!(!asked.contains(&step));
                        asked.push(step);
                    }
                    assert!(asked.len() <= 2);
                }
            }
        }
    }

    /// Grane se proveravaju jednom tvrdnjom, bez ijedne zamene za bazu.
    #[test]
    fn questions_are_testable_values() {
        let nothing = Known::default();
        let approve = Step::Done(Decision::Approve { on_debt: 800 });
        assert_eq!(decide(800, nothing), approve);
        assert_eq!(decide(3000, nothing), Step::NeedDebt);
        let known = Known {
            debt: Some(3300),
            late: None,
        };
        assert_eq!(decide(3000, known), Step::NeedLate);
        let late = Known {
            late: Some(1),
            ..known
        };
        assert_eq!(decide(3000, late), Step::Done(Decision::Refuse));
    }

    /// Granica iz pravila: 1000 bez pitanja, i tačno 5000 duga još prolazi.
    #[test]
    fn limits() {
        assert_eq!(decide(1001, Known::default()), Step::NeedDebt);
        let known = Known {
            debt: Some(2000),
            late: None,
        };
        assert_eq!(
            decide(3000, known),
            Step::Done(Decision::Approve { on_debt: 3000 })
        );
        assert_eq!(decide(3001, known), Step::NeedLate);
        // Neparan iznos: ništa se ne izgubi u deljenju.
        assert_eq!(
            read_all::decide(3001, 2000, 0),
            read_all::Decision::Advance {
                now: 1500,
                on_debt: 1501
            }
        );
    }

    /// Dve odluke donete nad istim dugom zajedno pređu granicu. Ko pre
    /// upisa proveri da je dug i dalje onaj nad kojim je odlučio, ne može.
    #[test]
    fn stale_decision_breaks_the_limit() {
        let known = Known {
            debt: Some(1500),
            late: None,
        };
        let approve = Step::Done(Decision::Approve { on_debt: 3000 });
        assert_eq!(decide(3000, known), approve);
        let after_both = 1500 + 3000 + 3000;
        assert!(after_both > 5000);

        let mut debt = 1500;
        let mut save = |seen: u32, add: u32| {
            let fresh = debt == seen;
            if fresh {
                debt += add;
            }
            fresh
        };
        assert!(save(1500, 3000));
        assert!(!save(1500, 3000));
        assert_eq!(debt, 4500);
        // Druga odluka se donosi ponovo, nad novim dugom.
        let known = Known {
            debt: Some(4500),
            late: None,
        };
        assert_eq!(decide(3000, known), Step::NeedLate);
    }

    /// `Command` je opis programa: može da se pogleda bez pokretanja.
    #[test]
    fn command_is_a_description() {
        let mut command = std::process::Command::new("nema-tog-programa");
        command.arg("--brisi");
        assert_eq!(command.get_program(), "nema-tog-programa");
        assert_eq!(command.get_args().collect::<Vec<_>>(), ["--brisi"]);
        assert!(command.status().is_err());
    }
}
