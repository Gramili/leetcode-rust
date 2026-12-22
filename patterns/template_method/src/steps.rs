/// Stavka računa: naziv, iznos, i da li je stornirana.
pub type Item<'a> = (&'a str, u32, bool);

/// Format je zapis sa tri popunjena mesta, a ne tip.
pub struct Format {
    pub header: Option<&'static str>,
    pub row: fn(&str, u32) -> String,
    pub footer: fn(u32) -> String,
}

pub const CSV: Format = Format {
    header: Some("naziv;iznos"),
    row: |name, sum| format!("{name};{sum}"),
    footer: |total| format!("ukupno;{total}"),
};

pub const HTML: Format = Format {
    header: Some("<ul>"),
    row: |name, sum| format!("<li>{name}: {sum}</li>"),
    footer: |total| format!("<li>ukupno: {total}</li></ul>"),
};

pub const TEXT: Format = Format {
    header: None,
    row: |name, sum| format!("{name} {sum}"),
    footer: |total| format!("UKUPNO {total}"),
};

/// Kostur je obična funkcija: format ne može da ga zameni svojim.
pub fn export(format: &Format, items: &[Item]) -> Vec<String> {
    let mut lines: Vec<String> = Vec::new();
    lines.extend(format.header.map(String::from));
    let mut total = 0;
    for &(name, amount, _) in items.iter().filter(|item| !item.2) {
        total += amount;
        lines.push((format.row)(name, amount));
    }
    lines.push((format.footer)(total));
    lines
}

pub fn run(format: &str, items: &[Item]) -> Vec<String> {
    match format {
        "csv" => export(&CSV, items),
        "html" => export(&HTML, items),
        _ => export(&TEXT, items),
    }
}
