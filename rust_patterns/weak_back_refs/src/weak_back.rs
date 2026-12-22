use std::cell::Cell;
use std::rc::{Rc, Weak};

/// Oznaka na fajlu; vidi je i ostatak programa.
pub type Lock = Rc<Cell<bool>>;

/// Panel zna čiji je, ali dokument ne drži.
pub struct Panel {
    pub kind: String,
    doc: Weak<Document>,
}

impl Panel {
    pub fn draw(&self) -> String {
        // Vlasnik samo dok se crta; na kraju funkcije ga više nema.
        match self.doc.upgrade() {
            Some(doc) => format!("{}: {}", self.kind, doc.title),
            None => format!("{}: zatvoreno", self.kind),
        }
    }
}

/// Dokument je jedini vlasnik svojih panela.
pub struct Document {
    pub title: String,
    pub panels: Vec<Rc<Panel>>,
    locked: Lock,
}

impl Document {
    /// Otvara dokument i zaključava njegov fajl.
    pub fn open(title: &str, kinds: &[&str], locked: Lock) -> Rc<Document> {
        locked.set(true);
        // `me` pokazuje na dokument koji se upravo pravi.
        Rc::new_cyclic(|me| {
            let panel = |kind: &&str| {
                let kind = kind.to_string();
                Rc::new(Panel {
                    kind,
                    doc: me.clone(),
                })
            };
            Document {
                title: title.to_string(),
                panels: kinds.iter().map(panel).collect(),
                locked,
            }
        })
    }
}

/// Fajl se otključava kad dokument nestane.
impl Drop for Document {
    fn drop(&mut self) {
        self.locked.set(false);
    }
}
