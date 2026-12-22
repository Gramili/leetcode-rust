use std::cell::RefCell;

struct Item<'a> {
    name: String,
    log: &'a RefCell<Vec<String>>,
}

impl Drop for Item<'_> {
    fn drop(&mut self) {
        // Svako polje pri nestajanju upiše svoje ime.
        self.log.borrow_mut().push(self.name.clone());
    }
}

// Sama struktura nema Drop. Imaju ga samo njena polja.
struct Message<'a> {
    _from: Item<'a>,
    body: Item<'a>,
    _note: Item<'a>,
}

pub fn run(text: &str) -> String {
    let log = RefCell::new(Vec::new());
    let item = |t: &str| Item {
        name: t.to_string(),
        log: &log,
    };
    {
        let msg = Message {
            _from: item("Iva"),
            body: item(text),
            _note: item("PS"),
        };
        // Srednje polje dobija novog vlasnika.
        let _body = msg.body;
    }
    log.into_inner().join(" ")
}
