use std::cell::{Cell, OnceCell};
use std::collections::BTreeMap;

/// Formula i mesto za njenu vrednost, koje se puni najviše jednom.
/// `None` u mestu znači da formula pominje polje koga nema.
struct Row {
    formula: String,
    value: OnceCell<Option<i64>>,
}

/// List sa formulama: ime polja i zbir, na primer `c = a + b`.
/// Formula sme da pomene samo polja navedena pre nje.
pub struct Sheet {
    rows: BTreeMap<String, Row>,
    computed: Cell<u32>,
}

impl Sheet {
    pub fn new(rows: &[(&str, &str)]) -> Sheet {
        let own = |&(name, text): &(&str, &str)| {
            let formula = text.to_string();
            let value = OnceCell::new();
            (name.to_string(), Row { formula, value })
        };
        Sheet {
            rows: rows.iter().map(own).collect(),
            computed: Cell::new(0),
        }
    }

    /// Koliko puta je neka formula stvarno izračunata.
    pub fn computed(&self) -> u32 {
        self.computed.get()
    }

    /// Pitanje za vrednost, kroz običnu deljenu pozajmicu.
    pub fn value(&self, name: &str) -> Option<i64> {
        let row = self.rows.get(name)?;
        // Računa samo prvi put; posle toga samo pročita.
        *row.value.get_or_init(|| self.compute(&row.formula))
    }

    fn compute(&self, formula: &str) -> Option<i64> {
        let mut total = 0;
        for part in formula.split('+') {
            let part = part.trim();
            total += match part.parse::<i64>() {
                Ok(number) => number,
                Err(_) => self.value(part)?,
            };
        }
        self.computed.set(self.computed.get() + 1);
        Some(total)
    }

    /// Nova formula. Ovde je `&mut` u redu: list niko ne čita.
    pub fn set(&mut self, name: &str, formula: &str) {
        let formula = formula.to_string();
        let value = OnceCell::new();
        self.rows.insert(name.to_string(), Row { formula, value });
        // Stare vrednosti možda zavise od ove, pa se sve brišu.
        for row in self.rows.values_mut() {
            row.value.take();
        }
    }
}
