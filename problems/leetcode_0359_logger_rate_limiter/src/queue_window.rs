//! Red ispisanih poruka i skup istih tih poruka. Pre svake provere iz oba
//! izađe sve što je starije od deset sekundi. Jedan poziv je O(1) u
//! proseku, a memorija O(k), k je broj ispisanih u poslednjih deset.

use std::collections::{HashSet, VecDeque};
use std::rc::Rc;

#[derive(Default)]
pub struct Logger {
    // Ispisane poruke po vremenu, najstarija napred.
    order: VecDeque<(i32, Rc<str>)>,
    // Iste te poruke, za brzo pitanje. Rc: tekst postoji samo jednom.
    recent: HashSet<Rc<str>>,
}

impl Logger {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn should_print_message(&mut self, timestamp: i32, message: String) -> bool {
        // Prvo čišćenje: kome je prošlo deset sekundi, taj izlazi.
        while let Some((time, _)) = self.order.front() {
            if timestamp - time < 10 {
                break;
            }
            if let Some((_, old)) = self.order.pop_front() {
                self.recent.remove(&old);
            }
        }
        // Ko je još u skupu, ispisan je pre manje od deset sekundi.
        if self.recent.contains(message.as_str()) {
            return false;
        }
        let message: Rc<str> = message.into();
        self.order.push_back((timestamp, Rc::clone(&message)));
        self.recent.insert(message);
        true
    }
}
