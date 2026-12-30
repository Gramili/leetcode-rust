//! Pretraga dnevnika: upit se jednom prevede u izraze, pa se isti izrazi
//! primene na svaki red. Izrazi su `trait`, pa ih mogu dodavati i drugi.

/// Context: jedan red dnevnika.
struct Entry {
    level: &'static str,
    ms: u32,
    text: &'static str,
}

/// AbstractExpression: pitanje na koje red odgovara sa da ili ne.
trait Expression {
    fn matches(&self, entry: &Entry) -> bool;
}

/// TerminalExpression: `nivo:greška`.
struct Level(String);

impl Expression for Level {
    fn matches(&self, entry: &Entry) -> bool {
        entry.level == self.0
    }
}

/// TerminalExpression: `duže:500`, u milisekundama.
struct Slower(u32);

impl Expression for Slower {
    fn matches(&self, entry: &Entry) -> bool {
        entry.ms > self.0
    }
}

/// TerminalExpression: svaka reč bez dvotačke traži se u tekstu.
struct Contains(String);

impl Expression for Contains {
    fn matches(&self, entry: &Entry) -> bool {
        entry.text.contains(&self.0)
    }
}

/// NonterminalExpression: razmak u upitu znači „i“.
struct All(Vec<Box<dyn Expression>>);

impl Expression for All {
    fn matches(&self, entry: &Entry) -> bool {
        self.0.iter().all(|e| e.matches(entry))
    }
}

/// Greška u upitu se javlja ovde, jednom, a ne u svakom redu.
fn parse(query: &str) -> Result<All, String> {
    let mut parts: Vec<Box<dyn Expression>> = Vec::new();
    for word in query.split_whitespace() {
        parts.push(match word.split_once(':') {
            Some(("nivo", v)) => Box::new(Level(v.to_string())),
            Some(("duže", v)) => {
                let ms = v.parse().map_err(|_| format!("„{v}“ nije broj"))?;
                Box::new(Slower(ms))
            }
            Some((name, _)) => return Err(format!("nema polja „{name}“")),
            None => Box::new(Contains(word.to_string())),
        });
    }
    Ok(All(parts))
}

fn main() {
    let log = [
        Entry {
            level: "info",
            ms: 900,
            text: "naplata gotova",
        },
        Entry {
            level: "greška",
            ms: 40,
            text: "naplata odbijena",
        },
        Entry {
            level: "greška",
            ms: 800,
            text: "naplata istekla",
        },
    ];
    for query in [
        "nivo:greška naplata",
        "naplata duže:500",
        "nivo:info duže:sto",
        "servis:a",
    ] {
        match parse(query) {
            Ok(filter) => {
                let hits = log.iter().filter(|e| filter.matches(e));
                let texts: Vec<_> = hits.map(|e| e.text).collect();
                println!("{query} -> {texts:?}");
            }
            Err(e) => println!("{query} -> greška: {e}"),
        }
    }
}
