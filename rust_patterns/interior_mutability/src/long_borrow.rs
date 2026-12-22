use std::cell::{Cell, RefCell};
use std::collections::BTreeMap;

/// List sa formulama: ime polja i zbir, na primer `c = a + b`.
/// Formula sme da pomene samo polja navedena pre nje.
pub struct Sheet {
    formulas: BTreeMap<String, String>,
    cache: RefCell<BTreeMap<String, i64>>,
    computed: Cell<u32>,
}

impl Sheet {
    pub fn new(rows: &[(&str, &str)]) -> Sheet {
        let own = |r: &(&str, &str)| (r.0.to_string(), r.1.to_string());
        Sheet {
            formulas: rows.iter().map(own).collect(),
            cache: RefCell::new(BTreeMap::new()),
            computed: Cell::new(0),
        }
    }

    /// Koliko puta je neka formula stvarno izračunata.
    pub fn computed(&self) -> u32 {
        self.computed.get()
    }

    /// Pitanje za vrednost. Puca čim formula pomene drugo polje.
    pub fn value(&self, name: &str) -> Option<i64> {
        // Čuvar živi do kraja funkcije, dakle i kroz poziv ispod.
        let mut cache = self.cache.borrow_mut();
        if let Some(&known) = cache.get(name) {
            return Some(known);
        }
        let mut total = 0;
        for part in self.formulas.get(name)?.split('+') {
            let part = part.trim();
            total += match part.parse::<i64>() {
                Ok(number) => number,
                // Unutrašnji poziv traži istu pozajmicu još jednom.
                Err(_) => self.value(part)?,
            };
        }
        self.computed.set(self.computed.get() + 1);
        cache.insert(name.to_string(), total);
        Some(total)
    }
}
