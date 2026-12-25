use std::fmt::Display;

/// Polje u CSV redu, za svaku vrednost koja ume da se ispiše.
pub fn field(value: &dyn Display) -> String {
    let text = value.to_string();
    if text.contains([',', '"', '\n']) {
        format!("\"{}\"", text.replace('"', "\"\""))
    } else {
        text
    }
}

/// Jedan red tabele od vrednosti različitih tipova.
pub fn row(values: &[&dyn Display]) -> String {
    let fields: Vec<String> = values.iter().map(|v| field(*v)).collect();
    fields.join(",")
}
