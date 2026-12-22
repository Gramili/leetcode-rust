use std::cell::Cell;
use std::rc::Rc;

/// Oznaka na fajlu; vidi je i ostatak programa.
pub type Lock = Rc<Cell<bool>>;

/// Panel ne zna čiji je. Ko ga crta, taj mu daje dokument.
pub struct Panel {
    pub kind: String,
}

impl Panel {
    pub fn draw(&self, doc: &Document) -> String {
        format!("{}: {}", self.kind, doc.title)
    }
}

/// Paneli su obična polja; nijedan se ne deli.
pub struct Document {
    pub title: String,
    pub panels: Vec<Panel>,
    locked: Lock,
}

impl Document {
    /// Otvara dokument i zaključava njegov fajl.
    pub fn open(title: &str, kinds: &[&str], locked: Lock) -> Document {
        locked.set(true);
        let panel = |kind: &&str| Panel {
            kind: kind.to_string(),
        };
        Document {
            title: title.to_string(),
            panels: kinds.iter().map(panel).collect(),
            locked,
        }
    }
}

/// Klik nosi samo ime panela, pa dokument mora da stigne sa strane.
pub fn draw_kept(open: Option<&Document>, kind: &str) -> String {
    let panel = open.and_then(|doc| {
        let mut all = doc.panels.iter();
        all.find(|p| p.kind == kind).map(|p| p.draw(doc))
    });
    panel.unwrap_or_else(|| format!("{kind}: zatvoreno"))
}

/// Fajl se otključava kad dokument nestane.
impl Drop for Document {
    fn drop(&mut self) {
        self.locked.set(false);
    }
}
