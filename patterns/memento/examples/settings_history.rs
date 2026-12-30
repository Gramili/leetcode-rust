//! Istorija podešavanja: najviše tri snimka, svaki sa opisom. Opis vidi
//! svako, a sadržaj samo podešavanja.
use std::collections::VecDeque;

mod settings {
    /// Originator.
    #[derive(Debug)]
    pub struct Settings {
        pub theme: &'static str,
        pub font: u32,
    }

    /// Memento sa dva lica: opis je javan, a vrednosti nisu.
    pub struct Snapshot {
        pub label: String,
        theme: &'static str,
        font: u32,
    }

    impl Settings {
        pub fn snapshot(&self, label: &str) -> Snapshot {
            Snapshot {
                label: label.to_string(),
                theme: self.theme,
                font: self.font,
            }
        }

        pub fn restore(&mut self, old: Snapshot) {
            self.theme = old.theme;
            self.font = old.font;
        }
    }
}

use settings::{Settings, Snapshot};

/// Caretaker: kad je pun, izbacuje najstariji snimak.
struct History {
    past: VecDeque<Snapshot>,
    limit: usize,
}

impl History {
    fn remember(&mut self, snapshot: Snapshot) {
        if self.past.len() == self.limit {
            self.past.pop_front(); // najstariji se zauvek gubi
        }
        self.past.push_back(snapshot);
    }

    /// Meni „Vrati...“ pravi se od opisa, bez vraćanja stanja.
    fn menu(&self) -> Vec<&str> {
        self.past.iter().rev().map(|s| s.label.as_str()).collect()
    }
}

fn main() {
    let mut now = Settings {
        theme: "svetla",
        font: 14,
    };
    let mut history = History {
        past: VecDeque::new(),
        limit: 3,
    };

    history.remember(now.snapshot("tamna tema"));
    now.theme = "tamna";
    let sizes = [("font 16", 16), ("font 18", 18), ("font 40", 40)];
    for (label, font) in sizes {
        // Opis kaže šta sledi, a snimak je stanje pre toga.
        history.remember(now.snapshot(label));
        now.font = font;
    }
    println!("sada: {now:?}");
    println!("može da se vrati: {:?}", history.menu());

    while let Some(old) = history.past.pop_back() {
        println!("poništeno: {}", old.label);
        now.restore(old);
    }
    println!("na kraju: {now:?}");
}
