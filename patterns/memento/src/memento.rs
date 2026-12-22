/// Zaseban modul je zid: privatna polja se vide samo unutar njega.
mod editor {
    /// Originator: jedini zna šta sve čini njegovo stanje.
    #[derive(Default)]
    pub struct Editor {
        text: String,
        cursor: usize,
        zoom: u32,
    }

    /// Memento: snimak bez ijednog javnog polja i bez ijedne metode.
    pub struct Snapshot {
        text: String,
        cursor: usize,
    }

    impl Editor {
        /// Uređivač sam bira šta ulazi: zum je prikaz, pa ostaje van.
        pub fn save(&self) -> Snapshot {
            Snapshot {
                text: self.text.clone(),
                cursor: self.cursor,
            }
        }

        /// Snimak se troši. Rastavljanje po poljima tera prevodilac da
        /// prijavi svako polje koje je u snimku, a ovde nije vraćeno.
        pub fn restore(&mut self, snapshot: Snapshot) {
            let Snapshot { text, cursor } = snapshot;
            self.text = text;
            self.cursor = cursor;
        }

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

        pub fn zoom_in(&mut self) {
            self.zoom += 10;
        }

        pub fn show(&self) -> String {
            let (left, right) = self.text.split_at(self.cursor);
            format!("{left}|{right} {}%", 100 + self.zoom)
        }
    }
}

pub use editor::{Editor, Snapshot};

/// Caretaker: čuva snimke i vraća ih, a u njih ne može da zaviri.
#[derive(Default)]
pub struct History {
    past: Vec<Snapshot>,
}

impl History {
    /// Zove se pre svake izmene teksta.
    pub fn remember(&mut self, editor: &Editor) {
        self.past.push(editor.save());
    }

    pub fn undo(&mut self, editor: &mut Editor) {
        // Prazna istorija: nema šta da se vrati, i to nije greška.
        if let Some(snapshot) = self.past.pop() {
            editor.restore(snapshot);
        }
    }
}

/// Klijent: spaja radnje korisnika, uređivač i istoriju.
pub fn run(actions: &[&str]) -> String {
    let mut editor = Editor::default();
    let mut history = History::default();
    for &action in actions {
        match action {
            "levo" => editor.left(),
            "početak" => editor.home(),
            "zum" => editor.zoom_in(),
            "briši" => {
                history.remember(&editor);
                editor.erase();
            }
            "vrati" => history.undo(&mut editor),
            word => {
                history.remember(&editor);
                editor.insert(word.trim_start_matches('+'));
            }
        }
    }
    editor.show()
}
