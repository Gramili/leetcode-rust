//! Uslov pretrage: I, ILI i NE su uslovi sastavljeni od uslova.

struct Book {
    title: &'static str,
    year: u32,
    lent: bool,
}

/// Component: uslov, prost ili sastavljen.
trait Filter {
    fn matches(&self, book: &Book) -> bool;
}

/// Leaf: izdato posle zadate godine.
struct After(u32);
/// Leaf: trenutno je kod nekog čitaoca.
struct Lent;

/// Composite: važi kad važe svi.
struct All(Vec<Box<dyn Filter>>);
/// Composite: važi kad važi bar jedan.
struct Any(Vec<Box<dyn Filter>>);
/// Composite sa tačno jednim detetom.
struct Not(Box<dyn Filter>);

impl Filter for After {
    fn matches(&self, book: &Book) -> bool {
        book.year > self.0
    }
}
impl Filter for Lent {
    fn matches(&self, book: &Book) -> bool {
        book.lent
    }
}
impl Filter for All {
    fn matches(&self, book: &Book) -> bool {
        // Staje na prvom koji ne važi. Prazan spisak daje `true`.
        self.0.iter().all(|f| f.matches(book))
    }
}
impl Filter for Any {
    fn matches(&self, book: &Book) -> bool {
        // Staje na prvom koji važi. Prazan spisak daje `false`.
        self.0.iter().any(|f| f.matches(book))
    }
}
impl Filter for Not {
    fn matches(&self, book: &Book) -> bool {
        !self.0.matches(book)
    }
}

fn search(books: &[Book], filter: &dyn Filter) -> Vec<&'static str> {
    let hits = books.iter().filter(|b| filter.matches(b));
    hits.map(|b| b.title).collect()
}

fn main() {
    let books = [
        Book {
            title: "Zemlja",
            year: 1995,
            lent: false,
        },
        Book {
            title: "Voda",
            year: 2012,
            lent: true,
        },
        Book {
            title: "Vatra",
            year: 2020,
            lent: false,
        },
    ];
    // Posle 2000. godine, i nije izdata.
    let not_lent = Not(Box::new(Lent));
    let free = All(vec![Box::new(After(2000)), Box::new(not_lent)]);
    println!("slobodne novije: {:?}", search(&books, &free));

    // Korisnik nije izabrao nijedan uslov.
    println!("prazno I: {:?}", search(&books, &All(vec![])));
    println!("prazno ILI: {:?}", search(&books, &Any(vec![])));
}
