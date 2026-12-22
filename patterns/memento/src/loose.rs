/// Uređivač sa otvorenim poljima: svako spolja sme da ih čita i menja.
#[derive(Default)]
pub struct Editor {
    pub text: String,
    pub cursor: usize,
    pub zoom: u32,
}

impl Editor {
    /// Upisuje reč na mesto kursora, a kursor ide iza nje.
    pub fn insert(&mut self, word: &str) {
        self.text.insert_str(self.cursor, word);
        self.cursor += word.len();
    }

    /// Briše slovo levo od kursora.
    pub fn erase(&mut self) {
        if self.cursor > 0 {
            self.cursor -= 1;
            self.text.remove(self.cursor);
        }
    }
}

/// Istoriju vodi spoljni kod. Mora sam da zna šta sve čini stanje.
pub fn run(actions: &[&str]) -> String {
    let mut editor = Editor::default();
    // Poništavanje je „vrati stari tekst“, pa se pamti samo tekst.
    let mut history: Vec<String> = Vec::new();
    for &action in actions {
        match action {
            "levo" => editor.cursor = editor.cursor.saturating_sub(1),
            "početak" => editor.cursor = 0,
            "zum" => editor.zoom += 10,
            "briši" => {
                history.push(editor.text.clone());
                editor.erase();
            }
            "vrati" => {
                if let Some(old) = history.pop() {
                    editor.text = old;
                    // Zakrpa posle prvog pada: kursor van teksta.
                    let end = editor.text.len();
                    editor.cursor = editor.cursor.min(end);
                }
            }
            word => {
                history.push(editor.text.clone());
                editor.insert(word.trim_start_matches('+'));
            }
        }
    }
    let (left, right) = editor.text.split_at(editor.cursor);
    format!("{left}|{right} {}%", 100 + editor.zoom)
}
