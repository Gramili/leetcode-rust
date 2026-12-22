//! Tekst sa kursorom, na tri načina: jedan `String`, niz redova i gap buffer.

pub mod gap;
pub mod lines;
pub mod string;

/// Zajednički oblik, za testove i merenje. Mesto se zadaje i kao bajt u
/// celom tekstu i kao red i bajt u redu, pa svako uzme svoje.
pub trait Editor {
    fn open(text: &str) -> Self;
    fn go(&mut self, at: usize, row: usize, col: usize);
    fn type_char(&mut self, c: char);
    fn erase(&mut self) -> bool;
    fn whole(&self) -> String;
}

macro_rules! editor {
    ($name:ty, |$me:ident, $at:ident, $row:ident, $col:ident| $go:expr) => {
        impl Editor for $name {
            fn open(text: &str) -> Self {
                Self::new(text)
            }
            fn go(&mut self, $at: usize, $row: usize, $col: usize) {
                let $me = self;
                $go
            }
            fn type_char(&mut self, c: char) {
                self.insert(c);
            }
            fn erase(&mut self) -> bool {
                self.backspace()
            }
            fn whole(&self) -> String {
                self.text()
            }
        }
    };
}
editor!(string::Editor, |me, at, _row, _col| me.move_to(at));
editor!(lines::Editor, |me, _at, row, col| me.move_to(row, col));
editor!(gap::Editor, |me, at, _row, _col| me.move_to(at));

/// Red i mesto u redu za bajt `at`.
pub fn row_col(text: &str, at: usize) -> (usize, usize) {
    let before = &text[..at];
    let col = before.rfind('\n').map_or(at, |end| at - end - 1);
    (before.matches('\n').count(), col)
}

#[cfg(test)]
mod tests {
    use super::{Editor, gap, lines, row_col, string};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n as u64) as usize
        }
    }

    /// Merilo je `Vec<char>`: tamo je znak jedno mesto, pa UTF-8 ne smeta.
    fn against_chars<E: Editor>(seed: u64) {
        let mut random = Random(seed);
        let mut real: Vec<char> = "dobro jutro\nšta ćeš 🙂\n\nđak".chars().collect();
        let mut mine = E::open(&real.iter().collect::<String>());
        let mut cursor = 0;
        for _ in 0..2_000 {
            match random.below(5) {
                0 => {
                    cursor = random.below(real.len() + 1);
                    let text: String = real.iter().collect();
                    let at = real[..cursor].iter().map(|c| c.len_utf8()).sum();
                    let (row, col) = row_col(&text, at);
                    mine.go(at, row, col);
                }
                1 | 2 => {
                    let c = ['a', 'ž', '€', '🙂', '\n', 'b'][random.below(6)];
                    mine.type_char(c);
                    real.insert(cursor, c);
                    cursor += 1;
                }
                _ => {
                    assert_eq!(mine.erase(), cursor > 0);
                    if cursor > 0 {
                        cursor -= 1;
                        real.remove(cursor);
                    }
                }
            }
            assert_eq!(mine.whole(), real.iter().collect::<String>());
        }
    }

    #[test]
    fn same_as_vec_of_chars() {
        for seed in 1..=30 {
            against_chars::<string::Editor>(seed);
            against_chars::<lines::Editor>(seed);
            against_chars::<gap::Editor>(seed);
        }
    }

    #[test]
    fn empty_text() {
        fn run<E: Editor>() {
            let mut editor = E::open("");
            assert!(!editor.erase());
            editor.type_char('š');
            assert_eq!(editor.whole(), "š");
            assert!(editor.erase());
            assert!(!editor.erase());
            assert_eq!(editor.whole(), "");
        }
        run::<string::Editor>();
        run::<lines::Editor>();
        run::<gap::Editor>();
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        fn run<E: Editor>() -> String {
            let text = "zuta kuca\nreka";
            let mut editor = E::open(text);
            let go = |editor: &mut E, now: &str, chars: usize| {
                let at = now.chars().take(chars).map(char::len_utf8).sum();
                let (row, col) = row_col(now, at);
                editor.go(at, row, col);
            };
            go(&mut editor, text, 1);
            editor.erase();
            editor.type_char('ž');
            let now = editor.whole();
            go(&mut editor, &now, 8);
            editor.erase();
            editor.type_char('ć');
            editor.type_char('i');
            editor.type_char('c');
            editor.whole()
        }
        for text in [
            run::<string::Editor>(),
            run::<lines::Editor>(),
            run::<gap::Editor>(),
        ] {
            assert_eq!(text, "žuta kućica\nreka");
        }
    }

    /// Mesto usred slova `š` nije mesto za kursor.
    #[test]
    #[should_panic(expected = "usred znaka")]
    fn inside_a_character() {
        gap::Editor::new("šuma").move_to(1);
    }

    /// Bajtovi posle kraja su takođe greška, a ne tiha pogrešna izmena.
    #[test]
    #[should_panic(expected = "usred znaka")]
    fn past_the_end() {
        gap::Editor::new("šuma").move_to(6);
    }

    /// Dva dela su uvek ceo tekst, i seku se tačno na mestu izmene.
    #[test]
    fn halves_meet_at_the_edit() {
        let mut editor = gap::Editor::new("žuta kuća");
        editor.move_to(6);
        assert_eq!(editor.halves(), (&b""[..], "žuta kuća".as_bytes()));
        editor.insert('X');
        assert_eq!(editor.halves(), ("žuta X".as_bytes(), "kuća".as_bytes()));
        assert_eq!(editor.len(), 12);
        assert!(!editor.is_empty());
    }
}
