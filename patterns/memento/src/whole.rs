mod doc {
    /// Sve što poništavanje vraća, i ništa drugo. Zum nije ovde.
    #[derive(Clone, Default)]
    pub struct Doc {
        text: String,
        cursor: usize,
    }

    impl Doc {
        pub fn insert(&mut self, word: &str) {
            self.text.insert_str(self.cursor, word);
            self.cursor += word.len();
        }

        pub fn erase(&mut self) {
            if self.cursor > 0 {
                self.cursor -= 1;
                self.text.remove(self.cursor);
            }
        }

        pub fn left(&mut self) {
            self.cursor = self.cursor.saturating_sub(1);
        }

        pub fn home(&mut self) {
            self.cursor = 0;
        }

        pub fn show(&self) -> String {
            let (left, right) = self.text.split_at(self.cursor);
            format!("{left}|{right}")
        }
    }
}

pub use doc::Doc;

/// Poništavanje za bilo šta što ume da se kopira. O tekstu ne zna ništa.
#[derive(Default)]
pub struct Undo<T> {
    pub now: T,
    past: Vec<T>,
}

impl<T: Clone> Undo<T> {
    /// Izmena koja može da se poništi: prvo kopija, pa izmena.
    pub fn edit(&mut self, change: impl FnOnce(&mut T)) {
        self.past.push(self.now.clone());
        change(&mut self.now);
    }

    pub fn undo(&mut self) {
        if let Some(old) = self.past.pop() {
            self.now = old;
        }
    }
}

pub fn run(actions: &[&str]) -> String {
    let mut doc: Undo<Doc> = Undo::default();
    // Prikaz živi pored dokumenta, pa ga poništavanje ne dotiče.
    let mut zoom = 100;
    for &action in actions {
        match action {
            // Pomeranje kursora ide mimo `edit`: ne poništava se.
            "levo" => doc.now.left(),
            "početak" => doc.now.home(),
            "zum" => zoom += 10,
            "briši" => doc.edit(Doc::erase),
            "vrati" => doc.undo(),
            word => doc.edit(|d| d.insert(word.trim_start_matches('+'))),
        }
    }
    format!("{} {zoom}%", doc.now.show())
}
