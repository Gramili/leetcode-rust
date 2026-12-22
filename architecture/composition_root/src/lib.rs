//! Composition root: podsetnik treba sat i poštu. Pravi ih sam, traži ih iz
//! zajedničkog spiska, ili ih dobije sa jednog mesta.
//!
//! Zaboravljena pošta se kod poslednjeg oblika ne prevodi:
//!
//! ```compile_fail,E0063
//! use arch_composition_root::composed::{FixedClock, Outbox, Reminder};
//! let reminder: Reminder<FixedClock, Outbox> = Reminder {
//!     clock: FixedClock(10),
//! };
//! ```

pub mod composed;
pub mod in_place;
pub mod locator;

#[cfg(test)]
mod tests {
    use super::{composed, in_place, locator};
    use std::panic::{AssertUnwindSafe, catch_unwind};

    const USERS: [(&str, i64); 4] = [("Ana", 12), ("Marko", 18), ("Iva", 13), ("Petar", 22)];

    /// Pita se za deseti u mesecu, a pravi sat pokazuje dvadeseti.
    #[test]
    fn page_example() {
        assert_eq!(in_place::remind(&USERS), ["Petar"]);

        let services = locator::start(10);
        let run = catch_unwind(AssertUnwindSafe(|| locator::remind(&services, &USERS)));
        assert!(run.is_err());

        let mut reminder = composed::compose(10);
        reminder.run(&USERS);
        assert_eq!(reminder.mailer.0, ["Ana", "Iva"]);
    }

    /// Dok nema koga da podseti, zaboravljena pošta se ne primeti.
    #[test]
    fn locator_hides_the_gap() {
        locator::remind(&locator::start(1), &USERS);

        let mut complete = locator::start(10);
        complete.add(locator::Mailer::default());
        locator::remind(&complete, &USERS);
        let sent = complete.get::<locator::Mailer>().sent.borrow();
        assert_eq!(*sent, ["Ana", "Iva"]);
    }

    /// Granice pravila: danas, za tri dana, za četiri, i već isteklo.
    #[test]
    fn rule_edges() {
        let mut reminder = composed::compose(10);
        reminder.run(&[("a", 10), ("b", 13), ("c", 14), ("d", 9)]);
        assert_eq!(reminder.mailer.0, ["a", "b"]);
    }
}
