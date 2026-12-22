use std::cell::{Cell, RefCell};
use std::collections::BTreeMap;

/// List sa formulama: ime polja i zbir, na primer `c = a + b`.
/// Formula sme da pomene samo polja navedena pre nje.
pub struct Sheet {
    formulas: BTreeMap<String, String>,
    // Mapa se gleda i menja na mestu, pa joj treba pozajmica.
    cache: RefCell<BTreeMap<String, i64>>,
    // Broj se samo prepiše, pa mu pozajmica ne treba.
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

    /// Pitanje za vrednost, kroz običnu deljenu pozajmicu.
    pub fn value(&self, name: &str) -> Option<i64> {
        // Broj se iskopira, a čuvar nestaje na kraju ovog reda.
        let known = self.cache.borrow().get(name).copied();
        if known.is_some() {
            return known;
        }
        let mut total = 0;
        for part in self.formulas.get(name)?.split('+') {
            let part = part.trim();
            total += match part.parse::<i64>() {
                Ok(number) => number,
                // U ovom trenutku keš nije pozajmljen.
                Err(_) => self.value(part)?,
            };
        }
        self.computed.set(self.computed.get() + 1);
        // I ova pozajmica traje samo jedan red.
        self.cache.borrow_mut().insert(name.to_string(), total);
        Some(total)
    }
}
