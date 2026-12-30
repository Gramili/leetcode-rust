//! Za svaku poruku se pamti od kada sme ponovo. Jedan poziv je O(1), a
//! memorija O(n): poruka jednom upisana ostaje u mapi zauvek.

use std::collections::HashMap;

#[derive(Default)]
pub struct Logger {
    // Poruka i prva sekunda u kojoj sme ponovo da se ispiše.
    next_allowed: HashMap<String, i32>,
}

impl Logger {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn should_print_message(&mut self, timestamp: i32, message: String) -> bool {
        // Nova poruka dobija 0, pa je uvek slobodna.
        let allowed_from = self.next_allowed.entry(message).or_default();
        if timestamp < *allowed_from {
            // Odbijena poruka ne pomera zabranu.
            return false;
        }
        *allowed_from = timestamp + 10;
        true
    }
}
