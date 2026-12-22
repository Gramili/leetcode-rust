use std::collections::BTreeMap;

/// List sa formulama: ime polja i zbir, na primer `c = a + b`.
/// Formula sme da pomene samo polja navedena pre nje.
pub struct Sheet {
    formulas: BTreeMap<String, String>,
    cache: BTreeMap<String, i64>,
    computed: u32,
}

impl Sheet {
    pub fn new(rows: &[(&str, &str)]) -> Sheet {
        let own = |r: &(&str, &str)| (r.0.to_string(), r.1.to_string());
        Sheet {
            formulas: rows.iter().map(own).collect(),
            cache: BTreeMap::new(),
            computed: 0,
        }
    }

    /// Koliko puta je neka formula stvarno izračunata.
    pub fn computed(&self) -> u32 {
        self.computed
    }

    /// Pitanje za vrednost traži ceo list samo za sebe.
    pub fn value(&mut self, name: &str) -> Option<i64> {
        if let Some(&known) = self.cache.get(name) {
            return Some(known);
        }
        // Bez kopije bi formula držala list dok se zove value.
        let formula = self.formulas.get(name)?.clone();
        let mut total = 0;
        for part in formula.split('+') {
            let part = part.trim();
            total += match part.parse::<i64>() {
                Ok(number) => number,
                Err(_) => self.value(part)?,
            };
        }
        self.computed += 1;
        self.cache.insert(name.to_string(), total);
        Some(total)
    }
}
