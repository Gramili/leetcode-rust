//! Sortiranje spiska: strategija je zatvorenje koje iz reda izvuče ključ.
//! Korisnik bira kolonu dok program radi.
use std::cmp::Ordering;

struct File {
    name: &'static str,
    size: u32,
    days: u32,
}

/// Strategy: poređenje dva fajla. Nije potreban ni trait ni tip.
type Order = Box<dyn Fn(&File, &File) -> Ordering>;

/// Pravi strategiju od funkcije koja vraća ključ.
fn by<K: Ord>(key: impl Fn(&File) -> K + 'static) -> Order {
    Box::new(move |a, b| key(a).cmp(&key(b)))
}

/// Strategija oko strategije: obrnut redosled.
fn reversed(order: Order) -> Order {
    Box::new(move |a, b| order(b, a))
}

/// Dve strategije zaredom: druga odlučuje kad prva kaže „isto“.
fn then(first: Order, second: Order) -> Order {
    Box::new(move |a, b| first(a, b).then_with(|| second(a, b)))
}

/// Klijentov izbor: naziv kolone postaje strategija.
fn choose(column: &str) -> Option<Order> {
    match column {
        "ime" => Some(by(|f| f.name)),
        "najveći" => Some(then(reversed(by(|f| f.size)), by(|f| f.name))),
        "najnoviji" => Some(by(|f| f.days)),
        _ => None,
    }
}

/// Context: ume da sortira i ispiše, a kolone ne poznaje.
fn show(files: &mut [File], order: &Order) {
    files.sort_by(|a, b| order(a, b));
    let names: Vec<_> = files.iter().map(|f| f.name).collect();
    println!("{}", names.join(" "));
}

fn main() {
    let mut files = [
        File {
            name: "plan",
            size: 40,
            days: 2,
        },
        File {
            name: "slika",
            size: 900,
            days: 9,
        },
        File {
            name: "beleške",
            size: 40,
            days: 5,
        },
    ];
    for column in ["ime", "najveći", "najnoviji", "boja"] {
        match choose(column) {
            Some(order) => show(&mut files, &order),
            None => println!("nema kolone {column}"),
        }
    }
}
