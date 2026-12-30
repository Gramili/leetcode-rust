//! Dve mape: poruke iz tekućeg razdoblja od deset sekundi i iz prošlog.
//! Kad razdoblje istekne, cela starija mapa se odbaci odjednom. Jedan
//! poziv je O(1) u proseku, a memorija O(k), k je broj poruka u dva
//! razdoblja.

use std::collections::HashMap;
use std::collections::hash_map::Entry;

#[derive(Default)]
pub struct Logger {
    // Prva sekunda tekućeg razdoblja.
    start: i32,
    // Poruka i vreme ispisa, za tekuće i za prethodno razdoblje.
    current: HashMap<String, i32>,
    previous: HashMap<String, i32>,
}

impl Logger {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn should_print_message(&mut self, timestamp: i32, message: String) -> bool {
        if timestamp - self.start >= 10 {
            // Tekuća postaje prošla, a prošla se isprazni i ide u upotrebu.
            std::mem::swap(&mut self.current, &mut self.previous);
            self.current.clear();
            // Posle duge tišine je i prošla prestarela.
            if timestamp - self.start >= 20 {
                self.previous.clear();
            }
            self.start = timestamp;
        }
        // Svaki ispis iz tekućeg razdoblja je mlađi od deset sekundi.
        let Entry::Vacant(place) = self.current.entry(message) else {
            return false;
        };
        // Onaj iz prošlog možda jeste, a možda i nije: gleda se vreme.
        let before = self.previous.get(place.key());
        if before.is_some_and(|time| timestamp - time < 10) {
            return false;
        }
        place.insert(timestamp);
        true
    }
}
