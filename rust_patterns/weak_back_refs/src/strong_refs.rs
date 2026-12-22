use std::cell::{Cell, RefCell};
use std::rc::Rc;

/// Oznaka na fajlu; vidi je i ostatak programa.
pub type Lock = Rc<Cell<bool>>;

/// Panel drži dokument, da bi pri crtanju znao naslov.
pub struct Panel {
    pub kind: String,
    doc: Rc<Document>,
}

impl Panel {
    pub fn draw(&self) -> String {
        format!("{}: {}", self.kind, self.doc.title)
    }
}

/// Dokument drži panele, da bi mogao sve da ih osveži.
pub struct Document {
    pub title: String,
    pub panels: RefCell<Vec<Rc<Panel>>>,
    locked: Lock,
}

impl Document {
    /// Otvara dokument i zaključava njegov fajl.
    pub fn open(title: &str, kinds: &[&str], locked: Lock) -> Rc<Document> {
        locked.set(true);
        let doc = Rc::new(Document {
            title: title.to_string(),
            panels: RefCell::new(Vec::new()),
            locked,
        });
        // Panelu treba gotov dokument, pa se dodaje naknadno.
        for kind in kinds {
            let kind = kind.to_string();
            let panel = Panel {
                kind,
                doc: Rc::clone(&doc),
            };
            doc.panels.borrow_mut().push(Rc::new(panel));
        }
        doc
    }
}

/// Fajl se otključava kad dokument nestane.
impl Drop for Document {
    fn drop(&mut self) {
        self.locked.set(false);
    }
}
