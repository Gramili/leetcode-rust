use std::fmt::Display;

/// Vrednost koja ume da napiše svoje polje u CSV redu.
pub trait Field {
    fn field(&self) -> String;
}

/// Svaki tip koji ume da se ispiše, i onaj koji tek treba da nastane.
impl<T: Display> Field for T {
    fn field(&self) -> String {
        let text = self.to_string();
        // Pravilo o navodnicima postoji samo ovde.
        if text.contains([',', '"', '\n']) {
            format!("\"{}\"", text.replace('"', "\"\""))
        } else {
            text
        }
    }
}

/// Zalihe jednog artikla. U tabelu ide samo ono što je slobodno.
pub struct Stock {
    pub on_hand: u32,
    pub reserved: u32,
}

// Sme i svoj impl, jer Stock nema Display i opšti ga ne pokriva.
impl Field for Stock {
    fn field(&self) -> String {
        self.on_hand.saturating_sub(self.reserved).to_string()
    }
}

/// Jedan red tabele od vrednosti različitih tipova.
pub fn row(values: &[&dyn Field]) -> String {
    let fields: Vec<String> = values.iter().map(|v| v.field()).collect();
    fields.join(",")
}
