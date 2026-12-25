/// Vrednost koja ume da napiše svoje polje u CSV redu.
pub trait Field {
    fn field(&self) -> String;
}

/// Zalihe jednog artikla. U tabelu ide samo ono što je slobodno.
pub struct Stock {
    pub on_hand: u32,
    pub reserved: u32,
}

/// Navodnici su potrebni kad tekst sadrži znak koji nešto znači.
fn quoted(text: &str) -> String {
    if text.contains([',', '"', '\n']) {
        format!("\"{}\"", text.replace('"', "\"\""))
    } else {
        text.to_string()
    }
}

impl Field for u32 {
    fn field(&self) -> String {
        self.to_string()
    }
}

impl Field for f64 {
    fn field(&self) -> String {
        self.to_string()
    }
}

impl Field for &str {
    fn field(&self) -> String {
        quoted(self)
    }
}

impl Field for char {
    fn field(&self) -> String {
        // Prepisano od brojeva: „jednom znaku ne trebaju navodnici“.
        String::from(*self)
    }
}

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
