//! Piece table: slova se nikad ne pomeraju i ne brišu. Tekst je spisak
//! komada iz dva niza, a izmena menja samo taj spisak.
//! Izmena i poništavanje O(k), k je broj komada.

use std::ops::Range;

pub struct Editor {
    /// Tekst kakav je otvoren. Ne menja se nikad.
    original: String,
    /// Sve što je ikad otkucano, redom. Samo se produžava.
    added: String,
    /// Tekst koji se vidi: ovi komadi, redom.
    pieces: Vec<Piece>,
    undo: Vec<Step>,
    /// Kraj onoga što je upravo otkucano, i komad u kome je.
    typing: Option<(usize, usize)>,
}

#[derive(Clone, Copy)]
struct Piece {
    /// Iz kog je niza: otkucanog ili izvornog.
    added: bool,
    start: usize,
    len: usize,
}

/// Korak unazad: `count` komada od mesta `first` zameni starim.
struct Step {
    first: usize,
    count: usize,
    old: Vec<Piece>,
}

impl Editor {
    pub fn new(original: String) -> Self {
        let whole = Piece {
            added: false,
            start: 0,
            len: original.len(),
        };
        Self {
            original,
            added: String::new(),
            pieces: vec![whole],
            undo: Vec::new(),
            typing: None,
        }
    }

    pub fn insert(&mut self, at: usize, text: &str) {
        let start = self.added.len();
        self.added.push_str(text);
        let end = at + text.len();
        let last = self.typing.filter(|&(end, _)| end == at);
        if let Some((_, i)) = last {
            // Slova su legla odmah iza prethodnih: komad se produži.
            self.pieces[i].len += text.len();
            self.typing = Some((end, i));
            return;
        }
        let new = Piece {
            added: true,
            start,
            len: text.len(),
        };
        let i = self.replace(at..at, Some(new));
        self.typing = Some((end, i));
    }

    /// Izbacuje bajtove od `from` do `to`.
    pub fn delete(&mut self, from: usize, to: usize) {
        // Slova ostaju u svom nizu, samo ih nijedan komad ne pominje.
        self.replace(from..to, None);
        self.typing = None;
    }

    /// Vraća poslednji korak. `false` ako ga nema.
    pub fn undo(&mut self) -> bool {
        self.typing = None;
        let Some(step) = self.undo.pop() else {
            return false;
        };
        let new = step.first..step.first + step.count;
        self.pieces.splice(new, step.old);
        true
    }

    /// Umesto bajtova `cut` dolazi `new`. Vraća njegovo mesto.
    fn replace(&mut self, cut: Range<usize>, new: Option<Piece>) -> usize {
        let (first, skip) = self.find(cut.start, (0, 0));
        let (last, used) = self.find(cut.end, (first, cut.start - skip));
        let mut parts = Vec::with_capacity(3);
        if skip > 0 {
            // Početak presečenog komada ostaje ispred.
            parts.push(Piece {
                len: skip,
                ..self.pieces[first]
            });
        }
        let place = first + parts.len();
        parts.extend(new);
        if used > 0 {
            // A kraj presečenog komada ostaje iza.
            let Piece { added, start, len } = self.pieces[last];
            parts.push(Piece {
                added,
                start: start + used,
                len: len - used,
            });
        }
        let count = parts.len();
        let range = first..last + usize::from(used > 0);
        let old = self.pieces.splice(range, parts).collect();
        self.undo.push(Step { first, count, old });
        place
    }

    /// Komad u kome je bajt `at`, i koliko je bajtova u njemu ispred.
    /// `from` je komad od kog se traži, i mesto na kome on počinje.
    fn find(&self, at: usize, from: (usize, usize)) -> (usize, usize) {
        let (mut i, mut begin) = from;
        while let Some(piece) = self.pieces.get(i) {
            let inside = at - begin;
            if inside < piece.len {
                let place = piece.start + inside;
                let source = self.source(piece);
                assert!(source.is_char_boundary(place), "usred znaka");
                return (i, inside);
            }
            // Početak komada nigde ne piše, pa se dužine sabiraju redom.
            begin += piece.len;
            i += 1;
        }
        assert!(at == begin, "iza kraja teksta");
        (i, 0)
    }

    fn source(&self, piece: &Piece) -> &str {
        if piece.added {
            &self.added
        } else {
            &self.original
        }
    }

    /// Delovi teksta redom, bez ijedne kopije.
    pub fn parts(&self) -> impl Iterator<Item = &str> {
        self.pieces.iter().map(|piece| {
            let end = piece.start + piece.len;
            &self.source(piece)[piece.start..end]
        })
    }

    pub fn text(&self) -> String {
        let len = self.pieces.iter().map(|piece| piece.len).sum();
        let mut text = String::with_capacity(len);
        self.parts().for_each(|part| text.push_str(part));
        text
    }

    /// Koliko komada ima spisak.
    pub fn count(&self) -> usize {
        self.pieces.len()
    }
}
