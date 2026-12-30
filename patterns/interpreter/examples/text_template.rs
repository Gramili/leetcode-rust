//! Šablon poruke: tekst sa poljima u vitičastim zagradama prevede se u
//! delove, pa vrednost koju upiše korisnik nikad ne postane deo šablona.

/// Deo šablona. Niz delova je „rečenica“ ovog jezika.
#[derive(Debug, PartialEq)]
enum Part {
    /// TerminalExpression: običan tekst.
    Text(String),
    /// TerminalExpression: ime polja, vrednost se traži pri ispisu.
    Field(String),
    /// NonterminalExpression: `{ime?...}`, samo kad je polje popunjeno.
    When(String, Vec<Part>),
}

/// Context: vrednosti polja za jednog primaoca.
type Values<'a> = &'a [(&'a str, &'a str)];

fn find<'a>(values: Values<'a>, name: &str) -> &'a str {
    values.iter().find(|v| v.0 == name).map_or("", |v| v.1)
}

fn render(parts: &[Part], values: Values) -> String {
    let one = |part: &Part| match part {
        Part::Text(text) => text.clone(),
        // Vrednost ide pravo u ispis i više se ne čita kao šablon.
        Part::Field(name) => find(values, name).to_string(),
        Part::When(name, inner) => match find(values, name) {
            "" => String::new(),
            _ => render(inner, values),
        },
    };
    parts.iter().map(one).collect()
}

/// Čita do kraja ili do zatvorene zagrade, i pomera `rest`.
fn parse(rest: &mut &str) -> Vec<Part> {
    let mut parts = Vec::new();
    while !rest.is_empty() && !rest.starts_with('}') {
        if let Some(after) = rest.strip_prefix('{') {
            let end = after.find(['?', '}']).unwrap_or(after.len());
            let name = after[..end].to_string();
            *rest = &after[end..];
            if let Some(body) = rest.strip_prefix('?') {
                *rest = body;
                let inner = parse(rest); // šablon u šablonu
                parts.push(Part::When(name, inner));
            } else {
                parts.push(Part::Field(name));
            }
            *rest = rest.strip_prefix('}').unwrap_or(rest);
        } else {
            let end = rest.find(['{', '}']).unwrap_or(rest.len());
            parts.push(Part::Text(rest[..end].to_string()));
            *rest = &rest[end..];
        }
    }
    parts
}

fn main() {
    let source = "Zdravo {ime}{dug?, dug je {dug} din}.";
    let template = parse(&mut { source });
    println!("delova: {}", template.len());
    println!("{}", render(&template, &[("ime", "Ana"), ("dug", "500")]));
    println!("{}", render(&template, &[("ime", "Ivan")]));

    // Korisnik se prijavio pod imenom koje liči na polje.
    let evil = [("ime", "{dug}"), ("dug", "500")];
    println!("delovi: {}", render(&template, &evil));
    // Bez delova: zamena radi redom nad celim tekstom.
    let mut text = "Zdravo {ime}.".to_string();
    for (name, value) in evil {
        text = text.replace(&format!("{{{name}}}"), value);
    }
    println!("replace: {text}");
}
