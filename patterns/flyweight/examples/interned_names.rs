//! Interniranje: ime servera iz dnevnika se čuva jednom, a zapisi nose
//! mali broj umesto teksta.
use std::collections::HashMap;
use std::mem::size_of;
use std::rc::Rc;

/// Oznaka imena. Dva jednaka imena uvek imaju istu oznaku.
#[derive(Clone, Copy, PartialEq, Debug)]
struct Symbol(u32);

/// FlyweightFactory: od teksta do oznake, i nazad.
#[derive(Default)]
struct Interner {
    ids: HashMap<Rc<str>, Symbol>,
    names: Vec<Rc<str>>,
}

impl Interner {
    fn intern(&mut self, name: &str) -> Symbol {
        // Poznato ime ne pravi nijednu novu kopiju teksta.
        if let Some(&known) = self.ids.get(name) {
            return known;
        }
        let symbol = Symbol(self.names.len() as u32);
        // Mapa i spisak dele isti tekst.
        let shared: Rc<str> = name.into();
        self.names.push(Rc::clone(&shared));
        self.ids.insert(shared, symbol);
        symbol
    }

    fn name(&self, symbol: Symbol) -> &str {
        &self.names[symbol.0 as usize]
    }
}

/// Zapis u memoriji: oznaka i ono što je samo njegovo.
struct Entry {
    host: Symbol,
    millis: u32,
}

fn main() {
    let log = "web-1 20\nbaza 5\nweb-1 35\nweb-1 11\nbaza 9";
    let mut hosts = Interner::default();
    let mut entries = Vec::new();
    for line in log.lines() {
        let Some((host, millis)) = line.split_once(' ') else {
            continue;
        };
        let Ok(millis) = millis.parse() else { continue };
        entries.push(Entry {
            host: hosts.intern(host),
            millis,
        });
    }
    println!("zapisa {}, imena {}", entries.len(), hosts.names.len());

    // Ime se traži jednom, a dalje se porede samo brojevi.
    let web = hosts.intern("web-1");
    let own = entries.iter().filter(|e| e.host == web);
    let sum: u32 = own.map(|e| e.millis).sum();
    println!("{}: {} ms", hosts.name(web), sum);
    println!(
        "zapis {} B, String {} B",
        size_of::<Entry>(),
        size_of::<String>()
    );

    // Zamka: oznaka važi samo uz tabelu iz koje je potekla.
    let mut other = Interner::default();
    other.intern("arhiva");
    println!("{web:?} u drugoj tabeli: {}", other.name(web));
}
