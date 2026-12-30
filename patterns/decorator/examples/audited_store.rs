//! Brisanje dokumenta: provera dozvole i dnevnik kao omotači, i zašto je
//! njihov redosled bitan.
use std::cell::RefCell;

/// Component: radnja nad skladištem dokumenata.
trait Store {
    fn delete(&self, user: &str, doc: u32) -> Result<(), String>;
}

/// ConcreteComponent: samo briše, o korisnicima ne zna ništa.
struct Documents {
    ids: RefCell<Vec<u32>>,
}

impl Store for Documents {
    fn delete(&self, _user: &str, doc: u32) -> Result<(), String> {
        self.ids.borrow_mut().retain(|id| *id != doc);
        Ok(())
    }
}

/// Decorator: pušta dalje samo administratora.
struct Guarded<S>(S);

impl<S: Store> Store for Guarded<S> {
    fn delete(&self, user: &str, doc: u32) -> Result<(), String> {
        if user != "ana" {
            // Unutrašnji sloj se uopšte ne zove.
            return Err(format!("{user} nema dozvolu"));
        }
        self.0.delete(user, doc)
    }
}

/// Decorator: zapiše svaki pokušaj koji do njega stigne, i ishod.
struct Audited<S> {
    inner: S,
    log: RefCell<Vec<String>>,
}

impl<S: Store> Store for Audited<S> {
    fn delete(&self, user: &str, doc: u32) -> Result<(), String> {
        let result = self.inner.delete(user, doc);
        let end = if result.is_ok() {
            "obrisano"
        } else {
            "odbijeno"
        };
        self.log.borrow_mut().push(format!("{user} {doc} {end}"));
        result
    }
}

fn main() {
    let documents = || Documents {
        ids: RefCell::new(vec![7, 8]),
    };

    // Dnevnik spolja: vidi i odbijene pokušaje.
    let outside = Audited {
        inner: Guarded(documents()),
        log: RefCell::default(),
    };
    println!("{:?}", outside.delete("marko", 7));
    println!("{:?}", outside.delete("ana", 7));
    println!("dnevnik spolja: {:?}", outside.log.borrow());

    // Dnevnik unutra: odbijeni pokušaj do njega ne stigne.
    let inside = Guarded(Audited {
        inner: documents(),
        log: RefCell::default(),
    });
    println!("{:?}", inside.delete("marko", 8));
    println!("dnevnik unutra: {:?}", inside.0.log.borrow());
}
