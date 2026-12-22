/// Stavka računa: naziv, iznos, i da li je stornirana.
pub type Item<'a> = (&'a str, u32, bool);

fn csv(items: &[Item]) -> Vec<String> {
    let mut lines = vec!["naziv;iznos".to_string()];
    let mut total = 0;
    for &(name, amount, canceled) in items {
        if canceled {
            continue;
        }
        total += amount;
        lines.push(format!("{name};{amount}"));
    }
    lines.push(format!("ukupno;{total}"));
    lines
}

/// Prepisano iz `csv` dok storno još nije postojao. Provera je kasnije
/// dodata gore i dole, a ovde nije.
fn html(items: &[Item]) -> Vec<String> {
    let mut lines = vec!["<ul>".to_string()];
    let mut total = 0;
    for &(name, amount, _) in items {
        total += amount;
        lines.push(format!("<li>{name}: {amount}</li>"));
    }
    lines.push(format!("<li>ukupno: {total}</li></ul>"));
    lines
}

fn text(items: &[Item]) -> Vec<String> {
    let mut lines = Vec::new();
    let mut total = 0;
    for &(name, amount, canceled) in items {
        if canceled {
            continue;
        }
        total += amount;
        lines.push(format!("{name} {amount}"));
    }
    lines.push(format!("UKUPNO {total}"));
    lines
}

pub fn run(format: &str, items: &[Item]) -> Vec<String> {
    match format {
        "csv" => csv(items),
        "html" => html(items),
        _ => text(items),
    }
}
