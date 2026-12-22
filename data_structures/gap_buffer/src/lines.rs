//! Niz redova: svaki red je svoj `String`, pa se pomera samo ostatak reda.
//! Slovo O(dužina reda), nov red O(broj redova).

pub struct Editor {
    /// Uvek bar jedan red; znak za nov red se ne čuva.
    rows: Vec<String>,
    row: usize,
    /// Mesto u redu, u bajtovima.
    col: usize,
}

impl Editor {
    pub fn new(text: &str) -> Self {
        Self {
            rows: text.split('\n').map(str::to_string).collect(),
            row: 0,
            col: 0,
        }
    }

    pub fn move_to(&mut self, row: usize, col: usize) {
        assert!(self.rows[row].is_char_boundary(col), "usred znaka");
        (self.row, self.col) = (row, col);
    }

    pub fn insert(&mut self, c: char) {
        if c == '\n' {
            // Red se deli na dva, a svi redovi ispod se pomere za jedan.
            let rest = self.rows[self.row].split_off(self.col);
            self.row += 1;
            self.rows.insert(self.row, rest);
            self.col = 0;
            return;
        }
        // Isto što i u jednom String-u, ali je ostatak samo do kraja reda.
        self.rows[self.row].insert(self.col, c);
        self.col += c.len_utf8();
    }

    /// Briše znak levo od kursora. `false` ako ga nema.
    pub fn backspace(&mut self) -> bool {
        let before = &self.rows[self.row][..self.col];
        if let Some(c) = before.chars().next_back() {
            self.col -= c.len_utf8();
            self.rows[self.row].remove(self.col);
            return true;
        }
        if self.row == 0 {
            return false;
        }
        // Na početku reda briše se prelom: red se dopiše na prethodni.
        let rest = self.rows.remove(self.row);
        self.row -= 1;
        self.col = self.rows[self.row].len();
        self.rows[self.row].push_str(&rest);
        true
    }

    pub fn text(&self) -> String {
        self.rows.join("\n")
    }
}
